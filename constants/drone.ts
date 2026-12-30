// --- 20Hz UAV Fleet Telemetry Simulator ---
const FLEET_SIZE = 200;

// Tactical bounding box around Greater Toronto Area
const BOUNDS = {
  minLon: -80.16,
  maxLon: -78.32,
  minLat: 43.29,
  maxLat: 44.52,
};

interface ServerDrone {
	id: string;
	lon: number;
	lat: number;
	alt: number;
	vLon: number;
	vLat: number;
	isStale: boolean;
}

// --- Telemetry point structure for individual UAVs ---
interface TelemetryPoint {
  id: string;
  lon: number;
  lat: number;
  alt: number;
  lastSeen: number;
  heading: number;
}

const fleet: ServerDrone[] = Array.from({ length: FLEET_SIZE }, (_, i) => {
	const lonRatio = ((i * 73) % 100) / 100;
	const latRatio = ((i * 137) % 100) / 100;
	const angle = (i * 2.39996) % (Math.PI * 2);
	const speed = 0.0004 + (i % 5) * 0.0001;

	return {
		id: `UAV-${String(i + 1).padStart(3, '0')}`,
		lon: BOUNDS.minLon + lonRatio * (BOUNDS.maxLon - BOUNDS.minLon),
		lat: BOUNDS.minLat + latRatio * (BOUNDS.maxLat - BOUNDS.minLat),
		alt: 150 + (i % 10) * 45,
		vLon: Math.cos(angle) * speed,
		vLat: Math.sin(angle) * speed,
		isStale: false,
	};
});

// single drone
const vLat = 0.01;
const vLon = 0.02;

const airplane: TelemetryPoint = {
  id: "UAV-01",
  lon: -79.3832, // Toronto
  lat: 43.6532,
  alt: 300,
  lastSeen: 0,
  heading: 0,
};

const telemetryHertz = 50;
const telemetryIntervalMs = 1000 / telemetryHertz;

export { FLEET_SIZE, BOUNDS, fleet, airplane, vLat, vLon, telemetryIntervalMs };