import type Lenis from 'lenis';

let lenisInstance: Lenis | null = null;
let rafId: number | null = null;

/**
 * Dynamically loads and initializes Lenis smooth scroll on desktop pointer devices only.
 * Mobile/touch devices never download or parse the Lenis bundle.
 */
export function initSmoothScroll(): void {
  if (typeof window === 'undefined') return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

  if (prefersReducedMotion || isTouchDevice) {
    destroySmoothScroll();
    return;
  }

  // Clean up previous instance on Astro View Transitions
  destroySmoothScroll();

  const start = async () => {
    const { default: LenisCtor } = await import('lenis');
    if (lenisInstance) return;

    lenisInstance = new LenisCtor({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    const raf = (time: number) => {
      lenisInstance?.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
  };

  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(() => {
      void start();
    }, { timeout: 600 });
  } else {
    window.setTimeout(() => {
      void start();
    }, 100);
  }
}

export function destroySmoothScroll(): void {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
}

export function pauseSmoothScroll(): void {
  lenisInstance?.stop();
}

export function resumeSmoothScroll(): void {
  lenisInstance?.start();
}
