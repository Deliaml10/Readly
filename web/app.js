{
const $ = id => document.getElementById(id), {esc, hash, PALS, KEYS} = ART;
const native = window.ReadlyNative; // presente solo dentro del APK

/* ---------- Guardado ---------- */
const store = {
  get(k) { try { return native && k === 'books' ? native.load() : localStorage.getItem('readly.' + k); } catch { return null; } },
  set(k, v) { try { if (native && k === 'books') return native.save(v); localStorage.setItem('readly.' + k, v); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem('readly.' + k); } catch {} }
};
const parse = s => { try { return JSON.parse(s); } catch { return null; } };
const make = (title, author = '', rating = null, start = '', end = '', summary = '', pal, motif) => ({
  id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), title, author, rating, start, end, summary,
  pal: pal ?? hash(title) % PALS.length, motif: motif || ART.pick(title, summary)});
const samples = () => [
  ['Cumbres borrascosas','Emily Brontë',5,'2026-10-03','2026-10-19','Heathcliff y Catherine se quieren con una pasión que arrasa dos familias y los páramos que las rodean.',2],
  ['Orgullo y prejuicio','Jane Austen',5,'2026-09-01','2026-09-12','Elizabeth Bennet y el señor Darcy aprenden, a base de malentendidos, a mirarse de verdad.',6],
  ['Drácula','Bram Stoker',4,'2026-10-24','2026-11-02','Diarios y cartas que siguen el rastro del conde desde Transilvania hasta Londres.',7],
  ['Jane Eyre','Charlotte Brontë',4,'2026-08-04','2026-08-22','Una institutriz llega a Thornfield Hall, una casa con demasiados secretos.',0],
  ['El jardín secreto','Frances Hodgson Burnett',4,'2026-04-10','2026-04-16','',1],
  ['La isla del tesoro','R. L. Stevenson',3,'2026-07-01','2026-07-06','',5],
  ['Rebeca','Daphne du Maurier',5,'2026-11-08','2026-11-20','Anoche soñé que volvía a Manderley. La sombra de la primera esposa sigue en cada habitación.',3,'casa'],
  ['El gato negro','Edgar Allan Poe',null,'','','',8],
  ['Frankenstein','Mary Shelley',4,'2026-12-10','','',4],
  ['Mujercitas','Louisa May Alcott',null,'','','',9]
].map(a => make(...a)).map(b => b.title === 'Frankenstein' ? {...b, sessions: [['2026-12-10', 38, 7, 31], ['2026-12-11', 52, 31, 66], ['2026-12-13', 24, 66, 81]].map(([d, m, from, to], i) => ({id: 'e' + i, day: d, ms: m * 6e4, from, to}))} : b);

let books = parse(store.get('books'));
let demo = store.get('demo') === '1';
if (!Array.isArray(books)) { books = native ? [] : samples(); if (!native) { demo = true; store.set('demo', '1'); store.set('books', JSON.stringify(books)); } }
const PENCIL = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 21l1-5L16 4l4 4L8 20z"/></svg>';
let decor = parse(store.get('decor')), decorating = false;
if (!decor || !Array.isArray(decor.shelves)) decor = {garland: 'rosas', shelves: [[null, null], [null, 'velas'], ['jarron', 'libros'], [null, 'arena']]};
let q = '', sort = store.get('sort') || 'new', current = null, draft = null;
const save = () => { const ok = store.set('books', JSON.stringify(books)); if (!ok) toast('No se ha podido guardar en este dispositivo.'); return ok; };

// Estado de lectura: color del punto del lomo y texto de la ficha
const state = b => b.end ? ['done', 'Terminado'] : b.start || b.timer || b.sessions?.length ? ['half', 'A medias'] : ['none', 'Sin empezar'];

