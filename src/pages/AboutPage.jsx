import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Github, GraduationCap, Instagram, MapPin, Network, UserRound } from 'lucide-react';
import { profile } from '../data/portfolioConfig';
import { External, ResumeLink, hasImage } from '../components/SharedUI';
import { prefetchRoute } from '../routes';

function AboutPortrait() {
  const candidates = [...new Set([profile.aboutPortrait, profile.aboutImage, profile.heroImage].filter(Boolean))];
  const [index, setIndex] = useState(0);
  return index < candidates.length ? (
    <img
      src={candidates[index]}
      alt={profile.name}
      width="720"
      height="960"
      loading="eager"
      decoding="async"
      onError={() => setIndex(i => i + 1)}
    />
  ) : (
    <div className="portrait-placeholder" role="img" aria-label={profile.name}>
      <UserRound size={64} />
      <span>{profile.name}</span>
    </div>
  );
}

export default function AboutPage() {
  return (
    <div className="shell page-content">
      <p className="eyebrow"><span /> ABOUT ME</p>
      <h1 className="about-headline">
        Developer crafting<br />
        <span className="about-headline-muted">full-stack, real-world</span> systems.
      </h1>

      <div className="about-layout">
        <aside className="profile-card">
          <span className="card-light" aria-hidden="true" />
          <AboutPortrait key={profile.aboutPortrait} />
          <div className="profile-card-body">
            <h2>{profile.name}</h2>
            <p className="profile-role">{profile.role}</p>
            <span><MapPin size={15} />{profile.city}, India</span>
            <External href={profile.github}><Github size={15} />{profile.handle}</External>
            {profile.instagram && (
              <External href={profile.instagram}><Instagram size={15} />Instagram</External>
            )}
            <ResumeLink />
          </div>
        </aside>

        <div className="about-bento">
          <article className="about-bento-card">
            <span className="card-light" aria-hidden="true" />
            <p className="eyebrow about-bento-eyebrow">WHO I AM</p>
            <p className="about-who-lead">
              Developer with <strong>1+ year in web development</strong> who has{' '}
              <strong>designed and built two full-stack projects</strong> and <strong>crafts things formally and professionally</strong>.
            </p>
            <p className="about-who-body">
              Based in Kolkata, West Bengal, India. You'll often find me <strong>at hackathons building cool stuff with the team</strong>, deep into an AI experiment at 2 AM,
              or exploring how software and hardware can talk to each other.
            </p>
          </article>

          <article className="about-bento-card about-exp-card">
            <span className="card-light" aria-hidden="true" />
            <p className="eyebrow about-bento-eyebrow">EXPERIENCE</p>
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

          <article className="about-bento-card about-currently-card">
            <span className="card-light" aria-hidden="true" />
            <p className="eyebrow about-bento-eyebrow">CURRENTLY</p>
            <div className="currently-row">
              <div className="currently-icon-wrap is-light">
                {hasImage('/logos/reconnect.webp') ? (
                  <img
                    src="/logos/reconnect.webp"
                    alt="RECONNECT logo"
                    className="currently-logo"
                    width="44"
                    height="44"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <span className="currently-icon-fallback"><Network size={22} /></span>
                )}
              </div>
              <div className="currently-info">
                <strong>{profile.currentRole}</strong>
                <span>Full-stack &amp; AI development</span>
              </div>
              <External href="https://reconnect-network.vercel.app/" className="currently-link" aria-label="Visit Reconnect">
                <ArrowUpRight size={18} />
              </External>
            </div>
            <div className="currently-row currently-row-secondary">
              <div className="currently-icon-wrap is-light">
                {hasImage('/logos/jis.webp') ? (
                  <img
                    src="/logos/jis.webp"
                    alt="JIS College of Engineering logo"
                    className="currently-logo"
                    width="44"
                    height="44"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <span className="currently-icon-fallback"><GraduationCap size={20} /></span>
                )}
              </div>
              <div className="currently-info">
                <strong>CS Student</strong>
                <span>{profile.college} · {profile.batch}</span>
              </div>
            </div>
          </article>

          <article className="building-bento about-bento-card">
            <span className="card-light" aria-hidden="true" />
            <p className="eyebrow about-bento-eyebrow">WHAT I BUILD</p>
            <h3>Useful ideas.<br />Thoughtful systems.</h3>
            <p>From finding a teammate to judging the final build, I make tools for people who run and enter hackathons.</p>
            <Link
              to="/work"
              className="text-link"
              onMouseEnter={() => prefetchRoute('/work')}
              onFocus={() => prefetchRoute('/work')}
              onTouchStart={() => prefetchRoute('/work')}
            >
              Explore my work <ArrowUpRight size={17} />
            </Link>
          </article>
        </div>
      </div>

      <div className="about-bottom">
        <h2>Built with others.<br />Remembered <span className="serif">together.</span></h2>
        <p className="muted">
          Hackathons and community events are part of how I learn.<br />
          <Link
            to="/hackathons"
            className="text-link"
            onMouseEnter={() => prefetchRoute('/hackathons')}
            onFocus={() => prefetchRoute('/hackathons')}
            onTouchStart={() => prefetchRoute('/hackathons')}
          >
            Explore the event journal <ArrowUpRight size={17} />
          </Link>
        </p>
      </div>
    </div>
  );
}
