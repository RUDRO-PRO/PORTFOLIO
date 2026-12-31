// ─────────────────────────────────────────────────────────────────────────────
//  portfolioConfig.js  —  All personal content lives here.
//  Drop in your real URLs / asset paths and everything updates automatically.
// ─────────────────────────────────────────────────────────────────────────────

export const profile = {
  name: 'Rudro Chakraborty',
  handle: 'RUDRO-PRO',
  role: 'Full-Stack & AI Developer',
  currentRole: 'Backend Developer at Reconnect Network',
  location: 'West Bengal, India',
  city: 'Barasat / Kalyani / Kolkata',

  // Education
  education: '2nd-Year B.Tech in Computer Science & Engineering',
  college: 'JIS College of Engineering',
  university: 'MAKAUT',
  batch: '2025–2029',

  // Images (place in /public/images/)
  heroImage: '/images/hero-rudro.webp',
  aboutImage: '/images/about-rudro.webp',
  // Swap this photo freely; aboutImage and heroImage remain fallback slots.
  aboutPortrait: '/images/about-portrait.webp',
  faviconImage: '/favicon.svg?v=photo-1',

  // Social links — set to null to hide gracefully
  github: 'https://github.com/RUDRO-PRO/',
  linkedin: 'https://www.linkedin.com/in/rudro-chakraborty',
  instagram: 'https://www.instagram.com/_x_rudro_/',
  x: null,
  email: null,

  // LeetCode
  leetcodeUrl: 'https://leetcode.com/u/RUDROO/',
  leetcodeHandle: 'RUDROO',
  leetcodeStats: '',

  // CV/Resume — place Rudro_resume.pdf in /public/ or link a hosted URL
  cvUrl: '/Rudro_resume.pdf',
  get resume() { return this.cvUrl; },
};

// ─── Projects ────────────────────────────────────────────────────────────────
export const projects = [
  {
    id: 'reconnect', name: 'RECONNECT', category: 'Full-stack platform',
    type: 'Full-stack', featured: true, color: 'violet', mark: 'reconnect',
    tagline: "Find your people. Build what's next.",
    description: 'A developer network and hackathon team-matching platform with AI-verified GitHub proof of work, a 0–100 Squad Balancer score, community chat, Google OAuth, and a companion Android app.',
    tags: ['Full-stack', 'AI matching', 'Google OAuth'],
    image: '/images/proj-reconnect.webp',
    // Place the Reconnect logo at /public/images/logo-reconnect.png for the experience row
    logo: '/logos/reconnect.webp',
    url: 'https://reconnect-network.vercel.app/',
    githubUrl: '',
  },
  {
    id: 'hackmate', name: 'HackMate', category: 'Full-stack · AI judging',
    type: 'Full-stack', categories: ['Full-stack', 'AI'], featured: true, color: 'slate', mark: 'hackmate',
    tagline: 'Hackathons judged with clarity.',
    description: 'An offline-first judging platform for college hackathons. Judges can record scores and voice notes without Wi-Fi. Organizers can track judging progress, normalize scores and issue certificates.',
    highlights: [
      'Multi-round weighted judging with flexible room/table CSV mapping, encrypted team PIN credentials, and printable Smart URL Table QR sheets.',
      'Zero-install judge & mentor web workspace with email-first discovery, partial-criteria scoring, browser voice notes, and an IndexedDB offline sync queue.',
      'Fair judge-wise Z-score normalization, live floor coverage alerts, anonymized AI team scorecards with GitHub repository auto-audits, and organizer-uploaded custom per-member certificates.',
    ],
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Express', 'MongoDB (GridFS)', 'IndexedDB', 'Expo React Native'],
    tags: ['Full-stack', 'AI feedback', 'Offline PWA'],
    image: '/images/proj-hackmate.png',
    url: 'https://hackmate-tech.vercel.app',
    githubUrl: 'https://github.com/RUDRO-PRO/HACKMATE',
  },
];