/* ---------- Estantería ---------- */
function shape(b, k) { // medidas y tipografía del lomo
  const h0 = hash(b.id), h = Math.round((160 + h0 % 38) * k), st = (h0 >> 6) % 4, font = ART.fontOf(b), room = h - 38 - 32, [dot, said] = state(b);
  let w = Math.round((36 + (h0 >> 9) % 12) * Math.max(k, .85)), s = 20, title = b.title, lines = 1;
  const len = () => ART.measure(title, font, s);
  while (s > (/\s/.test(title) ? 14 : 12) && len() > room) s--;
  if (len() > room) { // título largo: dos o tres líneas y, si aún no cabe, puntos suspensivos
    s = 17; while (s > 13 && len() > room * 1.6) s--;
    lines = len() > room * 1.6 ? 3 : 2;
    while (len() > room * 2.2) title = / /.test(title) ? title.replace(/\s+\S*$/, '') : title.slice(0, -1);
    if (title !== b.title) title += '…';
    w = Math.max(w, Math.ceil(lines * s * 1.12) + 14);
  }
  const p = PALS[b.pal];
  return {w, h, html: `<button class="spine s${st}${b.timer ? ' now' : ''}" data-id="${esc(b.id)}" aria-label="${esc(b.title + (b.author ? ', ' + b.author : '') + '. ' + said)}" style="width:${w}px;height:${h}px;--t:${p.t};--i:${p.i}"><span class="em">${ART.emblem(b.motif)}</span><span class="tt" style='font:${ART.setFont(font, s).replace('px', 'px/1.12')};${lines > 1 ? 'overflow-wrap:anywhere' : 'white-space:nowrap'}'><span class="tx">${esc(title)}</span></span><span class="ft"><i class="dot ${dot}"></i></span></button>`};
}
function visible() {
  const n = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), k = n(q.trim());
  const l = books.filter(b => !k || n(b.title + ' ' + b.author).includes(k)), c = (a, b) => a.localeCompare(b, 'es');
  if (sort === 'title') l.sort((a, b) => c(a.title, b.title));
  if (sort === 'author') l.sort((a, b) => !a.author - !b.author || c(a.author, b.author) || c(a.title, b.title));
  if (sort === 'rating') l.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1) || c(a.title, b.title));
  return l;
}
// Reparte los libros por estantes dejando sitio a los adornos elegidos. Sin fin de estantes: quien llama decide cuántos caben.
function lay(list, width, k) {
  const rows = [], room = i => width - deco(i).reduce((a, d) => a + (d ? d.w * k + 4 : 0), 0);
  let i = 0, used = 0; rows[0] = [];
  for (const b of list) { const s = shape(b, k); while (used + s.w + 1 > room(i)) { i++; used = 0; rows[i] = []; } rows[i].push(s); used += s.w + 1; }
  return rows;
}
const deco = i => (decor.shelves[i] || [null, null]).map(k => DECOR.items[k] || null);
let pages = 1;
function render() {
  $('garland').innerHTML = (DECOR.garlands[decor.garland] || {s: ''}).s;
  $('clear').hidden = !demo || decorating;
  const el = $('shelves'), width = el.clientWidth - 12, H = el.clientHeight, list = visible();
  // Cuantos menos estantes, más grandes los libros; se añaden estantes hasta que cabe todo
  const lo = Math.max(1, Math.ceil(H / 262)), hi = Math.max(lo, Math.floor(H / 190));
  let per = lo, k, rows;
  for (; ; per++) { k = Math.min(1.12, Math.max(.6, (H / per - 26) / 200)); rows = lay(list, width, k); if (rows.length <= per || per >= hi) break; }
  pages = Math.max(1, Math.ceil(rows.length / per));
  while (rows.length < pages * per) rows.push([]);
  const html = rows.map((r, i) => {
    const [l, d] = deco(i), dw = o => o ? o.w * k : 0, art = (o, c) => o ? `<svg class="decor ${c}" style="width:${o.w * k}px;height:${150 * k}px" viewBox="0 0 ${o.w} 150" aria-hidden="true">${o.s}</svg>` : '';
    const free = width - dw(l) - dw(d) - r.reduce((a, s) => a + s.w + 1, 0);
    const lean = r.length > 1 && !rows[i + 1]?.length && free > 60;
    const books_ = r.map((s, j) => lean && j === r.length - 1 ? s.html.replace('class="spine', 'class="spine lean').replace('style="', `style="margin-left:${Math.round(22 * k)}px;`) : s.html).join('');
    const lx = d?.lit ? 100 - dw(d) / 2 / width * 100 : l?.lit ? dw(l) / 2 / width * 100 : 0;
    const empty = !list.length && i === 0 ? `<div class="empty">${books.length ? '<h2>Ningún libro coincide</h2><p>Prueba con otro título o autor.</p>' : '<h2>Tu estantería te espera</h2><p>Añade tu primer libro y aparecerá aquí.</p>'}</div>` : '';
    const slot = (o, c, n) => `<button class="slot ${c}${o ? ' full' : ''}" data-slot="${i}-${n}" aria-label="Estante ${i + 1}, ${n ? 'derecha' : 'izquierda'}: ${o ? o.n + ', cambiar' : 'añadir adorno'}"${o ? ` style="width:${Math.max(56, dw(o))}px"` : ''}><b>${o ? PENCIL : '+'}</b></button>`;
    return `<section class="shelf${lx ? ' lit' : ''}" style="--lx:${lx}%">${art(l, 'l')}${books_}${art(d, 'r')}${empty}${slot(l, 'l', 0)}${slot(d, 'r', 1)}</section>`;
  });
  const at = el.scrollLeft;
  el.innerHTML = Array.from({length: pages}, (_, p) => `<div class="page">${html.slice(p * per, p * per + per).join('')}</div>`).join('');
  el.scrollLeft = at; status();
}
const page = () => Math.min(pages - 1, Math.round($('shelves').scrollLeft / $('shelves').clientWidth));
function status() {
  const n = books.length, reading = books.filter(b => b.start && !b.end).length, p = page();
  const t = timed(); $('now').hidden = !t || decorating; $('count').hidden = !$('now').hidden; if (t) { $('ntitle').textContent = (t.timer.at ? 'Leyendo ' : 'En pausa: ') + t.title; $('ntime').textContent = clock(spent(t.timer)); $('clear').hidden = true; }
  $('count').textContent = decorating ? 'Toca un hueco para decorarlo' : !n ? 'Tu librería personal' : n + (n === 1 ? ' libro' : ' libros') + (demo ? ' de ejemplo' : reading ? `, ${reading} en lectura` : '') + (pages > 1 ? `, mueble ${p + 1} de ${pages}` : '');
  $('pager').hidden = pages < 2; $('prevp').disabled = p === 0; $('nextp').disabled = p === pages - 1;
}
const go = p => $('shelves').scrollTo({left: p * $('shelves').clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});

