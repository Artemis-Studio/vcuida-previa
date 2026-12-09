// VCuida v2: menu, header com sombra ao rolar, barra de ação fixa no celular e eventos de clique nos CTAs.
(() => {
  const header = document.querySelector('[data-header]');
  const toggle = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('[data-menu]');
  const desktop = window.matchMedia('(min-width: 72em)');
  const outside = () => [
    document.querySelector('.skip'),
    document.querySelector('main'),
    document.querySelector('footer'),
    document.querySelector('[data-stickybar]'),
  ].filter(Boolean);

  // ---------------------------------------------------------------- menu
  // o nome do botão é fixo ("Menu"); o estado vai só no aria-expanded
  const setOpen = (open, { focusToggle = false } = {}) => {
    header.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('use').setAttribute('href', open ? '#i-x' : '#i-menu');
    // fora do menu nada recebe foco nem clique enquanto ele está aberto
    outside().forEach((el) => { el.inert = open; });
    if (open) menu.querySelector('a')?.focus({ preventScroll: true });
    else if (focusToggle) toggle.focus({ preventScroll: true });
    updateStickybar();
  };
  if (header && toggle && menu) {
    toggle.addEventListener('click', () => setOpen(!header.classList.contains('is-open')));
    // qualquer âncora do header (links do menu e o logo) fecha o menu
    header.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', () => {
      if (header.classList.contains('is-open')) setOpen(false);
    }));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && header.classList.contains('is-open')) setOpen(false, { focusToggle: true });
    });
    desktop.addEventListener('change', () => { if (header.classList.contains('is-open')) setOpen(false); });
  }

  // ---------------------------------------------------- header ao rolar
  const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 4);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // ----------------------------------------------- barra fixa (celular)
  // aparece depois que os botões do hero saem da tela; some dos planos até o fim (planos, dúvidas, CTA final, rodapé)
  const bar = document.querySelector('[data-stickybar]');
  const barLink = bar?.querySelector('a');
  const watched = {
    hero: document.querySelector('[data-hero-actions]'),
    planos: document.getElementById('planos'),
    duvidas: document.getElementById('duvidas'),
    final: document.querySelector('[data-cta-final]'),
    footer: document.querySelector('footer'),
  };
  const seen = { hero: true, planos: false, duvidas: false, final: false, footer: false };
  function updateStickybar() {
    if (!bar) return;
    const show = !Object.values(seen).some(Boolean) && !header?.classList.contains('is-open');
    bar.classList.toggle('is-visible', show);
    bar.setAttribute('aria-hidden', String(!show));
    barLink?.setAttribute('tabindex', show ? '0' : '-1');
  }
  if (bar && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { seen[en.target.dataset.watch] = en.isIntersecting; });
      updateStickybar();
    });
    Object.entries(watched).forEach(([key, el]) => { if (el) { el.dataset.watch = key; io.observe(el); } });
  }

  // ------------------------------------------- medição dos CTAs (GA4/GTM)
  // click cobre toque, clique e Cmd/Ctrl+clique; auxclick cobre o botão do meio (abrir em nova aba)
  const track = (e) => {
    if (e.type === 'auxclick' && e.button !== 1) return;
    const a = e.target.closest('[data-cta]');
    if (!a) return;
    const detail = { event: 'click_whatsapp', origem: a.dataset.cta };
    (window.dataLayer = window.dataLayer || []).push(detail);
    document.dispatchEvent(new CustomEvent('vcuida:cta', { detail }));
  };
  document.addEventListener('click', track);
  document.addEventListener('auxclick', track);

  // ano do copyright
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();
