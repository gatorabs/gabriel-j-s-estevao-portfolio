const ICONS = {
  moon: '<svg class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
  sun: '<svg class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
};

document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const page = document.querySelector('.page');
  const themeToggle = document.getElementById('themeToggle');
  const languageToggle = document.getElementById('languageToggle');

  const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
  const savedLang = localStorage.getItem('portfolio-lang') || 'pt';

  root.dataset.theme = savedTheme;
  root.dataset.lang = savedLang;
  updateButtons();
  requestAnimationFrame(() => {
    page?.classList.add('is-visible');
  });

  const emailLink = document.getElementById('emailLink');
  const toast = document.getElementById('toast');
  let toastTimeout;

  emailLink?.addEventListener('click', (e) => {
    e.preventDefault();
    const email = emailLink.href.replace('mailto:', '');

    navigator.clipboard.writeText(email).then(() => {
      const text = root.dataset.lang === 'pt' ? 'Email copiado!' : 'Email copied!';
      toast.textContent = text;
      toast.classList.add('is-visible');
      clearTimeout(toastTimeout);
      toastTimeout = setTimeout(() => toast.classList.remove('is-visible'), 2000);
    }).catch(() => {
      window.location.href = emailLink.href;
    });
  });

  themeToggle.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('portfolio-theme', root.dataset.theme);
    updateButtons();
  });

  languageToggle.addEventListener('click', () => {
    root.dataset.lang = root.dataset.lang === 'pt' ? 'en' : 'pt';
    localStorage.setItem('portfolio-lang', root.dataset.lang);
    updateButtons();
  });

  // iOS Safari ignores user-scalable=no, so block pinch and double-tap zoom explicitly.
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(evt =>
    document.addEventListener(evt, (e) => e.preventDefault()));
  let lastTouchEnd = 0;
  document.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTouchEnd < 300) e.preventDefault();
    lastTouchEnd = now;
  }, { passive: false });
  document.addEventListener('touchmove', (e) => {
    if (e.touches.length > 1) e.preventDefault();
  }, { passive: false });

  // In-app browsers (LinkedIn, Instagram, Facebook...) block window.print() and downloads.
  const isInAppBrowser = /LinkedInApp|FBAN|FBAV|Instagram|Line\/|Twitter|Snapchat|MicroMessenger|; wv\)/i.test(navigator.userAgent);

  function showToast(message, duration = 2000) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.remove('is-visible'), duration);
  }

  async function openInExternalBrowser() {
    const pt = root.dataset.lang === 'pt';
    const url = location.href;
    // Android: an intent URL hands the page off to the default browser.
    if (/Android/i.test(navigator.userAgent)) {
      const u = new URL(url);
      location.href = `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=${u.protocol.replace(':', '')};action=android.intent.action.VIEW;end`;
      return;
    }
    let copied = false;
    try { await navigator.clipboard.writeText(url); copied = true; } catch (_) {}
    showToast(pt
      ? (copied ? 'Link copiado! Abra no Safari/Chrome para baixar o PDF.' : 'Abra este site no Safari/Chrome (menu ⋯) para baixar o PDF.')
      : (copied ? 'Link copied! Open it in Safari/Chrome to download the PDF.' : 'Open this site in Safari/Chrome (⋯ menu) to download the PDF.'),
    5000);
  }

  document.getElementById('exportPdf').addEventListener('click', () => {
    if (isInAppBrowser) openInExternalBrowser();
    else exportResume();
  });

  function exportResume() {
    const lang = root.dataset.lang;
    const pt = lang === 'pt';
    const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const visible = (el) => !el.dataset.langBlock && !el.dataset.langInline
      ? true : (el.dataset.langBlock || el.dataset.langInline) === lang;
    // Text of an element in the current language only.
    const text = (el) => {
      if (!el) return '';
      let out = '';
      el.childNodes.forEach(n => {
        if (n.nodeType === 3) out += n.textContent;
        else if (n.nodeType === 1 && visible(n) && !n.matches('svg, .link-arrow')) out += text(n);
      });
      return out.replace(/\s+/g, ' ').trim();
    };
    const pick = (parent, sel) => [...parent.querySelectorAll(sel)].filter(visible);
    const link = (href, label) => `<a href="${esc(href)}">${esc(label || href)}</a>`;

    const email = emailLink.getAttribute('href').replace('mailto:', '');
    const github = 'https://github.com/gatorabs';
    const linkedin = document.querySelector('a[href*="linkedin.com"]').href;
    const shortUrl = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

    let html = `<h1>Gabriel Estevão</h1>
      <p class="r-sub">${esc(text(document.querySelector('.hero-sub')).replace(/\s·\s/, ' · '))}</p>
      <p class="r-contact">${link('mailto:' + email, email)} | ${link(linkedin, shortUrl(decodeURI(linkedin)))} | ${link(github, shortUrl(github))}</p>`;

    html += `<h2>Stack</h2><p>${pick(document, '.stack-primary, .stack-secondary').map(text).map(esc).join(' · ')}</p>`;

    const entrySection = (title, selector, techLabel) => {
    html += `<h2>${title}</h2>`;
    document.querySelectorAll(selector).forEach(entry => {
      const org = text(entry.querySelector('.entry-org'));
      const orgLink = entry.querySelector('.entry-org a');
      const metas = pick(entry, '.entry-meta').filter(m => !m.classList.contains('company-duration'));
      const place = metas.map(text).map(t => t.split(' · ')[0]).join('');
      html += `<div class="r-entry"><h3>${esc(org)}${place ? ' (' + esc(place) + ')' : ''}</h3>`;
      if (orgLink) html += `<p class="r-url">${link(orgLink.href, shortUrl(orgLink.href))}</p>`;
      entry.querySelectorAll('.role-item').forEach(role => {
        const name = text(role.querySelector('.role-name'));
        const meta = text(pick(role, '.role-meta')[0]);
        const stack = text(pick(role, '.role-stack')[0]);
        html += `<div class="r-roleblock"><p class="r-role"><strong>${esc(name)}</strong> | ${esc(meta)}</p>
          ${stack ? `<p>${techLabel ? techLabel + ': ' : ''}${esc(stack)}</p>` : ''}</div>`;
      });
      html += '</div>';
    });
    };
    entrySection(pt ? 'Experiência' : 'Experience', '#experience .entry', pt ? 'Tecnologias' : 'Technologies');
    entrySection(pt ? 'Formação acadêmica' : 'Education', '#education .entry', '');


    const resume = document.getElementById('resume');
    resume.innerHTML = html;
    const prevTitle = document.title;
    document.title = pt ? 'Gabriel Estevão - Currículo' : 'Gabriel Estevão - Resume';
    window.addEventListener('afterprint', () => { document.title = prevTitle; resume.innerHTML = ''; }, { once: true });
    window.print();
  }

  function updateButtons() {
    themeToggle.innerHTML = root.dataset.theme === 'dark' ? ICONS.moon : ICONS.sun;
    languageToggle.textContent = root.dataset.lang === 'pt' ? 'EN' : 'PT';
    document.documentElement.lang = root.dataset.lang === 'pt' ? 'pt-BR' : 'en';
  }

  function calculateDuration(startDate, lang) {
    const [year, month, day] = startDate.split('-').map(Number);
    const start = new Date(year, month - 1, day);
    const now = new Date();

    let months = (now.getFullYear() - start.getFullYear()) * 12;
    months += now.getMonth() - start.getMonth();
    // Count the starting month, matching the completed roles in the timeline.
    months = Math.max(0, months + 1);

    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;

    if (years === 0) {
      const monthText = lang === 'pt' ? (months === 1 ? 'mês' : 'meses') : (months === 1 ? 'month' : 'months');
      return `${months} ${monthText}`;
    } else if (remainingMonths === 0) {
      const yearText = lang === 'pt' ? (years === 1 ? 'ano' : 'anos') : (years === 1 ? 'year' : 'years');
      return `${years} ${yearText}`;
    } else {
      const yearText = lang === 'pt' ? (years === 1 ? 'ano' : 'anos') : (years === 1 ? 'year' : 'years');
      const monthText = lang === 'pt' ? (remainingMonths === 1 ? 'mês' : 'meses') : (remainingMonths === 1 ? 'month' : 'months');
      return `${years} ${yearText} ${remainingMonths} ${monthText}`;
    }
  }

  document.querySelectorAll('.role-duration').forEach(element => {
    const durationText = calculateDuration(element.dataset.startDate, element.dataset.lang);
    element.textContent = element.textContent
      .replace(/\[duração\]/g, durationText)
      .replace(/\[duration\]/g, durationText);
  });

  document.querySelectorAll('.company-duration').forEach(element => {
    element.textContent = calculateDuration(element.dataset.startDate, element.dataset.lang);
  });
});