/* ---------- Decorar ---------- */
let slot = null;
function setDeco(on) { decorating = on; $('app').classList.toggle('deco', on); $('deco').textContent = on ? 'Hecho' : 'Decorar'; $('deco').setAttribute('aria-pressed', on); $('add').hidden = on; $('clear').hidden = on || !demo; status(); }
$('now').addEventListener('click', () => { const b = timed(); if (b) openView(b.id); });
function openPick(id) {
  slot = id; const g = id === 'g', set = g ? DECOR.garlands : DECOR.items, [i, n] = id.split('-').map(Number);
  const now = g ? decor.garland : decor.shelves[i]?.[n];
  $('pt').textContent = g ? 'Adorno del letrero' : 'Elige un adorno';
  $('opts').innerHTML = `<button class="none" data-o="" aria-pressed="${!now}">Nada</button>` + Object.entries(set).map(([k, o]) => `<button data-o="${k}" aria-pressed="${k === now}"><svg viewBox="0 0 ${g ? '170 112' : o.w + ' 150'}" aria-hidden="true">${o.s}</svg>${o.n}</button>`).join('');
  $('pick').showModal(); $('pick').scrollTop = 0;
}

/* ---------- Ficha ---------- */
const star = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.200 6.800.8-5 4.600 1.300 6.700L12 17.500l-6 3.300 1.300-6.700-5-4.600 6.800-.8z" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"/></svg>`;
const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmt = s => s ? day(s).toLocaleDateString('es-ES', {day:'numeric', month:'long', year:'numeric'}) : 'Sin fecha';
function openView(id, stay) {
  const b = books.find(x => x.id === id); if (!b) return; current = id;
  const days = b.start && b.end ? Math.round((day(b.end) - day(b.start)) / 864e5) + 1 : 0;
  $('vbody').innerHTML = `<div class="stage${b.timer ? ' small' : ''}"><div class="book">${ART.cover(b)}</div><div class="table"></div></div><div class="info"><h2 id="vt">${esc(b.title)}</h2>${b.author ? `<p class="by">${esc(b.author)}</p>` : ''}<p class="state"><i class="dot ${state(b)[0]}"></i>${state(b)[1]}</p><div class="stars">${b.rating === null ? '<span style="margin:0">Sin valorar</span>' : [1,2,3,4,5].map(i => star(i <= b.rating)).join('') + `<span>${b.rating} de 5</span>`}</div><dl class="dates"><div><dt>Empezado</dt><dd>${fmt(b.start)}</dd></div><div><dt>Terminado</dt><dd>${b.end ? fmt(b.end) : b.start ? 'Leyendo ahora' : 'Sin fecha'}</dd></div></dl>${days ? `<p class="by">Leído en ${days} ${days === 1 ? 'día' : 'días'}</p>` : ''}${readPanel(b)}<p class="sum"${b.summary ? '' : ' style="color:var(--soft)"'}>${esc(b.summary) || 'Todavía no has escrito un resumen.'}</p><div class="acts"><button class="btn" id="vedit2">Editar</button><button class="btn sec" id="vdel">Eliminar</button></div></div>`;
  if (!$('view').open) $('view').showModal();
  if (!stay) $('view').scrollTop = 0;
}

/* ---------- Cronómetro y registro de lectura ----------
   b.timer = {day, from, acc, at}: from es la página inicial, acc son los ms ya contados y at la hora del último «play» (null en pausa).
   Se calcula con la hora del reloj, así que sigue contando con la app cerrada o la pantalla apagada.
   b.sessions = [{id, day, ms, from, to}] */
const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const spent = t => t.acc + (t.at ? Math.max(0, Date.now() - t.at) : 0);
const clock = ms => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 3600)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`; };
const dur = ms => { const m = Math.round(ms / 6e4), h = Math.floor(m / 60); return m < 1 ? 'menos de 1 min' : h ? `${h} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`; };
const pags = n => `${n} ${n === 1 ? 'página' : 'páginas'}`;
const timed = () => books.find(b => b.timer);
const sum = (l, f) => l.reduce((a, x) => a + f(x), 0);
const ICON = {play: 'M7 4l13 8-13 8z', pause: 'M6 4h4v16H6zM14 4h4v16h-4z', stop: 'M5 5h14v14H5z'};
const ico = k => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;

