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
].map(a => make(...a));

let books = parse(store.get('books'));
let demo = store.get('demo') === '1';
if (!Array.isArray(books)) { books = native ? [] : samples(); if (!native) { demo = true; store.set('demo', '1'); store.set('books', JSON.stringify(books)); } }
let q = '', sort = store.get('sort') || 'new', current = null, draft = null;
const save = () => { const ok = store.set('books', JSON.stringify(books)); if (!ok) toast('No se ha podido guardar en este dispositivo.'); return ok; };

/* ---------- Estantería ---------- */
const R = (x, y, s) => ART.rose(x, y, s, '#7d1c33', '#b8405a', '#ffc9c4'), L = (x, y, l, a) => ART.leaf(x, y, l, a, '#4c5a35');
$('garland').innerHTML = `<path d="M170 14C120 30 70 8 6 34" stroke="#3c4528" stroke-width="3" fill="none"/>` + L(30,28,22,150)+L(48,22,24,40)+L(64,20,22,-40)+L(84,22,26,70)+L(106,24,26,-30)+L(126,30,30,80)+L(146,26,26,20)+L(18,32,20,70) + R(134,30,22)+R(92,20,15)+R(56,24,11);
const flame = (x, y) => `<circle cx="${x}" cy="${y-6}" r="26" fill="#ffcf87" opacity=".14"/><circle cx="${x}" cy="${y-6}" r="15" fill="#ffcf87" opacity=".22"/><path d="M${x} ${y-20}c6 9 7 13 5 17s-9 4-10 0-1-8 5-17z" fill="#ffd98f"/><path d="M${x} ${y-10}c3 4 3 7 0 9-3-2-3-5 0-9z" fill="#fff6dd"/>`;
const candle = (x, y, h) => `<path d="M${x-7} ${y-h}h14v${h}h-14z" fill="#f0dcc0"/><path d="M${x+2} ${y-h}h5v${h}h-5z" fill="#b98d72"/><path d="M${x-7} ${y-h}q3 12 5 3q3 14 6 2l3-1v-4z" fill="#fff4de"/><path d="M${x-.7} ${y-h-5}h1.400v6h-1.400z" fill="#2a130e"/>${flame(x, y-h-2)}`;
const DECOR = [
  {w:74, lit:1, s: candle(26,138,54) + candle(50,138,34) + `<ellipse cx="38" cy="141" rx="33" ry="6" fill="#a87443"/><ellipse cx="38" cy="139" rx="33" ry="5" fill="#d6a566"/><path d="M8 144h60l-8 6H16z" fill="#7b4d2a"/>`},
  {w:86, s: `<path d="M42 104C40 80 30 62 26 46M44 104C44 76 46 50 46 28M46 104C50 80 60 66 64 50" stroke="#4c5a35" stroke-width="2.500" fill="none"/>` + L(32,70,18,200)+L(46,62,18,-30)+L(56,72,18,10)+L(44,82,18,190) + R(25,42,15)+R(47,24,17)+R(66,48,14) + `<path d="M30 98h28c-2 10 10 18 10 32 0 12-6 20-12 20H32c-6 0-12-8-12-20 0-14 12-22 10-32z" fill="#7f8fa0"/><path d="M50 98h8c-2 10 10 18 10 32 0 12-6 20-12 20h-8c10-14 8-34 2-52z" fill="#465364"/><path d="M29 110q-7 8-6 20" stroke="#dbe5ea" stroke-width="2.500" fill="none" stroke-linecap="round"/>`},
  {w:92, lit:1, s: `<path d="M6 134h78v16H6z" fill="#5a1b2c"/><path d="M10 137h74v10H10z" fill="#e6d3b3"/><path d="M12 118h70v16H12z" fill="#1f4a3a"/><path d="M12 121h66v10H12z" fill="#dcc7a5"/><path d="M6 134h12v16H6zM70 118h12v16H70z" fill="#0003"/>` + candle(46,114,30) + `<ellipse cx="46" cy="115" rx="20" ry="4" fill="#d6a566"/>`},
  {w:66, s: `<path d="M12 62h42v7H12zM12 143h42v7H12z" fill="#a87443"/><path d="M15 69h3v74h-3zM48 69h3v74h-3z" fill="#7b4d2a"/><path d="M20 69h26c0 22-9 26-10 37 1 11 10 15 10 37H20c0-22 9-26 10-37-1-11-10-15-10-37z" fill="#cfe0e2" opacity=".28"/><path d="M23 84h20c-2 10-8 14-9 21h-2c-1-7-7-11-9-21zM21 143c1-9 8-13 12-17 4 4 11 8 12 17z" fill="#e9b7a0"/><path d="M32.500 104h1v24h-1z" fill="#e9b7a0"/>`}
];
const decor = i => { const d = DECOR[i % DECOR.length]; return {...d, html: `<svg class="decor" style="width:${d.w}px" viewBox="0 0 ${d.w} 150" aria-hidden="true">${d.s}</svg>`}; };

