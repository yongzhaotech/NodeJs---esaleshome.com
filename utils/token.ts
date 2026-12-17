import type { Request, Response } from 'express';
import { sign, verify, type JwtPayload } from 'jsonwebtoken';
import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync, randomUUID, verify as verifySignature, type JsonWebKey } from "node:crypto";
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { jwtConfig } from '../constants';
import { hashSha256, type QueryResponse, mysql } from '.';

export type Tokens = {
    access_token?: string;
    refresh_token?: string;
    client_id?: string;
    refresh_token_expires_in?: number;
};

type StoredTokens = {
    access_token?: unknown;
    refresh_token?: unknown;
    client_id?: unknown;
    refresh_token_expires_at?: unknown;
};

type JwtHeader = {
    alg?: unknown;
    kid?: unknown;
};

type IdTokenClaims = {
    iss?: unknown;
    sub?: unknown;
    aud?: unknown;
    exp?: unknown;
    iat?: unknown;
    nonce?: unknown;
};

type AccessTokenClaims = {
    iss?: unknown;
    sub?: unknown;
    aud?: unknown;
    exp?: unknown;
    iat?: unknown;
    nbf?: unknown;
    client_id?: unknown;
    scope?: unknown;
    access_level?: unknown;
    name?: unknown;
    email?: unknown;
};

type SigningJwk = {
    kid?: string;
    kty?: string;
    use?: string;
    alg?: string;
    n?: string;
    e?: string;
};

type Account = {
    id: number | string;
    email: string;
    first_name: string;
    last_name: string;
    active: number | string;
    access_level: number | string;
}

export type AuthenticatedAccount = Pick<Account, 'id' | 'email' | 'first_name' | 'last_name' | 'active' | 'access_level'>;

const signingKeyPath = resolve(
    process.env.OIDC_SIGNING_PRIVATE_KEY_PATH || resolve(process.cwd(), 'file', 'oidc-signing-private.pem')
);

const loadOrCreateSigningKey = () => {
    mkdirSync(dirname(signingKeyPath), { recursive: true });

    if (!existsSync(signingKeyPath)) {
        const { privateKey: generatedKey } = generateKeyPairSync('rsa', {
            modulusLength: 2048,
            publicKeyEncoding: { type: 'spki', format: 'pem' },
            privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
        });
        let fileDescriptor: number | undefined;
        try {
            // Exclusive creation means simultaneous server starts never replace an existing key.
            fileDescriptor = openSync(signingKeyPath, 'wx', 0o600);
            writeFileSync(fileDescriptor, generatedKey, 'utf8');
        } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
        } finally {
            if (fileDescriptor !== undefined) closeSync(fileDescriptor);
        }
    }

    const privateKey = createPrivateKey(readFileSync(signingKeyPath));
    if (privateKey.asymmetricKeyType !== 'rsa' || (privateKey.asymmetricKeyDetails?.modulusLength ?? 0) < 2048) {
        throw new Error(`OIDC signing key must be an RSA key of at least 2048 bits: ${signingKeyPath}`);
    }
    return { privateKey, publicKey: createPublicKey(privateKey) };
};

const { privateKey, publicKey } = loadOrCreateSigningKey();

const publicJwk = publicKey.export({ format: 'jwk' });
if (typeof publicJwk.n !== 'string' || typeof publicJwk.e !== 'string') {
    throw new Error('Could not export the OIDC signing public key');
}
// RFC 7638 RSA thumbprint: stable key ID across restarts and public in JWKS.
const signingKeyId = createHash('sha256')
    .update(JSON.stringify({ e: publicJwk.e, kty: 'RSA', n: publicJwk.n }))
    .digest('base64url');

export { publicKey };

export const jwks = [{ ...publicJwk, kid: signingKeyId, use: 'sig', alg: 'RS256' }];

const registeredClients = process.env.AUTH_CLIENT_IDS?.split(/\s+/) ?? [];

const refreshesInProgress = new Map<string, Promise<Record<string, string> | null>>();

const isAccessTokenNearExpiry = (token: unknown): boolean => {
    if (typeof token !== "string") return true;
    try {
        const payloadPart = token.split(".")[1];
        if (!payloadPart) return true;
        const payload = JSON.parse(Buffer.from(payloadPart, "base64url").toString("utf8")) as { exp?: unknown };
        return typeof payload.exp !== "number" || payload.exp * 1000 <= Date.now() + jwtConfig.refreshBeforeExpiryMs;
    } catch {
        return true;
    }
};

const decodeJwtPart = <T>(part: string): T => {
    return JSON.parse(Buffer.from(part, "base64url").toString("utf8")) as T;
};