function readPanel(b) {
  const t = b.timer, l = b.sessions || []; let html = '';
  if (t) html += `<div class="watch on"><p>${t.at ? 'Leyendo' : 'En pausa'}${t.from == null ? '' : ` desde la página ${t.from}`}</p><div class="clock" data-clock role="timer">${clock(spent(t))}</div><div class="acts"><button class="btn sec" id="${t.at ? 'tpause' : 'tplay'}">${ico(t.at ? 'pause' : 'play')}${t.at ? 'Pausar' : 'Seguir'}</button><button class="btn" id="tstop">${ico('stop')}Parar</button></div></div>`;
  else if (!b.end) html += `<div class="watch"><button class="btn" id="tplay">${ico('play')}Empezar a leer</button><button class="link" id="tdone">Marcar como terminado</button></div>`;
  if (!l.length) return html;
  const ms = sum(l, x => x.ms), pg = sum(l, x => x.to - x.from), days = [...new Set(l.map(x => x.day))].sort().reverse();
  return html + `<section class="log"><h3>Resumen de lectura</h3><dl class="tot"><div><dd>${dur(ms)}</dd><dt>en total</dt></div><div><dd>${pg}</dd><dt>${pg === 1 ? 'página leída' : 'páginas leídas'}</dt></div><div><dd>${days.length}</dd><dt>${days.length === 1 ? 'día leyendo' : 'días leyendo'}</dt></div></dl>` + days.map(d => {
    const of = l.filter(x => x.day === d);
    return `<div class="day"><p><b>${day(d).toLocaleDateString('es-ES', {weekday: 'long', day: 'numeric', month: 'long'})}</b><span>${dur(sum(of, x => x.ms))}, ${pags(sum(of, x => x.to - x.from))}</span></p>${of.map(x => `<button data-s="${esc(x.id)}" aria-label="Corregir la lectura de la página ${x.from} a la ${x.to}"><span>De la página ${x.from} a la ${x.to}${of.length > 1 ? `, ${dur(x.ms)}` : ''}</span>${PENCIL}</button>`).join('')}</div>`;
  }).join('') + '</section>';
}
// Aplica un cambio al libro abierto; si no se puede guardar, lo deshace
function change(id, patch) {
  const i = books.findIndex(b => b.id === id), old = books[i]; if (i < 0) return false;
  books[i] = {...old, ...patch}; if (!save()) { books[i] = old; return false; }
  render(); if ($('view').open && current === id) openView(id, true); return true;
}
function play(b) {
  const o = timed();
  if (o && o.id !== b.id) { toast(`Ya tienes en marcha «${o.title.length > 28 ? o.title.slice(0, 27) + '…' : o.title}».`, 'Ir a ese libro', () => openView(o.id)); return; }
  if (b.timer) change(b.id, {timer: {...b.timer, at: Date.now()}}); else openSession('start', b);
}
const pause = b => change(b.id, {timer: {...b.timer, acc: spent(b.timer), at: null}});
const finish = (b, d) => ({end: b.start && d < b.start ? b.start : d});

