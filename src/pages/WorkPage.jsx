import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight, Code2, Github, Network, Plus, ShieldCheck, Sparkles, UserRound, X,
} from 'lucide-react';
import { profile, projects } from '../data/portfolioConfig';
import { External, hasImage } from '../components/SharedUI';

const Marks = {
  reconnect: Network,
  hackmate: ShieldCheck,
  kaamconnect: UserRound,
  forgeai: Sparkles,
};

function ProjectVisual({ project }) {
  const [failed, setFailed] = useState(!hasImage(project.image));
  const Mark = Marks[project.mark] || Code2;
  return (
    <div className={`project-visual ${project.color}`}>
      {!failed && (
        <img
          src={project.image}
          alt={`${project.name} preview`}
          width="1280"
          height="720"
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
      {failed && (
        <div className="project-art" aria-label={`${project.name} illustrative cover`}>
          <span className="art-kicker">{project.category}</span>
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-grid" />
          <div className="art-center">
            <span className="art-icon"><Mark size={36} strokeWidth={1.4} /></span>
            <span className="art-wordmark">
              {project.name === 'Rudro-ForgeAI' ? 'forge' : project.name.toLowerCase()}
              <span className="art-dot">.</span>
            </span>
            <p>{project.tagline}</p>
          </div>
          <span className="art-bottom">
            {project.tags[0]} <span>{project.id === 'hackmate' ? '•' : '✦'}</span> {project.tags[1]}
          </span>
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
    return () => {
      dialog.close();
      document.body.style.overflow = prev;
      opener?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="project-dialog"
      onCancel={close}
      onClick={e => { if (e.target === e.currentTarget) close(); }}
      aria-labelledby="project-title"
    >
      <div className="dialog-content">
        <button className="dialog-close icon-button" type="button" onClick={close} aria-label="Close">
          <X />
        </button>
        <p className="eyebrow">{project.category}</p>
        <h2 id="project-title">{project.name}</h2>
        <p className="dialog-tagline">{project.tagline}</p>
        <p>{project.description}</p>
        {project.highlights && (
          <section className="project-detail-section">
            <h3>Key highlights</h3>
            <ul>{project.highlights.map(item => <li key={item}>{item}</li>)}</ul>
          </section>
        )}
        {project.stack && (
          <section className="project-detail-section">
            <h3>Tech stack</h3>
            <p>{project.stack.join(' · ')}</p>
          </section>
        )}
        <div className="tags">{project.tags.map(t => <span key={t}>{t}</span>)}</div>
        <div className="dialog-actions">
          {project.url ? (
            <External href={project.url} className="button primary">
              Visit live project <ArrowUpRight size={17} />
            </External>
          ) : (
            <p className="project-note">A public demo link hasn't been added yet.</p>
          )}
          <External href={project.githubUrl || profile.github} className="text-link">
            {project.githubUrl ? 'Project source' : 'Explore my GitHub'} <Github size={17} />
          </External>
        </div>
      </div>
    </dialog>
  );
}

export default function WorkPage() {
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const items = filter === 'All'
    ? projects
    : projects.filter(p => (p.categories || [p.type]).includes(filter));

  return (
    <section className="shell page-content work-page">
      <p className="eyebrow"><span /> IDEAS, MADE REAL</p>
      <h1 className="page-title">
        Things I've built<br />&amp; <span className="serif">designed.</span>
        <sup>{String(projects.length).padStart(2, '0')}</sup>
      </h1>
      <div className="work-toolbar">
        <p className="muted">A collection of experiments, platforms, and problems worth solving.</p>
        <div className="filters" aria-label="Filter projects">
          {['All', 'Full-stack', 'AI'].map(type => (
            <button
              key={type}
              type="button"
              aria-pressed={filter === type}
              className={type === filter ? 'selected' : ''}
              onClick={() => setFilter(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" role="status">{items.length} projects shown</p>
      <div className="project-grid">
        {items.map(project => (
          <article key={project.id} className="project-card">
            <button
              type="button"
              className="project-button"
              onClick={() => setSelected(project)}
              aria-label={`View ${project.name}`}
            >
              <ProjectVisual project={project} />
              <div className="project-info">
                <div>
                  <p className="small-label">{project.category}</p>
                  <h2>{project.name}</h2>
                </div>
                <Plus size={21} />
              </div>
            </button>
            {['reconnect', 'hackmate'].includes(project.id) && (
              <p className="project-card-summary">{project.description}</p>
            )}
            <div className="tags">{project.tags.map(t => <span key={t}>{t}</span>)}</div>
            <p className={`project-availability ${project.url ? 'is-live' : ''}`}>
              {project.url ? 'Live demo available' : 'Project details & build overview'}
            </p>
            {['reconnect', 'hackmate'].includes(project.id) && (
              <External
                href={project.url}
                className="text-link project-live-link"
                aria-label={`Visit ${project.name} live demo`}
              >
                {project.url}<ArrowUpRight size={16} />
              </External>
            )}
          </article>
        ))}
      </div>
      {selected && <ProjectModal project={selected} close={() => setSelected(null)} />}
    </section>
  );
}