const validateAccessToken = async (
    accessToken: string,
): Promise<AccessTokenClaims> => {
    const parts = accessToken.split(".");
    if (parts.length !== 3 || parts.some(part => !/^[A-Za-z0-9_-]+$/.test(part))) {
        throw new Error("Malformed access token");
    }

    const header = decodeJwtPart<JwtHeader>(parts[0]);
    const claims = decodeJwtPart<AccessTokenClaims>(parts[1]);
    if (header.alg !== "RS256" || typeof header.kid !== "string") {
        throw new Error("Unsupported access token signing algorithm");
    }

    const keys = jwks as SigningJwk[];
    const jwk = keys.find(key =>
        key.kid === header.kid && key.kty === "RSA" && (!key.use || key.use === "sig") && (!key.alg || key.alg === "RS256")
    );
    if (!jwk) throw new Error("Access token signing key was not found");

    const publicKey = createPublicKey({ key: jwk as JsonWebKey, format: "jwk" });
    const signature = Buffer.from(parts[2], "base64url");
    const signedContent = Buffer.from(`${parts[0]}.${parts[1]}`, "ascii");
    if (!verifySignature("RSA-SHA256", signedContent, publicKey, signature)) {
        throw new Error("Access token signature is invalid");
    }

    const expectedAudience = process.env.OIDC_ACCESS_TOKEN_AUDIENCE;
    const audienceMatches = claims.aud === expectedAudience ||
        (Array.isArray(claims.aud) && claims.aud.includes(expectedAudience));
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (
        claims.iss !== process.env.ISSUER_BASE_URL ||
        !audienceMatches ||
        !registeredClients.includes(claims.client_id as string) ||
        typeof claims.sub !== "string" ||
        typeof claims.exp !== "number" || claims.exp <= nowSeconds ||
        (typeof claims.nbf === "number" && claims.nbf > nowSeconds) ||
        (typeof claims.iat === "number" && claims.iat > nowSeconds + 60) ||
        typeof claims.scope !== "string" || !claims.scope.split(/\s+/).includes("access_level")
    ) {
        throw new Error("Access token claims are invalid");
    }

    return claims;
};

export const validateIdToken = async (
    idToken: string,
    expectedNonce: string,
    expectedClientId: string,
): Promise<IdTokenClaims> => {
    const parts = idToken.split(".");
    if (parts.length !== 3 || parts.some(part => !/^[A-Za-z0-9_-]+$/.test(part))) {
        throw new Error("Malformed ID token");
    }

    const header = decodeJwtPart<JwtHeader>(parts[0]);
    const claims = decodeJwtPart<IdTokenClaims>(parts[1]);
    if (header.alg !== "RS256" || typeof header.kid !== "string") {
        throw new Error("Unsupported ID token signing algorithm");
    }

    const keys = jwks as SigningJwk[];
    const jwk = keys.find(key => key.kid === header.kid && key.kty === "RSA" && (!key.use || key.use === "sig"));
    if (!jwk) throw new Error("ID token signing key was not found");

    const publicKey = createPublicKey({ key: jwk as JsonWebKey, format: "jwk" });
    const signature = Buffer.from(parts[2], "base64url");
    const signedContent = Buffer.from(`${parts[0]}.${parts[1]}`, "ascii");
    if (!verifySignature("RSA-SHA256", signedContent, publicKey, signature)) {
        throw new Error("ID token signature is invalid");
    }

    const audienceMatches = claims.aud === expectedClientId ||
        (Array.isArray(claims.aud) && claims.aud.includes(expectedClientId));
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (
        claims.iss !== process.env.ISSUER_BASE_URL ||
        !audienceMatches ||
        typeof claims.sub !== "string" ||
        typeof claims.exp !== "number" || claims.exp <= nowSeconds ||
        (typeof claims.iat === "number" && claims.iat > nowSeconds + 60) ||
        claims.nonce !== expectedNonce
    ) {
        throw new Error("ID token claims are invalid");
    }

    return claims;
};

