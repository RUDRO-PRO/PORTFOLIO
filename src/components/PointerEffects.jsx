import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { cursorLabels } from '../data/portfolioConfig';

const finePointer = '(hover: hover) and (pointer: fine)';
const pageKeys = { '/': 'hero', '/about': 'about', '/work': 'work', '/hackathons': 'hackathons' };

function labelAt(target, y, pathname) {
  let section = target?.closest('[data-cursor]');
  // The home sections have wide gutters. Track their vertical extent there too.
  if (!section && pathname === '/') {
    section = document.elementFromPoint(innerWidth / 2, y)?.closest('[data-cursor]');
  }
  return cursorLabels[section?.dataset.cursor || pageKeys[pathname]] || cursorLabels.default;
}

// Integrate the spring only while it moves. Independent translate keeps GSAP transforms intact.
function createMagnet() {
  let node, frame, previous;
  let x = 0, y = 0, vx = 0, vy = 0, tx = 0, ty = 0;

  function reset() {
    cancelAnimationFrame(frame);
    node?.style.removeProperty('translate');
    node = frame = previous = null;
    x = y = vx = vy = tx = ty = 0;
  }

  function step(time) {
    const dt = Math.min((time - (previous || time - 16)) / 1000, .03);
    previous = time;
    const damping = Math.exp(-22 * dt);
    vx = (vx + (tx - x) * 460 * dt) * damping;
    vy = (vy + (ty - y) * 460 * dt) * damping;
    x += vx * dt;
    y += vy * dt;
    node.style.translate = x + 'px ' + y + 'px';
    if (Math.abs(x - tx) + Math.abs(y - ty) + Math.abs(vx) + Math.abs(vy) < .05) {
      frame = previous = null;
      if (!tx && !ty) reset();
    } else frame = requestAnimationFrame(step);
  }

  function aim(next, px, py) {
    if (next && next !== node) {
      reset();
      node = next;
    }
    if (!node) return;
    if (next) {
      const b = node.getBoundingClientRect();
      tx = Math.max(-6, Math.min(6, (px - b.left + x - b.width / 2) * .16));
      ty = Math.max(-4, Math.min(4, (py - b.top + y - b.height / 2) * .16));
    } else tx = ty = 0;
    if (!frame) frame = requestAnimationFrame(step);
  }
  return { aim, reset };
}

export default function PointerEffects({ paused }) {
  const { pathname } = useLocation();
  const tag = useRef(null);
  const spark = useRef(null);
  const position = useRef(null);

  useEffect(() => {
    const pointer = matchMedia(finePointer);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const label = tag.current;
    const ripple = spark.current;
    let frame = 0;
    const magnet = createMagnet();
    let light = null;
    let width = 0;

    function highlight(next, x, y) {
      if (light !== next) {
        light?.classList.remove('is-lit');
        light = next;
        light?.classList.add('is-lit');
      }
      if (!light) return;
      const bounds = light.getBoundingClientRect();
      light.style.setProperty('--light-x', (x - bounds.left) + 'px');
      light.style.setProperty('--light-y', (y - bounds.top) + 'px');
    }

    function update() {
      frame = 0;
      if (!position.current || !pointer.matches) return;
      const { x, y } = position.current;
      const target = document.elementFromPoint(x, y);
      const text = labelAt(target, y, pathname);
      const animate = !paused && !reduced.matches;
      if (label.textContent !== text || !width) {
        const changed = label.textContent !== text;
        label.textContent = text;
        width = label.offsetWidth;
        if (animate && changed) {
          label.getAnimations().forEach(a => a.cancel());
          label.animate([{ opacity: 0, translate: '0 5px' }, { opacity: 1, translate: '0 0' }],
            { duration: 170, easing: 'ease-out' });
        }
      }
      const left = x + width + 40 < innerWidth ? x + 32 : x - width - 12;
      const top = y + 50 < innerHeight ? y + 14 : y - 38;
      label.style.transform = 'translate3d(' + left + 'px,' + top + 'px,0)';
      label.style.visibility = 'visible';

      if (animate) {
        magnet.aim(target?.closest('.button.primary, .dock-item, .skill-pills > span'), x, y);
      }
      const card = animate && target?.closest('.project-card, .event-card, .skill-group, .about-bento-card, .profile-card');
      highlight(card ? card.querySelector('.card-light') : null, x, y);
    }

    function schedule() {
      if (position.current && !frame) frame = requestAnimationFrame(update);
    }
    function move(event) {
      if (!pointer.matches) return;
      if (event.pointerType === 'touch') return hide();
      position.current = { x: event.clientX, y: event.clientY };
      schedule();
    }
    function burst(event) {
      if (!pointer.matches || event.button !== 0 || event.pointerType === 'touch' || paused || reduced.matches) return;
      ripple.style.left = event.clientX + 'px';
      ripple.style.top = event.clientY + 'px';
      ripple.getAnimations().forEach(a => a.cancel());
      ripple.animate([{ opacity: 1, transform: 'scale(.18)' }, { opacity: 0, transform: 'scale(1)' }],
        { duration: 300, easing: 'ease-out' });
    }
    function hide() {
      cancelAnimationFrame(frame);
      frame = 0;
      magnet.reset();
      position.current = null;
      label.style.visibility = 'hidden';
      highlight(null);
    }
    function sync() {
      magnet.reset();
      for (const node of [label, ripple]) node.getAnimations().forEach(a => a.cancel());
      if (pointer.matches) schedule();
      else hide();
    }

    pointer.addEventListener('change', sync);
    reduced.addEventListener('change', sync);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', burst, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('blur', hide);
    document.addEventListener('pointerleave', hide);
    sync();
    return () => {
      cancelAnimationFrame(frame);
      magnet.reset();
      highlight(null);
      pointer.removeEventListener('change', sync);
      reduced.removeEventListener('change', sync);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', burst);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('blur', hide);
      document.removeEventListener('pointerleave', hide);
    };
  }, [pathname, paused]);

  return (
    <>
      <span className="cursor-tag" ref={tag} aria-hidden="true" />
      <span className="sword-spark" ref={spark} aria-hidden="true" />
    </>
  );
}
