'use strict';
import 'dotenv/config';
import express, { type Express, type Router } from 'express';
import { mysql as sql } from './utils';
import oidcProvider from './module/oidc-provider';
import http from 'http';
import { WebSocketServer } from 'ws';
import { BOUNDS, fleet as planes, airplane as plane, vLat as vLatConst, vLon as vLonConst, telemetryIntervalMs } from './constants/drone';

const fleet = [...planes];
const airplane = { ...plane };
let vLat = vLatConst;
let vLon = vLonConst;

const cookieParser = require('cookie-parser'),
	multer = require('multer'),
	config = require('./module/ad-config'),
	upload = multer({ dest: config.uploadDirectory, fileFilter: config.fileFilter, limits: { fileSize: config.photoSize, files: config.fileCount } }),
	middleWare = require('./module/middleware'),
	server = require('./module/server-engine'),
	userEngine = require('./module/user-engine'),
	adEngine = require('./module/ad-engine'),
	admin = require('./module/admin-engine'),
	category = require('./module/category-engine'),
	videoEngine = require('./module/video-engine'),
	port = 88,
	host = '127.0.0.1',
	app: Express = express(),
	serverInstance = http.createServer(app);

const wss = new WebSocketServer({ server: serverInstance, path: '/ws' });

const origins = new Set(process.env.ORIGINS_WHITELIST?.split(/\s+/) ?? []);

// Trust only the local Nginx reverse proxy. Nginx validates Cloudflare's
// CF-Connecting-IP header and forwards the resolved visitor IP in X-Forwarded-For.
app.set('trust proxy', 'loopback');

app.use(cookieParser());
app.use(express.json()); // Middleware to parse JSON bodies
app.use('/image/ad', express.static(config.imageDirectory, { fallthrough: false }));
app.use('/style', express.static(config.styleDirectory, { fallthrough: false }));
app.use('/script', express.static(config.scriptDirectory, { fallthrough: false }));
app.use(middleWare.accessControl);
app.use(oidcProvider);

const cleanupExpiredRefreshTokens = async (): Promise<void> => {
	const result = await sql.executeStmt('delete from refresh_tokens where expires_at <= ?', [Date.now()]);
	if (result.error) {
		console.error('Expired refresh-token cleanup failed', result.error);
	}
};

void cleanupExpiredRefreshTokens();
setInterval(() => {
	void cleanupExpiredRefreshTokens();
}, 60 * 60 * 1000);

app.post('/advertise', express.urlencoded({ extended: false }), adEngine.lists);

app.post('/advertise-detail', express.urlencoded({ extended: false }), adEngine.detail);

app.post('/search-advertise', express.urlencoded({ extended: false }), adEngine.search);

app.post('/post-ad', middleWare.requireSignIn, upload.any(), adEngine.postAdvertise);

app.post('/edit-ad', middleWare.requireSignIn, upload.any(), middleWare.checkPermission, adEngine.EditAdvertise);

app.post('/generate-static-content', express.urlencoded({ extended: false }), middleWare.checkPermission, admin.generateStaticContent);

app.post('/generate-htmls', express.urlencoded({ extended: false }), middleWare.checkPermission, admin.generateHtmls);

app.post('/admin-function', express.urlencoded({ extended: false }), middleWare.checkPermission, admin.adminFunction);

app.post('/save_category.pl', express.urlencoded({ extended: false }), middleWare.checkPermission, category.saveCategory);

app.post('/save_subcategory.pl', express.urlencoded({ extended: false }), middleWare.checkPermission, category.saveSubcategory);

app.post('/register', express.urlencoded({ extended: false }), userEngine.register);

app.post('/forget-password', express.urlencoded({ extended: false }), userEngine.forgetPassword);

app.post('/reset-password', express.urlencoded({ extended: false }), userEngine.resetPassword);

app.post('/fetch-user-profile', express.urlencoded({ extended: false }), middleWare.checkPermission, userEngine.workUserData);

app.post('/fetch-user-ads', express.urlencoded({ extended: false }), middleWare.checkPermission, userEngine.workUserData);

app.post('/fetch-user-ad', express.urlencoded({ extended: false }), middleWare.checkPermission, userEngine.workUserData);

