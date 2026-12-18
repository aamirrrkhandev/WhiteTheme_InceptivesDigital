import type Lenis from 'lenis';

let lenisInstance: Lenis | null = null;
let rafId: number | null = null;
let anchorListenerBound = false;

function bindSmoothAnchorLinks(): void {
  if (anchorListenerBound || typeof document === 'undefined') return;
  anchorListenerBound = true;

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    const targetNode = e.target as HTMLElement | null;
    const link = targetNode?.closest<HTMLAnchorElement>('a[href*="#"]');
    if (!link) return;

    const rawHref = link.getAttribute('href');
    if (!rawHref || rawHref === '#') return;

    const url = new URL(link.href, window.location.href);
    const samePage =
      url.origin === window.location.origin &&
      url.pathname.replace(/\/+$/, '') === window.location.pathname.replace(/\/+$/, '');
    if (!samePage || !url.hash) return;

    const id = decodeURIComponent(url.hash.slice(1));
    const targetEl = document.getElementById(id);
    if (!targetEl) return;

    e.preventDefault();
    if (window.location.hash !== url.hash) {
      history.pushState(null, '', url.hash);
    }
    scrollToElement(targetEl);
  });
}

/**
 * Dynamically loads and initializes Lenis smooth scroll on desktop pointer devices only.
 * Mobile/touch devices never download or parse the Lenis bundle.
 */
export function initSmoothScroll(): void {
  if (typeof window === 'undefined') return;

  bindSmoothAnchorLinks();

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

export function scrollToElement(el: HTMLElement): void {
  const headerVar = getComputedStyle(document.documentElement).getPropertyValue('--header-height');
  const header = Number.parseFloat(headerVar) || 88;
  const top = el.getBoundingClientRect().top + window.scrollY - header - 12;
  const target = Math.max(0, top);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced) {
    window.scrollTo(0, target);
    return;
  }

  const distance = Math.abs(target - window.scrollY);
  // Smooth cinematic pace (~1900px/s) gliding cleanly past every section
  const seconds = Math.min(3.8, Math.max(1.2, distance / 1900));
  const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

  if (lenisInstance) {
    lenisInstance.scrollTo(target, {
      duration: seconds,
      easing: easeInOutSine,
      lock: false,
    });
    return;
  }

  const start = window.scrollY;
  const delta = target - start;
  const duration = seconds * 1000;
  const t0 = performance.now();
  let cancelled = false;

  const cancel = () => {
    cancelled = true;
    window.removeEventListener('wheel', cancel);
    window.removeEventListener('touchstart', cancel);
  };
  window.addEventListener('wheel', cancel, { passive: true, once: true });
  window.addEventListener('touchstart', cancel, { passive: true, once: true });

  const step = (now: number) => {
    if (cancelled) return;
    const p = Math.min(1, (now - t0) / duration);
    window.scrollTo(0, start + delta * easeInOutSine(p));
    if (p < 1) {
      requestAnimationFrame(step);
    } else {
      cancel();
    }
  };
  requestAnimationFrame(step);
}
