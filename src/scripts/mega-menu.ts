import { pauseSmoothScroll, resumeSmoothScroll } from './smooth-scroll';

export function initMegaMenu(): void {
  if (typeof window === 'undefined') return;

  const header = document.getElementById('site-header');
  if (!header || header.dataset.megaBound === 'true') return;
  header.dataset.megaBound = 'true';

  const triggers = Array.from(header.querySelectorAll<HTMLElement>('[data-mega-trigger]'));
  const panelsHost = document.getElementById('mega-panels-host');
  const panels = Array.from(header.querySelectorAll<HTMLElement>('[data-mega-panel]'));
  const backdrop = document.getElementById('mega-backdrop');
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  let hideDrawerTimer: number | null = null;
  let closeTimer: number | null = null;
  let activeMenuId: string | null = null;
  const desktopMenu = window.matchMedia('(min-width: 1024px)');

  const syncMenuHeight = () => {
    const grids = panels
      .map((panel) => panel.querySelector<HTMLElement>(':scope > .mega-box > .grid'))
      .filter((grid): grid is HTMLElement => grid !== null);

    if (!desktopMenu.matches) {
      grids.forEach((grid) => {
        grid.style.minHeight = '';
      });
      return;
    }

    grids.forEach((grid) => {
      grid.style.minHeight = '0px';
    });
    const tallest = grids.reduce((max, grid) => Math.max(max, grid.scrollHeight), 0);
    if (tallest <= 0) return;
    grids.forEach((grid) => {
      grid.style.minHeight = `${tallest}px`;
    });
  };

  // Prime desktop mega-menu panels after initial paint so the very first hover glides smoothly without layout jerk
  if (window.innerWidth >= 1024 && panelsHost && panelsHost.dataset.primed !== 'true') {
    const prime = () => {
      if (panelsHost.dataset.primed !== 'true') {
        panelsHost.dataset.primed = 'true';
      }
      syncMenuHeight();
    };
    if ('requestIdleCallback' in window) {
      (window as Window & { requestIdleCallback: (cb: () => void) => void }).requestIdleCallback(prime);
    } else {
      window.setTimeout(prime, 180);
    }
  }

  const clearCloseTimer = () => {
    if (closeTimer !== null) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
  };

  const closeAll = () => {
    clearCloseTimer();
    activeMenuId = null;

    triggers.forEach((btn) => {
      btn.setAttribute('aria-expanded', 'false');
      const chevron = btn.querySelector<SVGElement>('[data-chevron]');
      if (chevron) chevron.style.transform = 'rotate(0deg)';
    });

    panels.forEach((panel) => {
      panel.classList.remove('is-open');
      panel.setAttribute('aria-hidden', 'true');
    });

    backdrop?.classList.remove('is-open');
  };

  const scheduleClose = () => {
    if (window.innerWidth < 1024 || !activeMenuId) return;
    clearCloseTimer();
    closeTimer = window.setTimeout(() => {
      closeTimer = null;
      closeAll();
    }, 120);
  };

  const openMenu = (id: string) => {
    clearCloseTimer();
    activeMenuId = id;
    if (panelsHost && panelsHost.dataset.primed !== 'true') {
      panelsHost.dataset.primed = 'true';
      void panelsHost.offsetHeight;
    }

    triggers.forEach((btn) => {
      const isMatch = btn.dataset.megaTrigger === id;
      btn.setAttribute('aria-expanded', isMatch ? 'true' : 'false');
      const chevron = btn.querySelector<SVGElement>('[data-chevron]');
      if (chevron) {
        chevron.style.transform = isMatch ? 'rotate(180deg)' : 'rotate(0deg)';
      }
    });

    panels.forEach((panel) => {
      const isMatch = panel.dataset.megaPanel === id;
      if (isMatch) {
        panel.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => {
          img.loading = 'eager';
        });
      }
      panel.classList.toggle('is-open', isMatch);
      panel.setAttribute('aria-hidden', isMatch ? 'false' : 'true');
    });
    backdrop?.classList.add('is-open');
  };

  triggers.forEach((btn) => {
    const id = btn.dataset.megaTrigger!;

    btn.addEventListener('click', (event) => {
      if (window.innerWidth < 1024) return;
      event.preventDefault();
      event.stopPropagation();
      if (activeMenuId === id) closeAll();
      else openMenu(id);
    });

    btn.addEventListener('mouseenter', () => {
      if (activeMenuId === id) clearCloseTimer();
    });

    btn.addEventListener('mouseleave', () => {
      if (activeMenuId === id) scheduleClose();
    });
  });

  panels.forEach((panel) => {
    const box = panel.querySelector<HTMLElement>('[data-mega-box]') ?? panel;
    box.addEventListener('mouseenter', () => {
      if (panel.dataset.megaPanel === activeMenuId) clearCloseTimer();
    });
    box.addEventListener('mouseleave', () => {
      if (panel.dataset.megaPanel === activeMenuId) scheduleClose();
    });
    panel.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeAll);
    });
  });

  backdrop?.addEventListener('mouseenter', () => {
    if (activeMenuId && window.innerWidth >= 1024) closeAll();
  });

  document.addEventListener('click', (event) => {
    if (!activeMenuId || window.innerWidth < 1024) return;
    const target = event.target;
    if (!(target instanceof Node)) return;
    const activePanel = header.querySelector<HTMLElement>(`[data-mega-panel="${activeMenuId}"]`);
    const activeTrigger = header.querySelector<HTMLElement>(`[data-mega-trigger="${activeMenuId}"]`);
    if (activePanel?.contains(target) || activeTrigger?.contains(target)) return;
    closeAll();
  });

  backdrop?.addEventListener('click', closeAll);

  // Mobile Drawer
  const closeMobileDrawer = () => {
    if (!mobileDrawer || !mobileToggle) return;
    if (hideDrawerTimer !== null) window.clearTimeout(hideDrawerTimer);
    mobileDrawer.dataset.open = 'false';
    mobileDrawer.classList.add('pointer-events-none', 'opacity-0', '-translate-y-2');
    mobileDrawer.classList.remove('pointer-events-auto', 'opacity-100', 'translate-y-0');
    mobileToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    resumeSmoothScroll();
    hideDrawerTimer = window.setTimeout(() => {
      if (mobileDrawer.dataset.open === 'false') mobileDrawer.hidden = true;
    }, 260);
  };

  const openMobileDrawer = () => {
    if (!mobileDrawer || !mobileToggle) return;
    if (hideDrawerTimer !== null) window.clearTimeout(hideDrawerTimer);
    mobileDrawer.hidden = false;
    requestAnimationFrame(() => {
      mobileDrawer.dataset.open = 'true';
      mobileDrawer.classList.remove('pointer-events-none', 'opacity-0', '-translate-y-2');
      mobileDrawer.classList.add('pointer-events-auto', 'opacity-100', 'translate-y-0');
      mobileToggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      pauseSmoothScroll();
    });
  };

  mobileToggle?.addEventListener('click', () => {
    const isOpen = mobileDrawer?.dataset.open === 'true';
    if (isOpen) closeMobileDrawer();
    else openMobileDrawer();
  });

  const accordionButtons = mobileDrawer?.querySelectorAll<HTMLButtonElement>('[data-mobile-accordion]');
  accordionButtons?.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.mobileAccordion!;
      const content = document.getElementById(`mobile-acc-${targetId}`);
      const isOpen = content?.dataset.open === 'true';

      mobileDrawer?.querySelectorAll<HTMLElement>('.accordion-content').forEach((el) => {
        el.dataset.open = 'false';
      });
      accordionButtons.forEach((b) => {
        b.setAttribute('aria-expanded', 'false');
        const icon = b.querySelector<SVGElement>('[data-chevron]');
        if (icon) icon.style.transform = 'rotate(0deg)';
      });

      if (!isOpen && content) {
        content.dataset.open = 'true';
        btn.setAttribute('aria-expanded', 'true');
        const icon = btn.querySelector<SVGElement>('[data-chevron]');
        if (icon) icon.style.transform = 'rotate(180deg)';
      }
    });
  });

  mobileDrawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMobileDrawer);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAll();
      closeMobileDrawer();
    }
  });

  window.addEventListener('resize', syncMenuHeight, { passive: true });
  desktopMenu.addEventListener('change', syncMenuHeight);
  if (window.innerWidth >= 1024) window.requestAnimationFrame(syncMenuHeight);
}