// ─── Hackathon / Community Events ────────────────────────────────────────────
// Set mobileObjectPosition to override objectPosition on phones (up to 560px).
export const events = [
  {
    id: 'hacknex',
    title: 'HackNex Season 2',
    subtitle: '36 hours of building together · Team Khichuri',
    badge: '36-Hour Hackathon',
    detail: 'A 36-hour hackathon with Team Khichuri: intense problem-solving, rapid prototyping, and pure collaborative energy.',
    photos: [
      { src: '/images/hack-hacknex-1.webp', width: 1440, height: 810, objectPosition: '100% 30%' },
      { src: '/images/hack-hacknex-2.webp', width: 1440, height: 810, objectPosition: '50% 50%' },
    ],
    logo: '/logos/hacknex.webp',
    logoTheme: 'dark',
    icon: 'zap',
  },
  {
    id: 'crazybuild',
    title: 'Crazy Build',
    subtitle: 'JIS College of Engineering · Team Codex',
    badge: 'Project Lead · First hackathon',
    detail: 'Where it started: my first hackathon, organized by JIS College of Engineering — building with Team Codex.',
    photos: [
      { src: '/images/hack-crazybuild-1.webp', width: 1392, height: 928, objectPosition: '50% 50%' },
      { src: '/images/hack-crazybuild-2.webp', width: 1392, height: 928, objectPosition: '50% 50%' },
    ],
    logo: '/logos/crazybuild.webp',
    logoTheme: 'light',
    icon: 'zap',
  },
  {
    id: 'hyperfusion',
    title: 'Hyperfusion 2K26',
    subtitle: 'JIS College of Engineering · Team Synapse',
    badge: 'Project Lead',
    detail: 'A health-tech build with Team Synapse at JIS College of Engineering, 27 August 2026.',
    photos: [
      { src: '/images/hack-hyperfusion-1.webp', width: 1440, height: 1080, objectPosition: '85% 35%' },
      { src: '/images/hack-hyperfusion-2.webp', width: 1440, height: 1080, objectPosition: '50% 45%' },
      { src: '/images/hack-hyperfusion-3.webp', width: 1440, height: 1080, objectPosition: '50% 50%' },
    ],
    logo: '/logos/hyperfusion.webp',
    logoTheme: 'dark',
    icon: 'orbit',
  },
  {
    id: 'hacktoberfest',
    title: 'AKI HACKS (MLH Hacktoberfest)',
    subtitle: 'IEM · 11 Sector 4',
    badge: 'Hacker Boy',
    detail: 'Learning and building alongside the developer community at IEM.',
    photos: [
      { src: '/images/hack-hacktoberfest-1.webp', width: 1400, height: 933, objectPosition: '50% 43%' },
      { src: '/images/hack-hacktoberfest-2.webp', width: 1400, height: 933, objectPosition: '80% 35%', mobileObjectPosition: '85% 35%' },
    ],
    logo: '/logos/akihacks.webp',
    logoTheme: 'light',
    icon: 'code',
  },
  {
    id: 'buildwithai',
    title: 'Build with AI',
    subtitle: 'JIS College of Engineering · Team Khichuri',
    badge: 'Tech event',
    detail: 'Exploring AI and building with Team Khichuri at the JIS College of Engineering campus tech community.',
    photos: [
      { src: '/images/hack-buildwithai-1.webp', width: 909, height: 921, objectPosition: '50% 35%' },
    ],
    logo: '/logos/jis.webp',
    logoTheme: 'light',
    icon: 'sparkles',
  },
];

// ─── Skills ──────────────────────────────────────────────────────────────────
export const skills = [
  {
    title: 'Languages & core', icon: 'code',
    items: ['C', 'C++', 'Python', 'Java', 'JavaScript', 'TypeScript', 'HTML5', 'CSS3', 'SQL'],
  },
  {
    title: 'Frontend & UI', icon: 'layout',
    items: ['React', 'Next.js', 'Vite', 'Tailwind CSS', 'Responsive UI', 'Interactive Motion'],
  },
  {
    title: 'Backend, AI & cloud', icon: 'sparkles',
    items: ['Node.js', 'Express.js', 'FastAPI', 'REST APIs', 'Multi-Provider LLM Pipelines', 'Git', 'GitHub', 'Vercel'],
  },
  {
    title: 'Databases & hardware', icon: 'cpu',
    items: ['MongoDB', 'Supabase', 'MySQL', 'Arduino Uno', 'ESP32', 'Raspberry Pi'],
  },
];

// ─── Experience / Build Roles ─────────────────────────────────────────────────
// Exact order as specified: Reconnect → Full-stack dev → Hackathon lead → CS student
export const roles = [
  {
    title: profile.currentRole,
    context: 'RECONNECT',
    logo: '/logos/reconnect.webp',
    logoTheme: 'light',
    period: 'Currently',
    description: 'Building the backend for a network that helps developers find hackathon teammates.',
    icon: 'code',
    badge: 'Developer',
  },
  {
    title: 'Full-stack & AI developer',
    context: 'Independent projects',
    logo: null,
    period: 'Currently',
    description: 'Building full-stack web applications and AI integrations.',
    icon: 'code',
    badge: 'Builder',
  },
  {
    title: 'Hackathon project lead',
    context: '5+ hackathon builds · Khichuri · Codex · Synapse',
    logo: '/logos/hyperfusion.webp',
    logoTheme: 'dark',
    miniLogos: [
      { src: '/logos/hacknex.webp', alt: 'HackNex Season 2' },
      { src: '/logos/crazybuild.webp', alt: 'Crazy Build' },
      { src: '/logos/hyperfusion.webp', alt: 'HyperFusion 2K26' },
      { src: '/logos/akihacks.webp', alt: 'AKI HACKS' },
    ],
    period: 'Hackathons & events',
    description: 'Leading projects from an idea to a working build, collaborating with teams under real deadlines.',
    icon: 'zap',
    badge: 'Project Lead',
  },
  {
    title: 'Computer science student',
    context: 'JIS College of Engineering · MAKAUT',
    logo: '/logos/jis.webp',
    logoTheme: 'light',
    period: '2025 — 2029',
    description: '2nd-year B.Tech in CSE. Exploring algorithms, software systems, and embedded hardware.',
    icon: 'graduation',
    badge: 'Learning',
  },
];

export const cursorLabels = {
  default: 'Hey, this is me',
  hero: 'Hey, this is me',
  about: 'A bit about me',
  experience: 'These are my experiences',
  hackathons: 'Outside the editor',
  skills: 'What I build with',
  work: 'This is my work',
  contact: 'Say hello',
  project: 'This is my work',
  event: 'Outside the editor',
};

export const portfolioConfig = { profile, projects, events, skills, roles, cursorLabels };
