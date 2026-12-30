/* JazzTown 全站共享交互：导航、返回顶部、邮箱复制、首页金句轮换、PDF 按需预览 */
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

  // 返回顶部（切换 .visible 类，保留 CSS 滑入动画）
  const backToTop = document.getElementById('backToTopBtn');
  if (backToTop) {
    const updateBackToTop = () => {
      backToTop.classList.toggle('visible', window.scrollY > 300);
    };
    window.addEventListener('scroll', updateBackToTop, { passive: true });
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    updateBackToTop();
  }

  // 联系页一键复制邮箱
  const copyBtn = document.getElementById('copyEmailBtn');
  if (copyBtn) {
    const email = copyBtn.getAttribute('data-email') || 'garfieldtang1@gmail.com';
    const defaultLabel = copyBtn.getAttribute('data-label') || copyBtn.textContent;
    const copiedLabel = copyBtn.getAttribute('data-copied') || '已复制 ✓';
    const markCopied = () => {
      copyBtn.textContent = copiedLabel;
      setTimeout(() => {
        copyBtn.textContent = defaultLabel;
      }, 2000);
    };
    const fallbackCopy = () => {
      const ta = document.createElement('textarea');
      ta.value = email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      markCopied();
    };
    copyBtn.addEventListener('click', () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(markCopied).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }
    });
  }

  // 首页随机大师金句轮换
  const quoteTextEl = document.getElementById('heroQuoteText');
  const quoteAuthorEl = document.getElementById('heroQuoteAuthor');
  const quoteNextBtn = document.getElementById('heroQuoteNext');
  const heroQuotes = Array.isArray(window.HERO_QUOTES) ? window.HERO_QUOTES : [];
  if (quoteTextEl && quoteAuthorEl && quoteNextBtn && heroQuotes.length) {
    let idx = Math.floor(Math.random() * heroQuotes.length);
    quoteTextEl.textContent = heroQuotes[idx].text;
    quoteAuthorEl.textContent = '— ' + heroQuotes[idx].author;

    quoteNextBtn.addEventListener('click', () => {
      let nextIdx;
      do {
        nextIdx = Math.floor(Math.random() * heroQuotes.length);
      } while (nextIdx === idx && heroQuotes.length > 1);
      idx = nextIdx;
      quoteTextEl.style.opacity = '0';
      quoteAuthorEl.style.opacity = '0';
      setTimeout(() => {
        quoteTextEl.textContent = heroQuotes[idx].text;
        quoteAuthorEl.textContent = '— ' + heroQuotes[idx].author;
        quoteTextEl.style.opacity = '1';
        quoteAuthorEl.style.opacity = '1';
      }, 180);
    });
  }

  // 社课 PDF 懒加载预览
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
