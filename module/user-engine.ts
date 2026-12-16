'use strict';

import type { Request, Response } from 'express';
import type { QueryValues } from 'mysql2';
import { mysql as sql, QueryResponse, DatabaseRow } from '../utils';
import { hashPassword } from '../utils/password';

interface UserSession extends DatabaseRow {
	id: number | string;
	email: string;
	password?: string;
	last_sign_in?: string | null;
	first_name: string;
	last_name: string;
	access_level: number;
}

interface VisitorSession {
	v_ad_id: number | string;
	v_user_id: number | string;
}

interface SessionResponse {
	sessionId: string;
}

interface SessionEngine {
	exist(sessionId: string | undefined): boolean;
	get(sessionId: string, key: string): unknown;
	create(): Promise<SessionResponse>;
	set(sessionId: string, data: Record<string, unknown>): Promise<unknown>;
	remove(sessionId: string | undefined, keys?: string[]): Promise<unknown>;
}

interface MailResponse {
	success?: boolean;
	error?: string;
}

interface MailEngine {
	send(message: {
		subject: string;
		to: string;
		html?: string;
		text?: string;
		replyTo?: string;
	}): Promise<MailResponse>;
}

const LANG_LABELS = require('../js/language').label(),
	session: SessionEngine = require('./session'),
	helper = require('./helper'),
	config: { deleteAdvertise(id: unknown): Promise<unknown> } = require('./ad-config'),
	mail: MailEngine = require('./email'),
	advertise = require('./ad-engine'),
	content = require('../js/static-content'),
	template = require('../js/mail-template');

const confidentialize = (user: UserSession): void => {
	delete user.password;
	delete user.last_sign_in;
};

const userAdvertiseDetail = (req: Request, res: Response, bind: QueryValues[]) => {
	const lang = req.cookies.lang;
	const sqlStmt = `select a.id as 'id',a.name as 'name',a.html as 'html',a.address as 'address',a.description as 'description',a.is_free,a.currency,a.price,a.contact_method as 'contact_method',a.contact_email as 'contact_email',a.contact_phone as 'contact_phone',a.city_id as 'city_id',a.province_id as 'province_id',cast(date(a.create_time) as char) as 'create_date',a.item_id as 'item_id',a.category_id as 'category_id',a.viewed as 'viewed',p.ids as 'picture_ids'
			from advertise a left outer join (
				select advertise_id,group_concat(concat(id,' ',is_main,' ',edit_time) separator ',') as 'ids' from picture group by advertise_id
			) p
			on a.id=p.advertise_id
			where a.active=? and a.user_id=? and a.id=?`;
	sql.executeQuery(sqlStmt, bind).then((promise: QueryResponse) => {
		let ad = promise.data && promise.data[0] || null;
		if (ad === null) {
			res.send(LANG_LABELS.unknown_error[lang]);
		} else {
			advertise.processAdvertise(ad);
			ad.images = ad.picture_ids;
			res.send({ angular_ad: ad });
		}
	}).catch(() => {
		res.send(LANG_LABELS.unknown_error[lang]);
	});
};

const register = (req: Request, res: Response) => {
	let lang = req.cookies.lang,
		error: string[] = [],
		body = req.body || {},
		first_name = body.first_name ?? body.firstName ?? '',
		last_name = body.last_name ?? body.lastName ?? '',
		middle_name = body.middle_name ?? body.middleName ?? '',
		password = body.password,
		email = body.email;

	first_name = typeof first_name === 'string' ? first_name.trim() : '';
	last_name = typeof last_name === 'string' ? last_name.trim() : '';
	middle_name = typeof middle_name === 'string' ? middle_name.trim() : '';
	email = typeof email === 'string' ? email.trim().toLowerCase() : '';
	if (first_name === '') {
		error.push(LANG_LABELS.r_first_name[lang]);
	}
	if (last_name === '') {
		error.push(LANG_LABELS.r_last_name[lang]);
	}
	if (email === '') {
		error.push(LANG_LABELS.r_email[lang]);
	} else if (!helper.validEmail(email)) {
		error.push(LANG_LABELS.w_email[lang]);
	}
	if (typeof password !== 'string' || password === '') {
		error.push(LANG_LABELS.r_password[lang]);
	} else if (!(password.match(/[a-z]+/i) && password.match(/\d+/) && password.length >= 10 && !password.match(/\s/))) {
		error.push(LANG_LABELS.w_password[lang]);
	}

	if (error.length) {
		return res.send({ error: error });
	} else {
		sql.executeQuery('select', 'user', { email: email }).then((promise: QueryResponse) => {
			let user = (promise.data && promise.data[0]) || null;
			if (user !== null) {
				res.send({ error: LANG_LABELS.email_exist[lang] });
			} else {
				void hashPassword(password).then(passwordHash =>
					sql.executeStmt('insert into user (first_name, last_name, middle_name, password, email, active, create_time, edit_time) values (?, ?, ?, ?, ?, ?, now(), now())', [first_name, last_name, middle_name, passwordHash, email, 1])
				).then((insertResult: QueryResponse) => {
					res.send(insertResult.error ? { error: insertResult.error } : { message: LANG_LABELS.account_done[lang] });
				}).catch(() => {
					res.send({ error: LANG_LABELS.unknown_error[lang] });
				});
			}
		}).catch(() => {
			res.send({ error: LANG_LABELS.unknown_error[lang] });
		});
	}
};

