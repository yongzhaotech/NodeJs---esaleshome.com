type CookieOptions = {
    httpOnly: boolean;
    secure: boolean;
    sameSite: 'strict' | 'lax';
    domain: string,  // <-- Shares the cookie across all *.laoye-frontend.ca subdomains
    path: '/',
};

export const AUTH_STATUS = {
    OK: 'OK',
    AUTH_REQUIRED: 'AUTH_REQUIRED',
    TOKEN_EXPIRED: 'TOKEN_EXPIRED',
    INVALID_TOKEN: 'INVALID_TOKEN',
    SERVER_ERROR: 'SERVER_ERROR'
} as const;

export type AuthStatus = typeof AUTH_STATUS[keyof typeof AUTH_STATUS];

type AuthStatusResponse = {
    [key in AuthStatus]: {
        status: number;
    } & (key extends 'OK' ? {} : { message: { error: string; code: AuthStatus } });
};

const COOKIE_OPTIONS: CookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    domain: process.env.OIDC_SESSION_COOKIE_DOMAIN as string,
    path: '/',
};

const OPAQUE_SESSION_COOKIE_OPTIONS: CookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    domain: process.env.OIDC_SESSION_COOKIE_DOMAIN as string,
    path: '/',
};

const accessTokenExpiresIn = '15m';

const refreshTokenMaxAge = 7 * 24 * 60 * 60 * 1000;

const refreshTokenExpiresIn = '7d';

const secret = process.env.JWT_SECRET as string;

const refreshSecret = process.env.JWT_REFRESH_SECRET as string;

const refreshBeforeExpiryMs = 30_000;

const accessTokenLifetimeSeconds = 5 * 60;

export const jwtConfig = {
    accessTokenExpiresIn,
    refreshTokenMaxAge,
    refreshTokenExpiresIn,
    secret,
    refreshSecret,
    COOKIE_OPTIONS,
    OPAQUE_SESSION_COOKIE_OPTIONS,
    refreshBeforeExpiryMs,
    accessTokenLifetimeSeconds,
} as const;

export const Auth: AuthStatusResponse = {
    [AUTH_STATUS.OK]: { status: 200 },
    [AUTH_STATUS.AUTH_REQUIRED]: { status: 401, message: { error: 'Authentication required', code: 'AUTH_REQUIRED' } },
    [AUTH_STATUS.TOKEN_EXPIRED]: { status: 403, message: { error: 'Token expired', code: 'TOKEN_EXPIRED' } },
    [AUTH_STATUS.INVALID_TOKEN]: { status: 401, message: { error: 'Invalid token', code: 'INVALID_TOKEN' } },
    [AUTH_STATUS.SERVER_ERROR]: { status: 500, message: { error: 'Server error', code: 'SERVER_ERROR' } },
};

export const Clients: Record<string, string> = {
    'nextjs-app': 'Next.js App',
    'react-app': 'React App',
    'micro-frontend-host': 'Micro Frontend Host',
    'drones-app': 'React Drones Tracking App',
};
