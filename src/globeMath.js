export const KOLKATA = { lat: 22.5726, lon: 88.3639 };
const RAD = Math.PI / 180;

export function spherePoint(lat, lon) {
  return { x: Math.cos(lat * RAD) * Math.sin(lon * RAD), y: Math.sin(lat * RAD), z: Math.cos(lat * RAD) * Math.cos(lon * RAD) };
}

// Rotate both coastlines and the city through the same orthographic projection.
export function rotatePoint(point, longitude, tilt) {
  const x = point.x * Math.cos(longitude) + point.z * Math.sin(longitude);
  const z = point.z * Math.cos(longitude) - point.x * Math.sin(longitude);
  return { x, y: point.y * Math.cos(tilt) - z * Math.sin(tilt), z: point.y * Math.sin(tilt) + z * Math.cos(tilt) };
}

export function clampTilt(tilt) {
  return Math.max(-1.2, Math.min(1.2, tilt));
}
