// Cifras que se cuentan hasta llegar a su número (Covalente, Dirección, 9/12/2026).
// la Dirección, 9/12: «que los números se animen, que se cuenten hasta llegar a la cifra, así en todas».
//
// Uso: <span class="cifra" data-cifra>1.936</span>, <b data-cifra>98 %</b>, <span data-cifra>+25</span>, <span data-cifra>4,9</span>.
// - El HTML lleva SIEMPRE la cifra final: sin JavaScript, con movimiento reducido o en una captura sin desplazar, se lee el número bueno.
// - Se cuenta desde 0 (o desde data-desde) cuando entra en pantalla, una sola vez, en 1,4 s con frenada al final.
// - Respeta el formato del texto: separador de miles con punto, decimales con coma, y lo que haya delante o detrás (+, %, €, h, años…).
// - Los años (data-cifra="ano", o un número de 4 cifras entre 1000 y 2100 sin punto) se cuentan desde 40 años antes, no desde 0.
// - Para lectores de pantalla, la cifra final va en aria-label mientras cuenta y se quita al terminar.
// - Ancho fijo de los dígitos (font-variant-numeric: tabular-nums) para que el texto no baile.
(() => {
  const els = [...document.querySelectorAll('[data-cifra]')];
  if (!els.length) return;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;

  const RE = /^(\D*?)(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?(\D*)$/;
  const fmt = (v, dec, miles) => {
    let s = v.toFixed(dec).replace('.', ',');
    if (miles) s = s.replace(/^(\d+)/, n => n.replace(/\B(?=(\d{3})+(?!\d))/g, '.'));
    return s;
  };
  const datos = new Map();
  els.forEach(el => {
    const txt = el.textContent.trim();
    const m = txt.match(RE);
    if (!m) return;
    const entero = m[2], dec = m[3] ? m[3].length : 0;
    const miles = entero.includes('.');
    const fin = parseFloat(entero.replace(/\./g, '') + (dec ? '.' + m[3] : ''));
    const esAno = el.dataset.cifra === 'ano' || (!miles && !dec && entero.length === 4 && fin >= 1000 && fin <= 2100);
    const desde = el.dataset.desde !== undefined ? parseFloat(el.dataset.desde) : (esAno ? fin - 40 : 0);
    datos.set(el, { pre: m[1], suf: m[4], fin, dec, miles, desde, txt });
    el.style.fontVariantNumeric = 'tabular-nums';
  });

  const ease = t => 1 - Math.pow(1 - t, 3);
  const cuenta = el => {
    const d = datos.get(el); if (!d) return;
    el.setAttribute('aria-label', d.txt);
    const dur = +(el.dataset.duracion || 1400), t0 = performance.now();
    const paso = now => {
      const t = Math.min(1, (now - t0) / dur);
      const v = d.desde + (d.fin - d.desde) * ease(t);
      el.textContent = d.pre + fmt(t < 1 ? (d.dec ? v : Math.round(v)) : d.fin, d.dec, d.miles) + d.suf;
      if (t < 1) requestAnimationFrame(paso);
      else { el.textContent = d.txt; el.removeAttribute('aria-label'); }
    };
    requestAnimationFrame(paso);
  };

  // Las que ya están en pantalla al cargar cuentan enseguida; las de abajo se ponen a cero y esperan.
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target); cuenta(e.target);
  }), { threshold: 0.4 });
  datos.forEach((d, el) => {
    el.textContent = d.pre + fmt(d.desde, d.dec, d.miles) + d.suf;
    el.setAttribute('aria-label', d.txt);   // 12/12: mientras espera a cero, el lector de pantalla oye la cifra de verdad
    io.observe(el);
  });
})();