const forgetPassword = (req: Request, res: Response) => {
	let email = req.body.email.toLowerCase(),
		lang = req.cookies.lang,
		error = null,
		user: UserSession | null = null;

	if (email === '') {
		error = LANG_LABELS.r_email[lang];
	} else if (!helper.validEmail(email)) {
		error = LANG_LABELS.w_email[lang];
	}

	if (error) {
		res.send({ error: error });
	} else {
		sql.executeQuery('select', 'user', { email: email }).then((promise: QueryResponse) => {
			user = (promise.data && promise.data[0] as UserSession) || null;
			if (user === null) {
				return res.send({ error: LANG_LABELS.email_not_found[lang] });
			} else {
				const account = user;
				const accCode = helper.createResetToken();
				const accCodeHash = helper.hashResetToken(accCode);
				sql.executeStmt('UPDATE user SET acc_code = ?, acc_code_expires_at = DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 30 MINUTE) WHERE id = ?', [accCodeHash, account.id]).then((promise: QueryResponse) => {
					if (promise.error) {
						return res.send({ error: promise.error });
					} else {
						mail.send({
							subject: LANG_LABELS.set_pwd_sub[lang],
							to: email,
							html: helper.replace(template.get(`reset_password_email_${lang}`), {
							acc_code: accCode,
							first_name: account.first_name,
								domain: process.env.PUBLIC_SITE_DOMAIN || 'react.laoye-frontend.ca'
							})
						}).then((response: MailResponse) => {
							if (response.success) {
								res.send({ message: LANG_LABELS.reset_link_sent[lang] });
							} else {
								void sql.executeStmt('UPDATE user SET acc_code = NULL, acc_code_expires_at = NULL WHERE id = ? AND acc_code = ?', [account.id, accCodeHash]);
								res.send({ error: response.error || LANG_LABELS.unknown_error[lang] });
							}
						}).catch(() => {
							void sql.executeStmt('UPDATE user SET acc_code = NULL, acc_code_expires_at = NULL WHERE id = ? AND acc_code = ?', [account.id, accCodeHash]);
							res.send({ error: LANG_LABELS.unknown_error[lang] });
						});
					}
				}).catch((e) => {
					res.send({ error: LANG_LABELS.unknown_error[lang] });
				});
			}
		}).catch(() => {
			res.send({ error: LANG_LABELS.unknown_error[lang] });
		});
	}
};

const resetPassword = (req: Request, res: Response) => {
	let lang = req.cookies.lang,
		password = req.body.new_password,
		confirmPassword = req.body.confirm_new_password,
		accCode = typeof req.body.acc_code === 'string' ? req.body.acc_code : '',
		error = [];

	if (password === '') {
		error.push(LANG_LABELS.r_password[lang]);
	} else if (!(password.match(/[a-z]+/i) && password.match(/\d+/) && password.length >= 10 && !password.match(/\s/))) {
		error.push(LANG_LABELS.w_password[lang]);
	} else if (password !== confirmPassword) {
		error.push(LANG_LABELS.w_pwd_no_match[lang]);
	}

	if (error.length) {
		res.send({ error: error });
	} else {
		if (accCode.length === 66 && accCode.match(/(?:cn|en)$/)) {
			accCode = accCode.replace(/(?:cn|en)$/, '');
		}
		if (!/^[a-f0-9]{64}$/i.test(accCode)) {
			return res.send({ error: LANG_LABELS.wrong_url_param[lang] });
		}
		const accCodeHash = helper.hashResetToken(accCode);
		sql.executeQuery('SELECT id FROM user WHERE acc_code = ? AND acc_code_expires_at > CURRENT_TIMESTAMP', [accCodeHash]).then(promise => {
			let user = (promise.data && promise.data[0] as UserSession) || null;
			if (user === null) {
				return res.send({ error: LANG_LABELS.wrong_url_param[lang] });
			} else {
				void hashPassword(password).then(passwordHash =>
					sql.executeStmt('UPDATE user SET acc_code = NULL, acc_code_expires_at = NULL, password = ? WHERE id = ? AND acc_code = ? AND acc_code_expires_at > CURRENT_TIMESTAMP', [passwordHash, user.id, accCodeHash])
				).then(updateResult => {
					res.send(updateResult.affectedRows ? { message: LANG_LABELS.pwd_reseted[lang] } : { error: LANG_LABELS.wrong_url_param[lang] });
				}).catch(() => {
					res.send({ error: LANG_LABELS.unknown_error[lang] });
				});
			}
		}).catch((e) => {
			res.send({ error: LANG_LABELS.unknown_error[lang] });
		});
	}
};

