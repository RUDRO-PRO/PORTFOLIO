import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BrowserRouter, Link, NavLink, Route, Routes, useLocation,
} from 'react-router-dom';
import {
  ArrowUpRight, ArrowDown, ArrowUp,
  Github, Linkedin, Download,
  Home, UserRound, BriefcaseBusiness,
  Code2, Cpu, Sparkles, Zap, Orbit, GraduationCap, LayoutGrid,
  Plus, Minus, X, MapPin, Check, Copy,
  HeartPulse, ShieldCheck, ChartNoAxesCombined, Network,
  Menu, Instagram,
} from 'lucide-react';
import { profile, projects, events, skills, roles } from './data/portfolioConfig';
import './styles.css';
import './upgrade.css';
import { MotionLayer, RotatingGlobe } from './Motion';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const icons = {
  code: Code2, cpu: Cpu, sparkles: Sparkles, zap: Zap,
  orbit: Orbit, graduation: GraduationCap, layout: LayoutGrid,
};
const localImages = new Set(
  Object.keys(import.meta.glob('/public/images/*')).map(p => p.replace('/public', ''))
);
const hasImage = path => path && (localImages.has(path) || /^https?:\/\//.test(path));

function Icon({ name, ...props }) {
  const C = icons[name] || Code2;
  return <C {...props} />;
}
function External({ href, children, ...props }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}</a>;
}

function SiteIcon() {
  useEffect(() => {
    let cancelled = false;
    const candidates = [...new Set([profile.faviconImage, '/favicon.svg?v=photo-1', profile.heroImage].filter(Boolean))];
    const load = index => {
      if (cancelled || index >= candidates.length) return;
      const image = new Image();
      image.onload = () => {
        if (cancelled) return;
        const icon = document.querySelector('link[rel="icon"]');
        icon?.removeAttribute('type');
        if (icon) icon.href = candidates[index];
      };
      image.onerror = () => load(index + 1);
      image.src = candidates[index];
    };
    load(0);
    return () => { cancelled = true; };
  }, []);
  return null;
}

function AboutPortrait() {
  const candidates = [...new Set([profile.aboutPortrait, profile.aboutImage, profile.heroImage].filter(Boolean))];
  const [index, setIndex] = useState(0);
  return index < candidates.length
    ? <img src={candidates[index]} alt={profile.name} onError={() => setIndex(i => i + 1)} />
    : <div className="portrait-placeholder" role="img" aria-label={profile.name}><UserRound size={64}/><span>{profile.name}</span></div>;
}

