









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

  
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target); cuenta(e.target);
  }), { threshold: 0.4 });
  datos.forEach((d, el) => {
    el.textContent = d.pre + fmt(d.desde, d.dec, d.miles) + d.suf;
    el.setAttribute('aria-label', d.txt);   
    io.observe(el);
  });
})();