function shape(b) { // medidas y tipografía del lomo
  const h0 = hash(b.id), h = 160 + h0 % 38, st = (h0 >> 6) % 4, font = ART.fontOf(b), room = h - 38 - 24;
  let w = 36 + (h0 >> 9) % 12, s = 20, title = b.title, lines = 1;
  const len = () => ART.measure(title, font, s);
  while (s > 14 && len() > room) s--;
  if (len() > room) { // título largo: dos o tres líneas y, si aún no cabe, puntos suspensivos
    s = 17; while (s > 13 && len() > room * 1.6) s--;
    lines = len() > room * 1.6 ? 3 : 2;
    while (len() > room * 2.2) title = / /.test(title) ? title.replace(/\s+\S*$/, '') : title.slice(0, -1);
    if (title !== b.title) title += '…';
    w = Math.max(w, Math.ceil(lines * s * 1.12) + 14);
  }
  const p = PALS[b.pal];
  return {w, h, html: `<button class="spine s${st}" data-id="${esc(b.id)}" aria-label="${esc(b.title + (b.author ? ', ' + b.author : ''))}" style="width:${w}px;height:${h}px;--t:${p.t};--i:${p.i}"><span class="em">${ART.emblem(b.motif)}</span><span class="tt" style='font:${ART.setFont(font, s).replace('px', 'px/1.12')};${lines > 1 ? 'overflow-wrap:anywhere' : 'white-space:nowrap'}'><span class="tx">${esc(title)}</span></span><span class="ft"></span></button>`};
}
function visible() {
  const n = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), k = n(q.trim());
  const l = books.filter(b => !k || n(b.title + ' ' + b.author).includes(k)), c = (a, b) => a.localeCompare(b, 'es');
  if (sort === 'title') l.sort((a, b) => c(a.title, b.title));
  if (sort === 'author') l.sort((a, b) => !a.author - !b.author || c(a.author, b.author) || c(a.title, b.title));
  if (sort === 'rating') l.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1) || c(a.title, b.title));
  return l;
}
function render() {
  const el = $('shelves'), width = el.clientWidth - 12, list = visible(), rows = [[]]; let used = 0;
  for (const b of list) { const s = shape(b); if (used + s.w + 1 > width) { rows.push([]); used = 0; } rows.at(-1).push(s); used += s.w + 1; }
  $('demo').hidden = !demo;
  const reading = books.filter(b => b.start && !b.end).length;
  $('count').textContent = !books.length ? 'Tu librería personal' : books.length + (books.length === 1 ? ' libro' : ' libros') + (reading ? `, ${reading} en lectura` : '');
  const min = Math.ceil((innerHeight - $('app').querySelector('header').offsetHeight - 40) / 226);
  while (rows.length < min) rows.push([]);
  let d = 0;
  el.innerHTML = rows.map((r, i) => {
    let free = width - r.reduce((a, s) => a + s.w + 1, 0), html = '', lit = false, lx = 80;
    const last = r.length > 1 && !rows[i+1]?.length;
    html = r.map((s, j) => last && j === r.length - 1 && free > 120 ? (free -= 24, s.html.replace('class="spine', 'class="spine lean').replace('style="', 'style="margin-left:22px;')) : s.html).join('');
    if (!list.length && i === 0) return `<section class="shelf"><div class="empty">${books.length ? '<h2>Ningún libro coincide</h2><p>Prueba con otro título o autor.</p>' : '<h2>Tu estantería te espera</h2><p>Añade tu primer libro y aparecerá aquí.</p>'}</div></section>`;
    const n = r.length ? 1 : 2;
    for (let k = 0; k < n; k++) { const o = decor(d); if (free < o.w + 14) break; d++; html += o.html; free -= o.w; if (o.lit) { lit = true; lx = r.length || k ? 100 - o.w / 2 / width * 100 : 50; } }
    return `<section class="shelf${lit ? ' lit' : ''}" style="--lx:${lx}%">${html}</section>`;
  }).join('');
}