// Hoja de páginas: 'start' pide la inicial y arranca, 'stop' pide la final y guarda, 'edit' corrige una lectura ya guardada
let ses = null;
const SHEET = {start: ['¿En qué página empiezas?', 'Iniciar cronómetro', ''], stop: ['¿En qué página terminas?', 'Guardar lectura', 'Descartar este tiempo'], edit: ['Corregir lectura', 'Guardar cambios', 'Eliminar esta lectura']};
function openSession(mode, b, x) {
  const l = b.sessions || [], ask = mode !== 'stop' || b.timer.from == null;
  ses = {mode, book: b.id, id: x?.id, ms: x ? x.ms : 0, mins: x ? Math.max(1, Math.round(x.ms / 6e4)) : 0};
  const [title, ok, del] = SHEET[mode];
  $('st').textContent = title; $('sok').textContent = ok; $('sdel').textContent = del; $('sdel').hidden = !del;
  $('fromrow').hidden = !ask; $('torow').hidden = mode === 'start'; $('minrow').hidden = mode !== 'edit'; $('finrow').hidden = mode !== 'stop' || !!b.end; $('spg').hidden = mode === 'start';
  $('from').value = x ? x.from : (mode === 'stop' ? b.timer.from : null) ?? l.at(-1)?.to ?? ''; $('to').value = x ? x.to : ''; $('mins').value = ses.mins || '';
  $('fin').checked = false; $('serr').hidden = true; read(); if (!$('session').open) $('session').showModal();
  const f = $(mode === 'start' || $('from').value === '' ? 'from' : 'to'); f.focus(); f.select();
}
const num = id => { const v = $(id).value.trim(); return /^\d+$/.test(v) ? +v : null; };
function read() {
  const a = num('from'), z = num('to'), t = ses.mode === 'stop' ? `${dur(spent(books.find(b => b.id === ses.book).timer))} desde la página ${a ?? '…'}. ` : '';
  $('spg').textContent = t + (a !== null && z !== null && z >= a ? `Has leído ${pags(z - a)}.` : '');
}
$('sform').addEventListener('input', () => { $('serr').hidden = true; read(); });
$('sform').addEventListener('submit', e => {
  e.preventDefault(); const {mode} = ses, from = num('from'), to = num('to'), m = num('mins'), b = books.find(x => x.id === ses.book);
  const bad = from === null ? ['from', 'Escribe la página en la que empiezas.'] : mode === 'start' ? null : to === null ? ['to', 'Escribe la página en la que terminas.'] : to < from ? ['to', `La página final no puede ser menor que la inicial (${from}).`] : mode === 'edit' && (!m || m > 1440) ? ['mins', 'Escribe los minutos, entre 1 y 1440.'] : null;
  if (bad) { $('serr').textContent = bad[1]; $('serr').hidden = false; $(bad[0]).focus(); return; }
  if (mode === 'start') { if (change(b.id, {timer: {day: today(), from, acc: 0, at: Date.now()}, start: b.start || today()})) { $('session').close(); $('view').scrollTop = 0; } return; }
  const l = b.sessions || []; let patch, x;
  if (mode === 'edit') patch = {sessions: l.map(y => y.id === ses.id ? {...y, from, to, ms: m === ses.mins ? y.ms : m * 6e4} : y)};
  else { x = {id: Date.now().toString(36), day: b.timer.day, from, to, ms: spent(b.timer)}; patch = {sessions: [...l, x], timer: null, ...($('fin').checked ? finish(b, x.day) : {})}; }
  if (!change(b.id, patch)) return;
  $('session').close(); if (x) document.querySelector('.log')?.scrollIntoView({block: 'start'});
  toast(x ? `${patch.end ? '¡Libro terminado! ' : 'Guardado: '}${dur(x.ms)}, ${pags(to - from)}.` : 'Lectura corregida.');
});
$('sdel').addEventListener('click', () => {
  const b = books.find(x => x.id === ses.book), old = {timer: b.timer, sessions: b.sessions}, stop = ses.mode === 'stop';
  if (!change(b.id, stop ? {timer: null} : {sessions: b.sessions.filter(x => x.id !== ses.id)})) return;
  $('session').close(); toast(stop ? 'Tiempo descartado.' : 'Lectura eliminada.', 'Deshacer', () => change(b.id, old));
});
$('sclose').addEventListener('click', () => $('session').close());
function tick() { const b = timed(); if (!b || !b.timer.at) return; const c = clock(spent(b.timer)); $('ntime').textContent = c; if (current === b.id) document.querySelectorAll('[data-clock]').forEach(e => e.textContent = c); }
setInterval(tick, 1000); document.addEventListener('visibilitychange', tick);

