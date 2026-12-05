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
    const observed = new WeakSet();
    const obs = new IntersectionObserver(
      entries => { entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }); },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    const observeIds = () => {
      ids.forEach(id => {
        const el = document.getElementById(id);
        if (el && !observed.has(el)) {
          observed.add(el);
          obs.observe(el);
        }
      });
    };
    observeIds();
    const mainEl = document.querySelector('main');
    const mut = mainEl ? new MutationObserver(observeIds) : null;
    if (mut && mainEl) mut.observe(mainEl, { childList: true, subtree: true });
    return () => {
      mut?.disconnect();
      obs.disconnect();
    };
  }, [pathname]);
  return active;
}

function isDesktopMotionViewport() {
  return window.innerWidth >= 768 && !matchMedia('(pointer: coarse)').matches;
}

// Module-level caches keep GSAP/Lenis instant on subsequent SPA route switches
let gsapBundlePromise = null;
let cachedGsapBundle = null;
let desktopMotionPromise = null;
let cachedLenisCtor = null;
let hasInitializedDesktopMotion = false;

function loadGsapBundle() {
  if (cachedGsapBundle) return Promise.resolve(cachedGsapBundle);
  if (!gsapBundlePromise) {
    gsapBundlePromise = Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(
      ([{ default: gsap }, { ScrollTrigger }]) => {
        gsap.registerPlugin(ScrollTrigger);
        cachedGsapBundle = { gsap, ScrollTrigger };
        hasInitializedDesktopMotion = true;
        return cachedGsapBundle;
      }
    );
  }
  return gsapBundlePromise;
}

function loadDesktopMotionBundle() {
  if (cachedGsapBundle && cachedLenisCtor) {
    return Promise.resolve({ ...cachedGsapBundle, Lenis: cachedLenisCtor });
  }
  if (!desktopMotionPromise) {
    desktopMotionPromise = Promise.all([loadGsapBundle(), import('lenis')]).then(
      ([gsapBundle, { default: Lenis }]) => {
        cachedLenisCtor = Lenis;
        hasInitializedDesktopMotion = true;
        return { ...gsapBundle, Lenis };
      }
    );
  }
  return desktopMotionPromise;
}

function scheduleAfterFirstPaint(cb) {
  if (hasInitializedDesktopMotion) {
    cb();
    return () => {};
  }
  let done = false;
  let idleId = 0;
  let timerId = 0;
  const run = () => {
    if (done) return;
    done = true;
    cleanup();
    cb();
  };
  const cleanup = () => {
    if (idleId && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId);
    clearTimeout(timerId);
    window.removeEventListener('scroll', run);
    window.removeEventListener('wheel', run);
    window.removeEventListener('pointerdown', run);
    window.removeEventListener('keydown', run);
  };
  window.addEventListener('scroll', run, { passive: true, once: true });
  window.addEventListener('wheel', run, { passive: true, once: true });
  window.addEventListener('pointerdown', run, { passive: true, once: true });
  window.addEventListener('keydown', run, { passive: true, once: true });
  if ('requestIdleCallback' in window) {
    idleId = window.requestIdleCallback(run, { timeout: 220 });
  } else {
    timerId = window.setTimeout(run, 150);
  }
  return cleanup;
}