const workUserData = (req: Request, res: Response) => {
	let action = req.body.action,
		lang = req.cookies.lang,
		error = [],
		user: UserSession | null = (session.exist(req.cookies.session_id) && session.get(req.cookies.session_id!, 'user') as UserSession) || null;

	if (user === null) {
		res.send({ error: LANG_LABELS.sign_outed[lang] });
		return;
	}
	const currentUser = user;

	if (action === 'delete_user_advertise') {
		config.deleteAdvertise(req.body.advertise_id).then(success => {
			res.send({ ok: 1 });
		}).catch(() => {
			res.send({ error: LANG_LABELS.unknown_error[lang] });
		});
	} else if (action === 'fetch_user_profile') {
		res.send({ user: user });
	} else if (action === 'fetch_user_ads') {
		sql.executeQuery('select id,name,viewed,description,is_free,price from advertise where user_id=? and active=1 order by create_time desc', [currentUser.id]).then(promise => {
			let ads = promise.data || [];
			ads.forEach(ad => {
				ad.description = ad.description.toString();
			});
			res.send({ ads: ads });
		}).catch(() => {
			res.send({ error: LANG_LABELS.unknown_error[lang] });
		});
	} else if (action === 'fetch_user_ad') {
		if (req.body.advertise_id !== undefined) {
			userAdvertiseDetail(req, res, [1, currentUser.id, req.body.advertise_id]);
		} else {
			res.send({ error: LANG_LABELS.unknown_error[lang] });
		}
	} else if (action === 'change_user_profile') {
		const firstName = (req.body.first_name || '').trim(),
			lastName = (req.body.last_name || '').trim(),
			password = req.body.password;

		if (firstName === '') {
			error.push(LANG_LABELS.r_first_name[lang]);
		}
		if (lastName === '') {
			error.push(LANG_LABELS.r_last_name[lang]);
		}
		if (password !== '' && !(password.match(/[A-Z]+/) && password.match(/[a-z]+/) && password.match(/\d+/) && password.length >= 10 && !password.match(/\s/))) {
			error.push(LANG_LABELS.w_password[lang]);
		}

		if (error.length) {
			res.send({ error: error });
		} else {
			let update: Partial<UserSession> & Record<string, unknown> = { first_name: firstName, last_name: lastName };
			const saveProfile = () => {
				const updatedUser = { ...currentUser, ...update };
				confidentialize(updatedUser);
				return session.set(req.cookies.session_id, { user: updatedUser }).then(() =>
					sql.executeQuery('update', 'user', { id: currentUser.id }, update)
				).then(promise => {
					res.send(promise.ok ? { message: LANG_LABELS.edit_profile_done[lang] } : { error: promise.error });
				});
			};
			const passwordHashPromise = password !== '' ? hashPassword(password).then(passwordHash => { update.password = passwordHash; }) : Promise.resolve();
			void passwordHashPromise.then(saveProfile).catch(() => {
				res.send({ error: LANG_LABELS.unknown_error[lang] });
			});
		}
	} else {
		res.end();
		return;
	}
};

const workVisitorData = (req: Request, res: Response) => {
	let lang = req.cookies.lang,
		visitor: VisitorSession | null = (session.exist(req.cookies.session_id) && session.get(req.cookies.session_id!, 'visitor') as VisitorSession) || null;

	if (!visitor) {
		return res.send({ error: LANG_LABELS.visitor_in_err[lang] });
	}

	config.deleteAdvertise(visitor.v_ad_id).then(success => {
		session.remove(req.cookies.session_id, ['visitor']).then(() => {
			;
			res.send({ ok: 1 });
		}).catch(() => {
			res.send({ error: LANG_LABELS.unknown_error[lang] });
		});
	}).catch(() => {
		res.send({ error: LANG_LABELS.unknown_error[lang] });
	});
};

const fetchVisitorAdvertise = (req: Request, res: Response) => {
	let lang = req.cookies.lang,
		visitor: VisitorSession | null = (session.exist(req.cookies.session_id) && session.get(req.cookies.session_id!, 'visitor') as VisitorSession) || null;

	if (visitor) {
		userAdvertiseDetail(req, res, [1, visitor.v_user_id, visitor.v_ad_id]);
	} else {
		res.send(LANG_LABELS.unknown_error[lang]);
	}
};

exports.register = register;
exports.forgetPassword = forgetPassword;
exports.resetPassword = resetPassword;
exports.workUserData = workUserData;
exports.workVisitorData = workVisitorData;
exports.fetchVisitorAdvertise = fetchVisitorAdvertise;
