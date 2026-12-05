import React from 'react';
import { Code2, Cpu, Sparkles, Zap, Orbit, GraduationCap, LayoutGrid, Download } from 'lucide-react';
import { profile } from '../data/portfolioConfig';

const icons = {
  code: Code2,
  cpu: Cpu,
  sparkles: Sparkles,
  zap: Zap,
  orbit: Orbit,
  graduation: GraduationCap,
  layout: LayoutGrid,
};

const localImages = new Set(
  [
    ...Object.keys(import.meta.glob('/public/images/*')),
    ...Object.keys(import.meta.glob('/public/logos/*')),
  ].map(p => p.replace('/public', ''))
);

const pdfExists = Object.keys(import.meta.glob('/public/*.pdf')).some(
  p => p.replace('/public', '') === profile.resume
);

export const hasImage = path => Boolean(path) && (localImages.has(path) || /^https?:\/\//.test(path));

export function Icon({ name, ...props }) {
  const C = icons[name] || Code2;
  return <C {...props} />;
}

export function External({ href, children, ...props }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  );
}

export function Callout({ children, className = '' }) {
  return <span className={`callout ${className}`}>{children}</span>;
}

export function SectionHeading({ eyebrow, title, as: Heading = 'h2', children }) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow"><span />{eyebrow}</p>
        <Heading>{title}</Heading>
      </div>
      {children}
    </div>
  );
}

export function ResumeLink({ compact = false }) {
  if (profile.resume && (pdfExists || /^https?:/.test(profile.resume))) {
    return (
      <a
        href={profile.resume}
        download
        className={compact ? 'dock-item' : 'button secondary'}
        aria-label="Download Résumé"
        title="Download Résumé"
      >
        <Download size={18} />
        {compact ? <span className="tooltip">Download Résumé</span> : 'Download Résumé'}
      </a>
    );
  }
  return (
    <span
      tabIndex="0"
      role="note"
      aria-label="Résumé not provided yet"
      className={compact ? 'dock-item unavailable' : 'button secondary unavailable'}
    >
      <Download size={18} />
      {!compact && 'CV coming soon'}
      <span className="tooltip">Résumé not provided yet</span>
    </span>
  );
}

export function LeetCodeLink({ compact = false }) {
  const body = (
    <>
      <Code2 size={18} />
      {compact
        ? <span className="tooltip">LeetCode{!profile.leetcodeUrl && ' · coming soon'}</span>
        : `LeetCode${profile.leetcodeHandle ? ` · ${profile.leetcodeHandle}` : ''}`}
    </>
  );
  return profile.leetcodeUrl ? (
    <External href={profile.leetcodeUrl} className={compact ? 'dock-item' : 'text-link'} aria-label="LeetCode">
      {body}
    </External>
  ) : (
    <span className={compact ? 'dock-item unavailable' : 'text-link unavailable'} tabIndex="0">
      {body}
    </span>
  );
}
