/**
 * Network-aware lazy video loader:
 * - Desktop + fast connection: starts right after first paint (~100ms) so there is no 1s freeze.
 * - Mobile (<768px), Save-Data, 2G/3G, or reduced-motion: never downloads video; instant WebP poster only.
 */
export function initLazyVideos(): void {
  if (typeof window === 'undefined') return;
  const videos = document.querySelectorAll<HTMLVideoElement>('video[data-lazy-video]');
  if (!videos.length) return;

  const isMobile = window.matchMedia('(max-width: 767px)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const conn = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  }).connection;
  const isSlowOrSaveData = Boolean(
    conn?.saveData ||
      conn?.effectiveType === 'slow-2g' ||
      conn?.effectiveType === '2g' ||
      conn?.effectiveType === '3g'
  );

  if (prefersReducedMotion || isSlowOrSaveData) return;

  const startObserver = () => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const video = entry.target as HTMLVideoElement;
          const desktopOnly = video.dataset.desktopOnly === 'true';

          if (desktopOnly && isMobile) {
            observer.unobserve(video);
            continue;
          }

          if (entry.isIntersecting) {
            if (!video.dataset.loaded) {
              const sources = video.querySelectorAll<HTMLSourceElement>('source[data-src]');
              sources.forEach((source) => {
                if (source.dataset.src) {
                  source.src = source.dataset.src;
                }
              });
              video.load();
              video.dataset.loaded = 'true';
            }
            video.play().catch(() => {
              // Autoplay blocked by browser policy; poster remains visible.
            });
          } else if (video.dataset.loaded) {
            video.pause();
          }
        }
      },
      { rootMargin: '150px 0px' }
    );

    videos.forEach((video) => observer.observe(video));
  };

  // Start right after first paint frame on desktop (no 1-2.5s window.load freeze)
  requestAnimationFrame(() => {
    window.setTimeout(startObserver, 80);
  });
}