/* ---------- Ficha ---------- */
const star = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.200 6.800.8-5 4.600 1.300 6.700L12 17.500l-6 3.300 1.300-6.700-5-4.600 6.800-.8z" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"/></svg>`;
const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmt = s => s ? day(s).toLocaleDateString('es-ES', {day:'numeric', month:'long', year:'numeric'}) : 'Sin fecha';
function openView(id) {
  const b = books.find(x => x.id === id); if (!b) return; current = id;
  const days = b.start && b.end ? Math.round((day(b.end) - day(b.start)) / 864e5) + 1 : 0;
  $('vbody').innerHTML = `<div class="stage"><div class="book">${ART.cover(b)}</div><div class="table"></div></div><div class="info"><h2 id="vt">${esc(b.title)}</h2>${b.author ? `<p class="by">${esc(b.author)}</p>` : ''}<div class="stars">${b.rating === null ? '<span style="margin:0">Sin valorar</span>' : [1,2,3,4,5].map(i => star(i <= b.rating)).join('') + `<span>${b.rating} de 5</span>`}</div><dl class="dates"><div><dt>Empezado</dt><dd>${fmt(b.start)}</dd></div><div><dt>Terminado</dt><dd>${b.end ? fmt(b.end) : b.start ? 'Leyendo ahora' : 'Sin fecha'}</dd></div></dl>${days ? `<p class="by">Leído en ${days} ${days === 1 ? 'día' : 'días'}</p>` : ''}<p class="sum"${b.summary ? '' : ' style="color:var(--soft)"'}>${esc(b.summary) || 'Todavía no has escrito un resumen.'}</p><div class="acts"><button class="btn" id="vedit2">Editar</button><button class="btn sec" id="vdel">Eliminar</button></div></div>`;
  if (!$('view').open) $('view').showModal();
  $('view').scrollTop = 0;
}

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
  if (i < 0) books.push(b); else books[i] = b;
  if (!save()) { books = before; return; }
  closeForm(); if (i < 0) { q = $('q').value = ''; } render();
  if ($('view').open) openView(b.id);
  else { const s = document.querySelector(`[data-id="${b.id}"]`); s?.scrollIntoView({block: 'center'}); s?.classList.add('out'); setTimeout(() => s?.classList.remove('out'), 700); toast('Libro colocado en la estantería.'); }
});

/* ---------- Avisos ---------- */
let timer;
function toast(msg, action, fn) {
  const t = $('toast'); clearTimeout(timer); t.hidden = false; t.textContent = msg;
  (document.querySelector('dialog[open]:last-of-type') || document.body).append(t);
  if (action) { const b = document.createElement('button'); b.textContent = action; b.onclick = () => { t.hidden = true; fn(); }; t.append(b); }
  timer = setTimeout(() => t.hidden = true, action ? 7000 : 2600);
}

/* ---------- Eventos ---------- */
$('shelves').addEventListener('click', e => { const s = e.target.closest('.spine'); if (!s) return; s.classList.add('out'); setTimeout(() => { s.classList.remove('out'); openView(s.dataset.id); }, 170); });
$('add').addEventListener('click', () => openForm());
$('vclose').addEventListener('click', () => $('view').close());
$('view').addEventListener('click', e => {
  const id = e.target.id, i = books.findIndex(x => x.id === current);
  if (id === 'vedit' || id === 'vedit2') openForm(books[i]);
  if (id === 'vdel') { const b = books[i]; books.splice(i, 1); if (!save()) { books.splice(i, 0, b); return; } $('view').close(); render(); toast('Libro eliminado.', 'Deshacer', () => { books.splice(i, 0, b); save(); render(); }); }
});
$('ecancel').addEventListener('click', closeForm);
$('edit').addEventListener('cancel', e => { e.preventDefault(); closeForm(); });
$('find').addEventListener('click', () => { const t = $('tools'); t.hidden = !t.hidden; $('find').setAttribute('aria-expanded', !t.hidden); if (t.hidden) { q = $('q').value = ''; } else $('q').focus(); render(); });
$('q').addEventListener('input', () => { q = $('q').value; render(); });
$('sort').value = sort; $('sort').addEventListener('change', () => { sort = $('sort').value; store.set('sort', sort); render(); });
$('clear').addEventListener('click', () => { const old = books; books = []; demo = false; store.set('demo', '0'); save(); render(); toast('Estantería vacía.', 'Deshacer', () => { books = old.concat(books); demo = true; store.set('demo', '1'); save(); render(); }); });
let lastW = 0; const ro = new ResizeObserver(() => { const w = $('shelves').clientWidth; if (w !== lastW) { lastW = w; render(); } }); ro.observe($('shelves'));

// Botón Atrás de Android: devuelve true si había algo abierto que cerrar
window.readlyBack = () => { if ($('edit').open) { closeForm(); return true; } if ($('view').open) { $('view').close(); return true; } if (!$('tools').hidden) { $('find').click(); return true; } return false; };

render();
const pending = parse(store.get('draft')); if (pending) openForm(null, pending);
Promise.all(['20px "IM Fell English"', 'italic 20px "IM Fell English"', '20px Cinzel', '20px "Berkshire Swash"', '700 14px "Alegreya Sans"'].map(f => document.fonts.load(f))).then(() => { render(); if (draft) paint(); }).catch(() => {});
}
