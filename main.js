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
