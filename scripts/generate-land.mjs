// Rebuild from Natural Earth's public-domain ne_110m_land.geojson.
// node scripts/generate-land.mjs <downloaded GeoJSON path>
import fs from 'node:fs';
const source = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const polygons = source.features.flatMap(({ geometry }) => geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates);
function inside(x, y, ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
}
const points = [];
for (let lat = -85; lat <= 85; lat += 2) {
  const step = 2 / Math.cos(lat * Math.PI / 180);
  for (let lon = -180; lon < 180; lon += step) {
    if (polygons.some(rings => inside(lon, lat, rings[0]) && !rings.slice(1).some(ring => inside(lon, lat, ring)))) points.push([+lat.toFixed(3), +lon.toFixed(3)]);
  }
}
fs.writeFileSync(new URL('../src/data/landDots.json', import.meta.url), JSON.stringify(points));
console.log(`Generated ${points.length} land points from Natural Earth.`);
