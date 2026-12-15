import { pauseSmoothScroll, resumeSmoothScroll } from './smooth-scroll';

export function initMegaMenu(): void {
  if (typeof window === 'undefined') return;

  const header = document.getElementById('site-header');
  if (!header || header.dataset.megaBound === 'true') return;
  header.dataset.megaBound = 'true';

  const triggers = Array.from(header.querySelectorAll<HTMLButtonElement>('[data-mega-trigger]'));
  const panels = Array.from(header.querySelectorAll<HTMLElement>('[data-mega-panel]'));
  const backdrop = document.getElementById('mega-backdrop');
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  let activeId: string | null = null;
  let closeTimer: number | null = null;

  const clearCloseTimer = () => {
    if (closeTimer !== null) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
  };

  const openMenu = (id: string) => {
    clearCloseTimer();
    activeId = id;

    triggers.forEach((btn) => {
      const isMatch = btn.dataset.megaTrigger === id;
      btn.setAttribute('aria-expanded', isMatch ? 'true' : 'false');
      btn.classList.toggle('text-[#2fd372]', isMatch);
      const chevron = btn.querySelector<SVGElement>('[data-chevron]');
      if (chevron) {
        chevron.style.transform = isMatch ? 'rotate(180deg)' : 'rotate(0deg)';
      }
    });

    panels.forEach((panel) => {
      const isMatch = panel.dataset.megaPanel === id;
      panel.classList.toggle('is-open', isMatch);
      panel.setAttribute('aria-hidden', isMatch ? 'false' : 'true');
    });

    backdrop?.classList.add('is-open');
  };

  const closeAll = () => {
    clearCloseTimer();
    activeId = null;

    triggers.forEach((btn) => {
      btn.setAttribute('aria-expanded', 'false');
      btn.classList.remove('text-[#2fd372]');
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
    clearCloseTimer();
    closeTimer = window.setTimeout(closeAll, 160);
  };

  // Desktop hover-intent + click toggle
  triggers.forEach((btn) => {
    const id = btn.dataset.megaTrigger!;

    btn.addEventListener('mouseenter', () => {
      if (window.innerWidth >= 1024) openMenu(id);
    });

    btn.addEventListener('mouseleave', () => {
      if (window.innerWidth >= 1024) scheduleClose();
    });

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (activeId === id) {
        closeAll();
      } else {
        openMenu(id);
      }
    });
  });

  panels.forEach((panel) => {
    panel.addEventListener('mouseenter', clearCloseTimer);
    panel.addEventListener('mouseleave', () => {
      if (window.innerWidth >= 1024) scheduleClose();
    });

    // Close menu when navigating via a link inside the panel
    panel.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeAll);
    });
  });

  backdrop?.addEventListener('click', closeAll);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAll();
      closeMobileDrawer();
    }
  });

  // Mobile Drawer
  const closeMobileDrawer = () => {
    if (!mobileDrawer || !mobileToggle) return;
    mobileDrawer.dataset.open = 'false';
    mobileDrawer.classList.add('pointer-events-none', 'opacity-0', '-translate-y-2');
    mobileDrawer.classList.remove('pointer-events-auto', 'opacity-100', 'translate-y-0');
    mobileToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    resumeSmoothScroll();
  };

  const openMobileDrawer = () => {
    if (!mobileDrawer || !mobileToggle) return;
    mobileDrawer.dataset.open = 'true';
    mobileDrawer.classList.remove('pointer-events-none', 'opacity-0', '-translate-y-2');
    mobileDrawer.classList.add('pointer-events-auto', 'opacity-100', 'translate-y-0');
    mobileToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    pauseSmoothScroll();
  };

  mobileToggle?.addEventListener('click', () => {
    const isOpen = mobileDrawer?.dataset.open === 'true';
    if (isOpen) closeMobileDrawer();
    else openMobileDrawer();
  });

  // Mobile Accordions
  const accordionButtons = mobileDrawer?.querySelectorAll<HTMLButtonElement>('[data-mobile-accordion]');
  accordionButtons?.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.mobileAccordion!;
      const content = document.getElementById(`mobile-acc-${targetId}`);
      const isOpen = content?.dataset.open === 'true';

      // Close other accordions for clean UX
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
}