// Desktop: Lenis + GSAP ScrollTrigger + cursor pill.
// Mobile (<768px / touch): zero Three/GSAP/Lenis overhead, native touch scroll, safe reveals.
export function MotionLayer() {
  const pill = useRef(null);
  const { pathname } = useLocation();
  const [paused, setPaused] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? isDesktopMotionViewport() : false
  );
  const activeSection = useActiveSection();
  const active = useRef(activeSection);
  const cachedWidth = useRef(180);
  const lastText = useRef('');

  useEffect(() => {
    const updateViewport = () => setIsDesktop(isDesktopMotionViewport());
    const mqDesktop = matchMedia('(min-width: 768px)');
    const mqPointer = matchMedia('(pointer: coarse)');
    mqDesktop.addEventListener('change', updateViewport);
    mqPointer.addEventListener('change', updateViewport);
    return () => {
      mqDesktop.removeEventListener('change', updateViewport);
      mqPointer.removeEventListener('change', updateViewport);
    };
  }, []);

  useEffect(() => {
    active.current = activeSection;
    const label = SECTION_LABELS[activeSection] || cursorLabels.default;
    if (pill.current && label !== lastText.current) {
      pill.current.textContent = label;
      lastText.current = label;
      cachedWidth.current = pill.current.offsetWidth || 180;
    }
  }, [activeSection]);

  // ── Desktop-only Lenis Smooth Scroll + GSAP Ticker Sync ───────────────────
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    if (!isDesktop || paused || reduced.matches) {
      window.__lenis = null;
      window.__refreshScrollTriggers = null;
      return;
    }

    let cancelled = false;
    let lenis = null;
    let onTick = null;
    let gsapRef = null;
    let onAnchorClick = null;

    const cancelSchedule = scheduleAfterFirstPaint(() => {
      loadDesktopMotionBundle().then(({ gsap, ScrollTrigger, Lenis }) => {
        if (cancelled) return;
        gsapRef = gsap;

        lenis = new Lenis({
          lerp: 0.08,
          smoothWheel: true,
        });
        window.__lenis = lenis;
        window.__refreshScrollTriggers = () => ScrollTrigger.refresh();

        lenis.on('scroll', ScrollTrigger.update);
        onTick = time => lenis.raf(time * 1000);
        gsap.ticker.add(onTick);
        gsap.ticker.lagSmoothing(0);

        onAnchorClick = e => {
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
      });
    });

    return () => {
      cancelled = true;
      cancelSchedule();
      if (onAnchorClick) document.removeEventListener('click', onAnchorClick);
      if (gsapRef && onTick) gsapRef.ticker.remove(onTick);
      if (lenis) lenis.destroy();
      window.__lenis = null;
      window.__refreshScrollTriggers = null;
    };
  }, [isDesktop, paused]);

  // ── Route Reveals + Desktop Cursor Pill ───────────────────────────────────
  useEffect(() => {
    document.documentElement.classList.add('page-loaded');
    document.documentElement.classList.toggle('home-route', pathname === '/');
    document.documentElement.classList.toggle('motion-paused', paused);

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const touch = matchMedia('(hover: none), (pointer: coarse)');
    const cardSelector = '.timeline-row,.skill-group,.project-card,.event-card,.about-bento article';
    const headerSelector = '.section-heading,.tree-root,.footer-copy';

    let cancelled = false;
    let gsapCtx = null;
    let mobileObserver = null;
    let mobileFallbackTimer = null;
    let changes = null;

    if (!isDesktop) {
      // Mobile (<768px / touch): lightweight IntersectionObserver reveals (start: ~top 95%, once: true)
      // Guarantees content already in view or passed during fast flicks stays opacity: 1.
      const seen = new WeakSet();
      const revealEl = el => {
        el.classList.add('mobile-visible');
      };

      mobileObserver = new IntersectionObserver(
        entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
              revealEl(entry.target);
              mobileObserver?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0, rootMargin: '20px 0px -5% 0px' }
      );

      const bindMobile = () => {
        const all = [
          ...document.querySelectorAll(cardSelector),
          ...document.querySelectorAll(headerSelector),
        ];
        all.forEach(el => {
          if (seen.has(el)) return;
          seen.add(el);
          if (paused || reduced.matches) {
            revealEl(el);
            return;
          }
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.98) {
            revealEl(el);
          } else {
            el.classList.add('mobile-reveal');
            mobileObserver.observe(el);
          }
        });
      };

      bindMobile();
      const mainEl = document.querySelector('main');
      changes = mainEl ? new MutationObserver(bindMobile) : null;
      changes?.observe(mainEl, { childList: true, subtree: true });

      // Safety net for in-app browsers if scroll events lag behind fast flicks
      const onMobileScrollCheck = () => {
        document.querySelectorAll('.mobile-reveal:not(.mobile-visible)').forEach(el => {
          if (el.getBoundingClientRect().top <= window.innerHeight * 1.05) {
            revealEl(el);
            mobileObserver?.unobserve(el);
          }
        });
      };
      window.addEventListener('scroll', onMobileScrollCheck, { passive: true });
      mobileFallbackTimer = setTimeout(onMobileScrollCheck, 600);

      // Hide cursor pill cleanly on mobile/touch
      if (pill.current) pill.current.style.opacity = '0';

      return () => {
        cancelled = true;
        changes?.disconnect();
        mobileObserver?.disconnect();
        clearTimeout(mobileFallbackTimer);
        window.removeEventListener('scroll', onMobileScrollCheck);
      };
    }

    // Desktop (>= 768px): GSAP ScrollTrigger staggered batch reveals + cursor follower pill
    const animated = new WeakSet();
    let gsapApi = null;
    let stApi = null;
    let revealRaf = 0;

    const bindDesktopReveals = () => {
      if (!gsapApi || !stApi || cancelled) return;
      const staticMode = paused || reduced.matches;
      const targets = [
        ...document.querySelectorAll(cardSelector),
        ...document.querySelectorAll(headerSelector),
      ].filter(el => !animated.has(el));

      if (!targets.length) return;
      targets.forEach(el => animated.add(el));

      if (staticMode) {
        gsapApi.set(targets, { opacity: 1, y: 0, scale: 1, clearProps: 'transform,opacity' });
        return;
      }

      const foldY = window.innerHeight * 0.95;
      const visibleCards = [];
      const belowCards = [];
      const visibleHeaders = [];
      const belowHeaders = [];

      targets.forEach(el => {
        const rect = el.getBoundingClientRect();
        const isInOrAbove = rect.top < foldY;
        const isCard = el.matches(cardSelector);
        if (isCard) {
          if (isInOrAbove) visibleCards.push({ el, inView: rect.bottom > 0 });
          else belowCards.push(el);
        } else {
          if (isInOrAbove) visibleHeaders.push({ el, inView: rect.bottom > 0 });
          else belowHeaders.push(el);
        }
      });

      gsapCtx.add(() => {
        // Above-the-fold or already-scrolled targets NEVER drop to opacity: 0
        const immediateClear = [
          ...visibleCards.filter(v => !v.inView).map(v => v.el),
          ...visibleHeaders.filter(v => !v.inView).map(v => v.el),
        ];
        if (immediateClear.length) {
          gsapApi.set(immediateClear, { opacity: 1, y: 0, scale: 1, clearProps: 'transform,opacity' });
        }

        const inViewCards = visibleCards.filter(v => v.inView).map(v => v.el);
        if (inViewCards.length) {
          gsapApi.set(inViewCards, { opacity: 1 });
          gsapApi.fromTo(
            inViewCards,
            { y: 12 },
            { y: 0, duration: 0.36, ease: 'power2.out', stagger: 0.04, clearProps: 'transform' }
          );
        }

        const inViewHeaders = visibleHeaders.filter(v => v.inView).map(v => v.el);
        if (inViewHeaders.length) {
          gsapApi.set(inViewHeaders, { opacity: 1 });
          gsapApi.fromTo(
            inViewHeaders,
            { y: 10 },
            { y: 0, duration: 0.34, ease: 'power2.out', stagger: 0.04, clearProps: 'transform' }
          );
        }

        if (belowCards.length) {
          gsapApi.set(belowCards, { opacity: 0, y: 22, scale: 0.985 });
          stApi.batch(belowCards, {
            start: 'top 95%',
            once: true,
            onEnter: batch =>
              gsapApi.to(batch, {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.52,
                ease: 'power3.out',
                stagger: 0.07,
                clearProps: 'transform,opacity',
              }),
          });
        }

        if (belowHeaders.length) {
          gsapApi.set(belowHeaders, { opacity: 0, y: 18 });
          stApi.batch(belowHeaders, {
            start: 'top 95%',
            once: true,
            onEnter: batch =>
              gsapApi.to(batch, {
                opacity: 1,
                y: 0,
                duration: 0.48,
                ease: 'power3.out',
                stagger: 0.05,
                clearProps: 'transform,opacity',
              }),
          });
        }
      });

      stApi.refresh();
    };

    const scheduleBindReveals = () => {
      cancelAnimationFrame(revealRaf);
      revealRaf = requestAnimationFrame(() => bindDesktopReveals());
    };

    const cancelInitSchedule = scheduleAfterFirstPaint(() => {
      loadGsapBundle().then(({ gsap, ScrollTrigger }) => {
        if (cancelled) return;
        gsapApi = gsap;
        stApi = ScrollTrigger;
        gsapCtx = gsap.context(() => {});
        scheduleBindReveals();

        const mainEl = document.querySelector('main');
        changes = mainEl ? new MutationObserver(scheduleBindReveals) : null;
        if (changes && mainEl) changes.observe(mainEl, { childList: true, subtree: true });
      });
    });

    // Cursor follower pill (desktop fine pointer only)
    let frame, x = 0, y = 0, tx = 0, ty = 0, visible = false, lastTick = 0;

    const hide = () => {
      visible = false;
      cancelAnimationFrame(frame);
      frame = undefined;
      if (pill.current) pill.current.style.opacity = '0';
    };

    const allowed = () => !paused && !reduced.matches && !touch.matches && window.innerWidth >= 768;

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
      cancelled = true;
      cancelInitSchedule();
      cancelAnimationFrame(revealRaf);
      changes?.disconnect();
      if (gsapCtx) gsapCtx.revert();
      cancelAnimationFrame(frame);
      reduced.removeEventListener('change', restart);
      touch.removeEventListener('change', restart);
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
    };
  }, [pathname, paused, isDesktop]);

  return (
    <>
      <div className="cosmic-dust" aria-hidden="true" />
      <div ref={pill} className="live-cursor" aria-hidden="true" />
      <button
        className="motion-control"
        type="button"
        onClick={() => setPaused(!paused)}
        aria-pressed={paused}
        aria-label={paused ? 'Resume animations' : 'Pause animations'}
        title={paused ? 'Resume animations' : 'Pause animations'}
      >
        {paused ? '▶ Motion' : 'Ⅱ Motion'}
      </button>
    </>
  );
}
