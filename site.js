/* JazzTown 全站共享交互：导航、返回顶部、PDF 按需预览 */
(() => {
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  const dropdownButtons = document.querySelectorAll('.nav-dropdown-btn');
  const dropdownItems = document.querySelectorAll('.nav-item.has-dropdown');

  const syncToggle = () => {
    if (toggle && links) {
      toggle.classList.toggle('open', links.classList.contains('open'));
      toggle.setAttribute('aria-expanded', String(links.classList.contains('open')));
    }
  };
  const closeDropdowns = () => {
    dropdownItems.forEach(item => item.classList.remove('dropdown-open'));
    dropdownButtons.forEach(button => button.setAttribute('aria-expanded', 'false'));
  };
  const closeDrawer = () => {
    if (!links) return;
    links.classList.remove('open');
    closeDropdowns();
    syncToggle();
  };

  if (toggle && links) {
    toggle.setAttribute('aria-controls', 'navLinks');
    toggle.addEventListener('click', event => {
      event.stopPropagation();
      links.classList.toggle('open');
      if (!links.classList.contains('open')) closeDropdowns();
      syncToggle();
    });

    dropdownButtons.forEach(button => {
      button.addEventListener('click', event => {
        event.stopPropagation();
        const item = button.parentElement;
        const willOpen = !item.classList.contains('dropdown-open');
        closeDropdowns();
        if (willOpen) {
          item.classList.add('dropdown-open');
          button.setAttribute('aria-expanded', 'true');
        }
      });
    });

    links.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 768) closeDrawer();
      });
    });

    document.addEventListener('click', event => {
      if (!event.target.closest('.nav-item.has-dropdown')) closeDropdowns();
      if (links.classList.contains('open') && !event.target.closest('#navLinks') && !event.target.closest('#navToggle')) {
        closeDrawer();
      }
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        closeDropdowns();
        closeDrawer();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) closeDrawer();
    });
  }

  const backToTop = document.getElementById('backToTopBtn');
  if (backToTop) {
    const updateBackToTop = () => {
      backToTop.style.opacity = window.scrollY > 300 ? '1' : '0';
      backToTop.style.pointerEvents = window.scrollY > 300 ? 'auto' : 'none';
    };
    window.addEventListener('scroll', updateBackToTop, { passive: true });
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    updateBackToTop();
  }

  document.querySelectorAll('.pdf-disclosure').forEach(details => {
    details.addEventListener('toggle', () => {
      if (!details.open) return;
      const frame = details.querySelector('iframe[data-src]');
      if (frame) {
        frame.src = frame.dataset.src;
        frame.removeAttribute('data-src');
      }
    });
  });
})();
