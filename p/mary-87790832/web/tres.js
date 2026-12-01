/* tres.js de Tintorería Mary, propuesta 3 (Covalente, Diseño, 30/11/2026). Va después de GSAP y ScrollTrigger (vendor/).
   1. La foto que se destapa: la fachada se queda fija, la cámara entra por el escaparate y el mostrador acaba llenando la pantalla.
      Todo es función del progreso del scroll (0 a 1, ScrollTrigger): igual al bajar, al subir y al grabar.
   2. El horario vivo, con la hora de Madrid (Intl, Europe/Madrid): abierto en verde, cerrado en rojo, siempre con su texto.
   3. Lo que hacemos: cada oficio cambia al pasar o al tocar (la prenda y su dueño, o lo que dicen sus clientes).
   4. Los avisos a tu WhatsApp (recibida y lista), dibujados en un móvil: solo mensajes de la tienda. No se guarda ni se envía nada.
   5. Cómo llegar: el camino se dibuja desde el metro y un punto lo recorre.
   Con «reducir movimiento» o ?quieta=1, todo quieto. ?grabar=1: recorrido de 29,5 s; sigue window.__tiempo(ms) si lo llama el grabador. */
(() => {
  const H = document.documentElement, Q = new URLSearchParams(location.search);
  const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches || Q.get('quieta') === '1';
  const GRABAR = !QUIETO && Q.get('grabar') === '1';
  if (QUIETO) H.classList.add('quieto');
  if (GRABAR) H.classList.add('grabar');
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const seg = (x, a, b) => cl((x - a) / (b - a));
  const sale = x => 1 - Math.pow(1 - x, 3), suave = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  // ---------- el reloj: el del grabador o el del navegador; tweens y bucles que siguen ese reloj ----------
  let relojG = 0; const ahora = () => GRABAR ? relojG : performance.now();
  const tws = new Set(), bucles = new Set();
  const correr = () => { const n = ahora(); for (const t of [...tws]) { const x = cl((n - t.t0) / t.dur); t.paso(t.ease(x)); if (x >= 1) { tws.delete(t); t.fin && t.fin(); } } bucles.forEach(f => f(n)); };
  let latiendo = false;
  const latir = () => { if (GRABAR || latiendo) return; latiendo = true; const f = () => { correr(); if (tws.size || bucles.size) requestAnimationFrame(f); else latiendo = false; }; requestAnimationFrame(f); };
  const tw = (dur, paso, ease = sale, fin) => { if (QUIETO || dur <= 0) { paso(1); fin && fin(); return null; } const t = { t0: ahora(), dur, paso, ease, fin }; tws.add(t); paso(0); latir(); return t; };
  // una secuencia de pasos con su retraso (ms desde el principio)
  const secuencia = pasos => { const t0 = ahora(); let i = 0; if (QUIETO) { pasos.forEach(p => p[1]()); return; }
    const f = n => { while (i < pasos.length && n - t0 >= pasos[i][0]) pasos[i++][1](); if (i >= pasos.length) bucles.delete(f); };
    bucles.add(f); f(t0); latir(); return () => bucles.delete(f); };

  // ---------- la hora de Madrid ----------
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], CORTOS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const HOR = { 1: [[600, 840], [1020, 1200]], 2: [[600, 840], [1020, 1200]], 3: [[600, 840], [1020, 1200]], 4: [[600, 840], [1020, 1200]], 5: [[600, 840], [1020, 1200]], 6: [[630, 780]], 0: [] };
  const hm = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const fijo = (Q.get('ahora') || '').match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)$/);   // para probar: ?ahora=2026-12-01T11:48 (hora de Madrid)
  const madrid = () => {
    let y, mo, d, min;
    if (fijo) { [y, mo, d] = [+fijo[1], +fijo[2], +fijo[3]]; min = +fijo[4] * 60 + +fijo[5]; }
    else { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
      [y, mo, d] = [+p.year, +p.month, +p.day]; min = +p.hour * 60 + +p.minute; }
    return { y, mo, d, min, dia: new Date(Date.UTC(y, mo - 1, d)).getUTCDay() };
  };
  const masDias = (t, k) => { const u = new Date(Date.UTC(t.y, t.mo - 1, t.d + k)); return { y: u.getUTCFullYear(), mo: u.getUTCMonth() + 1, d: u.getUTCDate(), dia: u.getUTCDay() }; };
  // 30/11 (Dirección): «2 h 12 min» no se parte, con espacios duros
  const dura = f => { const n = '\u00a0'; if (f < 60) return f + n + 'min'; if (f < 1440) { const h = Math.floor(f / 60), m = f % 60; return h + n + 'h' + (m ? n + m + n + 'min' : ''); }
    const d = Math.floor(f / 1440), h = Math.round((f % 1440) / 60); return d + (d === 1 ? ' día' : ' días') + (h ? ' y ' + h + ' h' : ''); };
  const estado = () => {
    const t = madrid(), hoy = HOR[t.dia] || [], cur = hoy.find(([a, b]) => t.min >= a && t.min < b);
    if (cur) return { t, abierto: true, hasta: cur[1], falta: cur[1] - t.min };
    for (let k = 0; k < 8; k++) { const dd = masDias(t, k), r = (HOR[dd.dia] || []).find(([a]) => k > 0 || a > t.min);
      if (r) return { t, abierto: false, k, dd, abre: r[0], falta: k * 1440 + r[0] - t.min }; }
  };
  const cuando = e => e.k === 0 ? 'hoy' : e.k === 1 ? 'mañana, ' + DIAS[e.dd.dia] + ',' : 'el ' + DIAS[e.dd.dia];

  const INI = ['D', 'L', 'M', 'X', 'J', 'V', 'S'], NOMBRES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const horasTxt = d => { const r = HOR[d] || []; return r.length ? r.map(([a, b]) => 'de ' + hm(a) + ' a ' + hm(b)).join(' y ') : 'cerrado'; };
  let diaSel = null, diaFijo = null;
  // 30/11, tarde: la semana en columnas (de 9:00 a 21:00, de arriba abajo), hoy en tinto y la aguja en la hora de ahora.
  // Las horas escritas salen una sola vez, debajo, del día que se toca (al entrar, el de hoy). El estado vivo, solo en la portada.
  const pintaDia = () => { const t = madrid(), d = diaSel == null ? t.dia : diaSel;
    $$('#cols .col').forEach(c => c.setAttribute('aria-pressed', String(+c.dataset.d === d)));
    const dh = $('#dia-horas'); if (dh) dh.innerHTML = '<b>' + (d === t.dia ? 'Hoy, ' + DIAS[d] : NOMBRES[d]) + '</b>: ' + horasTxt(d) + '.'; };
  const pintaHorario = () => {
    const e = estado(); if (!e) return; const t = e.t;
    $$('[data-vivo]').forEach(el => el.classList.toggle('cerrado', !e.abierto));
    const placa = $('.vivo');
    if (placa) { placa.querySelector('b').textContent = e.abierto ? 'Ahora abierto' : 'Ahora cerrado';
      placa.querySelector('span').textContent = e.abierto ? 'Cierra a las ' + hm(e.hasta) + ', dentro de ' + dura(e.falta) : 'Abre ' + (e.k === 0 ? 'hoy' : e.k === 1 ? 'mañana' : 'el ' + DIAS[e.dd.dia]) + ' a las ' + hm(e.abre); }
    const A = 540, B = 1260, y = m => ((m - A) / (B - A) * 100).toFixed(2) + '%';
    const eje = $('#eje'); if (eje && !eje.childElementCount) eje.innerHTML = [600, 840, 1020, 1200].map(m => '<span style="top:' + y(m) + '">' + hm(m) + '</span>').join('');
    $$('#cols .col').forEach(c => { const d = +c.dataset.d, hoy = d === t.dia, pv = c.querySelector('.pv');
      c.classList.toggle('hoy', hoy); c.querySelector('.dl').textContent = hoy ? 'Hoy' : INI[d];
      c.setAttribute('aria-label', (hoy ? 'Hoy, ' + DIAS[d] : NOMBRES[d]) + ': ' + horasTxt(d));
      pv.innerHTML = (HOR[d] || []).map(([a, b]) => '<i style="top:' + y(a) + ';height:calc(' + y(b) + ' - ' + y(a) + ')"></i>').join('') + (hoy && t.min > A && t.min < B ? '<span class="aguja-h" style="top:' + y(t.min) + '"></span>' : ''); });
    pintaDia();
    $$('.m-hora').forEach(el => el.textContent = hm(t.min)); $$('.m-fecha').forEach(el => el.textContent = DIAS[t.dia] + ', ' + t.d + ' de ' + MESES[t.mo - 1]);
    $$('#hilo time').forEach(el => { if (!el.dataset.fija) el.textContent = hm(t.min); });
  };
  try { pintaHorario(); setInterval(pintaHorario, 20000); } catch (x) { console.error(x); }
  const elegirDiaSemana = (d, fijar) => { diaSel = d; if (fijar) diaFijo = d; pintaDia(); };
  $$('#cols .col').forEach(c => { const d = +c.dataset.d;
    c.addEventListener('click', () => elegirDiaSemana(d, true));
    c.addEventListener('focus', () => elegirDiaSemana(d, false));
    c.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') elegirDiaSemana(d, false); }); });
  const colsG = $('#cols'); if (colsG) colsG.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') elegirDiaSemana(diaFijo, false); });

  // ---------- la entrada: una sola, que se salta con cualquier toque ----------
  if (!QUIETO && !GRABAR && !location.hash) {
    H.classList.add('entra'); requestAnimationFrame(() => requestAnimationFrame(() => H.classList.add('va')));
    const fin = () => H.classList.remove('entra', 'va'); setTimeout(fin, 2000);
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(e => addEventListener(e, fin, { once: true, passive: true }));
  }

  // ---------- 30/11, tarde: en la A, la palabra tinto de la frase entra en tinto y se lava hasta el papel (del tinto, nada) ----------
  const lava = $('.portada .lava'), cab = $('#cab');
  // se limpia de izquierda a derecha, como un paño: el tinto no se mezcla con el papel (mezclados darían rosa)
  const lavar = (retraso = 700) => { if (!lava) return; const S = lava.style; const fin = () => { S.backgroundImage = S.webkitBackgroundClip = S.backgroundClip = S.color = ''; };
    if (QUIETO) { fin(); return; }
    const pon = e => { const x = (102 * e).toFixed(1); S.backgroundImage = `linear-gradient(100deg,#F7F6F2 ${x}%,#BC2F42 ${x}%)`; };
    S.webkitBackgroundClip = S.backgroundClip = 'text'; S.color = 'transparent'; pon(0);
    secuencia([[retraso, () => tw(1400, pon, suave, fin)]]); };
  if (!GRABAR) lavar(location.hash ? 200 : 900);

  // ---------- 1. la foto que se destapa ----------
  const calle = $('#calle'); let pintaCalle = null, stCalle = null;
  if (!QUIETO && window.gsap && window.ScrollTrigger) {
    calle.classList.add('cine');
    const esc = $('.escena', calle), fuera = $('.p-fuera img', calle), dentro = $('.p-dentro', calle), dimg = $('.p-dentro img', calle);
    const vFuera = $('.p-fuera .velo', calle), vDentro = $('.p-dentro .velo', calle), r1 = $('#r1'), r2 = $('#r2');
    const IW = 2400, IH = 1792, V = [.4817, .4821, .7133, .7701];   // el escaparate, medido en la foto (izquierda, arriba, derecha, abajo)
    let L = null;
    // 30/11 (Dirección): en vertical, el nombre del toldo entero en todos los fotogramas. La cámara se acerca solo lo que cabe el nombre
    // (de .372 a .658 del ancho de la foto) y es el mostrador el que se destapa desde el escaparate hasta llenar la pantalla.
    const N0 = .372, N1 = .658, NC = (N0 + N1) / 2;
    const medir = () => { const vw = esc.clientWidth, vh = esc.clientHeight, s0 = Math.max(vw / IW, vh / IH), retrato = vw / vh < 1;
      const wcx = (V[0] + V[2]) / 2 * IW, wcy = (V[1] + V[3]) / 2 * IH, ww = (V[2] - V[0]) * IW, wh = (V[3] - V[1]) * IH;
      const ax = retrato ? NC * IW : wcx;
      const ox = cl(vw / 2 - (retrato ? NC : .6) * IW * s0, vw - IW * s0, 0), oy = cl(vh / 2 - .5 * IH * s0, vh - IH * s0, 0);
      const zm = retrato ? Math.max(1, (vw / 2 - 14) / ((NC - N0) * IW * s0)) : Math.max(vw / (ww * s0), vh / (wh * s0)) * 1.06;
      L = { vw, vh, s0, wcx, wcy, ax, ox, oy, retrato, zf: zm };
      fuera.style.width = IW + 'px'; fuera.style.height = IH + 'px'; };
    let pAct = 0;
    pintaCalle = p => { if (!L) medir(); pAct = p;
      const k = suave(seg(p, .14, .74)), Z = lerp(1, L.zf, k), S = L.s0 * Z;
      const cx = L.retrato ? L.ox + L.ax * L.s0 : lerp(L.ox + L.wcx * L.s0, L.vw / 2, k), cy = L.retrato ? L.oy + L.wcy * L.s0 : lerp(L.oy + L.wcy * L.s0, L.vh / 2, k);
      const tx = cx - L.ax * S, ty = cy - L.wcy * S;
      fuera.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${S.toFixed(5)})`;
      const x0 = tx + V[0] * IW * S, y0 = ty + V[1] * IH * S, x1 = tx + V[2] * IW * S, y1 = ty + V[3] * IH * S;
      // en vertical, el escaparate se abre hasta los bordes: primero a los lados (el toldo sigue entero encima) y luego arriba y abajo,
      // de modo que el nombre desaparece de una vez y nunca se ve cortado
      const kl = L.retrato ? 1 - suave(seg(p, .24, .5)) : 1, kv = L.retrato ? 1 - suave(seg(p, .5, .76)) : 1;
      const ins = [Math.max(0, y0) * kv, Math.max(0, L.vw - x1) * kl, Math.max(0, L.vh - y1) * kv, Math.max(0, x0) * kl].map(v => v.toFixed(1) + 'px').join(' ');
      dentro.style.clipPath = `inset(${ins})`;
      // por el cristal: al principio se ve el reflejo; el mostrador se enciende al acercarse
      dentro.style.opacity = (.15 + .85 * sale(seg(p, .06, .5))).toFixed(3);
      dimg.style.transform = `scale(${lerp(1.22, 1, sale(seg(p, .1, 1))).toFixed(4)})`;
      const a1 = 1 - seg(p, .07, .18); r1.style.opacity = a1.toFixed(3); r1.style.transform = `translate3d(0,${(-24 * (1 - a1)).toFixed(1)}px,0)`; vFuera.style.opacity = (.35 + .65 * a1).toFixed(3);
      const a2 = sale(seg(p, .74, .88)); r2.style.opacity = a2.toFixed(3); r2.style.transform = `translate3d(0,${(28 * (1 - a2)).toFixed(1)}px,0)`; vDentro.style.opacity = a2.toFixed(3);
    };
    window.gsap.registerPlugin(window.ScrollTrigger);
    let objetivo = 0, act = 0;
    const sigue = () => { act += (objetivo - act) * .16; if (Math.abs(objetivo - act) < .0004) act = objetivo; pintaCalle(act); if (act !== objetivo) requestAnimationFrame(sigue); else siguiendo = false; };
    let siguiendo = false;
    stCalle = window.ScrollTrigger.create({ trigger: calle, start: 'top top', end: 'bottom bottom',
      onUpdate: s => { objetivo = s.progress; if (GRABAR) { act = objetivo; pintaCalle(act); return; } if (!siguiendo) { siguiendo = true; requestAnimationFrame(sigue); } },
      onRefresh: s => { medir(); objetivo = act = s.progress; pintaCalle(act); } });
    addEventListener('resize', () => { medir(); pintaCalle(pAct); });
    medir(); pintaCalle(0);
  }

  // ---------- 3. lo que hacemos ----------
  const oficios = $$('.of').map(of => {
    const bt = $('.mira', of), lbl = bt.querySelector('span'), b = $('.capa.b', of), fuerte = $('.velo.fuerte', of), l1 = $('.l1', of), l2 = $('.l2', of), aimg = $('.capa.a img', of);
    const T0 = lbl.textContent, T1 = b ? 'Ver la prenda' : 'Volver al oficio';
    let on = false, fijado = false, t = null, v = 0;
    const pon = (x, dur = 620) => { if (x === on) return; on = x; of.classList.toggle('on', on); bt.setAttribute('aria-pressed', String(on)); lbl.textContent = on ? T1 : T0;
      const de = v, a = on ? 1 : 0; if (t) tws.delete(t);
      t = tw(dur, e => { v = lerp(de, a, e); if (b) b.style.opacity = v.toFixed(3); else fuerte.style.opacity = v.toFixed(3);
        l1.style.opacity = (1 - cl(v * 1.6)).toFixed(3); l2.style.opacity = cl(v * 1.6 - .6).toFixed(3); aimg.style.transform = `scale(${(1 + .04 * v).toFixed(4)})`; }); };
    bt.addEventListener('click', () => { fijado = !on; pon(!on); });
    of.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !fijado) pon(true); });
    of.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !fijado) pon(false); });
    return { pon };
  });

  // ---------- 30/11, tarde: la carta, en tres capítulos, y la cuenta de lo que traes ----------
  const tabs = $$('.capitulos [role="tab"]');
  const elegirCap = (i, foco) => { tabs.forEach((t, j) => { const on = i === j; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      const h = document.getElementById(t.getAttribute('aria-controls')); if (h) h.hidden = !on; }); if (foco) tabs[i].focus(); };
  tabs.forEach((t, i) => { t.addEventListener('click', () => elegirCap(i));
    t.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (k) { e.preventDefault(); elegirCap((i + k + tabs.length) % tabs.length, true); }
      if (e.key === 'Home') { e.preventDefault(); elegirCap(0, true); } if (e.key === 'End') { e.preventDefault(); elegirCap(tabs.length - 1, true); } }); });
  const filas = $$('.platos li[data-p]'), cuentaEl = $('#cuenta');
  const euros = v => new Intl.NumberFormat('es-ES', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(v) + ' €';
  const yJunta = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1];
  // 30/11, noche (Dirección): el ticket, una línea por prenda con su importe
  const escHTML = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const pintaCuenta = () => { let tot = 0, desde = false; const l = [], lineas = [];
    filas.forEach(f => { const q = +f.dataset.q || 0; f.classList.toggle('lleva', q > 0); f.querySelector('output').textContent = q; if (!q) return;
      tot += q * +f.dataset.p; if (f.dataset.desde) desde = true;
      const nom = f.dataset.u ? q + ' m² de ' + f.dataset.pl : q === 1 ? '1 ' + f.dataset.n : q + ' ' + f.dataset.pl; l.push(nom);
      lineas.push('<li><span>' + escHTML(nom) + '</span><span>' + (f.dataset.desde ? 'desde ' : '') + euros(q * +f.dataset.p) + '</span></li>'); });
    cuentaEl.classList.toggle('llena', l.length > 0);
    $('#c-t').textContent = l.length ? (innerWidth <= 900 ? yJunta(l) + '.' : 'Lo que traes') : 'Toca lo que traes y aquí sale la cuenta.';
    $('#c-total').innerHTML = l.length ? (desde ? '<small>desde</small>' : '') + euros(tot) : '';
    $('#c-lineas').innerHTML = lineas.join(''); };
  const sumar = (f, k) => { f.dataset.q = Math.max(0, Math.min(20, (+f.dataset.q || 0) + k)); pintaCuenta(); };
  filas.forEach(f => { f.querySelector('.mas').addEventListener('click', () => sumar(f, 1));
    f.querySelector('.menos').addEventListener('click', () => { sumar(f, -1); if (!+f.dataset.q) f.querySelector('.mas').focus(); }); });
  const vaciar = () => { filas.forEach(f => { f.dataset.q = 0; }); pintaCuenta(); };
  $('#vaciar').addEventListener('click', () => { vaciar(); const t = tabs.find(t => t.getAttribute('aria-selected') === 'true'); t && t.focus(); });
  pintaCuenta();

  // ---------- uno, dos, tres: tu móvil, recibida y lista; los dos avisos, en el móvil ----------
  const pasos = $$('#pasos .paso');
  const abrirPaso = i => pasos.forEach((p, j) => { p.classList.toggle('on', i === j); p.querySelector('.paso-cab').setAttribute('aria-expanded', String(i === j)); });
  pasos.forEach((p, i) => p.querySelector('.paso-cab').addEventListener('click', () => abrirPaso(i)));
  const alMovil = () => { if (!GRABAR && innerWidth <= 900) $('.movil').scrollIntoView({ behavior: QUIETO ? 'auto' : 'smooth', block: 'center' }); };
  const hilo = $('#hilo'), bloqueo = $('#bloqueo'), notif = $('#notif'), tel = $('#tel'), err = $('#err-tel');
  const vivo = document.createElement('p'); vivo.className = 'solo-lector'; vivo.setAttribute('aria-live', 'polite'); $('.movil-sitio').appendChild(vivo);
  let parar = null;
  const burbuja = (txt, lado = 'ent') => { const d = document.createElement('div'); d.className = 'bur ' + lado; d.textContent = txt;
    const tm = document.createElement('time'); tm.textContent = hm(madrid().min); d.appendChild(tm); hilo.appendChild(d);
    tw(360, e => { d.style.opacity = e.toFixed(3); d.style.transform = `translate3d(0,${(10 * (1 - e)).toFixed(1)}px,0)`; }); return d; };
  const fmtTel = v => { const d = v.replace(/\D/g, '').slice(0, 9); return [d.slice(0, 3), d.slice(3, 6), d.slice(6, 9)].filter(Boolean).join(' '); };
  tel.addEventListener('input', () => { const p = tel.selectionStart === tel.value.length; tel.value = fmtTel(tel.value); if (p) tel.selectionStart = tel.selectionEnd = tel.value.length; err.textContent = ''; });
  // 1/12 (Gabriela): solo mensajes de la tienda, sin conversación. Uno al recibir la prenda y otro cuando está lista, con el horario y el ticket.
  const RECIBIDA = 'Hola. Hemos recibido tu abrigo de paño (ticket 4127). Te avisamos por aquí cuando esté listo.';
  // cuándo puede pasar: lo que queda de hoy o el próximo día abierto, con la hora de Madrid
  const ventana = () => { const t = madrid();
    for (let k = 0; k < 8; k++) { const dd = masDias(t, k);
      const r = (HOR[dd.dia] || []).filter(([, b]) => k > 0 || b > t.min); if (!r.length) continue;
      const dia = k === 0 ? 'hoy' : k === 1 ? 'mañana, ' + DIAS[dd.dia] + ',' : 'el ' + DIAS[dd.dia];
      return 'Puedes pasar ' + dia + ' ' + r.map(([a, b]) => (k === 0 && a <= t.min ? 'hasta las ' + hm(b) : 'de ' + hm(a) + ' a ' + hm(b))).join(' y '); }
    return 'Puedes pasar cuando abramos'; };
  const LISTA1 = 'Hola. Tu abrigo de paño ya está listo (ticket 4127).';
  const listaTxt = () => LISTA1 + ' ' + ventana() + ', o mira nuestro horario en la web. Trae tu ticket para identificarte.';
  const pintaVentana = () => { const v = $('#hilo .ventana'); if (v) v.textContent = ventana(); };
  pintaVentana();
  const HILO0 = hilo.innerHTML;   // sin tocar nada: los dos mensajes, el del viernes y el de hoy
  const burLista = () => { const d = burbuja(LISTA1 + ' '); const tm = d.querySelector('time');
    const v = document.createElement('span'); v.className = 'ventana'; v.textContent = ventana(); d.insertBefore(v, tm);
    d.insertBefore(document.createTextNode(', o mira nuestro horario en la web. Trae tu ticket para identificarte.'), tm);
    const c = document.createElement('span'); c.className = 'cta'; c.innerHTML = '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>Ver el horario';
    d.appendChild(c); return d; };
  // n = 1: el de recibida; n = 2: el de lista (con la pantalla de bloqueo y su notificación); seguido = de uno a otro, como al probar
  const mostrar = (n, seguido) => {
    if (parar) parar();
    hilo.innerHTML = ''; bloqueo.style.visibility = 'hidden'; bloqueo.style.opacity = '0';
    const pasos = [];
    if (n === 1 || seguido) pasos.push([0, () => abrirPaso(1)], [500, () => { burbuja(RECIBIDA); vivo.textContent = 'Primer aviso, al recibir tu prenda: ' + RECIBIDA; }]);
    else { const d = document.createElement('div'); d.className = 'bur ent'; d.textContent = RECIBIDA; const tm = document.createElement('time'); tm.textContent = hm(madrid().min); d.appendChild(tm); hilo.appendChild(d); }
    if (n === 2) { const b = seguido ? 1500 : 0;
      pasos.push([b, () => { abrirPaso(2); bloqueo.style.visibility = 'visible'; notif.querySelector('p').textContent = LISTA1; tw(320, x => { bloqueo.style.opacity = x.toFixed(3); notif.style.opacity = '0'; }); }],
        [b + 300, () => tw(520, x => { notif.style.opacity = x.toFixed(3); notif.style.transform = `translate3d(0,${(-28 * (1 - x)).toFixed(1)}px,0) scale(${(.96 + .04 * x).toFixed(4)})`; })],
        [b + 1500, () => tw(380, x => { bloqueo.style.opacity = (1 - x).toFixed(3); }, sale, () => { bloqueo.style.visibility = 'hidden'; })],
        [b + 1900, () => { burLista(); vivo.textContent = 'Segundo aviso, cuando está lista: ' + listaTxt(); }]); }
    parar = secuencia(pasos);
  };
  const avisar = () => mostrar(2, true);
  $('#f-aviso').addEventListener('submit', ev => { ev.preventDefault(); const d = tel.value.replace(/\D/g, '');
    if (!/^[67]\d{8}$/.test(d)) { err.textContent = 'Escribe un móvil de 9 cifras, como 600 123 456.'; tel.focus(); return; }
    err.textContent = ''; avisar(); alMovil(); });
  $('#ver-recibida').addEventListener('click', () => { mostrar(1); alMovil(); });
  $('#ver-lista').addEventListener('click', () => { mostrar(2); alMovil(); });

  // ---------- 5. cómo llegar: el plano pequeño, con el camino que se dibuja y se recorre; al tocarlo, crece ----------
  const planos = $$('svg.plano').map(s => ({ s, ruta: $('.ruta', s), andar: $('.andar', s) }));
  let andando = false;
  const andar = () => { if (andando) return; andando = true;
    planos.forEach(p => { p.largo = p.ruta.getTotalLength(); });
    const CIC = 5600, IDA = 3600, t0 = ahora();
    const f = n => { const c = (n - t0) % CIC; const x = cl(c / IDA), e = suave(x);
      planos.forEach(p => { if (!p.largo) p.largo = p.ruta.getTotalLength(); if (!p.largo) return; const pt = p.ruta.getPointAtLength(e * p.largo); p.andar.setAttribute('cx', pt.x.toFixed(2)); p.andar.setAttribute('cy', pt.y.toFixed(2));
        p.andar.setAttribute('opacity', (Math.min(seg(x, 0, .08), 1 - seg(c, IDA + 900, CIC - 200))).toFixed(3)); }); };
    bucles.add(f); latir(); };
  const dibujar = (lista = planos) => { if (QUIETO) return;
    tw(2200, e => lista.forEach(p => p.ruta.setAttribute('stroke-dashoffset', (1000 * (1 - e)).toFixed(1))), suave, andar); };
  const dlg = $('#mapa-grande'), grandes = planos.filter(p => dlg && dlg.contains(p.s));
  const abrirMapa = () => { if (!dlg || dlg.open) return; dlg.showModal(); grandes.forEach(p => p.ruta.setAttribute('stroke-dashoffset', '1000')); dibujar(grandes); };
  const cerrarMapa = () => { if (dlg && dlg.open) dlg.close(); };
  $('#mapa-mini').addEventListener('click', abrirMapa);
  $('#cerrar-mapa').addEventListener('click', cerrarMapa);
  dlg.addEventListener('click', e => { if (e.target === dlg) cerrarMapa(); });
  if (!QUIETO) {
    planos.forEach(p => p.ruta.setAttribute('stroke-dashoffset', '1000'));
    const mini = planos.filter(p => !dlg.contains(p.s));
    if (!GRABAR && 'IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); dibujar(mini); } }, { threshold: .5 }); io.observe($('#mapa-mini')); }
    else if (!GRABAR) dibujar(mini);
  }

  // ---------- ?grabar=1: el recorrido de 29,5 s (1/12: un segundo más en el aviso, para leer los dos mensajes) ----------
  if (GRABAR) {
    const top = s => $(s).getBoundingClientRect().top + scrollY;
    const cabH = () => cab.offsetHeight;
    // cada parada: [segundo, posición]; entre paradas, curva suave
    const paradas = () => { const fin = top('#calle') + calle.offsetHeight - innerHeight;
      const aviso = top('.aviso-in') - cabH() - 32;
      const donde = top('.donde') + ($('.donde').offsetHeight - innerHeight) / 2 + cabH() / 2;
      // en el móvil (1/12), el teléfono va debajo de los pasos: tras escribir el número, la página baja hasta él para ver los dos avisos
      const mv = $('.movil'), movil = top('.movil') + mv.offsetHeight / 2 - innerHeight / 2 - cabH() / 2;
      const enAviso = innerWidth <= 900 ? [[17.5, aviso], [18.8, aviso], [19.6, movil], [24.4, movil]] : [[17.5, aviso], [24.4, aviso]];
      return [[0, 0], [1.5, 0], [9.5, fin], [10.5, top('#hacemos') - cabH() + 8], [12.6, top('#hacemos') - cabH() + 8], [13.6, top('#carta') - cabH() + 24], [16.6, top('#carta') - cabH() + 24],
        ...enAviso, [25.3, donde], [29.5, donde]]; };
    let P = null;
    const NUM = '600 123 456', fila = n => filas.find(f => f.dataset.n === n);
    const EVENTOS = [[.2, () => lavar(0)], [10.9, () => oficios[0] && oficios[0].pon(true, 700)], [11.6, () => oficios[1] && oficios[1].pon(true, 700)],
      [14.2, () => sumar(fila('camisa'), 1)], [14.7, () => sumar(fila('camisa'), 1)], [15.3, () => sumar(fila('traje'), 1)], [15.9, () => sumar(fila('abrigo'), 1)],
      [18.6, () => avisar()], [25.6, () => dibujar(planos.filter(p => !dlg.contains(p.s)))], [26.4, () => elegirDiaSemana(6, true)], [27.3, () => abrirMapa()]];
    let hecho = 0, antes = -1;
    const reinicio = () => { hecho = 0; oficios.forEach(o => o.pon(false, 0)); vaciar(); cerrarMapa(); abrirPaso(0); diaSel = diaFijo = null; pintaDia();
      if (parar) parar(); hilo.innerHTML = HILO0; pintaVentana(); bloqueo.style.visibility = 'hidden'; bloqueo.style.opacity = '0'; };
    const en = ms => { const s = ms / 1000; relojG = ms; P = paradas();   // cada vez: al cambiar de paso, el teléfono se mueve en el móvil
      if (s < antes) reinicio(); antes = s;
      while (hecho < EVENTOS.length && s >= EVENTOS[hecho][0]) EVENTOS[hecho++][1]();
      let y = P[P.length - 1][1];
      for (let i = 0; i < P.length - 1; i++) if (s >= P[i][0] && s < P[i + 1][0]) { const [a, ya] = P[i], [b, yb] = P[i + 1]; y = lerp(ya, yb, i === 1 ? seg(s, a, b) : suave(seg(s, a, b))); break; }
      // el número se escribe solo, de 17,7 a 18,4 s
      const n = Math.round(seg(s, 17.7, 18.4) * NUM.length); tel.value = NUM.slice(0, n);
      scrollTo({ top: Math.round(y), behavior: 'instant' }); if (stCalle) { window.ScrollTrigger.update(); pintaCalle(stCalle.progress); } correr(); };
    let externo = false;
    window.__tiempo = ms => { externo = true; en(ms); };
    const t0 = performance.now() + 700;
    const bucle = () => { if (externo) return; en(Math.max(0, (performance.now() - t0) % 30500)); requestAnimationFrame(bucle); };
    addEventListener('load', () => setTimeout(() => { if (!externo) requestAnimationFrame(bucle); }, 700));
    window.__listo = true;
  }
})();
