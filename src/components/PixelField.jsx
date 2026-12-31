import React, { useEffect, useRef } from 'react';

// A static field at rest. One short-lived animation loop handles hover, waves and chips.
export default function PixelField({ stage, controls, enabled, theme }) {
  const canvas = useRef(null);
  const previous = useRef(theme);

  useEffect(() => {
    const host = stage.current;
    const surface = canvas.current;
    const ctx = surface.getContext('2d');
    if (!ctx) return;
    const style = getComputedStyle(host);
    const colors = ['--accent', '--top', '--low', '--side'].map(name => style.getPropertyValue(name));
    let w, h, spacing, frame = 0;
    let pointer = null;
    let wave = null;
    let chips = [];

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function draw(now) {
      frame = 0;
      ctx.clearRect(0, 0, w, h);
      const radius = wave ? (now - wave.start) / 700 * Math.hypot(w, h) * .68 : 0;
      if (wave && now - wave.start > 820) wave = null;
      const reach = spacing * 5;
      ctx.fillStyle = colors[0];
      for (let i = -Math.ceil(w / spacing / 2); i * spacing < w / 2; i++) {
        for (let j = -Math.ceil(h / spacing / 2); j * spacing < h / 2; j++) {
          const x = i * spacing, y = j * spacing;
          const seed = Math.abs(i * 43 + j * 89 + i * j * 13) % 47;
          const rest = seed < 3 ? .15 : seed < 12 ? .045 : 0;
          const glow = pointer ? Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / reach) : 0;
          const pulse = wave ? Math.max(0, 1 - Math.abs(Math.hypot(x, y) - radius) / (spacing * 2.8)) : 0;
          if (!rest && !glow && !pulse) continue;
          ctx.globalAlpha = rest + glow * glow * .46 + pulse * .42;
          ctx.fillRect(Math.round(w / 2 + x) + 1, Math.round(h / 2 + y) + 1, spacing - 2, spacing - 2);
        }
      }

      chips = chips.filter(chip => now - chip.start < 620);
      for (const chip of chips) {
        const t = (now - chip.start) / 620;
        const x = chip.x + chip.dx * t;
        const y = chip.y + chip.dy * t + 210 * t * t;
        ctx.globalAlpha = Math.min(1, (1 - t) * 3);
        ctx.fillStyle = colors[3];
        ctx.fillRect(x + 2, y + 3, chip.size, chip.size);
        ctx.fillStyle = chip.color;
        ctx.fillRect(x, y, chip.size, chip.size);
      }
      ctx.globalAlpha = 1;
      if (wave || chips.length) schedule();
    }

    function resize() {
      w = host.clientWidth;
      h = host.clientHeight;
      spacing = w < 600 ? 16 : 24;
      const dpr = Math.min(devicePixelRatio, 2);
      surface.width = w * dpr;
      surface.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      schedule();
    }

    function move(event) {
      if (event.pointerType === 'touch') return;
      const b = host.getBoundingClientRect();
      pointer = { x: event.clientX - b.left - w / 2, y: event.clientY - b.top - h / 2 };
      schedule();
    }
    function leave() {
      pointer = null;
      schedule();
    }

    controls.current = {
      burst(button) {
        if (!enabled) return;
        const b = button.getBoundingClientRect();
        const bounds = host.getBoundingClientRect();
        const x = b.left + b.width / 2 - bounds.left;
        const y = b.top + b.height * .27 - bounds.top;
        chips = chips.slice(-36);
        for (let i = 0; i < 12; i++) {
          chips.push({
            x, y, start: performance.now(), color: colors[i % 3],
            dx: (Math.random() - .5) * Math.min(420, w * .65),
            dy: -180 - Math.random() * 180, size: 4 + Math.random() * 6,
          });
        }
        schedule();
      },
    };
    if (enabled) {
      host.addEventListener('pointermove', move, { passive: true });
      host.addEventListener('pointerleave', leave);
      if (previous.current !== theme) wave = { start: performance.now() };
    }
    previous.current = theme;
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
    return () => {
      controls.current = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
    };
  }, [stage, controls, enabled, theme]);

  return <canvas className="pixel-field" ref={canvas} aria-hidden="true" />;
}
