// ─────────────────────────────────────────────────────────────────────────────
//  portfolioConfig.js  —  All personal content lives here.
//  Drop in your real URLs / asset paths and everything updates automatically.
// ─────────────────────────────────────────────────────────────────────────────

export const profile = {
  name:         'Rudro Chakraborty',
  handle:       'RUDRO-PRO',
  role:         'Full-Stack Developer, AI Engineer & Embedded Systems Builder',
  location:     'West Bengal, India',
  city:         'Barasat / Kalyani / Kolkata',

  // Education
  education:    '2nd-Year B.Tech in Computer Science & Engineering',
  college:      'JIS College of Engineering',
  university:   'MAKAUT',
  batch:        '2025–2029',

  // Images (place in /public/images/)
  heroImage:    '/images/hero-rudro.png',
  aboutImage:   '/images/about-rudro.png',
  // Swap this photo freely; aboutImage and heroImage remain fallback slots.
  aboutPortrait: '/images/about-portrait.jpg',
  faviconImage: '/favicon.svg?v=photo-1',

  // Social links — set to null to hide gracefully
  github:       'https://github.com/RUDRO-PRO/',
  linkedin:     'https://www.linkedin.com/in/rudro-chakraborty',
  instagram:    'https://www.instagram.com/_x_rudro_/',
  x:            null,
  email:        null,

  // LeetCode
  leetcodeUrl:    'https://leetcode.com/u/RUDROO/',
  leetcodeHandle: 'RUDROO',
  leetcodeStats:  '',

  // CV/Resume — place resume.pdf in /public/ or link a hosted URL
  cvUrl:        '/resume.pdf',
  get resume()  { return this.cvUrl; },
};

// ─── Projects ────────────────────────────────────────────────────────────────
export const projects = [
  {
    id: 'reconnect', name: 'RECONNECT', category: 'Full-stack platform',
    type: 'Full-stack', featured: true, color: 'violet', mark: 'reconnect',
    tagline: "Find your people. Build what's next.",
    description: 'A developer network and hackathon team-matching platform with AI-verified GitHub proof of work, a 0–100 Squad Balancer score, community chat, Google OAuth, and a companion Android app.',
    tags: ['Full-stack', 'AI matching', 'Google OAuth'],
    image: '/images/proj-reconnect.png',
    // Place the Reconnect logo at /public/images/logo-reconnect.png for the experience row
    logo: '/images/logo-reconnect.png',
    url: 'https://reconnect-network.vercel.app/',
    githubUrl: '',
  },
  {
    id: 'sanjeevani', name: 'Sanjeevani / EchoAid', category: 'AI · Healthcare',
    type: 'AI', featured: true, color: 'green', mark: 'sanjeevani',
    tagline: 'Technology that shows up when it matters.',
    description: 'Also known as EchoAid: an AI-powered emergency healthcare web application built for rapid assistance and accessibility. Developed with Team Khichuri and presented at Crazy Build and Hyperfusion 2K26.',
    tags: ['AI assistance', 'Accessibility', 'Healthcare'],
    image: '/images/proj-sanjeevani.png',
    url: null,
    githubUrl: '',
  },
  {
    id: 'kaamconnect', name: 'KaamConnect', category: 'Full-stack · Community',
    type: 'Full-stack', featured: true, color: 'orange', mark: 'kaamconnect',
    tagline: 'Local skills. Real opportunities.',
    description: 'A hyperlocal service and workforce booking platform for Kalyani and the surrounding Nadia district. Separate customer and worker dashboards, fair-wage estimation, multilingual voice accessibility, and MongoDB integration.',
    tags: ['MongoDB', 'Voice accessibility', 'Dashboards'],
    image: '/images/proj-kaamconnect.png',
    url: null,
    githubUrl: '',
  },
  {
    id: 'forgeai', name: 'Rudro-ForgeAI', category: 'AI · Workspace',
    type: 'AI', featured: true, color: 'blue', mark: 'forgeai',
    tagline: 'A workspace for your next idea.',
    description: 'An AI-powered web workspace and dashboard application, deployed on Vercel.',
    tags: ['AI workspace', 'Dashboard', 'Vercel'],
    image: '/images/proj-forgeai.png',
    url: 'https://rudroforge-ai1.vercel.app/dashboard',
    githubUrl: '',
  },
  {
    id: 'analytics', name: 'AI-Enabled Business Analytics System', category: 'AI · Data',
    type: 'AI', featured: false, color: 'amber', mark: 'analytics',
    tagline: 'From spreadsheets to a clearer picture.',
    description: 'An AI-enabled business analytics system that parses Excel and CSV spreadsheets to generate automated growth insights.',
    tags: ['Excel / CSV', 'Data analysis', 'AI insights'],
    image: '/images/proj-analytics.png',
    url: null,
    githubUrl: '',
  },
  {
    id: 'banking', name: 'Secure Banking Transaction System (C + SQL)', category: 'Systems · Security',
    type: 'Systems', featured: false, color: 'slate', mark: 'banking',
    tagline: 'Built around trust.',
    description: 'A SQL-backed transaction system in C featuring automated fraud-detection account locks for transfers over ₹1,00,000 and secondary OTP verification.',
    tags: ['C', 'SQL', 'OTP verification'],
    image: '/images/proj-banking.png',
    url: null,
    githubUrl: '',
  },
];

