// Readly: genera la portada y el emblema del lomo de cada libro a partir de su título.
const ART = (() => {
  // a: cielo, b: horizonte, c: capa media, d: primer plano, f: dorado, t: tela del lomo, i: tinta del lomo
  const PALS = [
    {n:'Vino',    a:'#3a0d1c', b:'#a63a4b', c:'#5d1527', d:'#22060f', f:'#f0cf94', t:'#6d1a2d', i:'#f0cf94'},
    {n:'Bosque',  a:'#10261f', b:'#5f8a68', c:'#1f4636', d:'#081612', f:'#ecd9a0', t:'#1f4a3a', i:'#ecd9a0'},
    {n:'Noche',   a:'#141a3a', b:'#6a6fa8', c:'#262f5e', d:'#0a0d22', f:'#e9dcc0', t:'#27305f', i:'#e9dcc0'},
    {n:'Ciruela', a:'#2b1236', b:'#a2629c', c:'#4a215a', d:'#170820', f:'#f3cfc3', t:'#4d235c', i:'#f3cfc3'},
    {n:'Ocre',    a:'#6b3d12', b:'#e0a94c', c:'#7c4716', d:'#33190a', f:'#fff0c9', t:'#94591d', i:'#fff0c9'},
    {n:'Laguna',  a:'#0c3038', b:'#5fa3a0', c:'#17505a', d:'#061a1f', f:'#f2dfb6', t:'#17535c', i:'#f2dfb6'},
    {n:'Rosa',    a:'#7a3a4c', b:'#eab0a6', c:'#8d4558', d:'#3c1624', f:'#fff0dc', t:'#a35468', i:'#fff3e2'},
    {n:'Carbón',  a:'#1b181b', b:'#75656a', c:'#373034', d:'#0d0b0d', f:'#e6c58b', t:'#2c2629', i:'#e6c58b'},
    {n:'Teja',    a:'#5a1f14', b:'#d9784f', c:'#7a2d1b', d:'#2a0d08', f:'#ffe2b8', t:'#8f3a24', i:'#ffe2b8'},
    {n:'Marfil',  a:'#8b7358', b:'#ecdcbc', c:'#8f765a', d:'#40301f', f:'#fff8e6', t:'#d9c7a2', i:'#5b1b29'}
  ];
  const f1 = n => +n.toFixed(1);
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = s => { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const rep = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join('');

  const stars = (r, p) => rep(30, () => `<circle cx="${f1(r()*200)}" cy="${f1(r()*200)}" r="${f1(.4+r()*.9)}" fill="${p.f}" opacity="${f1(.3+r()*.6)}"/>`);
  const moon = (x, y, R, p) => `<circle cx="${x}" cy="${y}" r="${R*1.7}" fill="${p.f}" opacity=".08"/><circle cx="${x}" cy="${y}" r="${R*1.32}" fill="${p.f}" opacity=".13"/><circle cx="${x}" cy="${y}" r="${R}" fill="${p.f}"/><g fill="${p.b}" opacity=".28"><circle cx="${x-R*.3}" cy="${y-R*.25}" r="${R*.2}"/><circle cx="${x+R*.32}" cy="${y+R*.2}" r="${R*.27}"/><circle cx="${x-R*.2}" cy="${y+R*.45}" r="${R*.12}"/></g>`;
  const hill = (y, k, fill, op=1) => `<path d="M0 ${y+k}C40 ${y-k} 75 ${y-k} 110 ${y+k*.3}S170 ${y+k*1.4} 200 ${y-k*.4}V300H0Z" fill="${fill}" opacity="${op}"/>`;
  const pine = (x, y, h, fill) => { const side = k => `l${f1(k*h*.17)} ${f1(h*.34)}l${f1(-k*h*.08)} 0l${f1(k*h*.16)} ${f1(h*.3)}l${f1(-k*h*.09)} 0l${f1(k*h*.17)} ${f1(h*.3)}`;
    return `<path d="M${f1(x)} ${f1(y-h)}${side(1)}H${f1(x)}zM${f1(x)} ${f1(y-h)}${side(-1)}H${f1(x)}z" fill="${fill}"/><rect x="${f1(x-h*.03)}" y="${f1(y-h*.08)}" width="${f1(h*.06)}" height="${f1(h*.14)}" fill="${fill}"/>`; };
  const leaf = (x, y, l, a, fill) => `<path d="M0 0C${l*.3} ${-l*.38} ${l*.75} ${-l*.3} ${l} 0C${l*.75} ${l*.3} ${l*.3} ${l*.38} 0 0Z" transform="translate(${x} ${y}) rotate(${a})" fill="${fill}"/><path d="M0 0H${l*.9}" transform="translate(${x} ${y}) rotate(${a})" stroke="#000" stroke-opacity=".25" stroke-width=".8"/>`;
  // Rosa vista de frente: tres coronas de pétalos y un corazón en espiral
  const rose = (x, y, R, dark, mid, light) => {
    const ring = (n, d, s, fill, o) => rep(n, i => { const a = o + i * 360 / n; return `<g transform="rotate(${f1(a)}) translate(0 ${f1(-d)})"><path d="M${-s} ${s*.35}C${-s*1.25} ${-s*.6} ${-s*.5} ${-s*.95} 0 ${-s*.72}C${s*.5} ${-s*.95} ${s*1.25} ${-s*.6} ${s} ${s*.35}C${s*.6} ${s*1.1} ${-s*.6} ${s*1.1} ${-s} ${s*.35}Z" fill="${fill}"/><path d="M${-s*.98} ${-s*.1}C${-s} ${-s*.65} ${-s*.45} ${-s*.88} 0 ${-s*.66}C${s*.45} ${-s*.88} ${s} ${-s*.65} ${s*.98} ${-s*.1}" fill="none" stroke="${light}" stroke-opacity=".55" stroke-width="${f1(R*.03)}"/></g>`; });
    return `<g transform="translate(${x} ${y})">${ring(5, R*.55, R*.5, dark, 0)}${ring(5, R*.38, R*.42, mid, 36)}${ring(4, R*.22, R*.31, dark, 15)}${ring(3, R*.1, R*.22, mid, 60)}<path d="M${-R*.1} ${R*.03}C${-R*.1} ${-R*.14} ${R*.14} ${-R*.14} ${R*.12} ${R*.03}C${R*.1} ${R*.14} ${-R*.03} ${R*.12} ${-R*.02} ${R*.02}" fill="none" stroke="${light}" stroke-width="${f1(R*.045)}" stroke-linecap="round"/></g>`;
  };
  const sea = (y, p, r) => `<rect y="${y}" width="200" height="${300-y}" fill="${p.c}"/>${rep(16, i => { const w = 8 + r()*34, yy = y + 4 + i*5.5; return `<rect x="${f1(100-w/2+(r()-.5)*16)}" y="${f1(yy)}" width="${f1(w)}" height="1.6" rx=".8" fill="${p.f}" opacity="${f1(.75-i*.04)}"/>`; })}`;
  const wave = (y, fill) => `<path d="M0 ${y}q12.5 -10 25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0V300H0Z" fill="${fill}"/>`;
  const win = (x, y, w, h, p) => `<path d="M${x} ${y+h}v${-h+w/2}a${w/2} ${w/2} 0 0 1 ${w} 0v${h-w/2}z" fill="${p.f}"/>`;

  const SCENES = {
    luna: (p, r) => stars(r,p) + moon(100,168,30,p) + sea(212,p,r) + wave(268,p.d),
    castillo: (p, r) => { const t = (x,y,w,h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${p.d}"/><path d="M${x-4} ${y}L${x+w/2} ${y-w*1.5}L${x+w+4} ${y}Z" fill="${p.d}"/><path d="M${x+w/2} ${y-w*1.5}v-9l8 3l-8 3" fill="${p.f}"/>${win(x+w/2-2.5,y+10,5,10,p)}`;
      return stars(r,p) + moon(142,150,22,p) + hill(222,14,p.c) + t(62,178,16,70)+t(90,160,22,88)+t(124,186,15,60) + `<path d="M58 206h6v-6h6v6h8v-6h6v6h8v-6h6v6h8v-6h6v6h8v-6h6v6h8v44H58Z" fill="${p.d}"/>${win(94,222,14,24,p)}` + hill(250,10,p.d); },
    rosa: (p) => `<circle cx="100" cy="186" r="66" fill="${p.f}" opacity=".1"/><path d="M100 200C104 235 92 260 98 300" stroke="${p.d}" stroke-width="5" fill="none"/>` + leaf(99,250,46,-28,p.d)+leaf(97,262,46,205,p.d)+leaf(70,205,40,160,p.c)+leaf(130,205,40,20,p.c)+leaf(80,160,34,220,p.c)+leaf(120,160,34,-40,p.c) + rose(100,184,46,p.t==='#d9c7a2'?'#a2475a':p.c,p.t==='#d9c7a2'?'#c96a78':p.b,p.f),
    bosque: (p, r) => stars(r,p) + moon(62,150,20,p) + hill(212,12,p.b,.45) + rep(9,i=>pine(8+i*23,238+r()*8,48+r()*22,p.c)) + `<rect y="236" width="200" height="64" fill="${p.c}"/>` + rep(6,i=>pine(i<3?4+i*24:148+(i-3)*24,284+r()*6,78+r()*26,p.d)) + `<path d="M92 300C96 270 116 262 104 240C126 262 122 280 132 300Z" fill="${p.f}" opacity=".5"/>` + hill(286,5,p.d),
    barco: (p, r) => stars(r,p) + moon(146,140,18,p) + `<rect y="232" width="200" height="68" fill="${p.c}"/><g transform="rotate(-4 100 230)"><path d="M99 128h3v106h-3zM66 152h2.5v80H66zM132 156h2.5v78H132z" fill="${p.d}"/><path d="M80 134h40c7 14 7 26 0 38H80c6-12 6-24 0-38zM76 177h48c8 14 8 28 0 40H76c7-12 7-26 0-40zM52 160h30c5 10 5 20 0 28H52c5-9 5-19 0-28zM48 193h36c5 9 5 17 0 24H48c5-8 5-16 0-24zM122 163h26c5 10 5 18 0 26h-26c5-8 5-17 0-26zM120 194h32c5 8 5 16 0 23h-32c5-8 5-15 0-23z" fill="${p.f}"/><path d="M80 134h12c6 14 6 26 0 38H80c6-12 6-24 0-38zM76 177h14c7 14 7 28 0 40H76c7-12 7-26 0-40z" fill="${p.b}" opacity=".5"/><path d="M36 218h16l4 8h98l14-12c-2 18-10 30-22 36H58c-12-6-20-18-22-32z" fill="${p.d}"/><path d="M50 234h104" stroke="${p.f}" stroke-width="1.4"/><path d="M100 128v-10l14 4z" fill="${p.b}"/></g>` + wave(246,p.c)+wave(262,p.d),
    casa: (p, r) => stars(r,p) + moon(48,142,17,p) + hill(222,14,p.c) + `<path d="M136 172c-8-12 8-18 0-30s4-14 0-22" stroke="${p.f}" stroke-opacity=".45" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M130 172h13v34h-13z" fill="${p.d}"/><path d="M62 212L104 168L154 212Z" fill="${p.d}"/><path d="M70 208h76v54H70z" fill="${p.d}"/><path d="M70 208h76v5H70z" fill="#000" opacity=".3"/>${win(101,232,14,28,p)}${win(80,222,11,16,p)}${win(125,222,11,16,p)}${win(100,188,9,13,p)}<g stroke="${p.d}" stroke-width="1.4"><path d="M85.500 222v16M80 231h11M130.500 222v16M125 231h11"/></g>` + pine(36,262,66,p.d)+pine(172,258,76,p.d) + hill(256,8,p.d) + `<path d="M101 260h14c2 14 14 24 34 40H84c16-14 18-26 17-40Z" fill="${p.f}" opacity=".35"/>`,
    vela: (p) => [74,54,36].map(R=>`<circle cx="100" cy="160" r="${R}" fill="${p.f}" opacity=".09"/>`).join('') + `<path d="M100 126C112 146 116 156 112 166C109 176 91 176 88 166C84 156 92 146 100 126Z" fill="${p.f}"/><path d="M100 146C106 156 107 162 105 167C103 172 97 172 95 167C93 162 95 156 100 146Z" fill="${p.b}"/><path d="M99 168h2v14h-2z" fill="${p.d}"/><path d="M84 184c0-6 32-6 32 0v66H84Z" fill="${p.f}" opacity=".92"/><path d="M104 180c12 0 12 4 12 4v66h-12z" fill="${p.b}" opacity=".55"/><path d="M84 184c4 6 6 2 8 12s5 8 6 0 4-10 8-8 6 12 10 8v-12c0-6-32-6-32 0z" fill="#fff" opacity=".35"/><path d="M50 250h100c-4 16-22 22-50 22s-46-6-50-22z" fill="${p.d}"/><ellipse cx="100" cy="250" rx="50" ry="7" fill="${p.c}"/><path d="M148 252c22-8 26 18 4 14" fill="none" stroke="${p.d}" stroke-width="5"/>` + rose(56,272,17,p.c,p.b,p.f) + leaf(70,276,26,14,p.d),
    llave: (p) => `<g opacity=".55">${rep(5,i=>leaf(38+(i%2)*4,140+i*28,26,i%2?-30:-140,p.c))}${rep(5,i=>leaf(162-(i%2)*4,140+i*28,26,i%2?210:-40,p.c))}<path d="M40 126c8 50-6 100 2 160M160 126c-8 50 6 100-2 160" stroke="${p.c}" stroke-width="3" fill="none"/></g><circle cx="100" cy="190" r="60" fill="${p.f}" opacity=".09"/><g fill="none" stroke="${p.d}" stroke-opacity=".5" transform="translate(4 4)" stroke-width="7"><circle cx="100" cy="150" r="13"/><path d="M100 176v88"/></g><g fill="none" stroke="${p.f}" stroke-width="6"><circle cx="100" cy="139" r="11"/><circle cx="84" cy="158" r="10"/><circle cx="116" cy="158" r="10"/><path d="M100 164v100" stroke-width="7"/><path d="M90 180h20M92 188h16" stroke-width="4"/></g><path d="M103 232h24v10h-7v6h7v12h-24z" fill="${p.f}"/>`,
    cuervo: (p, r) => stars(r,p) + moon(100,176,46,p) + `<path d="M0 244C50 226 90 246 200 220L200 228C120 246 60 240 0 256Z" fill="${p.d}"/><path d="M150 231c10-14 22-16 34-30M40 240c-8-12-20-14-26-28" stroke="${p.d}" stroke-width="3.500" fill="none"/><path d="M66 166c4-14 22-18 32-8c22 8 36 30 44 64l14 22l-20-10c-22 6-46-2-56-24c-6-14-4-24-4-32l-18-4z" fill="${p.d}"/><path d="M92 184c16 6 28 20 36 42" stroke="${p.c}" stroke-width="3" fill="none"/><circle cx="83" cy="166" r="2.200" fill="${p.f}"/><path d="M98 232v10M108 234v8" stroke="${p.d}" stroke-width="3"/>` + leaf(176,208,18,-70,p.d)+leaf(20,220,18,-120,p.d)+leaf(166,222,16,60,p.d),
    monte: (p, r) => stars(r,p) + `<circle cx="104" cy="160" r="26" fill="${p.f}"/><path d="M0 236L52 160L84 206L126 142L200 240V300H0Z" fill="${p.c}"/><path d="M126 142L142 163L134 168L126 162L118 172L110 166ZM52 160L64 177L56 182L50 177L43 183L39 179Z" fill="${p.f}"/><path d="M126 142L200 240V300H150C140 240 150 190 126 142Z" fill="#000" opacity=".18"/>` + hill(246,12,p.b,.35) + rep(7,i=>pine(10+i*30,284,30+r()*22,p.d)) + hill(276,8,p.d),
    carta: (p) => `<circle cx="100" cy="196" r="70" fill="${p.f}" opacity=".08"/><g transform="rotate(-7 100 200)"><rect x="42" y="158" width="124" height="84" fill="#000" opacity=".3"/><rect x="38" y="152" width="124" height="84" fill="${p.f}"/><path d="M38 236L88 192M162 236L112 192" stroke="${p.b}" stroke-width="1.500"/><path d="M38 152L100 206L162 152Z" fill="${p.f}" stroke="${p.b}" stroke-width="1.500"/><path d="M38 152L100 206L162 152L100 200Z" fill="#000" opacity=".18"/><circle cx="100" cy="202" r="14" fill="${p.c}"/><circle cx="100" cy="202" r="10" fill="none" stroke="${p.b}"/><path d="M100 209c-12-8-7-15-2.500-13q2 1 2.500 3q.5-2 2.500-3c4.500-2 9.500 5-2.500 13z" fill="${p.f}"/></g>` + leaf(52,256,30,-20,p.d) + rose(44,260,20,p.c,p.b,p.f) + rose(156,146,14,p.c,p.b,p.f),
    ciudad: (p, r) => stars(r,p) + moon(56,146,18,p) + rep(9,i=>{const h=50+r()*44;return `<rect x="${i*23-3}" y="${f1(250-h)}" width="24" height="${f1(h+50)}" fill="${p.c}"/>`;}) + rep(6,i=>{const h=46+r()*42,x=i*35-4,y=f1(272-h);return `<rect x="${x}" y="${y}" width="33" height="120" fill="${p.d}"/><path d="M${x-2} ${y}l18.500 -16l18.500 16z" fill="${p.d}"/>${rep(6,k=>r()>.35?`<rect x="${x+7+(k%2)*12}" y="${f1(+y+9+(k>>1)*14)}" width="6" height="8" fill="${p.f}"/>`:'')}`;}) + `<rect y="270" width="200" height="30" fill="${p.d}"/>`,
    gato: (p, r) => stars(r,p) + moon(112,172,44,p) + `<path d="M96 254c-18 0-26-8-24-28c2-16 14-22 18-36c-8-8-9-20-5-36l10 9q7-3 14 0l10-9c4 16 2 28-6 36c10 14 18 28 16 48c-1 12-4 16-9 16z" fill="${p.d}"/><path d="M118 246c24 6 42-2 38-20c-2-10-14-8-11 2c2 8-10 10-24 4z" fill="${p.d}"/><path d="M90 174q4-4 7 0q-3 3-7 0zM106 174q4-4 7 0q-3 3-7 0z" fill="${p.f}"/><rect y="250" width="200" height="50" fill="${p.d}"/><path d="M0 250h200v5H0z" fill="${p.c}"/>` + rose(34,246,15,p.c,p.b,p.f)+leaf(46,250,20,-10,p.c),
    corona: (p) => `<circle cx="100" cy="190" r="68" fill="${p.f}" opacity=".1"/><path d="M98 118h4l4 6v116h-12V124z" fill="${p.b}"/><path d="M100 118v122h6V124z" fill="#000" opacity=".25"/><path d="M76 238h48v7H76zM96 245h8v28h-8z" fill="${p.d}"/><circle cx="100" cy="277" r="6" fill="${p.d}"/><path d="M52 164l20 22l28-36l28 36l20-22l-9 58H61z" fill="${p.f}"/><path d="M100 150l28 36l20-22l-9 58h-39z" fill="${p.b}" opacity=".4"/><path d="M60 214h80l-1 9H61z" fill="${p.c}"/><g fill="${p.f}"><circle cx="52" cy="161" r="5"/><circle cx="100" cy="147" r="6"/><circle cx="148" cy="161" r="5"/></g><g fill="${p.c}"><circle cx="100" cy="196" r="6"/><circle cx="76" cy="202" r="4"/><circle cx="124" cy="202" r="4"/></g>` + leaf(60,258,34,200,p.d)+leaf(140,258,34,-20,p.d) + rose(66,254,15,p.c,p.b,p.f)+rose(134,254,15,p.c,p.b,p.f)
  };
  const KEYS = Object.keys(SCENES);
  const NAMES = {luna:'Luna y mar',castillo:'Castillo',rosa:'Rosa',bosque:'Bosque',barco:'Barco',casa:'Casa',vela:'Vela',llave:'Llave',cuervo:'Cuervo',monte:'Montañas',carta:'Carta',ciudad:'Ciudad',gato:'Gato',corona:'Corona'};
  const WORDS = {
    gato:/\b(gat[oa]s?|felin|cat)\b/, cuervo:/\b(cuervos?|pajaros?|aves?|ruisenor|alas?|plumas?|volar|sinsajo|mirlo)\b/,
    barco:/\b(barcos?|naves?|naufrag\w*|pirata\w*|isla|islas|viaje|marinero|moby|ballena|tesoro|capitan)\b/,
    luna:/\b(lunas?|mar|mares|marina|oceano|olas?|noches?|playa|agua|estrellas?|crepusculo|sirenas?)\b/,
    castillo:/\b(castillos?|dragon\w*|torres?|fantasma\w*|dracula|vampir\w*|hechic\w*|magia|mag[oa]|bruj\w*|potter|quijote|caballeros?)\b/,
    corona:/\b(corona|rey|reyes|reina|princip\w*|princesa|imperio|tronos?|espadas?|guerra|sangre|corte|anillos?)\b/,
    casa:/\b(casas?|hogar|mansion|habitacion|puerta|ventana|familia|espiritus|mujercitas|abadia)\b/,
    bosque:/\b(bosques?|arbol\w*|lob[oa]s?|selva|jungla|invierno|hojas?|salvaje|hobbit)\b/,
    monte:/\b(montan\w*|cumbres?|montes?|nieve|cima|sierra|valle|camino|sol)\b/,
    carta:/\b(cartas?|diario|querid[oa]|orgullo|prejuicio|mensaje|correspondencia|persuasion)\b/,
    llave:/\b(llaves?|secretos?|misterio\w*|enigma|codigo|asesin\w*|crimen|muerte|detective|sherlock|perdido)\b/,
    ciudad:/\b(ciudad\w*|calles?|paris|londres|madrid|barcelona|york|tokio|roma|1984|futuro)\b/,
    vela:/\b(velas?|fuego|llamas?|luz|sombras?|libros?|biblioteca|viento|alma|oscur\w*|soledad|frankenstein)\b/,
    rosa:/\b(rosas?|flor\w*|amor\w*|jardin\w*|beso|corazon|novia|romance|eyre|primavera|pasion)\b/
  };
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const pick = (title, summary) => { for (const s of [norm(title), norm(summary)]) for (const k in WORDS) if (WORDS[k].test(s)) return k; return KEYS[hash(title + 'm') % KEYS.length]; };

  const ctx = document.createElement('canvas').getContext('2d');
  const wrap = (text, font, size, max) => { ctx.font = `${size}px ${font}`; const out = []; let l = '';
    for (const w of text.split(/\s+/).flatMap(x => size <= 14 && ctx.measureText(x).width > max ? x.match(/.{1,14}/gu) : x)) { const t = l ? l + ' ' + w : w; if (l && ctx.measureText(t).width > max) { out.push(l); l = w; } else l = t; } out.push(l);
    return {lines: out, w: Math.max(...out.map(x => ctx.measureText(x).width))}; };
  const FONTS = ['"IM Fell English",serif', 'Cinzel,serif', '"Berkshire Swash",serif', 'italic "IM Fell English",serif'];
  const fontOf = b => FONTS[hash(b.id + 'f') % 4];
  const setFont = (f, s) => f.startsWith('italic ') ? `italic ${s}px ${f.slice(7)}` : `${s}px ${f}`;
  const measure = (t, f, s) => { ctx.font = setFont(f, s); return ctx.measureText(t).width; };

  let uid = 0;
  function cover(b) {
    const p = PALS[b.pal], id = 'g' + (++uid), fam = fontOf(b), ital = fam.startsWith('italic '), ff = ital ? fam.slice(7) : fam;
    const title = b.title.trim() || 'Tu libro';
    let s = 32, w; for (; s > 11; s--) { w = wrap(title, (ital ? '' : '') + ff, s, 160); if (w.w <= 160 && w.lines.length * s * 1.08 <= 92) break; }
    let lines = w.lines; const maxL = Math.floor(96 / (s * 1.08)); if (lines.length > maxL) { lines = lines.slice(0, maxL); lines[maxL-1] = lines[maxL-1].replace(/.$/, '…'); }
    const top = 66 - (lines.length - 1) * s * .54 + s * .3;
    let au = b.author.trim(); let as = 13; while (as > 9 && measure(au, '"Alegreya Sans",sans-serif', as) > 160) as--; if (measure(au, '"Alegreya Sans",sans-serif', as) > 165) au = au.slice(0, 34) + '…';
    return `<svg viewBox="0 0 200 300" role="img" aria-label="Portada de ${esc(title)}: ${NAMES[b.motif].toLowerCase()}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.a}"/><stop offset=".34" stop-color="${p.a}"/><stop offset=".82" stop-color="${p.b}"/></linearGradient><linearGradient id="${id}s" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".035" stop-color="#fff" stop-opacity=".16"/><stop offset=".06" stop-color="#000" stop-opacity=".28"/><stop offset=".1" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient></defs><rect width="200" height="300" fill="url(#${id})"/>${SCENES[b.motif](p, rng(hash(b.id + b.motif)))}
<g fill="none" stroke="${p.f}"><rect x="10" y="10" width="180" height="280" stroke-width="1.400"/><rect x="14" y="14" width="172" height="272" stroke-width=".5"/></g>${[[10,10,0],[190,10,90],[190,290,180],[10,290,270]].map(([x,y,a])=>`<g transform="translate(${x} ${y}) rotate(${a})" fill="none" stroke="${p.f}" stroke-width="1.200"><path d="M4 22C14 20 20 14 22 4M4 14c6 0 10-4 10-10"/><circle cx="17" cy="17" r="1.600" fill="${p.f}"/></g>`).join('')}
<g text-anchor="middle" fill="${p.f}"><g font-family='${ff}' font-size="${s}"${ital ? ' font-style="italic"' : ''}>${lines.map((l, i) => `<text x="100" y="${f1(top + i*s*1.08)}">${esc(l)}</text>`).join('')}</g>${au ? `<rect x="15" y="264" width="170" height="21" fill="${p.d}" opacity=".72"/><text x="100" y="279" font-family='"Alegreya Sans",sans-serif' font-weight="700" font-size="${as}">${esc(au)}</text>` : ''}</g><rect width="200" height="300" fill="url(#${id}s)"/></svg>`;
  }
  // Emblemas dorados del lomo, 24 x 24
  const EM = {
    luna:'M16 3a9.500 9.500 0 1 0 5 14A8 8 0 0 1 16 3z', castillo:'M4 21V8h2v2h2V8h2v2h1V5l1-3 1 3v5h1V8h2v2h2V8h2v13h-6v-4a2 2 0 0 0-4 0v4z',
    rosa:'M12 2c3 0 6 2 6 6s-3 6-5 6.500V17c2-2 4-2.500 6-2-1 3-3 4.500-6 4.500V22h-2v-5c-3 0-5-1.500-6-4 2-.5 4 0 6 2v-.5C9 14 6 12 6 8s3-6 6-6zm0 3a3 3 0 1 0 2.500 4.500L12 9z', bosque:'M12 2l5 7h-2.500l4 5H16l4 5h-7v3h-2v-3H4l4-5H5.500l4-5H7z',
    barco:'M11 2h1.500v14H11zM13.500 4c4 3 5.500 7 5.500 11h-5.500zM10 6v9H4c1-4 3-7 6-9zM3 17h18c-1 3-3 5-5 5H8c-2 0-4-2-5-5z', casa:'M12 3l10 9h-3v9h-5v-6h-4v6H5v-9H2z',
    vela:'M12 1c3 4 3 7 0 8-3-1-3-4 0-8zM9 10h6v9H9zM5 20h14c-1 2-3 3-7 3s-6-1-7-3z', llave:'M12 1a5 5 0 0 1 1.200 9.800V13H16v2h-2.800v3H17v4h-6.200V10.800A5 5 0 0 1 12 1zm0 2.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',
    cuervo:'M2 8l5-3c3-2 6 0 7 3l7 11-6-2c-5 1-9-2-9-7z', monte:'M1 20L9 6l4 6 3-4 7 12z', carta:'M2 5h20l-10 8zM2 7.500l10 8 10-8V19H2z',
    ciudad:'M2 21V10l4-3 4 3v2h2V5l3-3 3 3v7h4v9z', gato:'M5 2l4 3h6l4-3v8c0 3-2 5-3 6 2 2 3 4 3 6H5c0-2 1-4 3-6-1-1-3-3-3-6z', corona:'M2 6l5 5 5-8 5 8 5-5-2 12H4zM4 19.500h16V22H4z'
  };
  const emblem = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${EM[k]}"/></svg>`;
  return {PALS, KEYS, NAMES, hash, rng, pick, cover, emblem, fontOf, setFont, measure, esc, rose, leaf};
})();