// ─── Scroll Manager + Dynamic Titles ─────────────────────────────────────────
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('motion-paused');
    // Per-route tab titles
    const titles = {
      '/about': 'About — Rudro Chakraborty',
      '/work':  'Work — Rudro Chakraborty',
    };
    document.title = titles[pathname] || 'Rudro Chakraborty';

    if (hash) {
      requestAnimationFrame(() =>
        document.getElementById(hash.slice(1))?.scrollIntoView({
          behavior: reduced ? 'instant' : 'smooth',
        })
      );
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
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
      <nav id="main-navigation" className={`top-nav ${open ? 'is-open' : ''}`} aria-label="Main navigation" onKeyDown={e => {if(e.key==='Escape'){setOpen(false);document.querySelector('.mobile-menu')?.focus();}}}>
        <NavLink to="/about">About</NavLink>
        <NavLink to="/work">Work</NavLink>
        <Link to="/#contact" className="nav-contact">Let's talk <ArrowUpRight size={16} /></Link>
      </nav>
      <button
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

// ─── CV / Resume link ─────────────────────────────────────────────────────────
function ResumeLink({ compact = false }) {
  const pdfExists = Object.keys(import.meta.glob('/public/*.pdf'))
    .some(p => p.replace('/public', '') === profile.resume);
  if (profile.resume && (pdfExists || /^https?:/.test(profile.resume))) {
    return (
      <a href={profile.resume} download className={compact ? 'dock-item' : 'button secondary'} aria-label="Download résumé">
        <Download size={18} />
        {compact ? <span className="tooltip">Download CV</span> : 'Download CV'}
      </a>
    );
  }
  return (
    <span tabIndex="0" role="note" aria-label="Résumé not provided yet" className={compact ? 'dock-item unavailable' : 'button secondary unavailable'}>
      <Download size={18} />
      {!compact && 'CV coming soon'}
      <span className="tooltip">Résumé not provided yet</span>
    </span>
  );
}

// ─── LeetCode link ────────────────────────────────────────────────────────────
function LeetCodeLink({ compact = false }) {
  const body = (
    <>
      <Code2 size={18} />
      {compact
        ? <span className="tooltip">LeetCode{!profile.leetcodeUrl && ' · coming soon'}</span>
        : `LeetCode${profile.leetcodeHandle ? ` · ${profile.leetcodeHandle}` : ''}`}
    </>
  );
  return profile.leetcodeUrl
    ? <External href={profile.leetcodeUrl} className={compact ? 'dock-item' : 'text-link'} aria-label="LeetCode">{body}</External>
    : <span className={compact ? 'dock-item unavailable' : 'text-link unavailable'} tabIndex="0">{body}</span>;
}

// ─── Persistent Bottom Dock ───────────────────────────────────────────────────
function Dock() {
  const [atFooter, setAtFooter] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    const footer = document.getElementById('footer-end');
    const obs = new IntersectionObserver(([e]) => setAtFooter(e.isIntersecting), { threshold: 0 });
    if (footer) obs.observe(footer);
    return () => obs.disconnect();
  }, [pathname]);

  return (
    <nav className={`dock ${atFooter ? 'dock-tucked' : ''}`} aria-label="Quick navigation">
      {[['/', Home, 'Home'], ['/about', UserRound, 'About'], ['/work', BriefcaseBusiness, 'Work']].map(
        ([path, Item, label]) => (
          <NavLink end to={path} key={path} className="dock-item" aria-label={label}>
            <Item size={19} /><span className="tooltip">{label}</span>
          </NavLink>
        )
      )}
      <Link to="/#hackathons" className="dock-item" aria-label="Hackathons">
        <Zap size={19} /><span className="tooltip">Hackathons</span>
      </Link>
      <span className="dock-divider" />
      <External href={profile.github} className="dock-item" aria-label="GitHub">
        <Github size={19} /><span className="tooltip">GitHub</span>
      </External>
      <External href={profile.linkedin} className="dock-item" aria-label="LinkedIn">
        <Linkedin size={18} /><span className="tooltip">LinkedIn</span>
      </External>
      {profile.instagram && (
        <External href={profile.instagram} className="dock-item" aria-label="Instagram">
          <Instagram size={18} /><span className="tooltip">Instagram</span>
        </External>
      )}
      {profile.x && (
        <External href={profile.x} className="dock-item" aria-label="X">
          <X size={18} /><span className="tooltip">X</span>
        </External>
      )}
      <LeetCodeLink compact />
      <span className="dock-divider" />
      <ResumeLink compact />
    </nav>
  );
}

// ─── Shared UI helpers ────────────────────────────────────────────────────────
function Callout({ children, className = '' }) {
  return <span className={`callout ${className}`}>{children}</span>;
}
function SectionHeading({ eyebrow, title, children }) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow"><span />{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      {children}
    </div>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section className="hero shell" id="home">
      {/* Top status bar */}
      <div className="hero-topline hero-load-1">
        <p><span className="status-dot" /> CREATING. LEARNING. REPEATING.</p>
        <p>BASED IN INDIA <span className="india-mark">IN</span></p>
      </div>

      <div className="hero-stage">
        {/* Big display type */}
        <h1 className="hero-title hero-load-2">
          <span>FULL-STACK</span>
          <span>DEVELOPER<span className="title-star">✳</span></span>
        </h1>

        {/* Portrait */}
        <div className="portrait-wrap hero-load-3">
          <img
            className="hero-portrait"
            src={profile.heroImage}
            alt="Rudro Chakraborty"
            fetchPriority="high"
          />
          <div className="portrait-fade" />
        </div>

        {/* Callout badge */}
        <Callout className="hero-callout hero-load-4">Hey, this is me <span>✌</span></Callout>

        {/* Bottom-left CTA */}
        <div className="hero-left hero-load-5">
          <span className="small-label">IDEAS INTO INTERFACES.<br />CODE INTO POSSIBILITIES.</span>
          <Link to="/work" className="button primary">See my work <ArrowUpRight size={18} /></Link>
        </div>

        {/* Bottom-right intro */}
        <div className="hero-intro hero-load-5">
          <div className="hero-micro"><span className="little-orbit"><Orbit size={24}/></span><span>A LITTLE CURIOSITY.<br/>A LOT OF BUILDING.</span></div>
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
        <a href="#work" className="scroll-hint">
          <ArrowDown size={14} /> SCROLL TO EXPLORE
        </a>
        <span className="mono">22.57° N &nbsp; 88.36° E</span>
        <span>MADE OF CURIOSITY &amp; CODE</span>
      </div>
    </section>
  );
}

