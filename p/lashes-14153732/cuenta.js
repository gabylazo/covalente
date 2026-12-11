// cuenta.js (Covalente, Diseño, 10/12/2026), para Lashes Francheska: las cifras se cuentan hasta su número al llegar a la pantalla.
// Lo mismo que ../comun/contar-cifras.js, con una diferencia pedida por la Dirección (10/12): la cifra final está SIEMPRE escrita;
// solo se pone a cero en el momento de empezar a contar, así que una captura o una pantalla sin desplazar nunca enseña «0 €».
// Uso: <span data-cuenta>80</span>, <span data-cuenta>1.080&nbsp;€</span>. Nunca en teléfonos, horas, fechas ni números de portal.
(() => {
  const els = [...document.querySelectorAll('[data-cuenta]')];
  if (!els.length || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const RE = /^(\D*?)(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?(\D*)$/;
  const fmt = (v, dec, miles) => { let s = v.toFixed(dec).replace('.', ','); if (miles) s = s.replace(/^(\d+)/, n => n.replace(/\B(?=(\d{3})+(?!\d))/g, '.')); return s; };
  const ease = t => 1 - Math.pow(1 - t, 3);
  const cuenta = el => {
    const txt = el.textContent.trim(), m = txt.match(RE); if (!m) return;
    const dec = m[3] ? m[3].length : 0, miles = m[2].includes('.'), fin = parseFloat(m[2].replace(/\./g, '') + (dec ? '.' + m[3] : ''));
    const desde = el.dataset.desde !== undefined ? +el.dataset.desde : 0, t0 = performance.now(), dur = 1200;
    el.setAttribute('aria-label', txt); el.style.fontVariantNumeric = 'tabular-nums';
    const paso = now => { const t = Math.min(1, (now - t0) / dur), v = desde + (fin - desde) * ease(t);
      el.textContent = t < 1 ? m[1] + fmt(dec ? v : Math.round(v), dec, miles) + m[4] : txt;
      if (t < 1) requestAnimationFrame(paso); else el.removeAttribute('aria-label'); };
    requestAnimationFrame(paso);
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); cuenta(e.target); } }), {threshold: .6});
  els.forEach(el => io.observe(el));
})();
