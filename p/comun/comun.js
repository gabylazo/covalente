// Páginas privadas de propuesta, lo común (Covalente, Diseño, 5/12/2026).
// 1. La línea de la campaña cambia sola con la fecha de Madrid: del 1 al 24/12, Navidad en Covalente; del 26/12 al 6/1, Reyes en Covalente;
//    el resto del año, la frase sin campaña, que es la que lleva el HTML (si algo falla, sale esa).
// 2. Las pantallas a 1440: el iframe mide 1440x900 y se encoge al ancho de su marco (--k).
(() => {
  try {
    const p = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
    const m = +p.find(x => x.type === 'month').value, d = +p.find(x => x.type === 'day').value;
    const campana = (m === 12 && d <= 24) ? 'Navidad en Covalente' : ((m === 12 && d >= 26) || (m === 1 && d <= 6)) ? 'Reyes en Covalente' : '';
    if (campana) document.querySelectorAll('.navidad').forEach(e => {
      const b = document.createElement('b'); b.textContent = campana + ':';
      e.textContent = ' marca y web a medida, por mucho menos de lo que cobran otros estudios.'; e.prepend(b);
    });
  } catch (x) { }

  const ps = document.querySelectorAll('.pantalla');
  const ajusta = p => p.style.setProperty('--k', String(p.clientWidth / 1440));
  ps.forEach(ajusta);
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(es => es.forEach(e => ajusta(e.target)));
    ps.forEach(p => ro.observe(p));
  } else addEventListener('resize', () => ps.forEach(ajusta));
})();