export const issueTokenSet = async (account: Account, clientId: string, scope: string, nonce?: string | null) => {
    const issuedAt = Math.floor(Date.now() / 1000);
    const userName = `${account.first_name} ${account.last_name}`.trim();
    const grantedScopes = new Set(scope.split(' '));
    const accessTokenClaims: Record<string, string> = {
        iss: process.env.ISSUER_BASE_URL as string,
        sub: String(account.id),
        aud: process.env.OIDC_ACCESS_TOKEN_AUDIENCE as string,
        client_id: clientId,
        scope
    };
    if (grantedScopes.has('profile')) {
        accessTokenClaims.name = userName;
        accessTokenClaims.given_name = account.first_name;
        accessTokenClaims.family_name = account.last_name;
    }
    if (grantedScopes.has('access_level')) {
        accessTokenClaims.access_level = String(account.access_level);
    }
    if (grantedScopes.has('email')) {
        accessTokenClaims.email = account.email;
    }
    const accessToken = sign(accessTokenClaims, privateKey, { algorithm: 'RS256', keyid: signingKeyId, expiresIn: jwtConfig.accessTokenLifetimeSeconds });
    const refreshToken = sign({
        sub: String(account.id),
        client_id: clientId,
        scope
    }, jwtConfig.refreshSecret, { expiresIn: jwtConfig.refreshTokenExpiresIn });
    const refreshTokenExpiresAt = Date.now() + jwtConfig.refreshTokenMaxAge;
    const storedRefreshToken = await mysql.executeStmt(
        'insert into refresh_tokens (id, expires_at) values (?, ?)',
        [hashSha256(refreshToken), refreshTokenExpiresAt]
    );
    if (storedRefreshToken.error) {
        return null;
    }
    const idTokenClaims: Record<string, string> = {
        iss: process.env.ISSUER_BASE_URL as string,
        sub: String(account.id)
    };
    if (grantedScopes.has('profile')) {
        idTokenClaims.name = userName;
        idTokenClaims.given_name = account.first_name;
        idTokenClaims.family_name = account.last_name;
    }
    if (grantedScopes.has('email')) {
        idTokenClaims.email = account.email;
    }
    const idToken = sign({
        ...idTokenClaims,
        aud: clientId,
        ...(nonce ? { nonce } : {})
    }, privateKey, { algorithm: 'RS256', keyid: signingKeyId, expiresIn: jwtConfig.accessTokenLifetimeSeconds });
    return {
        access_token: accessToken,
        refresh_token: refreshToken,
        client_id: clientId,
        refresh_token_expires_in: Math.floor(jwtConfig.refreshTokenMaxAge / 1000),
        token_type: 'Bearer',
        expires_in: jwtConfig.accessTokenLifetimeSeconds,
        scope,
        id_token: idToken,
        accessTokenClaims
    };
};

export const getAccessTokenClaims = (req: Request): Record<string, unknown> | null => {
    const authorizationHeader = req.get('authorization') || '';
    const match = authorizationHeader.match(/^Bearer\s+(.+)$/i);
    if (!match) {
        return null;
    }

    try {
        return verify(match[1], publicKey, {
            algorithms: ['RS256'],
            issuer: process.env.ISSUER_BASE_URL as string,
            audience: process.env.OIDC_ACCESS_TOKEN_AUDIENCE as string
        }) as Record<string, unknown>;
    } catch {
        return null;
    }
};

export const saveTokens = async (req: Request, res: Response, { access_token, refresh_token, client_id, refresh_token_expires_in }: Tokens, account: Account) => {
    const previousSessionId = req.cookies.session_id as string;
    const sessionId = randomUUID();
    const refreshLifetime = typeof refresh_token_expires_in === "number" &&
        Number.isFinite(refresh_token_expires_in) && refresh_token_expires_in > 0
        ? refresh_token_expires_in * 1000
        : jwtConfig.refreshTokenMaxAge;
    const expiresAt = Date.now() + refreshLifetime;

    const columns = ["session_id", "client_id", "refresh_token_expires_at"];
    const values: (string | number)[] = [sessionId, client_id as string, expiresAt];
    if (access_token) {
        columns.push("access_token");
        values.push(access_token);
    }
    if (refresh_token) {
        columns.push("refresh_token");
        values.push(refresh_token);
    }

    const saved = await mysql.executeStmt(
        `insert into auth_tokens (${columns.join(", ")}) values (${columns.map(() => "?").join(", ")})`,
        values
    );
    if (saved.error) {
        throw new Error("Could not save authentication tokens");
    }
    if (previousSessionId && previousSessionId !== sessionId) {
        await mysql.executeStmt("delete from auth_tokens where session_id = ?", [previousSessionId]);
    }

    // Set the session cookie with the new session ID, never expose access and refresh tokens in the cookie itself.
    return res.cookie("session_id", sessionId, jwtConfig.OPAQUE_SESSION_COOKIE_OPTIONS);
};