app.post('/change-user-profile', express.urlencoded({ extended: false }), middleWare.checkPermission, userEngine.workUserData);

app.post('/delete-user-advertise', express.urlencoded({ extended: false }), middleWare.checkPermission, userEngine.workUserData);

app.post('/request', express.urlencoded({ extended: false }), server.request);

app.post('/create-video', upload.any(), videoEngine.createVideo);

app.get('/advertise-list', express.urlencoded({ extended: false }), adEngine.getlists);

// Single shared 20Hz broadcast loop (only runs while at least 1 client is connected)
setInterval(() => {
	if (wss.clients.size === 0) return;

	// drones fleet simulation update
	for (let i = 0; i < fleet.length; i++) {
		const d = fleet[i];
		if (d.isStale) continue;

		let nextLon = d.lon + d.vLon;
		let nextLat = d.lat + d.vLat;

		if (nextLon < BOUNDS.minLon || nextLon > BOUNDS.maxLon) {
			d.vLon = -d.vLon;
			nextLon = d.lon + d.vLon;
		}
		if (nextLat < BOUNDS.minLat || nextLat > BOUNDS.maxLat) {
			d.vLat = -d.vLat;
			nextLat = d.lat + d.vLat;
		}

		d.lon = nextLon;
		d.lat = nextLat;
	}

	// single airplane simulation update - bounce back when reaching latitude bounds (Toronto to Greenland's Nuuk)
	if (airplane.lat + vLat < 43.6532 || airplane.lat + vLat > 64.1814) {
		// return back to Toronto when it reaches the latitude 62 - Greenland's southern tip
		vLat = -vLat;
		vLon = -vLon;
	}

	const latRad = (airplane.lat * Math.PI) / 180;
	const heading = Math.round(
		((Math.atan2(vLon * Math.cos(latRad), vLat) * 180) / Math.PI + 360) %
		360,
	);
	airplane.lon += vLon;
	airplane.lat += vLat;
	airplane.lastSeen = Date.now();
	airplane.heading = heading;

	// Send compact tuples [id, lon, lat, alt, isStale, heading] to minimize JSON payload size
	// compute the clockwise compass bearing (0° = North, 90° = East) from (d.vLon, d.vLat) — adjusting vLon by Math.cos(lat) so angles stay accurate at Toronto's latitude (~43.7° N)—and append it as the 6th element
	const payload = JSON.stringify([{
		type: 'MULTIPLE_DRONES_TELEMETRY',
		ts: Date.now(),
		tracks: fleet.map((d) => {
			const latRad = (d.lat * Math.PI) / 180;
			const heading =
				((Math.atan2(d.vLon * Math.cos(latRad), d.vLat) * 180) / Math.PI + 360) % 360;

			return [d.id, d.lon, d.lat, d.alt, d.isStale ? 1 : 0, Math.round(heading)];
		}),
	}, {
		type: 'SINGLE_DRONE_TELEMETRY',
		ts: Date.now(),
		tracks: [[airplane.id, airplane.lon, airplane.lat, airplane.alt, airplane.lastSeen, airplane.heading]],
	}]);


	for (const client of wss.clients) {
		if (client.readyState === client.OPEN) {
			client.send(payload);
		}
	}
}, telemetryIntervalMs);

// Handle WebSocket connections
wss.on('connection', (ws, req) => {
	const origin = req.headers.origin;
	if (!origin || !origins.has(origin)) {
		console.log('Connection from disallowed origin:', origin);
		ws.close(1008, 'Origin not allowed');
		return;
	}

	ws.on('message', (raw) => {
		try {
			const msg = JSON.parse(raw.toString());
			// Two-way C2 command: toggle simulated packet loss from the React HUD
			if (msg.type === 'SET_DEGRADED') {
				const degraded = Boolean(msg.value);
				fleet.forEach((drone, index) => {
					drone.isStale = degraded && index % 7 === 0;
				});
			}
		} catch {
			// Ignore malformed client frames
		}
	});

	ws.on('close', () => {
		console.log('Client disconnected');
	});

	ws.on('error', (err) => {
		console.error('WebSocket error:', err);
	});
});

serverInstance.listen(port, host);
