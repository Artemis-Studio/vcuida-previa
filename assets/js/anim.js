// Animações de entrada ao rolar (v1, v2 e v3). O estilo está em assets/css/anim.css.
// O <head> de cada página põe a classe "anim" no <html> quando o sistema não pede menos
// movimento; sem ela este arquivo não faz nada e a página fica parada e inteira.
(() => {
  const root = document.documentElement;
  window.vcAnim = true; // avisa o <head> que o script chegou (senão ele tira a classe em 4 s)
  if (!root.classList.contains('anim')) return;
  if (!('IntersectionObserver' in window)) { root.classList.remove('anim'); return; }

  // os filhos de [data-anim-children] entram um a um, com o tipo do pai
  document.querySelectorAll('[data-anim-children]').forEach((parent) => {
    const type = parent.dataset.animChildren || 'up';
    for (const child of parent.children) {
      if (!child.hasAttribute('data-anim') && !child.hasAttribute('data-anim-children')) child.dataset.anim = type;
    }
  });
  const pending = new Set(document.querySelectorAll('[data-anim]'));
  pending.forEach((el) => { if (!el.dataset.anim) el.dataset.anim = 'up'; });

  const STEP = 80; // ms entre itens que entram juntos
  const MAX = 5;   // teto de passos, para o último não demorar
  let io;

  const reveal = (el, delay) => {
    if (delay == null) el.classList.add('anim-now');
    else el.style.setProperty('--anim-delay', `${delay}ms`);
    el.classList.add('is-in');
    pending.delete(el);
    io.unobserve(el);
  };

  // entra em cascata na ordem de leitura: linha por linha, da esquerda para a direita
  const revealBatch = (els) => {
    const items = els.map((el) => ({ el, r: el.getBoundingClientRect() })).sort((a, b) => a.r.top - b.r.top);
    const rows = [];
    for (const it of items) {
      const row = rows[rows.length - 1];
      if (row && it.r.top - row[0].r.top < 24) row.push(it);
      else rows.push([it]);
    }
    rows.flatMap((row) => row.sort((a, b) => a.r.left - b.r.left))
      .forEach((it, i) => reveal(it.el, Math.min(i, MAX) * STEP));
  };

  // o que já passou para cima da tela sem ser visto aparece direto, sem animar
  const revealPassed = () => {
    pending.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.height && r.bottom < 0) reveal(el);
    });
  };

  io = new IntersectionObserver((entries) => {
    revealPassed();
    const entering = entries.filter((e) => e.isIntersecting && pending.has(e.target)).map((e) => e.target);
    if (entering.length) revealBatch(entering);
  }, { rootMargin: '0px 0px -8% 0px' });
  pending.forEach((el) => io.observe(el));

  // no fim da página a margem de 8% não deixaria os últimos itens entrarem
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking || !pending.size) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      if (window.innerHeight + window.scrollY < root.scrollHeight - 4) return;
      const visible = [...pending].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.height && r.top < window.innerHeight && r.bottom > 0;
      });
      if (visible.length) revealBatch(visible);
    });
  }, { passive: true });

  // quem navega pelo teclado não pode cair num elemento ainda invisível
  document.addEventListener('focusin', (e) => {
    for (let el = e.target.closest('[data-anim]'); el; el = el.parentElement && el.parentElement.closest('[data-anim]')) {
      if (pending.has(el)) reveal(el);
    }
  });
})();