const refreshTokens = async (sessionId: string, stored: StoredTokens): Promise<Record<string, string> | null> => {
    const { refresh_token: refreshToken, client_id: clientId } = stored;
    if (typeof clientId !== 'string' || !clientId || !registeredClients.includes(clientId) || typeof refreshToken !== 'string' || !refreshToken) {
        return null;
    }

    try {
        const claims = verify(refreshToken, jwtConfig.refreshSecret, { algorithms: ['HS256'] }) as JwtPayload;
        if (typeof claims.sub !== 'string' || !registeredClients.includes(claims.client_id) || typeof claims.scope !== 'string') {
            return null;
        }

        const tokenHash = hashSha256(refreshToken);
        const lookup = await mysql.executeQuery('select', 'refresh_tokens', { id: tokenHash }) as QueryResponse;
        if (lookup.error) {
            return null;
        }
        const storedToken = lookup.data?.[0];
        if (!storedToken || !Number.isFinite(Number(storedToken.expires_at)) || Date.now() >= Number(storedToken.expires_at)) {
            return null;
        }

        // Consume the presented refresh token atomically so concurrent replays cannot both rotate it.
        const consumed = await mysql.executeStmt(
            'delete from refresh_tokens where id = ? and expires_at > ?',
            [tokenHash, Date.now()]
        );
        if (consumed.error) {
            return null;
        }
        if (consumed.affectedRows !== 1) {
            return null;
        }

        const accountResult = await mysql.executeQuery('select', 'user', { id: claims.sub }) as QueryResponse;
        if (accountResult.error) {
            return null;
        }
        const account = accountResult.data?.[0] as Account | undefined;
        if (!account || Number(account.active) !== 1) {
            return null;
        }

        const tokenSet = await issueTokenSet(account, claims.client_id, claims.scope);
        if (!tokenSet || typeof tokenSet.access_token !== "string" || typeof tokenSet.refresh_token !== "string") {
            return null;
        }

        const refreshLifetimeSeconds = Number(tokenSet.refresh_token_expires_in);
        const refreshExpiresAt = Number.isFinite(refreshLifetimeSeconds) && refreshLifetimeSeconds > 0
            ? Date.now() + refreshLifetimeSeconds * 1000
            : Date.now() + jwtConfig.refreshTokenMaxAge;

        const saved = await mysql.executeStmt(
            "update auth_tokens set access_token = ?, refresh_token = ?, refresh_token_expires_at = ? where session_id = ? and refresh_token = ?",
            [tokenSet.access_token, tokenSet.refresh_token, refreshExpiresAt, sessionId, stored.refresh_token]
        );
        if (saved.error) {
            return null;
        }

        // refresh token is rotated and a new access token generated
        return tokenSet.accessTokenClaims;
    } catch {
        return null;
    }

    return null;
};

export const getStoredTokens = async (sessionId?: string) => {
    try {
        if (!sessionId) return undefined;
        const result = await mysql.executeQuery("select", "auth_tokens", { session_id: sessionId });

        if (result.error) {
            // Could not read authentication tokens
            return undefined;
        }
        const stored = result.data?.[0] as StoredTokens | undefined;
        if (!stored) {
            return undefined;
        }
        if (!isAccessTokenNearExpiry(stored.access_token)) {
            const claims = await validateAccessToken(stored.access_token as string);
            return claims as Record<string, string>;
        }
        // Next: Access token is near expiry, consider refreshing it using the refresh token
        const pendingRefresh = refreshesInProgress.get(sessionId);
        if (!pendingRefresh) {
            refreshesInProgress.set(sessionId, refreshTokens(sessionId, stored));
        }
        const refresh = refreshesInProgress.get(sessionId);

        try {
            return await refresh;
        } catch {
            // Refresh failed
            return undefined;
        } finally {
            if (refreshesInProgress.get(sessionId) === refresh) {
                refreshesInProgress.delete(sessionId);
            }
        }
    } catch {
        return undefined;
    }
};

export const getAuthenticatedAccount = async (sessionId?: string): Promise<AuthenticatedAccount | null> => {
    const claims = await getStoredTokens(sessionId);
    const subject = claims?.sub;
    if (typeof subject !== 'string' || !/^\d+$/.test(subject)) {
        return null;
    }

    const result = await mysql.executeQuery(
        'SELECT id, email, first_name, last_name, active, access_level FROM user WHERE id = ? AND active = 1',
        [subject]
    );
    if (result.error) {
        return null;
    }

    return (result.data?.[0] as AuthenticatedAccount | undefined) ?? null;
};

export const deleteStoredTokens = async (sessionId: string) => {
    try {
        const tokensResult = await mysql.executeQuery("select", "auth_tokens", { session_id: sessionId });
        if (tokensResult.error || !tokensResult.data?.[0]) {
            // Could not read authentication tokens
            return false;
        }
        const stored = tokensResult.data[0] as StoredTokens;
        const tokenHash = hashSha256(stored.refresh_token as string);
        const deleteRefreshTokenResult = await mysql.executeStmt(
            'delete from refresh_tokens where id = ?',
            [tokenHash]
        );
        if (deleteRefreshTokenResult.error) {
            return false;
        }
        const deleteAuthTokensResult = await mysql.executeStmt(
            "delete from auth_tokens where session_id = ?",
            [sessionId]
        );
        if (deleteAuthTokensResult.error) {
            return false;
        }
        return true;
    } catch {
        return false;
    }
};
