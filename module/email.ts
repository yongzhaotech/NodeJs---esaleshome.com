'use strict';

export {};

interface MailMessage {
	subject: string;
	to: string;
	text?: string;
	html?: string;
	replyTo?: string;
}

interface MailResponse {
	success?: true;
	error?: string;
}

const nodemailer = require('nodemailer'),
	smtpPort = Number(process.env.BREVO_SMTP_PORT || 587),
	transporter = nodemailer.createTransport({
		host: process.env.BREVO_SMTP_HOST || 'smtp-relay.brevo.com',
		port: smtpPort,
		secure: smtpPort === 465,
		requireTLS: smtpPort === 587,
		auth: {
			user: process.env.BREVO_SMTP_USER,
			pass: process.env.BREVO_SMTP_KEY
		}
	}),
	from = {
		name: process.env.BREVO_FROM_NAME || 'Support',
		address: process.env.BREVO_FROM_EMAIL || 'no-reply@laoye-frontend.ca'
	};

const send = async (message: MailMessage): Promise<MailResponse> => {
	if (!process.env.BREVO_SMTP_USER || !process.env.BREVO_SMTP_KEY) {
		return { error: 'Brevo SMTP credentials are not configured.' };
	}
	if (!message.to || (!message.html && !message.text)) {
		return { error: 'Email recipient and message content are required.' };
	}

	try {
		await transporter.sendMail({
			from,
			to: message.to,
			subject: message.subject || 'No Subject',
			...(message.text ? { text: message.text } : {}),
			...(message.html ? { html: message.html } : {}),
			...(message.replyTo ? { replyTo: message.replyTo } : {})
		});
		return { success: true };
	} catch (error) {
		const detail = error instanceof Error ? error.message : String(error);
		return { error: 'SMTP sending error: ' + detail };
	}
};

exports.send = send;