/* ---------- Formulario ---------- */
const FIELDS = ['title', 'author', 'start', 'end', 'summary'];
const look = () => ({...draft, id: draft.id || draft.seed, pal: draft.pal ?? hash(draft.title) % PALS.length, motif: draft.motif || ART.pick(draft.title, draft.summary)});
function paint() {
  const b = look(); $('prev').innerHTML = ART.cover(b);
  $('pals').innerHTML = PALS.map((p, i) => `<button type="button" data-p="${i}" aria-label="${p.n}" aria-pressed="${i === b.pal}"><i style="--c:${p.t}"></i></button>`).join('');
}
function paintRate() {
  const r = draft.rating;
  $('rate').innerHTML = `<button type="button" class="zero" data-r="0" aria-label="0 estrellas" aria-pressed="${r === 0}">0</button>` + [1,2,3,4,5].map(i => `<button type="button" data-r="${i}" aria-label="${i} ${i === 1 ? 'estrella' : 'estrellas'}" aria-pressed="${r === i}">${star(r !== null && i <= r)}</button>`).join('') + (r === null ? '' : '<button type="button" class="link" style="width:auto;color:#ffc0c0" data-r="x">Quitar</button>');
}
const keep = () => store.set('draft', JSON.stringify(draft));
function openForm(b, restored) {
  draft = restored || (b ? {...b} : {id: null, seed: make('x').id, title: '', author: '', rating: null, start: '', end: '', summary: '', pal: null, motif: null});
  for (const f of FIELDS) $(f).value = draft[f];
  $('et').textContent = draft.id ? 'Editar libro' : 'Nuevo libro';
  $('terr').hidden = $('derr').hidden = true; for (const f of ['title', 'end']) $(f).removeAttribute('aria-invalid');
  paint(); paintRate(); if (!$('edit').open) $('edit').showModal(); $('edit').scrollTop = 0;
  if (!draft.id) $('title').focus();
}
function closeForm() { draft = null; store.del('draft'); $('edit').close(); }
$('form').addEventListener('input', e => {
  if (!FIELDS.includes(e.target.id)) return; draft[e.target.id] = e.target.value; keep();
  if (e.target.id === 'title') { $('terr').hidden = true; $('title').removeAttribute('aria-invalid'); }
  if (e.target.type === 'date') { $('derr').hidden = true; $('end').removeAttribute('aria-invalid'); }
  if (['title', 'author', 'summary'].includes(e.target.id)) paint();
});
$('rate').addEventListener('click', e => { const t = e.target.closest('[data-r]'); if (!t) return; const v = t.dataset.r; draft.rating = v === 'x' ? null : +v; paintRate(); keep(); $('rate').querySelector(`[data-r="${v === 'x' ? 0 : v}"]`).focus(); });
$('pals').addEventListener('click', e => { const t = e.target.closest('[data-p]'); if (!t) return; draft.pal = +t.dataset.p; paint(); keep(); $('pals').children[draft.pal].focus(); });
$('redraw').addEventListener('click', () => { draft.motif = KEYS[(KEYS.indexOf(look().motif) + 1) % KEYS.length]; paint(); keep(); });
$('form').addEventListener('submit', e => {
  e.preventDefault();
  if (!draft.title.trim()) { $('terr').hidden = false; $('title').setAttribute('aria-invalid', 'true'); $('title').focus(); return; }
  if (draft.start && draft.end && draft.end < draft.start) { $('derr').hidden = false; $('end').setAttribute('aria-invalid', 'true'); $('end').focus(); return; }
  const {seed, ...b} = look(); for (const f of ['title', 'author', 'summary']) b[f] = b[f].trim();
  const i = books.findIndex(x => x.id === b.id), before = books.slice();
  if (i >= 0) { b.sessions = books[i].sessions; b.timer = books[i].timer; }
  if (i < 0) books.push(b); else books[i] = b;
  if (!save()) { books = before; return; }
  closeForm(); if (i < 0) { q = $('q').value = ''; } render();
  if ($('view').open) openView(b.id);
  else { const s = document.querySelector(`[data-id="${b.id}"]`); if (s) $('shelves').scrollLeft = s.closest('.page').offsetLeft - $('shelves').firstElementChild.offsetLeft; status(); s?.classList.add('out'); setTimeout(() => s?.classList.remove('out'), 700); toast('Libro colocado en la estantería.'); }
});

