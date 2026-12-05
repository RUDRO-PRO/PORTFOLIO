import React, { useEffect, useRef } from 'react';
import landDots from '../data/landDots.json';
import { KOLKATA, spherePoint, rotatePoint, clampTilt } from '../globeMath';

export default function RotatingGlobe() {
  const canvasRef = useRef(null);
  const drag = useRef({ active: false, x: 0, y: 0, dx: 0, dy: 0, vx: 0, vy: 0, moved: 0, time: 0 });

  const release = e => {
    const state = drag.current;
    if (!state.active || e.pointerId !== state.pointerId) return;
    state.active = false;
    if (e.type === 'pointercancel' || performance.now() - state.time > 120) {
      state.vx = 0;
      state.vy = 0;
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { alpha: true });
    if (!ctx) return;

    const W = 540, H = 490;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    // Pre-bake static dark sphere + atmosphere glow once onto an offscreen canvas
    const backdrop = document.createElement('canvas');
    backdrop.width = W * dpr;
    backdrop.height = H * dpr;
    const bctx = backdrop.getContext('2d');
    if (bctx) {
      bctx.scale(dpr, dpr);
      const glow = bctx.createRadialGradient(W / 2, H / 2, 155, W / 2, H / 2, 208);
      glow.addColorStop(0, '#21416a00');
      glow.addColorStop(0.48, '#3769b833');
      glow.addColorStop(1, '#18335b00');
      bctx.fillStyle = glow;
      bctx.fillRect(0, 0, W, H);
      bctx.beginPath();
      bctx.arc(W / 2, H / 2, 175, 0, Math.PI * 2);
      bctx.fillStyle = '#080d17';
      bctx.fill();
      bctx.strokeStyle = '#7ca6df33';
      bctx.lineWidth = 0.7;
      bctx.stroke();
    }

    // Reduce particle & graticule density on small screens for 60fps mobile rendering
    const isSmallScreen = window.innerWidth <= 640;
    const dotStep = isSmallScreen ? 2 : 1;
    const points = [];
    for (let i = 0; i < landDots.length; i += dotStep) {
      const [lat, lon] = landDots[i];
      points.push(spherePoint(lat, lon));
    }

    const latStep = isSmallScreen ? 30 : 15;
    const lonStep = isSmallScreen ? 30 : 15;
    const segStep = isSmallScreen ? 6 : 2;
    const grid = [];
    for (let lat = -75; lat <= 75; lat += latStep) {
      const ring = [];
      for (let lon = -180; lon <= 180; lon += segStep) ring.push(spherePoint(lat, lon));
      grid.push(ring);
    }
    for (let lon = -180; lon < 180; lon += lonStep) {
      const meridian = [];
      for (let lat = -90; lat <= 90; lat += segStep) meridian.push(spherePoint(lat, lon));
      grid.push(meridian);
    }

    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const homeAngle = -KOLKATA.lon * Math.PI / 180;
    const homeTilt = KOLKATA.lat * Math.PI / 180;
    const city = spherePoint(KOLKATA.lat, KOLKATA.lon);
    let frame = null, angle = homeAngle, tilt = homeTilt, last = 0, visible = true, dirty = true, returning = false;
    let pulse = 0;

    const project = point => {
      const v = rotatePoint(point, angle, tilt);
      return { x: W / 2 + 175 * v.x, y: H / 2 - 175 * v.y, z: v.z };
    };

    const schedule = () => {
      if (frame === null && visible && !document.hidden) {
        last = 0;
        frame = requestAnimationFrame(draw);
      }
    };

    const draw = (time) => {
      frame = null;
      if (!visible || document.hidden) return;

      const delta = last ? Math.min(time - last, 50) : 16.67;
      last = time;
      const motionPaused = document.documentElement.classList.contains('motion-paused');
      const staticMode = media.matches || motionPaused;

      if (!staticMode) {
        pulse = (pulse + delta * 0.003) % (Math.PI * 2);
      }

      const state = drag.current;
      if (state.home) {
        returning = true;
        state.home = false;
        state.dx = state.dy = state.vx = state.vy = 0;
        dirty = true;
      }

      const manual = state.dx !== 0 || state.dy !== 0;
      if (manual || state.active) returning = false;

      if (returning) {
        const distance = Math.atan2(Math.sin(homeAngle - angle), Math.cos(homeAngle - angle));
        const blend = staticMode ? 1 : 1 - Math.exp(-delta / 140);
        angle += distance * blend;
        tilt += (homeTilt - tilt) * blend;
        dirty = true;
        if (Math.abs(distance) + Math.abs(homeTilt - tilt) < 0.002 || blend === 1) {
          angle = homeAngle;
          tilt = homeTilt;
          returning = false;
        }
      }

      if (!dirty && !manual && staticMode) {
        return;
      }
      dirty = false;

      angle += state.dx;
      tilt = clampTilt(tilt + state.dy);
      state.dx = 0;
      state.dy = 0;

      if (!state.active && !returning) {
        if (staticMode) {
          state.vx = 0;
          state.vy = 0;
        } else {
          const step = delta / 16.667;
          const isMobileGlobe = window.innerWidth < 768;
          const damping = isMobileGlobe ? 0.945 : 0.92;
          const spinSpeed = isMobileGlobe ? 0.00012 : 0.00007;
          angle += state.vx * step;
          tilt = clampTilt(tilt + state.vy * step);
          state.vx *= Math.pow(damping, step);
          state.vy *= Math.pow(damping, step);
          if (Math.abs(state.vx) + Math.abs(state.vy) < 0.001) {
            angle += delta * spinSpeed;
          }
        }
      }

      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(backdrop, 0, 0, W, H);

      ctx.strokeStyle = '#6b8eb526';
      ctx.lineWidth = 0.5;
      for (let g = 0; g < grid.length; g++) {
        const line = grid[g];
        ctx.beginPath();
        let started = false;
        for (let j = 0; j < line.length; j++) {
          const v = project(line[j]);
          if (v.z < 0) { started = false; continue; }
          if (started) ctx.lineTo(v.x, v.y);
          else { ctx.moveTo(v.x, v.y); started = true; }
        }
        ctx.stroke();
      }

      for (let i = 0; i < points.length; i++) {
        const v = project(points[i]);
        if (v.z < 0) continue;
        const alpha = 0.25 + v.z * 0.65;
        const radius = (isSmallScreen ? 0.85 : 0.65) + v.z * 0.55;
        ctx.beginPath();
        ctx.arc(v.x, v.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(195,217,244,${alpha})`;
        ctx.fill();
      }

      const kol = project(city);
      if (kol.z > 0.05) {
        const pulseFactor = 0.65 + 0.35 * Math.sin(pulse);
        const ringR = 10 + 6 * pulseFactor;
        ctx.beginPath();
        ctx.arc(kol.x, kol.y, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,87,34,${0.35 * pulseFactor})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(kol.x, kol.y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ff5722';
        ctx.fill();

        ctx.font = '600 13px "DM Sans", sans-serif';
        const labelX = kol.x > W - 125 ? kol.x - 91 : kol.x + 13;
        ctx.fillStyle = '#080d17e8';
        ctx.fillRect(labelX - 5, kol.y - 26, 77, 27);
        ctx.fillStyle = '#f8fafc';
        ctx.fillText('Kolkata', labelX + 3, kol.y - 8);
      }

      if (!staticMode || state.active || returning) {
        frame = requestAnimationFrame(draw);
      }
    };

    const obs = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        dirty = true;
        schedule();
      } else if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
    }, { rootMargin: '120px' });
    obs.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) {
        if (frame !== null) {
          cancelAnimationFrame(frame);
          frame = null;
        }
      } else if (visible) {
        dirty = true;
        schedule();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    // Wake loop when user interacts in static mode
    const wake = () => { dirty = true; schedule(); };
    canvas.addEventListener('pointerdown', wake, { passive: true });
    canvas.addEventListener('keydown', wake);

    // Watch class changes on <html> for motion-paused toggle
    const mutObs = new MutationObserver(() => { dirty = true; schedule(); });
    mutObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    schedule();

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      obs.disconnect();
      mutObs.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointerdown', wake);
      canvas.removeEventListener('keydown', wake);
    };
  }, []);

  return (
    <div className="globe-wrap" role="group" aria-label="Interactive globe: Kolkata, West Bengal">
      <svg className="orbital-dial" viewBox="0 0 540 490" aria-hidden="true">
        <defs>
          <path id="degree-ring" d="M270,22a223,223 0 1,1 -1,0" />
        </defs>
        <g className="dial-spin">
          <circle cx="270" cy="245" r="223" fill="none" stroke="#484850" strokeDasharray="1 9" strokeWidth="0.8" />
          <text fill="#666" fontSize="10" letterSpacing="9">
            <textPath href="#degree-ring">000 · 030 · 060 · 090 · 120 · 150 · 180 · 210 · 240 · 270 · 300 · 330 ·</textPath>
          </text>
        </g>
        <g className="ring-spin">
          <ellipse cx="270" cy="245" rx="258" ry="90" fill="none" stroke="#4a3f4f" strokeWidth="0.8" />
          <circle cx="528" cy="245" r="3.5" fill="#ff5722" opacity="0.9" />
        </g>
        <circle cx="270" cy="245" r="204" fill="none" stroke="#252529" strokeWidth="0.7" />
        <line x1="270" y1="41" x2="270" y2="449" stroke="#333" strokeWidth="0.5" strokeDasharray="2 8" />
        <line x1="66" y1="245" x2="474" y2="245" stroke="#333" strokeWidth="0.5" strokeDasharray="2 8" />
      </svg>
      <canvas
        ref={canvasRef}
        className="earth-canvas"
        width="540"
        height="490"
        tabIndex="0"
        role="img"
        aria-label="Interactive world globe with Kolkata marked. Drag or use arrow keys to rotate. Press Home to return to Kolkata."
        onPointerDown={e => {
          if (e.button !== 0 || !e.isPrimary) return;
          const state = drag.current;
          Object.assign(state, { active: true, pointerId: e.pointerId, x: e.clientX, y: e.clientY, vx: 0, vy: 0, moved: 0, time: performance.now() });
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.focus({ preventScroll: true });
        }}
        onPointerMove={e => {
          const state = drag.current;
          if (!state.active || state.pointerId !== e.pointerId) return;
          const scale = 3.5 / e.currentTarget.getBoundingClientRect().width;
          const now = performance.now();
          const dt = Math.max(now - state.time, 8);
          const dx = (e.clientX - state.x) * scale;
          const dy = (e.clientY - state.y) * scale;
          state.dx += dx;
          state.dy += dy;
          state.vx = dx * 16.667 / dt;
          state.vy = dy * 16.667 / dt;
          state.moved += Math.abs(e.clientX - state.x) + Math.abs(e.clientY - state.y);
          state.x = e.clientX;
          state.y = e.clientY;
          state.time = now;
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={() => { drag.current.active = false; }}
        onKeyDown={e => {
          if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(e.key)) return;
          e.preventDefault();
          const state = drag.current;
          state.vx = state.vy = 0;
          if (e.key === 'Home') state.home = true;
          if (e.key === 'ArrowLeft') state.dx -= 0.15;
          if (e.key === 'ArrowRight') state.dx += 0.15;
          if (e.key === 'ArrowUp') state.dy -= 0.15;
          if (e.key === 'ArrowDown') state.dy += 0.15;
        }}
      />
      <div className="globe-caption">
        Kolkata · West Bengal, India
        <small>22.57° N · 88.36° E · Drag or use arrow keys</small>
        <button className="globe-reset" type="button" onClick={() => { drag.current.home = true; }}>
          Locate Kolkata
        </button>
      </div>
    </div>
  );
}