// ─── About Intro (homepage block) ────────────────────────────────────────────
function AboutIntro() {
  return (
    <section className="section shell about-intro" id="about">
      <div>
        <p className="eyebrow"><span /> THE PERSON BEHIND THE CODE</p>
        <h2>Curious mind.<br />Builder's <span className="serif">instinct.</span></h2>
        <Link to="/about" className="text-link">A little more about me <ArrowUpRight size={17} /></Link>
      </div>
      <div className="intro-copy">
        <Callout>Not just another developer</Callout>
        <p>I like figuring out how things work.<br />Then figuring out how to make them <span>better.</span></p>
        <p className="muted">
          From full-stack platforms and AI pipelines to a circuit on a desk — I turn
          curiosity into things people can use. Currently studying computer science at
          JIS College of Engineering, and learning by building.
        </p>
        <div className="intro-tags">
          <span><Code2 size={15} /> Software</span>
          <span><Sparkles size={15} /> Intelligence</span>
          <span><Cpu size={15} /> Hardware</span>
        </div>
      </div>
    </section>
  );
}

// ─── Project card helpers ─────────────────────────────────────────────────────
function ProjectVisual({ project }) {
  const [failed, setFailed] = useState(!hasImage(project.image));
  const Marks = {
    reconnect: Network, sanjeevani: HeartPulse, kaamconnect: UserRound,
    forgeai: Sparkles, analytics: ChartNoAxesCombined, banking: ShieldCheck,
  };
  const Mark = Marks[project.mark] || Code2;
  return (
    <div className={`project-visual ${project.color}`}>
      {!failed && (
        <img src={project.image} alt={`${project.name} preview`} loading="lazy" onError={() => setFailed(true)} />
      )}
      {failed && (
        <div className="project-art" aria-label={`${project.name} illustrative cover`}>
          <span className="art-kicker">{project.category}</span>
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="art-grid" />
          <div className="art-center">
            <span className="art-icon"><Mark size={36} strokeWidth={1.4} /></span>
            <span className="art-wordmark">
              {project.name === 'Rudro-ForgeAI' ? 'forge'
               : project.id === 'analytics' ? 'insight'
               : project.id === 'banking' ? 'secure'
               : project.id === 'sanjeevani' ? 'sanjeevani' : project.name.toLowerCase()}
              <span className="art-dot">.</span>
            </span>
            <p>{project.tagline}</p>
          </div>
          <span className="art-bottom">{project.tags[0]} <span>✦</span> {project.tags[1]}</span>
        </div>
      )}
      <span className="project-open"><ArrowUpRight size={23} /></span>
    </div>
  );
}

function ProjectModal({ project, close }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { dialog.close(); document.body.style.overflow = prev; opener?.focus({preventScroll:true}); };
  }, []);
  return (
    <dialog ref={ref} className="project-dialog" onCancel={close}
      onClick={e => { if (e.target === e.currentTarget) close(); }} aria-labelledby="project-title">
      <div className="dialog-content">
        <button className="dialog-close icon-button" onClick={close} aria-label="Close"><X /></button>
        <p className="eyebrow">{project.category}</p>
        <h2 id="project-title">{project.name}</h2>
        <p className="dialog-tagline">{project.tagline}</p>
        <p>{project.description}</p>
        <div className="tags">{project.tags.map(t => <span key={t}>{t}</span>)}</div>
        <div className="dialog-actions">
          {project.url
            ? <External href={project.url} className="button primary">Visit live project <ArrowUpRight size={17} /></External>
            : <p className="project-note">A public demo link hasn't been added yet.</p>}
          <External href={project.githubUrl || profile.github} className="text-link">
            {project.githubUrl ? 'Project source' : 'Explore my GitHub'} <Github size={17} />
          </External>
        </div>
      </div>
    </dialog>
  );
}

