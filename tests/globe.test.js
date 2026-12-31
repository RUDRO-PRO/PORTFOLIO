import test from 'node:test';
import assert from 'node:assert/strict';
import { KOLKATA, spherePoint, rotatePoint, clampTilt } from '../src/globeMath.js';
import { projects, events, profile } from '../src/data/portfolioConfig.js';
import fs from 'node:fs';

test('Kolkata centers on the front hemisphere in the home view', () => {
  const city = spherePoint(KOLKATA.lat, KOLKATA.lon);
  const view = rotatePoint(city, -KOLKATA.lon * Math.PI / 180, KOLKATA.lat * Math.PI / 180);
  assert.ok(Math.abs(view.x) < 1e-10 && Math.abs(view.y) < 1e-10);
  assert.ok(view.z > .99999);
});

test('rotation preserves a spherical surface and hides the opposite hemisphere', () => {
  for (let lat = -90; lat <= 90; lat += 15) {
    for (let lon = -180; lon <= 180; lon += 15) {
      const p = rotatePoint(spherePoint(lat, lon), 2.3, .7);
      assert.ok(Math.abs(p.x*p.x + p.y*p.y + p.z*p.z - 1) < 1e-10);
    }
  }
  assert.ok(rotatePoint(spherePoint(0, 0), Math.PI, 0).z < 0);
  assert.equal(clampTilt(100), 1.2);
  assert.equal(clampTilt(-100), -1.2);
});

test('curated projects retain their exact order and approved live demos', () => {
  assert.deepEqual(projects.map(p => p.id), ['reconnect', 'hackmate']);
  assert.deepEqual(projects.filter(p => p.url).map(p => p.url), [
    'https://reconnect-network.vercel.app/', 'https://hackmate-tech.vercel.app',
  ]);
});

test('hackathon cards include both AKI HACKS photos', () => {
  assert.match(events.find(e => e.id === 'hacknex').detail, /36-hour hackathon/);
  const aki = events.find(e => e.id === 'hacktoberfest');
  assert.equal(aki.title, 'AKI HACKS (MLH Hacktoberfest)');
  assert.match(aki.subtitle, /11 Sector 4/);
  assert.equal(aki.badge, 'Hacker Boy');
  assert.equal(aki.photos.length, 2);
});

test('project thumbnails, portraits, resume, and every configured event photo exist', () => {
  for (const path of [profile.heroImage, profile.aboutImage, profile.resume, ...projects.map(p => p.image), ...events.flatMap(e => e.photos.map(photo => photo.src))]) {
    assert.ok(fs.existsSync(new URL(`../public${path}`, import.meta.url)), path);
  }
});

test('event previews have intrinsic dimensions and valid focal points', () => {
  for (const photo of events.flatMap(event => event.photos)) {
    assert.ok(photo.width > 0 && photo.height > 0, photo.src);
    const position = /^(?:100|\d{1,2})% (?:100|\d{1,2})%$/;
    assert.match(photo.objectPosition, position);
    if (photo.mobileObjectPosition) assert.match(photo.mobileObjectPosition, position);
  }
});

test('land dots include India and exclude open Indian Ocean', () => {
  const land = JSON.parse(fs.readFileSync(new URL('../src/data/landDots.json', import.meta.url)));
  assert.ok(land.some(([lat, lon]) => Math.abs(lat-23)<2 && Math.abs(lon-80)<2));
  assert.ok(!land.some(([lat, lon]) => Math.abs(lat+30)<2 && Math.abs(lon-80)<2));
});
