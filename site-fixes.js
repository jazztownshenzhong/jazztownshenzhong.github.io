(() => {
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.setAttribute('aria-controls', 'navLinks');
    toggle.setAttribute('aria-expanded', 'false');
    const sync = () => toggle.setAttribute('aria-expanded', String(links.classList.contains('open')));
    const closeDrawer = () => {
      toggle.classList.remove('open');
      links.classList.remove('open');
      sync();
    };
    toggle.addEventListener('click', sync);
    links.querySelectorAll('a').forEach(link => link.addEventListener('click', closeDrawer));
    document.addEventListener('click', event => {
      if (!links.classList.contains('open')) return;
      if (!event.target.closest('#navLinks') && !event.target.closest('#navToggle')) {
        closeDrawer();
      }
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        document.querySelectorAll('.nav-item.dropdown-open').forEach(item => item.classList.remove('dropdown-open'));
        document.querySelectorAll('.nav-dropdown-btn').forEach(button => button.setAttribute('aria-expanded', 'false'));
        closeDrawer();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) {
        closeDrawer();
      }
    });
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
