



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
