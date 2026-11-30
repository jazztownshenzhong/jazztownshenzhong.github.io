(() => {
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.setAttribute('aria-controls', 'navLinks');
    toggle.setAttribute('aria-expanded', 'false');
    const sync = () => toggle.setAttribute('aria-expanded', String(links.classList.contains('open')));
    toggle.addEventListener('click', sync);
    links.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      toggle.classList.remove('open');
      links.classList.remove('open');
      sync();
    }));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        toggle.classList.remove('open');
        links.classList.remove('open');
        document.querySelectorAll('.nav-item.dropdown-open').forEach(item => item.classList.remove('dropdown-open'));
        document.querySelectorAll('.nav-dropdown-btn').forEach(button => button.setAttribute('aria-expanded', 'false'));
        sync();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) {
        toggle.classList.remove('open');
        links.classList.remove('open');
        sync();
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
