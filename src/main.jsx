import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BrowserRouter, Link, NavLink, Route, Routes, useLocation,
} from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight, ArrowDown, ArrowUp,
  Github, Linkedin,
  Home, UserRound, BriefcaseBusiness,
  Code2, Zap, Orbit,
  Plus, Minus, X, MapPin, Check, Copy,
  Menu, Instagram,
} from 'lucide-react';
import { profile, skills, roles } from './data/portfolioConfig';
import './styles.css';
import './upgrade.css';
import { MotionLayer } from './Motion';
import {
  Callout, External, Icon, LeetCodeLink, ResumeLink, SectionHeading, hasImage,
} from './components/SharedUI';

// Lazy-loaded route pages, WebGL hero portrait, and below-the-fold interactive globe
const AboutPage = lazy(() => import('./pages/AboutPage'));
const WorkPage = lazy(() => import('./pages/WorkPage'));
const HackathonsPage = lazy(() => import('./pages/HackathonsPage'));
const RotatingGlobe = lazy(() => import('./components/RotatingGlobe'));
const WebGLPortrait = lazy(() => import('./components/WebGLPortrait'));

// ─── Scroll Manager + Dynamic Titles ─────────────────────────────────────────
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('motion-paused');
    const titles = {
      '/about':      'About — Rudro Chakraborty',
      '/work':       'Work — Rudro Chakraborty',
      '/hackathons': 'Hackathons — Rudro Chakraborty',
    };
    document.title = titles[pathname] || 'Rudro Chakraborty';

    if (hash) {
      requestAnimationFrame(() => {
        const target = document.getElementById(hash.slice(1));
        if (!target) return;
        if (window.__lenis && !reduced) {
          window.__lenis.scrollTo(target, { offset: -20 });
        } else {
          target.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
        }
      });
    } else {
      if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true });
      else window.scrollTo({ top: 0, behavior: 'instant' });
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }
  }, [pathname, hash]);
  return null;
}

// ─── Header ───────────────────────────────────────────────────────────────────
function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location]);
  return (
    <header className="header shell">
      <Link to="/" className="wordmark" aria-label="Rudro home">
        rudro<span>®</span><i />
      </Link>
      <div className="header-note">DEVELOPER BY LOGIC.<br />BUILDER BY INSTINCT.</div>
      <nav
        id="main-navigation"
        className={`top-nav ${open ? 'is-open' : ''}`}
        aria-label="Main navigation"
        onKeyDown={e => {
          if (e.key === 'Escape') {
            setOpen(false);
            document.querySelector('.mobile-menu')?.focus();
          }
        }}
      >
        <NavLink to="/about">About</NavLink>
        <NavLink to="/work">Work</NavLink>
        <Link to="/#contact" className="nav-contact">Let's talk <ArrowUpRight size={16} /></Link>
      </nav>
      <button
        type="button"
        className="mobile-menu icon-button"
        aria-label={open ? 'Close navigation' : 'Open navigation'}
        aria-expanded={open}
        aria-controls="main-navigation"
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}

// ─── Persistent Bottom Dock ───────────────────────────────────────────────────
function Dock() {
  return (
    <div className="dock-wrap">
      <nav className="dock" aria-label="Quick navigation">
        {[
          ['/', Home, 'Home'],
          ['/about', UserRound, 'About'],
          ['/work', BriefcaseBusiness, 'Work'],
          ['/hackathons', Zap, 'Hackathons'],
        ].map(([path, Item, label]) => (
          <NavLink end to={path} key={path} className="dock-item" aria-label={label}>
            <Item size={19} aria-hidden="true" /><span className="tooltip">{label}</span>
          </NavLink>
        ))}
        <span className="dock-divider" aria-hidden="true" />
        <External href={profile.github} className="dock-item" aria-label="GitHub">
          <Github size={19} aria-hidden="true" /><span className="tooltip">GitHub</span>
        </External>
        <External href={profile.linkedin} className="dock-item" aria-label="LinkedIn">
          <Linkedin size={18} aria-hidden="true" /><span className="tooltip">LinkedIn</span>
        </External>
        {profile.instagram && (
          <External href={profile.instagram} className="dock-item" aria-label="Instagram">
            <Instagram size={18} aria-hidden="true" /><span className="tooltip">Instagram</span>
          </External>
        )}
        {profile.x && (
          <External href={profile.x} className="dock-item" aria-label="X">
            <X size={18} aria-hidden="true" /><span className="tooltip">X</span>
          </External>
        )}
        <LeetCodeLink compact />
        <span className="dock-divider" aria-hidden="true" />
        <ResumeLink compact />
      </nav>
    </div>
  );
}