function ProjectGrid({ items }) {
  const [selected, setSelected] = useState(null);
  return (
    <>
      <div className="project-grid">
        {items.map(project => (
          <article key={project.id} className="project-card">
            <button className="project-button" onClick={() => setSelected(project)} aria-label={`View ${project.name}`}>
              <ProjectVisual project={project} />
              <div className="project-info">
                <div>
                  <p className="small-label">{project.category}</p>
                  <h3>{project.name}</h3>
                </div>
                <Plus size={21} />
              </div>
            </button>
            <div className="tags">{project.tags.map(t => <span key={t}>{t}</span>)}</div>
            <p className={`project-availability ${project.url ? 'is-live' : ''}`}>{project.url ? 'Live demo available' : 'Project details & build overview'}</p>
          </article>
        ))}
      </div>
      {selected && <ProjectModal project={selected} close={() => setSelected(null)} />}
    </>
  );
}

function SelectedWork() {
  return (
    <section className="section shell" id="work">
      <SectionHeading eyebrow="SELECTED WORK" title={<>Less talk.<br />More <span className="serif">building.</span></>}>
        <div className="section-side">
          <p>A few ideas I've turned into<br />something you can actually use.</p>
          <Link className="text-link" to="/work">
            All projects <span className="count">06</span><ArrowUpRight size={17} />
          </Link>
        </div>
      </SectionHeading>
      <ProjectGrid items={projects.filter(p => p.featured)} />
    </section>
  );
}

// ─── Experience ───────────────────────────────────────────────────────────────
// Role logo: show image if file exists, otherwise fall back to icon
function RoleIcon({ role }) {
  const [logoFailed, setLogoFailed] = useState(!hasImage(role.logo));
  if (!logoFailed && role.logo) {
    return (
      <div className="role-icon role-icon-logo">
        <img
          src={role.logo}
          alt={`${role.context} logo`}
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
            </div>
            <span className="role-period">{role.period}</span>
          </article>
        ))}
      </div>
    </section>
  );
}

// ─── Hackathons ───────────────────────────────────────────────────────────────
function EventGallery({ event, initial, close }) {
  const ref = useRef(null);
  const [index, setIndex] = useState(initial);
  const [failed, setFailed] = useState({});
  const shift = step => setIndex(i => (i + step + event.photos.length) % event.photos.length);
  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { dialog.close(); document.body.style.overflow = old; opener?.focus({preventScroll:true}); };
  }, []);
  return (
    <dialog ref={ref} className="gallery-dialog" aria-labelledby="gallery-title"
      onCancel={close} onClick={e => { if (e.target === e.currentTarget) close(); }}
      onKeyDown={e => { if (e.key === 'ArrowRight') shift(1); if (e.key === 'ArrowLeft') shift(-1); }}>
      <div className="gallery-content">
        <div className="gallery-top">
          <div><h2 id="gallery-title">{event.title}</h2><p>{event.subtitle}</p></div>
          <button className="icon-button" aria-label="Close gallery" onClick={close}><X /></button>
        </div>
        {failed[event.photos[index]] ? <p className="gallery-error" role="status">This photo could not load. Try another photo using the controls below.</p> : <img key={event.photos[index]} src={event.photos[index]}
          alt={`${event.title} — photo ${index + 1}`}
          onError={() => setFailed(current => ({...current, [event.photos[index]]:true}))} />}
        <div className="gallery-controls">
          <button className="button secondary" onClick={() => shift(-1)} aria-label="Previous">←</button>
          <span aria-live="polite">{index + 1} / {event.photos.length}</span>
          <button className="button secondary" onClick={() => shift(1)} aria-label="Next">→</button>
        </div>
        <p>{event.detail}</p>
      </div>
    </dialog>
  );
}

