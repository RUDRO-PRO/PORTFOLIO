// All personal content, optional assets and external destinations live here.
export const profile = {
  name: 'Rudro Chakraborty', handle: 'RUDRO-PRO',
  role: 'Full-Stack Developer, AI Engineer & Embedded Systems Builder',
  location: 'West Bengal, India', city: 'Barasat / Kalyani / Kolkata',
  education: '2nd-Year B.Tech in Computer Science & Engineering',
  college: 'JIS College of Engineering', university: 'MAKAUT', batch: '2025–2029',
  heroImage: '/images/hero-rudro.png', aboutImage: '/images/about-rudro.png',
  github: 'https://github.com/RUDRO-PRO/', linkedin: 'https://www.linkedin.com/in/rudro-chakraborty',
  // Set these only when the real destinations/assets are available.
  email: null, x: null, cvUrl: '/resume.pdf',
  leetcodeUrl: 'https://leetcode.com/u/RUDROO/', leetcodeHandle: 'RUDROO', leetcodeStats: '',
  get resume() { return this.cvUrl; },
};

export const projects = [
  { id: 'reconnect', name: 'RECONNECT', category: 'Full-stack platform', type: 'Full-stack', tagline: 'Find your people. Build what’s next.', description: 'A developer network and hackathon team-matching platform with AI-verified GitHub proof of work, a 0–100 Squad Balancer score, community chat, Google OAuth, and a companion Android app.', tags: ['Full-stack', 'AI matching', 'Google OAuth'], image: '/images/proj-reconnect.png', url: 'https://reconnect-network.vercel.app/', color: 'violet', mark: 'reconnect', featured: true },
  { id: 'sanjeevani', name: 'Sanjeevani', category: 'AI · Healthcare', type: 'AI', tagline: 'Technology that shows up when it matters.', description: 'Also known as EchoAid: an AI-powered emergency healthcare web application built for rapid assistance and accessibility. Developed with Team Khichuri and presented at Crazy Build and Hyperfusion 2K26.', tags: ['AI assistance', 'Accessibility', 'Healthcare'], image: '/images/proj-sanjeevani.png', url: null, color: 'green', mark: 'sanjeevani', featured: true },
  { id: 'kaamconnect', name: 'KaamConnect', category: 'Full-stack · Community', type: 'Full-stack', tagline: 'Local skills. Real opportunities.', description: 'A hyperlocal service and workforce booking platform for Kalyani and the surrounding Nadia district. Separate customer and worker dashboards, fair-wage estimation, multilingual voice accessibility, and MongoDB integration.', tags: ['MongoDB', 'Voice accessibility', 'Dashboards'], image: '/images/proj-kaamconnect.png', url: null, color: 'orange', mark: 'kaamconnect', featured: true },
  { id: 'forgeai', name: 'Rudro-ForgeAI', category: 'AI · Workspace', type: 'AI', tagline: 'A workspace for your next idea.', description: 'An AI-powered web workspace and dashboard application, deployed on Vercel.', tags: ['AI workspace', 'Dashboard', 'Vercel'], image: '/images/proj-forgeai.png', url: 'https://rudroforge-ai1.vercel.app/dashboard', color: 'blue', mark: 'forgeai', featured: true },
  { id: 'analytics', name: 'Business Analytics', category: 'AI · Data', type: 'AI', tagline: 'From spreadsheets to a clearer picture.', description: 'An AI-enabled business analytics system that parses Excel and CSV spreadsheets to generate automated growth insights.', tags: ['Excel / CSV', 'Data analysis', 'AI insights'], image: '/images/proj-analytics.png', url: null, color: 'amber', mark: 'analytics' },
  { id: 'banking', name: 'Secure Banking System', category: 'Systems · Security', type: 'Systems', tagline: 'Built around trust.', description: 'A SQL-backed transaction system in C featuring automated fraud-detection account locks for transfers over ₹1,00,000 and secondary OTP verification.', tags: ['C', 'SQL', 'OTP verification'], image: '/images/proj-banking.png', url: null, color: 'slate', mark: 'banking' },
];

export const events = [
  { id: 'hacknex', title: 'HackNex Season 2', subtitle: '35 hours of building together', badge: '35-Hour Hackathon', detail: 'A 35-hour hackathon experience: building, problem solving, and collaborating with the team.', photos: ['/images/hack-hacknex-1.png', '/images/hack-hacknex-2.png'], icon: 'zap' },
  { id: 'hacktoberfest', title: 'MLH Hacktoberfest', subtitle: 'IEM · Institute of Engineering & Management', badge: 'Participant', detail: 'Learning and building alongside the developer community at IEM.', photos: ['/images/hack-hacktoberfest-1.png', '/images/hack-hacktoberfest-2.png'], icon: 'code' },
  { id: 'buildwithai', title: 'Build with AI', subtitle: 'JIS College of Engineering', badge: 'Tech event', detail: 'Exploring AI with the campus tech community at JIS College of Engineering.', photos: ['/images/hack-buildwithai-1.png'], icon: 'sparkles' },
  { id: 'hyperfusion', title: 'Hyperfusion 2K26', subtitle: 'JIS College of Engineering · Team Synapse', badge: 'Hackathon', detail: 'A health-tech build with Team Synapse at JIS College of Engineering on 27 August 2026.', photos: ['/images/hack-hyperfusion-1.png', '/images/hack-hyperfusion-2.png', '/images/hack-hyperfusion-3.png'], icon: 'orbit' },
  { id: 'crazybuild', title: 'Crazy Build', subtitle: 'JIS College of Engineering · Team Khichuri', badge: 'My first hackathon', detail: 'Where it started: my first hackathon, organized by JIS College of Engineering. Building Sanjeevani with Team Khichuri.', photos: ['/images/hack-crazybuild-1.png', '/images/hack-crazybuild-2.png'], icon: 'zap' },
];

export const skills = [
  { title: 'Languages & core', icon: 'code', items: ['C', 'C++', 'Python', 'Java', 'JavaScript', 'TypeScript', 'HTML5', 'CSS3', 'SQL'] },
  { title: 'Frontend & UI', icon: 'layout', items: ['React', 'Next.js', 'Vite', 'Tailwind CSS', 'Responsive UI', 'Interactive Motion'] },
  { title: 'Backend, AI & cloud', icon: 'sparkles', items: ['Node.js', 'Express.js', 'FastAPI', 'REST APIs', 'Multi-Provider LLM Pipelines', 'Git', 'GitHub', 'Vercel'] },
  { title: 'Databases & hardware', icon: 'cpu', items: ['MongoDB', 'Supabase', 'MySQL', 'Arduino Uno', 'ESP32', 'Raspberry Pi'] },
];

export const roles = [
  { title: 'Full-stack & AI developer', context: 'Independent projects', period: 'Project-based', description: 'Building developer platforms, accessible applications, and AI-powered workspaces.', icon: 'code', badge: 'Builder' },
  { title: 'Hackathon builder', context: 'Team Khichuri · Sanjeevani', period: 'Hackathons & events', description: 'Turning ideas into working products alongside a team of curious builders.', icon: 'zap', badge: 'Collaborator' },
  { title: 'Computer science student', context: 'JIS College of Engineering · MAKAUT', period: '2025 — 2029', description: 'B.Tech in CSE. Exploring algorithms, software systems, and the hardware underneath.', icon: 'graduation', badge: 'Learning' },
];

// Paste exact project repository URLs here or on each project record.
projects.forEach(project => { project.githubUrl ??= ''; });
export const portfolioConfig = { profile, projects, events, skills, roles };