// ─── Hero (Pinned via GSAP ScrollTrigger + Three.js WebGL Shader Portrait) ───
function Hero() {
  const heroRef = useRef(null);
  return (
    <section className="hero-pin-root" id="home" ref={heroRef}>
      <div className="hero shell">
        <div className="hero-topline hero-load-1">
          <p><span className="status-dot" /> CREATING. LEARNING. REPEATING.</p>
          <p>BASED IN INDIA <span className="india-mark">IN</span></p>
        </div>

        <div className="hero-stage">
          <h1 className="hero-title hero-load-2">
            <span>FULL-STACK</span>
            <span>DEVELOPER<span className="title-star">✳</span></span>
          </h1>

          <Suspense
            fallback={
              <div className="portrait-wrap hero-load-3">
                <img
                  className="hero-portrait hero-portrait-fallback"
                  src={profile.heroImage}
                  alt="Rudro Chakraborty"
                  width="903"
                  height="1120"
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                />
              </div>
            }
          >
            <WebGLPortrait
              heroRef={heroRef}
              src={profile.heroImage}
              alt="Rudro Chakraborty"
              width={903}
              height={1120}
            />
          </Suspense>

          <Callout className="hero-callout hero-load-4">Hey, this is me <span>✌</span></Callout>

          <div className="hero-left hero-load-5">
            <span className="small-label">IDEAS INTO INTERFACES.<br />CODE INTO POSSIBILITIES.</span>
            <Link to="/work" className="button primary">See my work <ArrowUpRight size={18} /></Link>
          </div>

          <div className="hero-intro hero-load-5">
            <div className="hero-micro">
              <span className="little-orbit"><Orbit size={24} /></span>
              <span>A LITTLE CURIOSITY.<br />A LOT OF BUILDING.</span>
            </div>
            <p>
              I'm <strong>Rudro Chakraborty.</strong><br />
              I build for the web, experiment with AI, and bring ideas to life.
            </p>
            <div className="hero-role-tags">
              <span className="hero-role-tag">Full-Stack</span>
              <span className="hero-role-tag accent">Project / Team Lead</span>
            </div>
            <div className="hero-role">
              <span /> FULL-STACK · AI · EMBEDDED
            </div>
          </div>
        </div>

        <div className="hero-bottom hero-load-5">
          <a href="#experience" className="scroll-hint">
            <ArrowDown size={14} /> SCROLL TO EXPLORE
          </a>
          <span className="mono">22.57° N &nbsp; 88.36° E</span>
          <span>MADE OF CURIOSITY &amp; CODE</span>
        </div>
      </div>
    </section>
  );
}

// ─── Experience ───────────────────────────────────────────────────────────────
function RoleIcon({ role }) {
  const [logoFailed, setLogoFailed] = useState(!hasImage(role.logo));
  if (!logoFailed && role.logo) {
    return (
      <div className={`role-icon role-icon-logo is-${role.logoTheme || 'light'}`}>
        <img
          src={role.logo}
          alt={`${role.context} logo`}
          width="44"
          height="44"
          loading="lazy"
          decoding="async"
          onError={() => setLogoFailed(true)}
        />
      </div>
    );
  }
  return (
    <div className={`role-icon ${role.icon}`}>
      <Icon name={role.icon} size={23} />
    </div>
  );
}

function Experience() {
  return (
    <section className="section shell" id="experience">
      <SectionHeading eyebrow="EXPERIENCE / BUILD ROLES" title="Experience">
        <Callout>Learning by doing</Callout>
      </SectionHeading>
      <div className="timeline">
        {roles.map(role => (
          <article className="timeline-row" key={role.id || role.title}>
            <RoleIcon role={role} />
            <div className="role-main">
              <h3>
                {role.title}
                <span className={`role-badge ${role.icon}`}>{role.badge}</span>
              </h3>
              <p>{role.context}</p>
              <p className="role-description">{role.description}</p>
              {role.miniLogos && (
                <div className="role-mini-logos" aria-label="Featured hackathons">
                  {role.miniLogos.map(item => (
                    <span className="role-mini-chip" key={item.alt} title={item.alt}>
                      <img src={item.src} alt={item.alt} width="20" height="20" loading="lazy" decoding="async" />
                      <small>{item.alt}</small>
                    </span>
                  ))}
                </div>
              )}
            </div>
            <span className="role-period">{role.period}</span>
          </article>
        ))}
      </div>
    </section>
  );
}

