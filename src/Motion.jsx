import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { cursorLabels } from './data/portfolioConfig';

gsap.registerPlugin(ScrollTrigger);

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

// Global Lenis smooth scroll + GSAP ScrollTrigger sync + cursor follower + section reveals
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

  // ── Lenis Smooth Scroll + GSAP Ticker Sync (app root) ─────────────────────
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    if (paused || reduced.matches) {
      window.__lenis = null;
      return;
    }

    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
    });
    window.__lenis = lenis;

    lenis.on('scroll', ScrollTrigger.update);
    const onTick = time => lenis.raf(time * 1000);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    // Smoothly intercept same-page #hash clicks with Lenis
    const onAnchorClick = e => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute('href').slice(1);
      const target = id ? document.getElementById(id) : null;
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: -20 });
      }
    };
    document.addEventListener('click', onAnchorClick);

    return () => {
      document.removeEventListener('click', onAnchorClick);
      gsap.ticker.remove(onTick);
      lenis.destroy();
      if (window.__lenis === lenis) window.__lenis = null;
    };
  }, [paused]);

  // ── GSAP ScrollTrigger Staggered Reveals + Cursor Follower ────────────────
  useEffect(() => {
    document.documentElement.classList.add('page-loaded');
    document.documentElement.classList.toggle('home-route', pathname === '/');
    document.documentElement.classList.toggle('motion-paused', paused);

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const touch = matchMedia('(hover: none), (pointer: coarse)');
    const animated = new WeakSet();
    const gsapCtx = gsap.context(() => {});

    const cardSelector = '.timeline-row,.skill-group,.project-card,.event-card,.about-bento article';
    const headerSelector = '.section-heading,.tree-root,.footer-copy';

    const bindReveals = () => {
      const staticMode = paused || reduced.matches;
      const targets = [
        ...document.querySelectorAll(cardSelector),
        ...document.querySelectorAll(headerSelector),
      ].filter(el => !animated.has(el));

      if (!targets.length) return;
      targets.forEach(el => animated.add(el));

      if (staticMode) {
        gsap.set(targets, { opacity: 1, y: 0, scale: 1 });
        return;
      }

      const cards = targets.filter(el => el.matches(cardSelector));
      const headers = targets.filter(el => el.matches(headerSelector));

      gsapCtx.add(() => {
        if (cards.length) {
          gsap.set(cards, { opacity: 0, y: 24, scale: 0.985 });
          ScrollTrigger.batch(cards, {
            start: 'top 88%',
            once: true,
            onEnter: batch =>
              gsap.to(batch, {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.55,
                ease: 'power3.out',
                stagger: 0.08,
                clearProps: 'transform,opacity',
              }),
          });
        }

        if (headers.length) {
          gsap.set(headers, { opacity: 0, y: 20 });
          ScrollTrigger.batch(headers, {
            start: 'top 90%',
            once: true,
            onEnter: batch =>
              gsap.to(batch, {
                opacity: 1,
                y: 0,
                duration: 0.5,
                ease: 'power3.out',
                stagger: 0.06,
                clearProps: 'transform,opacity',
              }),
          });
        }
      });

      ScrollTrigger.refresh();
    };

    bindReveals();
    const mainEl = document.querySelector('main');
    const changes = mainEl ? new MutationObserver(() => bindReveals()) : null;
    changes?.observe(mainEl, { childList: true, subtree: true });

    // Cursor follower pill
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
        (pathname === '/about'
          ? cursorLabels.about
          : pathname === '/work'
            ? cursorLabels.work
            : pathname === '/hackathons'
              ? cursorLabels.hackathons
              : SECTION_LABELS[active.current]) ||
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
      changes?.disconnect();
      gsapCtx.revert();
      cancelAnimationFrame(frame);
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
