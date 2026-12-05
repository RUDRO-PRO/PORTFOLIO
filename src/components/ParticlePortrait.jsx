import React, { useEffect, useRef } from 'react';

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Hybrid high-fidelity portrait with scroll-exclusively driven fine particle dispersion.
 * - At scrollY === 0: displays the sharp, solid portrait cutout with a subtle, fine
 *   halftone highlight texture (zero blockiness, zero polka-dots on dark t-shirt).
 * - Scrolling down (0 -> ~400px): smoothly crossfades into a high-density fine particle
 *   canvas (1.5px-2.5px particles sampled from true RGB + luminance) that scatters outward
 *   with organic radial velocity and dissolves cleanly into the dark canvas.
 * - Scrolling back up: smoothly lerps particles back to origin and restores the crisp portrait.
 * - Zero mouse-hover distortion; pauses its single rAF loop when settled or offscreen.
 */
export default function ParticlePortrait({ src, alt, width = 903, height = 1120 }) {
  const wrapRef = useRef(null);
  const imgRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const imgEl = imgRef.current;
    const host = wrapRef.current;
    const ctx = canvas?.getContext('2d', { alpha: true });
    if (!canvas || !imgEl || !host || !ctx) return;

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) {
      imgEl.style.opacity = '1';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let cancelled = false;
    let frame = null;

    const isSmall = window.innerWidth <= 640;
    const W = isSmall ? 340 : 460;
    const H = Math.round(W * (height / width));
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    // Pre-rendered subtle resting halftone highlight shimmer canvas (scrollY === 0)
    const restCache = document.createElement('canvas');
    restCache.width = W * dpr;
    restCache.height = H * dpr;
    const restCtx = restCache.getContext('2d');
    if (restCtx) restCtx.scale(dpr, dpr);

    let buckets = [];
    let ready = false;
    let visible = true;

    const SCROLL_RANGE = 400;
    const getScrollTarget = () => Math.max(0, Math.min(1, window.scrollY / SCROLL_RANGE));

    let targetScroll = getScrollTarget();
    let currentScroll = targetScroll;
    let lastTime = 0;

    const applyStates = () => {
      if (!imgEl) return;

      // Crossfade crisp solid portrait out between progress 0.04 and 0.34
      const imgFade = 1 - smoothstep(0.04, 0.34, currentScroll);
      imgEl.style.opacity = imgFade.toFixed(3);

      ctx.clearRect(0, 0, W, H);

      // Resting state (scrollY === 0): crisp portrait + whisper-fine halftone highlight texture
      if (currentScroll <= 0.002) {
        if (restCtx) {
          ctx.drawImage(restCache, 0, 0, W, H);
        }
        return;
      }

      // Fully dispersed past 400px scroll
      if (currentScroll >= 0.995) {
        return;
      }

      // Ramp particle layer from subtle highlight sheen (0.14) up to full density (1.0) during handoff,
      // then dissolve smoothly out toward progress = 1.0
      const rampIn = 0.14 + 0.86 * smoothstep(0.0, 0.22, currentScroll);
      const dissolveOut = 1 - Math.pow(smoothstep(0.28, 1.0, currentScroll), 1.25);
      const globalAlpha = Math.max(0, rampIn * dissolveOut);
      if (globalAlpha <= 0.01) return;

      const scatterEase = Math.pow(smoothstep(0.02, 1.0, currentScroll), 1.12);
      const travel = scatterEase * (isSmall ? 115 : 170);
      const radiusShrink = Math.max(0.25, 1 - scatterEase * 0.65);

      ctx.save();
      ctx.globalAlpha = globalAlpha;

      for (let b = 0; b < buckets.length; b++) {
        const bucket = buckets[b];
        const pts = bucket.pts;
        ctx.beginPath();
        ctx.fillStyle = bucket.fill;

        for (let i = 0; i < pts.length; i++) {
          const d = pts[i];
          const localScale = Math.max(0, 1 - scatterEase * d.fadeSpeed);
          if (localScale <= 0.05) continue;

          const x = d.x + d.vx * travel;
          const y = d.y + d.vy * travel;
          const r = d.r * radiusShrink * (0.45 + 0.55 * localScale);
          if (r < 0.25) continue;

          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      ctx.restore();
    };

    const drawFrame = (time) => {
      frame = null;
      if (cancelled || !ready || !visible || document.hidden) return;

      const dt = lastTime ? Math.min(time - lastTime, 40) : 16.67;
      lastTime = time;

      const paused = document.documentElement.classList.contains('motion-paused');
      if (paused) {
        currentScroll = targetScroll;
      } else {
        const blend = 1 - Math.exp(-dt / 60);
        currentScroll += (targetScroll - currentScroll) * blend;
        if (Math.abs(targetScroll - currentScroll) < 0.002) currentScroll = targetScroll;
      }

      applyStates();

      if (!paused && Math.abs(targetScroll - currentScroll) >= 0.002) {
        frame = requestAnimationFrame(drawFrame);
      }
    };

    const schedule = () => {
      if (frame === null && ready && visible && !document.hidden && !cancelled) {
        lastTime = 0;
        frame = requestAnimationFrame(drawFrame);
      }
    };

    const onScroll = () => {
      targetScroll = getScrollTarget();
      schedule();
    };

    // Tightly sample hero portrait onto offscreen canvas
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (cancelled) return;
      const off = document.createElement('canvas');
      off.width = W;
      off.height = H;
      const octx = off.getContext('2d', { willReadFrequently: true });
      if (!octx) return;

      octx.drawImage(img, 0, 0, W, H);
      const { data } = octx.getImageData(0, 0, W, H);

      // Fine particle grid (1.5px-2.5px particle diameter at 3.0px desktop / 3.8px mobile spacing)
      const step = isSmall ? 3.8 : 3.0;
      const cx = W * 0.5;
      const cy = H * 0.44;
      const bucketMap = new Map();
      const restHighlightPts = [];

      let row = 0;
      for (let y = 2; y < H - 2; y += step, row++) {
        const xOffset = (row % 2) * (step * 0.5);
        for (let x = 2 + xOffset; x < W - 2; x += step) {
          const px = Math.round(x);
          const py = Math.round(y);
          const idx = (py * W + px) * 4;
          const alpha = data[idx + 3];

          if (alpha < 20) continue;

          // Match smooth bottom torso fade into dark background
          const yRatio = py / H;
          if (yRatio >= 0.96) continue;
          const bottomFade = yRatio > 0.78 ? Math.max(0, 1 - (yRatio - 0.78) / 0.18) : 1;
          if (bottomFade <= 0.02) continue;

          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
          const edgeAlpha = alpha < 230 ? (alpha - 20) / 210 : 1;

          // Fine particle radii (0.75px..1.25px radius => 1.5px..2.5px diameter)
          const radius = 0.75 + Math.pow(lum, 0.85) * 0.50;
          const opacity = Math.min(1, (0.38 + lum * 0.62) * bottomFade * edgeAlpha);
          if (opacity < 0.06) continue;

          // Subtle resting halftone texture strictly on lit rim/highlights (skip dark t-shirt)
          if (lum > 0.46 && (row % 2 === 0) && Math.floor(x / step) % 2 === 0) {
            restHighlightPts.push({ x, y, r: 0.72 * bottomFade });
          }

          const qr = Math.min(255, Math.round(r / 28) * 28);
          const qg = Math.min(255, Math.round(g / 28) * 28);
          const qb = Math.min(255, Math.round(b / 28) * 28);
          const qa = Math.max(0.2, Math.min(1, Math.round(opacity * 5) / 5));

          const key = `${qr},${qg},${qb},${qa}`;
          let group = bucketMap.get(key);
          if (!group) {
            group = { fill: `rgba(${qr},${qg},${qb},${qa})`, pts: [] };
            bucketMap.set(key, group);
          }

          const hash = Math.sin(px * 12.9898 + py * 78.233) * 43758.5453;
          const rand1 = hash - Math.floor(hash);
          const hash2 = Math.sin(px * 39.346 + py * 11.135) * 24634.6345;
          const rand2 = hash2 - Math.floor(hash2);

          const baseAngle = Math.atan2(py - cy, px - cx) + (rand1 - 0.5) * 1.1;
          const speed = 0.4 + rand2 * 1.0;
          const vx = Math.cos(baseAngle) * speed;
          const vy = Math.sin(baseAngle) * speed - 0.25;
          const fadeSpeed = 0.6 + rand1 * 0.7;

          group.pts.push({ x, y, r: radius, vx, vy, fadeSpeed });
        }
      }

      buckets = Array.from(bucketMap.values());

      // Pre-render whisper-fine resting halftone highlight sheen
      if (restCtx && restHighlightPts.length) {
        restCtx.clearRect(0, 0, W, H);
        restCtx.beginPath();
        restCtx.fillStyle = 'rgba(255, 250, 244, 0.13)';
        for (let i = 0; i < restHighlightPts.length; i++) {
          const d = restHighlightPts[i];
          restCtx.moveTo(d.x + d.r, d.y);
          restCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        }
        restCtx.fill();
      }

      ready = true;
      targetScroll = getScrollTarget();
      currentScroll = targetScroll;
      applyStates();
    };
    img.src = src;

    const obs = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) schedule();
        else if (frame !== null) {
          cancelAnimationFrame(frame);
          frame = null;
        }
      },
      { rootMargin: '120px' }
    );
    obs.observe(host);

    const onVisibility = () => {
      if (document.hidden) {
        if (frame !== null) {
          cancelAnimationFrame(frame);
          frame = null;
        }
      } else if (visible) {
        schedule();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    const mutObs = new MutationObserver(() => schedule());
    mutObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    return () => {
      cancelled = true;
      if (frame !== null) cancelAnimationFrame(frame);
      obs.disconnect();
      mutObs.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [src, width, height]);

  return (
    <div ref={wrapRef} className="portrait-wrap hero-load-3">
      <img
        ref={imgRef}
        className="hero-portrait hero-portrait-fallback"
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="eager"
        decoding="async"
        fetchPriority="high"
      />
      <canvas ref={canvasRef} className="particle-portrait-canvas" aria-hidden="true" />
    </div>
  );
}