// ─── Skills ───────────────────────────────────────────────────────────────────
function Skills() {
  const [expanded, setExpanded] = useState(false);
  return (
    <section className="section shell skills-section" id="skills">
      <p className="eyebrow centered"><span /> THE TOOLBOX</p>
      <h2>Different tools. Same <span className="serif">curiosity.</span></h2>
      <p className="muted skills-subtitle">The technologies I reach for to turn an idea into something real.</p>
      <div className="tree-root"><Code2 size={17} /> MY SKILLS <span>✳</span></div>
      <div className="skills-tree" id="skills-tree">
        {skills.map(group => (
          <div className="skill-group" key={group.title}>
            <h3><Icon name={group.icon} size={18} />{group.title}</h3>
            <div className="skill-pills">
              {group.items.slice(0, expanded ? undefined : 4).map((item, i) => (
                <span key={item}>
                  <i className={`skill-symbol symbol-${i % 4}`}>{item.substring(0, 1)}</i>
                  {item}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="skills-toggle"
        onClick={() => {
          setExpanded(!expanded);
          requestAnimationFrame(() => ScrollTrigger.refresh());
        }}
        aria-expanded={expanded}
        aria-controls="skills-tree"
      >
        {expanded ? 'SHOW LESS' : 'VIEW ALL SKILLS'}
        {expanded ? <Minus size={15} /> : <Plus size={15} />}
      </button>
    </section>
  );
}

// ─── Intersection-gated Lazy Globe ────────────────────────────────────────────
function LazyGlobe() {
  const hostRef = useRef(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (mounted) return;
    const node = hostRef.current;
    if (!node) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMounted(true);
          obs.disconnect();
        }
      },
      { rootMargin: '450px' }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [mounted]);

  const fallback = <div className="globe-wrap globe-skeleton" aria-hidden="true" />;

  if (!mounted) {
    return <div ref={hostRef} className="globe-wrap globe-skeleton" aria-hidden="true" />;
  }

  return (
    <Suspense fallback={fallback}>
      <RotatingGlobe />
    </Suspense>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  const [copied, setCopied] = useState(false);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  }
  return (
    <footer className="footer" id="contact">
      <div className="shell footer-inner">
        <div className="footer-copy">
          <p className="eyebrow"><span /> HAVE AN IDEA IN MIND?</p>
          <h2>Let's build<br />something <span className="serif">good.</span><span className="orange">✳</span></h2>
          <p className="muted">An interesting project, a wild idea, or just a hello.<br />I'm always up for a good conversation.</p>
          <External href={profile.linkedin} className="button primary">Say hello on LinkedIn <ArrowUpRight size={18} /></External>
          {profile.email && (
            <button type="button" onClick={copyEmail} className="button secondary">
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? 'Email copied' : 'Copy email'}
            </button>
          )}
          <div className="footer-socials">
            <External href={profile.github}>GitHub <ArrowUpRight size={14} /></External>
            <External href={profile.linkedin}>LinkedIn <ArrowUpRight size={14} /></External>
            {profile.instagram && (
              <External href={profile.instagram}>Instagram <ArrowUpRight size={14} /></External>
            )}
            <LeetCodeLink />
            <ResumeLink />
          </div>
        </div>
        <LazyGlobe />
        <div className="footer-bottom" id="footer-end">
          <span>© {new Date().getFullYear()} · MADE BY RUDRO CHAKRABORTY</span>
          <span className="footer-location"><MapPin size={13} /> KOLKATA · WEST BENGAL, INDIA</span>
          <button
            type="button"
            onClick={() => {
              const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
              if (window.__lenis && !reduced) {
                window.__lenis.scrollTo(0);
              } else {
                window.scrollTo({
                  top: 0,
                  behavior: reduced ? 'instant' : 'smooth',
                });
              }
            }}
          >
            BACK TO TOP <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
}

// ─── Pages ────────────────────────────────────────────────────────────────────
function HomePage() {
  return (
    <>
      <Hero />
      <Experience />
      <Skills />
    </>
  );
}

function NotFound() {
  return (
    <section className="shell page-content not-found">
      <p className="eyebrow">404 / A LITTLE OFF COURSE</p>
      <h1 className="page-title">Let's head <span className="serif">home.</span></h1>
      <Link className="button primary" to="/">Back to home</Link>
    </section>
  );
}

// ─── App root ─────────────────────────────────────────────────────────────────
function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <MotionLayer />
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Suspense fallback={<div className="shell page-content route-fallback" aria-busy="true" />}>
          <Routes>
            <Route path="/"           element={<HomePage />} />
            <Route path="/about"      element={<AboutPage />} />
            <Route path="/work"       element={<WorkPage />} />
            <Route path="/hackathons" element={<HackathonsPage />} />
            <Route path="*"           element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <Dock />
    </BrowserRouter>
  );
}

const root = import.meta.hot?.data.root || createRoot(document.getElementById('root'));
if (import.meta.hot) import.meta.hot.data.root = root;
root.render(<React.StrictMode><App /></React.StrictMode>);