function EventPhotos({ event }) {
  const [missing, setMissing] = useState([]);
  const [selected, setSelected] = useState(null);
  const available = event.photos.filter(p => hasImage(p) && !missing.includes(p));
  return (
    <>
      <div className={`event-photos ${!available.length ? 'no-photos' : ''}`}>
        {available.slice(0, 2).map((photo, i) => (
          <button key={photo} className="event-photo-button"
            onClick={() => setSelected(i)}
            aria-label={`Open ${event.title} photo ${i + 1}`}>
            <img src={photo} alt={`${event.title} event photo ${i + 1}`} loading="lazy"
              onError={() => setMissing(c => [...c, photo])} />
            <span>{i === 1 && available.length > 2 ? `+${available.length - 2} photos` : 'View photo ↗'}</span>
          </button>
        ))}
        {!available.length && (
          <div className="event-placeholder">
            <Icon name={event.icon} />
            <span>{event.detail}</span>
          </div>
        )}
      </div>
      {selected !== null && (
        <EventGallery event={{...event, photos:available}} initial={selected} close={() => setSelected(null)} />
      )}
    </>
  );
}

function Hackathons() {
  return (
    <section className="section shell" id="hackathons">
      <div className="event-banner">
        <span className="event-banner-icon"><Zap size={23} /></span>
        <p>Good ideas get better <strong>when we build together.</strong></p>
        <a href="#event-cards" className="text-link">Beyond the desk <ArrowDown size={16} /></a>
      </div>
      <SectionHeading eyebrow="HACKATHONS & COMMUNITY" title={<>Outside the <span className="serif">editor.</span></>}>
        <p className="section-description">Late-night builds. Shared ideas.<br />A community that keeps me going.</p>
      </SectionHeading>
      <div className="events-grid" id="event-cards">
        {events.map(event => (
          <article className="event-card" key={event.id}>
            <div className="event-heading">
              <span className="event-icon"><Icon name={event.icon} size={23} /></span>
              <div>
                <h3>{event.title}</h3>
                <p>{event.subtitle}</p>
              </div>
              <span className="event-badge">{event.badge}</span>
            </div>
            <EventPhotos event={event} />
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
      <button className="skills-toggle" onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded} aria-controls="skills-tree">
        {expanded ? 'SHOW LESS' : 'VIEW ALL SKILLS'}
        {expanded ? <Minus size={15} /> : <Plus size={15} />}
      </button>
    </section>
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
            <button onClick={copyEmail} className="button secondary">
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
        <RotatingGlobe />
        <div className="footer-bottom" id="footer-end">
          <span>© {new Date().getFullYear()} · MADE BY RUDRO CHAKRABORTY</span>
          <span className="footer-location"><MapPin size={13} /> KOLKATA · WEST BENGAL, INDIA</span>
          <button onClick={() => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}>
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
      <SelectedWork />
      <Experience />
      <Hackathons />
      <Skills />
      <AboutIntro />
    </>
  );
}

// ─── /about Page ─────────────────────────────────────────────────────────────
function AboutPage() {
  return (
    <div className="shell page-content">
      <p className="eyebrow"><span /> ABOUT ME</p>
      {/* Bold headline matching reference style */}
      <h1 className="about-headline">
        Developer crafting<br />
        <span className="about-headline-muted">full-stack, real-world</span> systems.
      </h1>

      <div className="about-layout">
        {/* Left profile card */}
        <aside className="profile-card">
          <AboutPortrait key={profile.aboutPortrait} />
          <div className="profile-card-body">
            <h2>{profile.name}</h2>
            <p className="profile-role">Full-Stack &amp; AI Developer</p>
            <span><MapPin size={15} />{profile.city}, India</span>
            <External href={profile.github}><Github size={15} />{profile.handle}</External>
            {profile.instagram && (
              <External href={profile.instagram}><Instagram size={15} />Instagram</External>
            )}
            <ResumeLink />
          </div>
        </aside>

        {/* Right bento cards */}
        <div className="about-bento">
          {/* Who I Am */}
          <article className="about-bento-card">
            <p className="eyebrow about-bento-eyebrow">
              WHO I AM
              {/* cursor pill appears here naturally from MotionLayer */}
            </p>
            <p className="about-who-lead">
              Developer with <strong>1+ year in web development</strong> who has{' '}
              <strong>designed and built two full-stack projects</strong> and <strong>crafts things formally and professionally</strong>.
            </p>
            <p className="about-who-body">
              Based in Kolkata, West Bengal, India. You'll often find me <strong>at hackathons building cool stuff with the team</strong>, deep into an AI experiment at 2 AM,
              or exploring how software and hardware can talk to each other.
            </p>
          </article>

          {/* Experience */}
          <article className="about-bento-card about-exp-card">
            <p className="eyebrow about-bento-eyebrow">
              EXPERIENCE
            </p>
            <div className="about-exp-stat">
              <span className="about-exp-num">1<span className="about-exp-plus">+</span></span>
              <span className="about-exp-label">year in<br />web development</span>
            </div>
            <div className="about-exp-items">
              <div className="about-exp-item">
                <span className="about-exp-dot" />
                <span>Full-stack projects &amp; platforms</span>
              </div>
              <div className="about-exp-item">
                <span className="about-exp-dot" />
                <span>AI integrations &amp; LLM pipelines</span>
              </div>
              <div className="about-exp-item">
                <span className="about-exp-dot" />
                <span>5+ hackathon builds as project lead</span>
              </div>
            </div>
          </article>

          {/* Currently */}
          <article className="about-bento-card about-currently-card">
            <p className="eyebrow about-bento-eyebrow">
              CURRENTLY
            </p>
            <div className="currently-row">
              <div className="currently-icon-wrap">
                {hasImage('/images/logo-reconnect.png')
                  ? <img src="/images/logo-reconnect.png" alt="Reconnect logo" className="currently-logo" />
                  : <span className="currently-icon-fallback"><Network size={22} /></span>}
              </div>
              <div className="currently-info">
                <strong>Developer</strong>
                <span>Reconnect Network · Active</span>
              </div>
              <External href="https://reconnect-network.vercel.app/" className="currently-link" aria-label="Visit Reconnect">
                <ArrowUpRight size={18} />
              </External>
            </div>
            <div className="currently-row currently-row-secondary">
              <div className="currently-icon-wrap">
                <span className="currently-icon-fallback"><GraduationCap size={20} /></span>
              </div>
              <div className="currently-info">
                <strong>CS Student</strong>
                <span>{profile.college} · {profile.batch}</span>
              </div>
            </div>
          </article>

          {/* What I build */}
          <article className="building-bento about-bento-card">
            <p className="eyebrow about-bento-eyebrow">WHAT I BUILD</p>
            <h3>Useful ideas.<br />Thoughtful systems.</h3>
            <p>Developer communities. Accessible services. AI workspaces. Explore the projects where those interests come together.</p>
            <Link to="/work" className="text-link">Explore my work <ArrowUpRight size={17} /></Link>
          </article>
        </div>
      </div>

      {/* Bottom callout row */}
      <div className="about-bottom">
        <h2>Built with others.<br />Remembered <span className="serif">together.</span></h2>
        <p className="muted">
          Hackathons and community events are part of how I learn.<br />
          <Link to="/#hackathons" className="text-link">Explore the event journal <ArrowUpRight size={17} /></Link>
        </p>
      </div>
    </div>
  );
}

function WorkPage() {
  const [filter, setFilter] = useState('All');
  const items = filter === 'All' ? projects : projects.filter(p => p.type === filter);
  return (
    <section className="shell page-content work-page">
      <p className="eyebrow"><span /> IDEAS, MADE REAL</p>
      <h1 className="page-title">
        Things I've built<br />&amp; <span className="serif">designed.</span><sup>06</sup>
      </h1>
      <div className="work-toolbar">
        <p className="muted">A collection of experiments, platforms, and problems worth solving.</p>
        <div className="filters" aria-label="Filter projects">
          {['All', 'Full-stack', 'AI', 'Systems'].map(type => (
            <button key={type} aria-pressed={filter === type}
              className={type === filter ? 'selected' : ''} onClick={() => setFilter(type)}>
              {type}
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" role="status">{items.length} projects shown</p>
      <ProjectGrid items={items} />
    </section>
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
      <SiteIcon />
      <ScrollManager />
      <MotionLayer />
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Routes>
          <Route path="/"      element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/work"  element={<WorkPage />} />
          <Route path="*"      element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <Dock />
    </BrowserRouter>
  );
}

const root = import.meta.hot?.data.root || createRoot(document.getElementById('root'));
if (import.meta.hot) import.meta.hot.data.root = root;
root.render(<React.StrictMode><App /></React.StrictMode>);
