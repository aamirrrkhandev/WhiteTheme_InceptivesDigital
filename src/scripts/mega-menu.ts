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

  let closeTimer: number | null = null;
  let hideHostTimer: number | null = null;
  let hideDrawerTimer: number | null = null;

  const clearTimers = () => {
    if (closeTimer !== null) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    if (hideHostTimer !== null) {
      window.clearTimeout(hideHostTimer);
      hideHostTimer = null;
    }
  };

  const closeAll = () => {
    clearTimers();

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

    hideHostTimer = window.setTimeout(() => {
      if (panelsHost) panelsHost.hidden = true;
    }, 280);
  };

  const scheduleClose = () => {
    if (closeTimer !== null) window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(closeAll, 160);
  };

  const openMenu = (id: string) => {
    clearTimers();
    if (panelsHost) panelsHost.hidden = false;

    triggers.forEach((btn) => {
      const isMatch = btn.dataset.megaTrigger === id;
      btn.setAttribute('aria-expanded', isMatch ? 'true' : 'false');
      btn.classList.toggle('text-[#2fd372]', isMatch);
      const chevron = btn.querySelector<SVGElement>('[data-chevron]');
      if (chevron) {
        chevron.style.transform = isMatch ? 'rotate(180deg)' : 'rotate(0deg)';
      }
    });

    requestAnimationFrame(() => {
      panels.forEach((panel) => {
        const isMatch = panel.dataset.megaPanel === id;
        panel.classList.toggle('is-open', isMatch);
        panel.setAttribute('aria-hidden', isMatch ? 'false' : 'true');
      });
      backdrop?.classList.add('is-open');
    });
  };

  triggers.forEach((btn) => {
    const id = btn.dataset.megaTrigger!;

    btn.addEventListener('mouseenter', () => {
      if (window.innerWidth >= 1024) openMenu(id);
    });

    btn.addEventListener('mouseleave', () => {
      if (window.innerWidth >= 1024) scheduleClose();
    });

    btn.addEventListener('click', () => {
      closeAll();
    });
  });

  panels.forEach((panel) => {
    panel.addEventListener('mouseenter', clearTimers);
    panel.addEventListener('mouseleave', () => {
      if (window.innerWidth >= 1024) scheduleClose();
    });
    panel.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeAll);
    });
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
}
