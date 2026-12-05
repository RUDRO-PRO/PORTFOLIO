// Shared route module loaders for React.lazy and instant hover/idle prefetching
export const loadAboutPage = () => import('./pages/AboutPage');
export const loadWorkPage = () => import('./pages/WorkPage');
export const loadHackathonsPage = () => import('./pages/HackathonsPage');

const PREFETCH_MAP = {
  '/about': loadAboutPage,
  '/work': loadWorkPage,
  '/hackathons': loadHackathonsPage,
};

const prefetched = new Set();

export function prefetchRoute(path) {
  const loader = PREFETCH_MAP[path];
  if (!loader || prefetched.has(path)) return;
  prefetched.add(path);
  loader().catch(() => prefetched.delete(path));
}

export function prefetchAllRoutesIdle() {
  if (typeof navigator !== 'undefined' && navigator.connection?.saveData) return () => {};
  const run = () => {
    prefetchRoute('/about');
    prefetchRoute('/work');
    prefetchRoute('/hackathons');
  };
  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    const id = window.requestIdleCallback(run, { timeout: 1500 });
    return () => window.cancelIdleCallback(id);
  }
  const timer = setTimeout(run, 900);
  return () => clearTimeout(timer);
}
