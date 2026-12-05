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

  // ── Route Reveals (Desktop untouched; Mobile <768px kinetic GSAP.matchMedia) + Desktop Cursor Pill ──
  useEffect(() => {
    document.documentElement.classList.add('page-loaded');
    document.documentElement.classList.toggle('home-route', pathname === '/');
    document.documentElement.classList.toggle('motion-paused', paused);

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const touch = matchMedia('(hover: none), (pointer: coarse)');
    const desktopCards = '.timeline-row,.skill-group,.project-card,.event-card,.about-bento article';
    const desktopHeaders = '.section-heading,.tree-root,.footer-copy';
    const useDesktopPath = isDesktop || window.innerWidth >= 768;

    let cancelled = false;
    let gsapCtx = null;
    let mm = null;
    let changesMain = null;
    let changesFooter = null;
    let safetyTimer = null;
    let vpTimer = null;
    let onMobileScrollSafety = null;
    let onViewportResize = null;

    if (!isDesktop && pill.current) {
      pill.current.style.opacity = '0';
    }

    const animated = new WeakSet();
    const seenMobile = new WeakSet();
    let gsapApi = null;
    let stApi = null;
    let revealRaf = 0;

    // Desktop (>= 768px): preserve exact existing behavior untouched
    const bindDesktopReveals = () => {
      if (!gsapApi || !stApi || cancelled) return;
      const staticMode = paused || reduced.matches;
      const targets = [
        ...document.querySelectorAll(desktopCards),
        ...document.querySelectorAll(desktopHeaders),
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
        const isCard = el.matches(desktopCards);
        if (isCard) {
          if (isInOrAbove) visibleCards.push({ el, inView: rect.bottom > 0 });
          else belowCards.push(el);
        } else {
          if (isInOrAbove) visibleHeaders.push({ el, inView: rect.bottom > 0 });
          else belowHeaders.push(el);
        }
      });

      gsapCtx.add(() => {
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

    const mobileSafetySelector = [
      '.section-heading h1',
      '.section-heading h2',
      '.section-heading .eyebrow',
      '.section-heading .callout',
      '.section-heading .section-description',
      '.page-title',
      '.page-title sup',
      '.filters button',
      '.event-banner',
      '.timeline-row',
      '.timeline-row .role-icon',
      '.role-mini-chip',
      '.tree-root',
      '.skill-group',
      '.skill-pills > span',
      '.project-card',
      '.event-card',
      '.event-badge',
      '.project-card .tags > span',
      '.project-availability',
      '.profile-card',
      '.about-bento article',
      '.currently-row',
      '.about-bottom',
      '.globe-wrap',
      '.footer-copy > .eyebrow',
      '.footer-copy > h2',
      '.footer-copy > .muted',
      '.footer-copy > .button',
      '.footer-copy > .footer-socials',
      '.footer-bottom',
    ].join(',');

    // Shared mobile reveal helper: NEVER sets opacity:0 on elements in or above viewport; uses top 95% + once:true below fold
    const animateMobileGroup = (nodes, fromVars, toVars, { isStatic, foldY, stagger = 0.06, duration = 0.52, ease = 'power3.out', triggerFallback } = {}) => {
      const fresh = [...nodes].filter(el => {
        if (seenMobile.has(el)) return false;
        seenMobile.add(el);
        return true;
      });
      if (!fresh.length) return;

      if (isStatic) {
        gsapApi.set(fresh, { opacity: 1, clearProps: 'transform,opacity,clipPath' });
        return;
      }

      const inView = [];
      const below = [];
      fresh.forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < foldY) {
          if (rect.bottom > 0) inView.push(el);
          else gsapApi.set(el, { opacity: 1, clearProps: 'transform,opacity,clipPath' });
        } else {
          below.push(el);
        }
      });

      if (inView.length) {
        const { opacity: _drop, ...safeFrom } = fromVars;
        const { opacity: _dropTo, ...safeTo } = toVars;
        gsapApi.set(inView, { opacity: 1 });
        gsapApi.fromTo(
          inView,
          safeFrom,
          { ...safeTo, duration: Math.min(duration, 0.44), ease, stagger: Math.min(stagger, 0.05), clearProps: 'transform,opacity,clipPath' }
        );
      }

      if (below.length) {
        gsapApi.set(below, fromVars);
        stApi.batch(below, {
          start: 'top 95%',
          once: true,
          onEnter: batch =>
            gsapApi.to(batch, {
              ...toVars,
              opacity: toVars.opacity ?? 1,
              duration,
              ease,
              stagger,
              clearProps: 'transform,opacity,clipPath',
            }),
        });
      }
    };

    const bindMobileShowcase = () => {
      if (!gsapApi || !stApi || cancelled) return;
      const isStatic = paused || reduced.matches;
      const foldY = window.innerHeight * 0.95;

      mm.add('(max-width: 767px)', () => {
        // 1. Section headers (clip-path headline reveal + left-to-right animated divider line)
        document.querySelectorAll('.section-heading').forEach(heading => {
          if (!seenMobile.has(heading)) {
            seenMobile.add(heading);
            if (isStatic) {
              heading.style.setProperty('--heading-line', '1');
            } else if (heading.getBoundingClientRect().top < foldY) {
              gsapApi.fromTo(heading, { '--heading-line': 0 }, { '--heading-line': 1, duration: 0.65, ease: 'power3.out' });
            } else {
              gsapApi.set(heading, { '--heading-line': 0 });
              gsapApi.to(heading, {
                '--heading-line': 1,
                duration: 0.7,
                ease: 'power3.out',
                scrollTrigger: { trigger: heading, start: 'top 95%', once: true },
              });
            }
          }
        });

        animateMobileGroup(
          document.querySelectorAll('.section-heading .eyebrow'),
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0 },
          { isStatic, foldY, stagger: 0.05, duration: 0.45 }
        );
        animateMobileGroup(
          document.querySelectorAll('.section-heading h1, .section-heading h2, .page-title'),
          { opacity: 0, y: 22, clipPath: 'inset(0 0 100% 0)' },
          { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' },
          { isStatic, foldY, stagger: 0.06, duration: 0.6 }
        );
        animateMobileGroup(
          document.querySelectorAll('.page-title sup'),
          { opacity: 0, scale: 0.65, y: 6 },
          { opacity: 1, scale: 1, y: 0 },
          { isStatic, foldY, stagger: 0.05, duration: 0.48, ease: 'back.out(1.9)' }
        );
        animateMobileGroup(
          document.querySelectorAll('.section-heading .callout, .section-heading .section-description'),
          { opacity: 0, y: 14, scale: 0.94 },
          { opacity: 1, y: 0, scale: 1 },
          { isStatic, foldY, stagger: 0.06, duration: 0.48 }
        );
        animateMobileGroup(
          document.querySelectorAll('.filters button'),
          { opacity: 0, y: 10, scale: 0.88 },
          { opacity: 1, y: 0, scale: 1 },
          { isStatic, foldY, stagger: 0.06, duration: 0.42, ease: 'back.out(1.6)' }
        );
        animateMobileGroup(
          document.querySelectorAll('.event-banner'),
          { opacity: 0, y: 18, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1 },
          { isStatic, foldY, duration: 0.5 }
        );

        // 2. Experience Timeline: top divider draw + vertical timeline line draw + row slide + icon spring pop
        document.querySelectorAll('#experience .timeline').forEach(tl => {
          if (!seenMobile.has(tl)) {
            seenMobile.add(tl);
            if (isStatic) {
              tl.style.setProperty('--line-scale', '1');
            } else {
              gsapApi.fromTo(
                tl,
                { '--line-scale': 0 },
                {
                  '--line-scale': 1,
                  duration: 0.7,
                  ease: 'power3.out',
                  scrollTrigger: { trigger: tl, start: 'top 95%', once: true },
                }
              );
            }
          }
        });

        animateMobileGroup(
          document.querySelectorAll('.timeline-row'),
          { opacity: 0, x: -14, y: 20, scale: 0.96 },
          { opacity: 1, x: 0, y: 0, scale: 1 },
          { isStatic, foldY, stagger: 0.08, duration: 0.54 }
        );
        animateMobileGroup(
          document.querySelectorAll('.timeline-row .role-icon'),
          { opacity: 0, scale: 0.62, y: 8 },
          { opacity: 1, scale: 1, y: 0 },
          { isStatic, foldY, stagger: 0.08, duration: 0.52, ease: 'back.out(1.9)' }
        );
        animateMobileGroup(
          document.querySelectorAll('.role-mini-chip'),
          { opacity: 0, scale: 0.84, y: 8 },
          { opacity: 1, scale: 1, y: 0 },
          { isStatic, foldY, stagger: 0.05, duration: 0.4, ease: 'back.out(1.6)' }
        );

        document.querySelectorAll('#experience .timeline-row:not(:last-child)').forEach(row => {
          const connectorKey = 'line';
          if (row.dataset[connectorKey]) return;
          row.dataset[connectorKey] = '1';
          if (isStatic) {
            row.style.setProperty('--timeline-draw', '1');
          } else {
            gsapApi.fromTo(
              row,
              { '--timeline-draw': 0 },
              {
                '--timeline-draw': 1,
                ease: 'none',
                scrollTrigger: { trigger: row, start: 'top 95%', end: 'bottom 68%', scrub: 0.5 },
              }
            );
          }
        });

        // 3. Skills Bento Grid: root spring + connector line + tilted card cascade + pill pops
        animateMobileGroup(
          document.querySelectorAll('.tree-root'),
          { opacity: 0, y: 18, scale: 0.9 },
          { opacity: 1, y: 0, scale: 1 },
          { isStatic, foldY, duration: 0.5, ease: 'back.out(1.6)' }
        );
        document.querySelectorAll('.skills-tree').forEach(tree => {
          if (!seenMobile.has(tree)) {
            seenMobile.add(tree);
            if (isStatic) {
              tree.style.setProperty('--tree-line', '1');
            } else {
              gsapApi.fromTo(
                tree,
                { '--tree-line': 0 },
                {
                  '--tree-line': 1,
                  duration: 0.65,
                  ease: 'power3.out',
                  scrollTrigger: { trigger: tree, start: 'top 95%', once: true },
                }
              );
            }
          }
        });
        animateMobileGroup(
          document.querySelectorAll('.skill-group'),
          { opacity: 0, y: 26, scale: 0.92, rotate: -1.8 },
          { opacity: 1, y: 0, scale: 1, rotate: 0 },
          { isStatic, foldY, stagger: 0.08, duration: 0.55 }
        );
        animateMobileGroup(
          document.querySelectorAll('.skill-pills > span'),
          { opacity: 0, y: 10, scale: 0.82 },
          { opacity: 1, y: 0, scale: 1 },
          { isStatic, foldY, stagger: 0.028, duration: 0.42, ease: 'back.out(1.7)' }
        );

        // 4. Work & Hackathon Cards + Scroll-Linked Inner Image Parallax + Badges
        animateMobileGroup(
          document.querySelectorAll('.project-card, .event-card'),
          { opacity: 0, y: 28, scale: 0.94 },
          { opacity: 1, y: 0, scale: 1 },
          { isStatic, foldY, stagger: 0.08, duration: 0.55 }
        );
        animateMobileGroup(
          document.querySelectorAll('.event-badge, .project-card .tags > span, .project-availability'),
          { opacity: 0, y: 8, scale: 0.86 },
          { opacity: 1, y: 0, scale: 1 },
          { isStatic, foldY, stagger: 0.03, duration: 0.4, ease: 'back.out(1.5)' }
        );

        if (!isStatic) {
          document.querySelectorAll('.project-visual > img, .project-visual > .project-art, .event-photo-button > img').forEach(mediaEl => {
            if (mediaEl.dataset.parallaxBound) return;
            mediaEl.dataset.parallaxBound = '1';
            const frame = mediaEl.closest('.project-card, .event-card') || mediaEl.parentElement;
            gsapApi.fromTo(
              mediaEl,
              { yPercent: -5, scale: 1.08 },
              {
                yPercent: 5,
                scale: 1.08,
                ease: 'none',
                scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
              }
            );
          });
        }

        // 5. About Page & Interactive Globe
        animateMobileGroup(
          document.querySelectorAll('.profile-card'),
          { opacity: 0, y: 22, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1 },
          { isStatic, foldY, duration: 0.55 }
        );
        animateMobileGroup(
          document.querySelectorAll('.about-bento article'),
          { opacity: 0, y: 24, scale: 0.95, rotate: -0.9 },
          { opacity: 1, y: 0, scale: 1, rotate: 0 },
          { isStatic, foldY, stagger: 0.08, duration: 0.54 }
        );
        animateMobileGroup(
          document.querySelectorAll('.currently-row'),
          { opacity: 0, x: -12, y: 12 },
          { opacity: 1, x: 0, y: 0 },
          { isStatic, foldY, stagger: 0.07, duration: 0.46 }
        );
        animateMobileGroup(
          document.querySelectorAll('.about-bottom'),
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0 },
          { isStatic, foldY, duration: 0.5 }
        );
        animateMobileGroup(
          document.querySelectorAll('.globe-wrap'),
          { opacity: 0, y: 26, scale: 0.88 },
          { opacity: 0.9, y: 0, scale: 1 },
          { isStatic, foldY, duration: 0.65 }
        );

        // 6. Footer CTA Staggered Closing Sequence
        animateMobileGroup(
          document.querySelectorAll('.footer-copy > .eyebrow, .footer-copy > .muted, .footer-copy > .button, .footer-copy > .footer-socials'),
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0 },
          { isStatic, foldY, stagger: 0.07, duration: 0.5 }
        );
        animateMobileGroup(
          document.querySelectorAll('.footer-copy > h2'),
          { opacity: 0, y: 24, clipPath: 'inset(0 0 100% 0)' },
          { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' },
          { isStatic, foldY, duration: 0.6 }
        );
        animateMobileGroup(
          document.querySelectorAll('.footer-bottom'),
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0 },
          { isStatic, foldY, duration: 0.45 }
        );
      });

      stApi.refresh();
    };

    const scheduleBindReveals = () => {
      cancelAnimationFrame(revealRaf);
      revealRaf = requestAnimationFrame(() => {
        if (useDesktopPath) bindDesktopReveals();
        else bindMobileShowcase();
      });
    };

    const cancelInitSchedule = scheduleAfterFirstPaint(() => {
      loadGsapBundle().then(({ gsap, ScrollTrigger }) => {
        if (cancelled) return;
        gsapApi = gsap;
        stApi = ScrollTrigger;
        if (!window.__refreshScrollTriggers && !paused && !reduced.matches) {
          window.__refreshScrollTriggers = () => ScrollTrigger.refresh();
        }
        gsapCtx = gsap.context(() => {});
        mm = gsap.matchMedia();
        scheduleBindReveals();

        const mainEl = document.querySelector('main');
        changesMain = mainEl ? new MutationObserver(scheduleBindReveals) : null;
        if (changesMain && mainEl) changesMain.observe(mainEl, { childList: true, subtree: true });

        if (!useDesktopPath) {
          const footerEl = document.querySelector('footer');
          changesFooter = footerEl ? new MutationObserver(scheduleBindReveals) : null;
          if (changesFooter && footerEl) changesFooter.observe(footerEl, { childList: true, subtree: true });

          // Safety sweep so fast thumb-flicks or address-bar shifts NEVER strand anything at opacity: 0
          onMobileScrollSafety = () => {
            const limitY = window.innerHeight * 0.97;
            const stuck = [...document.querySelectorAll(mobileSafetySelector)].filter(
              el => el.style.opacity === '0' && el.getBoundingClientRect().top < limitY
            );
            if (stuck.length) {
              gsap.to(stuck, {
                opacity: 1,
                x: 0,
                y: 0,
                scale: 1,
                rotate: 0,
                clipPath: 'inset(0 0 0% 0)',
                duration: 0.42,
                ease: 'power3.out',
                stagger: 0.04,
                clearProps: 'transform,opacity,clipPath',
              });
            }
          };
          window.addEventListener('scroll', onMobileScrollSafety, { passive: true });
          safetyTimer = setTimeout(onMobileScrollSafety, 650);

          let lastVh = window.visualViewport?.height || window.innerHeight;
          onViewportResize = () => {
            const nextVh = window.visualViewport?.height || window.innerHeight;
            if (Math.abs(nextVh - lastVh) < 12) return;
            lastVh = nextVh;
            clearTimeout(vpTimer);
            vpTimer = setTimeout(() => {
              if (!cancelled) {
                ScrollTrigger.refresh();
                onMobileScrollSafety?.();
              }
            }, 140);
          };
          window.visualViewport?.addEventListener('resize', onViewportResize);
        }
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
    if (isDesktop) {
      reduced.addEventListener('change', restart);
      touch.addEventListener('change', restart);
      window.addEventListener('pointermove', move, { passive: true });
      document.addEventListener('pointerleave', hide);
      window.addEventListener('blur', hide);
    }

    return () => {
      cancelled = true;
      cancelInitSchedule();
      cancelAnimationFrame(revealRaf);
      clearTimeout(safetyTimer);
      clearTimeout(vpTimer);
      changesMain?.disconnect();
      changesFooter?.disconnect();
      if (onMobileScrollSafety) window.removeEventListener('scroll', onMobileScrollSafety);
      if (onViewportResize) window.visualViewport?.removeEventListener('resize', onViewportResize);
      if (!isDesktop) window.__refreshScrollTriggers = null;
      if (mm) mm.revert();
      if (gsapCtx) gsapCtx.revert();
      cancelAnimationFrame(frame);
      if (isDesktop) {
        reduced.removeEventListener('change', restart);
        touch.removeEventListener('change', restart);
        window.removeEventListener('pointermove', move);
        document.removeEventListener('pointerleave', hide);
        window.removeEventListener('blur', hide);
      }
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
