import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { cursorLabels } from './data/portfolioConfig';

// ─── Section → cursor label map ───────────────────────────────────────────────
const SECTION_LABELS = {
  home:        cursorLabels.hero,
  about:       cursorLabels.about,
  experience:  cursorLabels.experience,
  hackathons:  cursorLabels.hackathons,
  skills:      cursorLabels.skills,
  work:        cursorLabels.work,
  contact:     cursorLabels.contact,
};

function getSectionLabel(el) {
  if (!el || typeof el.closest !== 'function') return null;
  if (el.closest('.event-card'))   return cursorLabels.event;
  if (el.closest('.project-card')) return cursorLabels.project;
  let node = el;
  while (node && node !== document.body) {
    const id = node.id;
    if (id && SECTION_LABELS[id]) return SECTION_LABELS[id];
    node = node.parentElement;
  }
  return null;
}

// ─── Scroll-based active section tracker ─────────────────────────────────────
function useActiveSection() {
  const [active, setActive] = useState('home');
  const { pathname } = useLocation();
  useEffect(() => {
    const ids = ['home', 'about', 'experience', 'hackathons', 'skills', 'work', 'contact'];
    const els = ids.map(id => document.getElementById(id)).filter(Boolean);
    const obs = new IntersectionObserver(
      entries => { entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }); },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    els.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, [pathname]);
  return active;
}

// Text-only pointer follower. Native system cursor is unchanged.
export function MotionLayer() {
  const pill = useRef(null);
  const { pathname } = useLocation();
  const [paused, setPaused] = useState(false);
  const activeSection = useActiveSection();
  const active = useRef(activeSection);
  const cachedWidth = useRef(180);
  const lastText = useRef('');

  useEffect(() => {
    active.current = activeSection;
    const label = SECTION_LABELS[activeSection] || cursorLabels.default;
    if (pill.current && label !== lastText.current) {
      pill.current.textContent = label;
      lastText.current = label;
      cachedWidth.current = pill.current.offsetWidth || 180;
    }
  }, [activeSection]);

  useEffect(() => {
    document.documentElement.classList.add('page-loaded');
    document.documentElement.classList.toggle('home-route', pathname === '/');
    document.documentElement.classList.toggle('motion-paused', paused);

    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });

    const selector = '.section-heading,.timeline-row,.project-card,.event-card,.skill-group,.about-bento article,.tree-root,.footer-copy';
    const seen = new WeakSet();
    const observeNew = () => document.querySelectorAll(selector).forEach(el => {
      if (seen.has(el)) return;
      seen.add(el);
      const siblings = [...el.parentElement.children].filter(node => node.matches(selector));
      el.style.setProperty('--reveal-delay', `${Math.min(siblings.indexOf(el) * 55, 165)}ms`);
      el.classList.add('reveal');
      observer.observe(el);
    });
    observeNew();
    const mainEl = document.querySelector('main');
    const changes = mainEl ? new MutationObserver(observeNew) : null;
    changes?.observe(mainEl, { childList: true, subtree: true });

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const touch = matchMedia('(hover: none), (pointer: coarse)');

    // Opposing scroll parallax on hero typography behind the dispersing portrait
    let parallaxFrame = null;
    const updateParallax = () => {
      parallaxFrame = null;
      if (pathname !== '/' || paused || reduced.matches) {
        document.documentElement.style.setProperty('--hero-parallax', '0px');
        return;
      }
      const offset = Math.max(0, Math.min(68, window.scrollY * 0.13));
      document.documentElement.style.setProperty('--hero-parallax', `${offset.toFixed(1)}px`);
    };
    const onScrollParallax = () => {
      if (parallaxFrame === null) parallaxFrame = requestAnimationFrame(updateParallax);
    };
    updateParallax();
    window.addEventListener('scroll', onScrollParallax, { passive: true });
    let frame, x = 0, y = 0, tx = 0, ty = 0, visible = false, lastTick = 0;

    const hide = () => {
      visible = false;
      cancelAnimationFrame(frame);
      frame = undefined;
      if (pill.current) pill.current.style.opacity = '0';
    };

    const allowed = () => !paused && !reduced.matches && !touch.matches;

    const move = e => {
      if (!allowed() || e.pointerType === 'touch' || !pill.current) return;
      const nextLabel =
        getSectionLabel(e.target) ||
        (pathname === '/about' ? cursorLabels.about : pathname === '/work' ? cursorLabels.work : SECTION_LABELS[active.current]) ||
        cursorLabels.default;

      if (nextLabel !== lastText.current) {
        pill.current.textContent = nextLabel;
        lastText.current = nextLabel;
        cachedWidth.current = pill.current.offsetWidth || 180;
      }

      tx = Math.max(8, Math.min(e.clientX + 20, window.innerWidth - cachedWidth.current - 12));
      ty = Math.max(8, Math.min(e.clientY + 24, window.innerHeight - 50));

      if (!visible) {
        x = tx;
        y = ty;
        visible = true;
        pill.current.style.opacity = '1';
      }
      if (frame === undefined) frame = requestAnimationFrame(tick);
    };

    const tick = time => {
      frame = undefined;
      if (document.hidden) return;
      const dt = lastTick ? Math.min(time - lastTick, 40) : 16.67;
      lastTick = time;
      const blend = 1 - Math.exp(-dt / 65);
      x += (tx - x) * blend;
      y += (ty - y) * blend;
      if (pill.current) pill.current.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (visible && Math.abs(tx - x) + Math.abs(ty - y) > 0.1) {
        frame = requestAnimationFrame(tick);
      }
    };

    const restart = () => { hide(); lastTick = 0; };
    restart();
    reduced.addEventListener('change', restart);
    touch.addEventListener('change', restart);
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);

    return () => {
      observer.disconnect();
      changes?.disconnect();
      cancelAnimationFrame(frame);
      if (parallaxFrame !== null) cancelAnimationFrame(parallaxFrame);
      window.removeEventListener('scroll', onScrollParallax);
      reduced.removeEventListener('change', restart);
      touch.removeEventListener('change', restart);
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
    };
  }, [pathname, paused]);

  return (
    <>
      <div className="cosmic-dust" aria-hidden="true" />
      <div ref={pill} className="live-cursor" aria-hidden="true" />
      <button
        className="motion-control"
        type="button"
        onClick={() => setPaused(!paused)}
        aria-pressed={paused}
        title={paused ? 'Resume animations' : 'Pause animations'}
      >
        {paused ? '▶ Motion' : 'Ⅱ Motion'}
      </button>
    </>
  );
}
