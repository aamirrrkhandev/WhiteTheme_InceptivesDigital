/**
 * Lazy-loads and plays <video data-lazy-video> only AFTER page load + idle,
 * and only when in viewport on desktop.
 * Protects both Mobile & Desktop LCP/Speed Index so poster renders first.
 */
export function initLazyVideos(): void {
  if (typeof window === 'undefined') return;
  const videos = document.querySelectorAll<HTMLVideoElement>('video[data-lazy-video]');
  if (!videos.length) return;

  const isMobile = window.matchMedia('(max-width: 767px)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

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
              // Autoplay may be blocked by browser policy; poster remains visible.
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

  const scheduleStart = () => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(() => startObserver(), { timeout: 2500 });
    } else {
      window.setTimeout(startObserver, 1200);
    }
  };

  if (document.readyState === 'complete') {
    scheduleStart();
  } else {
    window.addEventListener('load', scheduleStart, { once: true });
  }
}