/* ---------- Avisos ---------- */
let timer;
function toast(msg, action, fn) {
  const t = $('toast'); clearTimeout(timer); t.hidden = false; t.textContent = msg;
  ([...document.querySelectorAll('dialog[open]')].at(-1) || document.body).append(t);
  if (action) { const b = document.createElement('button'); b.textContent = action; b.onclick = () => { t.hidden = true; fn(); }; t.append(b); }
  timer = setTimeout(() => t.hidden = true, action ? 7000 : 2600);
}

/* ---------- Eventos ---------- */
$('shelves').addEventListener('click', e => { const s = e.target.closest('.spine'); if (!s) return; s.classList.add('out'); setTimeout(() => { s.classList.remove('out'); openView(s.dataset.id); }, 170); });
$('add').addEventListener('click', () => openForm());
$('vclose').addEventListener('click', () => $('view').close());
$('view').addEventListener('click', e => {
  const id = e.target.id, i = books.findIndex(x => x.id === current);
  const act = e.target.closest('button'), b = books[i]; if (!act || !b) return;
  if (act.id === 'tplay') play(b);
  if (act.id === 'tpause') pause(b);
  if (act.id === 'tstop') { if (!b.timer.at || pause(b)) openSession('stop', books[i]); }
  if (act.id === 'tdone') { const old = b.end; if (change(b.id, {start: b.start || today(), ...finish(b, today())})) toast('¡Libro terminado!', 'Deshacer', () => change(b.id, {end: old, start: b.start})); }
  if (act.dataset.s) openSession('edit', b, b.sessions.find(x => x.id === act.dataset.s));
  if (id === 'vedit' || id === 'vedit2') openForm(books[i]);
  if (id === 'vdel') { const b = books[i]; books.splice(i, 1); if (!save()) { books.splice(i, 0, b); return; } $('view').close(); render(); toast('Libro eliminado.', 'Deshacer', () => { books.splice(i, 0, b); save(); render(); }); }
});
$('ecancel').addEventListener('click', closeForm);
$('edit').addEventListener('cancel', e => { e.preventDefault(); closeForm(); });
$('find').addEventListener('click', () => { const t = $('tools'); t.hidden = !t.hidden; $('find').setAttribute('aria-expanded', !t.hidden); if (t.hidden) { q = $('q').value = ''; } else $('q').focus(); render(); });
$('q').addEventListener('input', () => { q = $('q').value; render(); });
$('sort').value = sort; $('sort').addEventListener('change', () => { sort = $('sort').value; store.set('sort', sort); render(); });
$('clear').addEventListener('click', () => { const old = books; books = []; demo = false; store.set('demo', '0'); save(); render(); toast('Estantería vacía.', 'Deshacer', () => { books = old.concat(books); demo = true; store.set('demo', '1'); save(); render(); }); });
$('gslot').innerHTML = `<b>${PENCIL}</b>`; $('gslot').classList.add('full');
$('deco').addEventListener('click', () => setDeco(!decorating));
$('app').addEventListener('click', e => { const t = e.target.closest('.slot'); if (t) openPick(t.dataset.slot); });
$('pclose').addEventListener('click', () => $('pick').close());
$('pick').addEventListener('click', e => {
  if (e.target === $('pick')) { $('pick').close(); return; }
  const t = e.target.closest('[data-o]'); if (!t) return; const v = t.dataset.o || null;
  if (slot === 'g') decor.garland = v;
  else { const [i, n] = slot.split('-').map(Number); while (decor.shelves.length <= i) decor.shelves.push([null, null]); decor.shelves[i][n] = v; }
  if (!store.set('decor', JSON.stringify(decor))) toast('No se ha podido guardar en este dispositivo.');
  $('pick').close(); render(); document.querySelector(`[data-slot="${slot}"]`)?.focus({preventScroll: true});
});
$('prevp').addEventListener('click', () => go(page() - 1)); $('nextp').addEventListener('click', () => go(page() + 1));
$('shelves').addEventListener('scroll', status, {passive: true});
let last = ''; const ro = new ResizeObserver(() => { const k = $('shelves').clientWidth + 'x' + $('shelves').clientHeight; if (k !== last) { last = k; render(); } }); ro.observe($('shelves'));

// Botón Atrás de Android: devuelve true si había algo abierto que cerrar
window.readlyBack = () => { if ($('session').open) { $('session').close(); return true; } if ($('pick').open) { $('pick').close(); return true; } if ($('edit').open) { closeForm(); return true; } if ($('view').open) { $('view').close(); return true; } if (!$('tools').hidden) { $('find').click(); return true; } if (decorating) { setDeco(false); return true; } return false; };

render();
const pending = parse(store.get('draft')); if (pending) openForm(null, pending);
Promise.all(['20px "IM Fell English"', 'italic 20px "IM Fell English"', '20px Cinzel', '20px "Berkshire Swash"', '700 14px "Alegreya Sans"'].map(f => document.fonts.load(f))).then(() => { render(); if (draft) paint(); }).catch(() => {});
}