// ─── Hackathon / Community Events ────────────────────────────────────────────
export const events = [
  {
    id: 'hacknex',
    title: 'HackNex Season 2',
    subtitle: '36 hours of building together',
    badge: '36-Hour Hackathon',
    detail: 'A 36-hour hackathon: intense problem-solving, rapid prototyping, and pure collaborative energy.',
    photos: ['/images/hack-hacknex-1.png', '/images/hack-hacknex-2.png'],
    icon: 'zap',
  },
  {
    id: 'crazybuild',
    title: 'Crazy Build',
    subtitle: 'JIS College of Engineering · Team Khichuri',
    badge: 'Project Lead · First hackathon',
    detail: 'Where it started: my first hackathon, organized by JIS College of Engineering. Building Sanjeevani with Team Khichuri.',
    photos: ['/images/hack-crazybuild-1.png', '/images/hack-crazybuild-2.png'],
    icon: 'zap',
  },
  {
    id: 'hyperfusion',
    title: 'Hyperfusion 2K26',
    subtitle: 'JIS College of Engineering · Team Synapse',
    badge: 'Project Lead',
    detail: 'A health-tech build with Team Synapse at JIS College of Engineering, 27 August 2026.',
    photos: ['/images/hack-hyperfusion-1.png', '/images/hack-hyperfusion-2.png', '/images/hack-hyperfusion-3.png'],
    icon: 'orbit',
  },
  {
    id: 'hacktoberfest',
    title: 'AKI HACKS (MLH Hacktoberfest)',
    subtitle: 'IEM · 11 Sector 4',
    badge: 'Hacker Boy',
    detail: 'Learning and building alongside the developer community at IEM.',
    photos: ['/images/hack-hacktoberfest-1.png', '/images/hack-hacktoberfest-2.png'],
    icon: 'code',
  },
  {
    id: 'buildwithai',
    title: 'Build with AI',
    subtitle: 'JIS College of Engineering',
    badge: 'Tech event',
    detail: 'Exploring AI with the campus tech community at JIS College of Engineering.',
    photos: ['/images/hack-buildwithai-1.png'],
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
  { title: 'RECONNECT', context: 'Reconnect Network · Developer', logo: '/images/logo-reconnect.png', period: 'Currently', description: 'Main developer of Reconnect — designing and building a full-stack platform.', icon: 'code', badge: 'Developer' },
  { title: 'Full-stack & AI developer', context: 'Independent projects', period: 'Currently', description: 'Building full-stack web applications and AI integrations.', icon: 'code', badge: 'Builder' },
  { title: 'Hackathon project lead', context: '5+ hackathon builds', period: 'Hackathons & events', description: 'Leading projects from an idea to a working build, collaborating with teams under real deadlines.', icon: 'zap', badge: 'Project Lead' },
  { title: 'Computer science student', context: 'JIS College of Engineering · MAKAUT', period: '2025 — 2029', description: '2nd-year B.Tech in CSE. Exploring algorithms, software systems, and embedded hardware.', icon: 'graduation', badge: 'Learning' },
];

// ─── Cursor badge text by section ────────────────────────────────────────────
export const cursorLabels = {
  default:     'Hey, this is me',
  hero:        'Hey, this is me',
  about:       'A bit about me',
  experience:  'These are my experiences',
  hackathons:  'Outside the editor',
  skills:      'What I build with',
  work:        'This is my work',
  contact:     'Say hello',
  project:     'This is my work',
  event:       'Outside the editor',
};

export const portfolioConfig = { profile, projects, events, skills, roles, cursorLabels };
