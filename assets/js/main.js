// Menu mobile: abre/fecha o painel de navegação abaixo do header.
(() => {
  const header = document.querySelector('.header');
  const toggle = document.querySelector('.header__toggle');
  if (!header || !toggle) return;
  const use = toggle.querySelector('use');

  const setOpen = (open) => {
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    if (use) use.setAttribute('href', open ? '#i-x' : '#i-menu');
  };

  toggle.addEventListener('click', () => setOpen(!header.classList.contains('is-open')));
  header.querySelectorAll('.header__menu a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
  });
  document.addEventListener('click', (e) => {
    if (header.classList.contains('is-open') && !header.contains(e.target)) setOpen(false);
  });
  window.matchMedia('(min-width: 960px)').addEventListener('change', () => setOpen(false));
})();
