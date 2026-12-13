'use strict';
import type { NextFunction, Request, Response } from 'express';
import { mysql as sql, getStoredTokens } from '../utils';

const LANG_LABELS = require('../js/language').label(),
	content = require('../js/static-content'),
	origins = {
		'http://www.esaleshome.com': true,
		'http://esaleshome.com': true,
		'www.esaleshome.com': true,
		'esaleshome.com': true,
		'http://localhost:3000': true,
		'https://react.laoye-frontend.ca': true,
		'http://localhost:3001': true,
		'https://nextjs.laoye-frontend.ca': true,
		'https://host.laoye-frontend.ca': true,
		'http://192.168.2.32:3000': true,
		'http://localhost:5173': true,
	};
const oidcPaths = new Set([
	'/.well-known/openid-configuration',
	'/authorize',
	'/token',
	'/jwks',
	'/userinfo',
	'/profile',
	'/auth/status'
]);

type Language = 'en' | 'cn';

interface MiddlewareRequest extends Request {
	cookies: {
		session_id?: string;
		lang?: string;
		'access-token'?: string;
		'refresh-token'?: string;
	};
	body: Record<string, string | undefined>;
}

interface SessionUser {
	id: string | number;
	access_level: string | number;
}

interface AuthorizationRule {
	access_level: string | number;
	check_ad?: boolean;
}

interface AdOwnerRow {
	user_id: string | number;
}

interface SelectResponse {
	data?: AdOwnerRow[];
	error?: unknown;
}

const getLanguage = (language?: string): Language => language === 'cn' ? 'cn' : 'en';

const checkPermission = async (req: MiddlewareRequest, res: Response, next: NextFunction) => {
	const page = req.path.replace(/^\//, ""),
		lang = getLanguage(req.cookies.lang),
		auth = content.get('site_authenticate') as Record<string, AuthorizationRule>;

	if (auth[page]) {
		const sessionId = req.cookies.session_id;
		const storedTokens = await getStoredTokens(sessionId);
		const { access_level, sub: userId } = storedTokens ?? {};

		if (access_level && userId) {
			if (+access_level < +auth[page].access_level) {
				res.send({ error: LANG_LABELS.no_permission[lang] });
			} else if (auth[page].check_ad) {
				Promise.resolve(sql.executeQuery('select user_id from advertise where id = ?', [req.body.aid || req.body.advertise_id || '']))
					.then((result: unknown) => {
						const promise = result as SelectResponse;
						let ad = promise.data && promise.data[0] || null;
						if (ad === null) {
							res.send({ error: LANG_LABELS.no_such_post[lang] });
						} else if (+ad.user_id !== +userId) {
							res.send({ error: LANG_LABELS.not_your_post[lang] });
						} else {
							next();
						}
					}).catch(() => {
						res.send({ error: LANG_LABELS.unknown_error[lang] });
						return;
					});
			} else {
				next();
			}
		} else {
			res.send({ sessionExpire: LANG_LABELS.not_sign_in[lang] });
			return;
		}
	} else {
		next();
	}
};

const accessControl = async (req: MiddlewareRequest, res: Response, next: NextFunction) => {
	const origin = req.get('origin') ?? '';
	res.append('Access-Control-Allow-Credentials', String(true));
	if (origin.toLowerCase() in origins) {
		res.append('Access-Control-Allow-Origin', origin);
		res.append('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
		res.append('Access-Control-Allow-Headers', 'Authorization, Content-Type');
	}
	if (!req.cookies.lang) { res.cookie('lang', 'en', { domain: '.laoye-frontend.ca', path: '/' }); }
	if (req.method === 'OPTIONS') { res.end(); return; }
	// Skip OIDC/OAUTH paths from further middleware checks
	if (oidcPaths.has(req.path)) { next(); return; }
	next();
};

exports.accessControl = accessControl;
exports.checkPermission = checkPermission;
