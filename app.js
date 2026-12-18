/* Habit-Tracker – alle Daten bleiben im Browser (localStorage) */
'use strict';
{
const KEY = 'habittracker.v1';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

/* ---------- Datum (immer lokal) ---------- */
const pad = n => String(n).padStart(2, '0');
const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dateOf = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = dateOf(k); d.setDate(d.getDate() + n); return keyOf(d); };
const todayKey = () => keyOf(new Date());
const daysIn = (y, m) => new Date(y, m + 1, 0).getDate();
const MN = ['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
const MONTHS = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const WD = ['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
const longDate = k => { const d = dateOf(k); return `${WD[d.getDay()]}, ${d.getDate()}. ${MONTHS[d.getMonth()]}`; };
const greeting = () => { const h = new Date().getHours(); return h < 11 ? 'Guten Morgen' : h < 17 ? 'Guten Tag' : 'Guten Abend'; };

/* ---------- Farben ---------- */
const PALETTE = ['#4D342D','#3A2A22','#4A2433','#8A4B55','#A0645C','#C98F86','#A89580','#6A6A53',
                 '#9B9879','#3F6B66','#4A5566','#7C8DA6','#A88B5A','#C9B79C','#2E221C','#5C3A4A'];
const PRESETS = {
  leinen:  {n:'Leinen',  bg:'#EDE5D8'},
  taupe:   {n:'Taupe',   bg:'#DCD1C3'},
  salbei:  {n:'Salbei',  bg:'#E2E0D2'},
  mahagoni:{n:'Mahagoni',bg:'#261C18'},
};
const hex = h => [1,3,5].map(i => parseInt(h.slice(i, i + 2), 16));
const lum = h => { const [a,b,c] = hex(h); return (.299*a + .587*b + .114*c) / 255; };
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
function themeFrom(bg) {
  const dark = lum(bg) < .4;
  return dark
    ? {bg, ink:'#EDE5D8', soft:'#A8978A', panel:mix(bg,'#ffffff',.07), line:'rgba(237,229,216,.1)', grain:.3}
    : {bg, ink:'#2E221C', soft:mix(bg,'#2E221C',.55), panel:mix(bg,'#ffffff',.42), line:'rgba(46,34,28,.1)', grain:.45};
}
// gut sichtbare Farbe einer Unterkategorie auf einer Fläche
function visible(col, onto) { return Math.abs(lum(col) - lum(onto)) < .22 ? mix(col, lum(onto) < .5 ? '#ffffff' : '#000000', .45) : col; }

/* ---------- Icons ---------- */
const ICONS = {
  hantel:'M6 12h12M4 9v6M20 9v6M7 7v10M17 7v10', laufen:'M13 4a1.5 1.5 0 1 0 0 .1M10 21l2-6-3-3 2-5 4 3h3M7 12l2-5',
  buch:'M4 6c3-1.5 6-1.5 8 0v12c-2-1.5-5-1.5-8 0zM20 6c-3-1.5-6-1.5-8 0v12c2-1.5 5-1.5 8 0z',
  ruhe:'M12 5a2 2 0 1 0 0 .1M5 18c2-3 4-4 7-4s5 1 7 4M8 12l4 2 4-2', handy:'M8 3h8v18H8zM4 4l16 16',
  wasser:'M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z', mond:'M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z',
  sonne:'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
  herz:'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z', stift:'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',
  musik:'M9 18V5l10-2v13M9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0M19 16a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
  blatt:'M5 19c0-9 6-14 15-14c0 9-5 15-14 15M5 19l8-8', tasse:'M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 10h2a2 2 0 0 1 0 4h-2M8 3v2M12 3v2',
  apfel:'M12 7c-2-2-7-1-7 4s3 9 5 9c1 0 1.5-.5 2-.5s1 .5 2 .5c2 0 5-4 5-9s-5-6-7-4zM12 7c0-2 1-4 3-4',
  bett:'M3 18V7M3 14h18v4M21 14v-3a3 3 0 0 0-3-3h-7v6M6 11a1.5 1.5 0 1 0 0 .1',
  stern:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
};
const svgIcon = (name, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[name] || ICONS.stern}"/></svg>`;
const CHECK = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>';
const CHEV = d => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="${d ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'}"/></svg>`;

/* ---------- Speicher ---------- */
const empty = () => ({version:1, habits:[], entries:{}, settings:{preset:'leinen', bg:null, card:'full'}});
let S = load();
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) { const d = JSON.parse(raw); return {...empty(), ...d, settings:{...empty().settings, ...(d.settings || {})}}; } }
  catch (e) { console.warn(e); }
  return empty();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { toast('Speichern hat nicht geklappt. Ist der Speicher voll?'); }
}
if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});

/* ---------- Logik pro Gewohnheit ---------- */
const E = h => (S.entries[h.id] ||= {});
const val = (h, k) => S.entries[h.id]?.[k];
const startOf = h => { const ks = Object.keys(S.entries[h.id] || {}); return ks.reduce((a, b) => b < a ? b : a, h.created); };
function done(h, k) {
  const v = val(h, k);
  switch (h.type) {
    case 'check': return v === 1;
    case 'sub': return Array.isArray(v) && v.length > 0;
    case 'amount': return (+v || 0) >= (h.goal || 1);
    case 'quit': return k >= startOf(h) && k <= todayKey() && v !== 'r';
  }
}
function share(h, k) { return h.type === 'amount' ? Math.min(1, (+val(h, k) || 0) / (h.goal || 1)) : done(h, k) ? 1 : 0; }
function stats(h, year) {
  const t = todayKey(), st = startOf(h);
  let from = st, to = t;
  if (year) { from = `${year}-01-01` > st ? `${year}-01-01` : st; to = `${year}-12-31` < t ? `${year}-12-31` : t; }
  let cnt = 0, days = 0, best = 0, run = 0, missedWd = [0,0,0,0,0,0,0];
  for (let k = from; k <= to; k = addDays(k, 1)) {
    days++;
    if (done(h, k)) { cnt++; run++; best = Math.max(best, run); }
    else { run = 0; if (k < t) missedWd[dateOf(k).getDay()]++; }
  }
  let cur = 0, k = done(h, t) ? t : addDays(t, -1);
  if (h.type === 'quit' && val(h, t) === 'r') k = null; // Rückfall heute: Serie beginnt neu
  while (k && k >= st && done(h, k)) { cur++; k = addDays(k, -1); }
  return {cnt, days, best, cur, rate: days ? Math.round(cnt / days * 100) : 0, missed: Math.max(0, days - cnt - (done(h, t) ? 0 : 1)), missedWd};
}
function metaLine(h) {
  const t = todayKey(), v = val(h, t);
  if (h.type === 'amount') return `${+v || 0} von ${h.goal} ${esc(h.unit)}`;
  if (h.type === 'quit') { const c = stats(h).cur; return `${c} ${c === 1 ? 'Tag' : 'Tage'} ohne Rückfall`; }
  if (h.type === 'sub' && Array.isArray(v) && v.length) return 'Heute: ' + v.map(id => esc(h.subs.find(s => s.id === id)?.name || '')).join(', ');
  return esc(h.note || (h.type === 'sub' ? h.subs.map(s => s.name).join(', ') : ''));
}

/* ---------- Zustand der Oberfläche ---------- */
const ui = {tab:'heute', habit:null, year:new Date().getFullYear()};
const app = $('#app');

function applyTheme() {
  const bg = S.settings.bg || PRESETS[S.settings.preset]?.bg || PRESETS.leinen.bg;
  const th = themeFrom(bg), r = document.documentElement.style;
  for (const k in th) r.setProperty('--' + k, th[k]);
  document.body.classList.toggle('soft', S.settings.card === 'soft');
  $('meta[name=theme-color]').setAttribute('content', bg);
}

function render() {
  applyTheme();
  if (ui.habit && !S.habits.find(h => h.id === ui.habit)) ui.habit = null;
  if (!ui.habit && S.habits.length) ui.habit = S.habits[0].id;
  const view = {heute:viewHeute, jahr:viewJahr, statistik:viewStatistik, aussehen:viewAussehen}[ui.tab]();
  const tabs = [['heute','Heute'],['jahr','Jahr'],['statistik','Statistik'],['aussehen','Aussehen']];
  app.innerHTML = `<main>${view}</main><nav class="tabbar" aria-label="Bereiche"><div>${tabs.map(([id, n]) => `<button data-act="tab" data-v="${id}" ${ui.tab === id ? 'aria-current="page"' : ''}>${n}</button>`).join('')}</div></nav>`;
}

/* ---------- Heute ---------- */
function cardColors(h) {
  const soft = S.settings.card === 'soft', light = lum(h.color) > .62;
  return {cink: soft ? '#F4ECDF' : light ? '#2E221C' : '#F4ECDF', light: !soft && light};
}
function yearCells(h, y, surface) {
  const t = todayKey(); let out = '';
  for (let m = 0; m < 12; m++) for (let d = 1; d <= 31; d++) {
    if (d > daysIn(y, m)) { out += '<i class="no"></i>'; continue; }
    const k = `${y}-${pad(m + 1)}-${pad(d)}`;
    if (k > t) { out += '<i class="fut"></i>'; continue; }
    out += cellStyle(h, k, surface, 'i');
  }
  return out;
}
function cellStyle(h, k, surface, tag, attrs = '') {
  const close = tag === 'i' ? '</i>' : '</button>';
  if (h.type === 'sub') {
    const v = val(h, k);
    if (Array.isArray(v) && v.length) {
      const cols = v.map(id => h.subs.find(s => s.id === id)?.color).filter(Boolean).map(c => visible(c, surface));
      const bg = cols.length > 1 ? `linear-gradient(135deg,${cols[0]} 50%,${cols[1]} 50%)` : (cols[0] || surface);
      return `<${tag} ${attrs} style="background:${bg}">${close}`;
    }
    return `<${tag} ${attrs}>${close}`;
  }
  const p = share(h, k);
  if (!p) return `<${tag} ${attrs}>${close}`;
  const on = S.settings.card === 'soft' || tag === 'button' ? visible(h.color, surface) : 'var(--cink)';
  return `<${tag} ${attrs} style="background:${on};opacity:${p < 1 ? .3 + .6 * p : 1}">${close}`;
}
function viewHeute() {
  const t = todayKey();
  const head = `<div class="top"><div><h1>${greeting()}</h1><div class="sub">${longDate(t)}</div></div><button class="round" data-act="new" aria-label="Neue Gewohnheit">${'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'}</button></div>`;
  if (!S.habits.length) return head + `<div class="empty"><h2>Noch keine Gewohnheiten</h2><p>Leg deine erste Gewohnheit an. Danach hakst du sie hier jeden Tag ab.</p>
    <div class="row-btns"><button class="btn" data-act="new">Gewohnheit anlegen</button><button class="btn alt" data-act="demo">Beispiel ansehen</button></div></div>`;
  const y = new Date().getFullYear(), soft = S.settings.card === 'soft';
  return head + S.habits.map(h => {
    const c = cardColors(h), dn = done(h, t), p = share(h, t);
    const surface = soft ? (getComputedStyle(document.documentElement).getPropertyValue('--panel').trim() || '#F6F0E6') : h.color;
    const state = h.type === 'amount' && p > 0 && p < 1 ? `part" style="--p:${Math.round(p * 100)}%` : dn ? 'done' : '';
    const label = h.type === 'quit' ? 'Rückfall eintragen' : h.type === 'check' ? (dn ? 'Als offen markieren' : 'Abhaken') : 'Eintragen';
    return `<article class="card ${c.light ? 'light' : ''}" style="--c:${h.color};--cink:${c.cink};--cv:${visible(h.color, surface)}">
      <div class="chead"><button class="ic" data-act="open" data-id="${h.id}" aria-label="${esc(h.name)} öffnen">${svgIcon(h.icon)}</button>
        <button class="info" data-act="open" data-id="${h.id}"><div class="cname">${esc(h.name)}</div><div class="cmeta">${metaLine(h)}</div></button>
        <button class="chk ${state}" data-act="log" data-id="${h.id}" aria-label="${label}"><span>${dn ? CHECK : ''}</span></button></div>
      <div class="yr" aria-hidden="true">${yearCells(h, y, surface)}</div></article>`;
  }).join('');
}

/* ---------- Jahr ---------- */
const chips = () => `<div class="chips" role="group" aria-label="Gewohnheit wählen">${S.habits.map(h => `<button data-act="pick" data-id="${h.id}" aria-pressed="${h.id === ui.habit}">${esc(h.name)}</button>`).join('')}</div>`;
const noHabits = title => `<div class="top"><div><h1>${title}</h1></div></div><div class="empty"><h2>Noch nichts zu sehen</h2><p>Sobald du eine Gewohnheit angelegt hast, erscheint sie hier.</p><div class="row-btns"><button class="btn" data-act="new">Gewohnheit anlegen</button></div></div>`;
function viewJahr() {
  if (!S.habits.length) return noHabits('Jahr');
  const h = S.habits.find(x => x.id === ui.habit), y = ui.year, t = todayKey(), nowY = new Date().getFullYear();
  const firstY = +startOf(h).slice(0, 4);
  const surface = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#EDE5D8';
  let rows = '';
  for (let m = 0; m < 12; m++) {
    let c = '', n = 0;
    for (let d = 1; d <= 31; d++) {
      if (d > daysIn(y, m)) { c += '<button class="no" tabindex="-1" aria-hidden="true"></button>'; continue; }
      const k = `${y}-${pad(m + 1)}-${pad(d)}`;
      if (k > t) { c += `<button class="fut" disabled aria-hidden="true"></button>`; continue; }
      if (done(h, k)) n++;
      c += cellStyle(h, k, surface, 'button', `data-act="day" data-k="${k}" class="${k === t ? 'today' : ''}" aria-label="${d}. ${MONTHS[m]}"`);
    }
    rows += `<span>${MN[m]}</span><div class="yr">${c}</div><b>${n || ''}</b>`;
  }
  const st = stats(h, y);
  const legend = h.type === 'sub' ? `<div class="legend">${h.subs.map(s => `<span><i style="background:${visible(s.color, surface)}"></i>${esc(s.name)}</span>`).join('')}</div>` : '';
  return `<div class="top"><div><h1>${y}</h1><div class="sub">Tippe auf einen Tag, um ihn nachzutragen</div></div>
    <div class="ynav"><button data-act="year" data-v="-1" aria-label="Vorheriges Jahr" ${y <= Math.min(firstY, nowY) ? 'disabled' : ''}>${CHEV(0)}</button><button data-act="year" data-v="1" aria-label="Nächstes Jahr" ${y >= nowY ? 'disabled' : ''}>${CHEV(1)}</button></div></div>
    ${chips()}<div class="yearbig">${rows}</div>${legend}
    <div class="sum"><div><b>${st.cnt}</b><small>${h.type === 'quit' ? 'Tage ohne Rückfall' : 'Tage erledigt'}</small></div><div><b>${st.rate} %</b><small>der Tage</small></div><div><b>${st.best}</b><small>längste Serie</small></div></div>
    <div class="row-btns" style="margin-top:18px"><button class="ghost" data-act="edit" data-id="${h.id}">${esc(h.name)} bearbeiten</button></div>`;
}

/* ---------- Statistik ---------- */
function viewStatistik() {
  if (!S.habits.length) return noHabits('Statistik');
  const h = S.habits.find(x => x.id === ui.habit), y = ui.year, st = stats(h, y), t = todayKey();
  const perMonth = MN.map((_, m) => { let n = 0; for (let d = 1; d <= daysIn(y, m); d++) { const k = `${y}-${pad(m + 1)}-${pad(d)}`; if (k <= t && done(h, k)) n++; } return n; });
  const lastM = y < new Date().getFullYear() ? 11 : new Date().getMonth();
  const W = 300, H = 100, max = Math.max(1, ...perMonth);
  const pts = perMonth.slice(0, lastM + 1).map((v, i) => [8 + i * (W - 16) / 11, H - 16 - v / max * (H - 30)]);
  const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const chart = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Erledigte Tage pro Monat"><path d="${path}" fill="none" stroke="var(--ink)" stroke-width="1.3"/>
    ${pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2" fill="var(--ink)"/>`).join('')}
    ${MN.map((m, i) => i % 2 ? '' : `<text x="${8 + i * (W - 16) / 11}" y="${H - 1}" font-size="9" text-anchor="middle" fill="var(--soft)">${m}</text>`).join('')}</svg>`;
  let extra = '';
  if (h.type === 'sub') {
    const cnt = h.subs.map(s => 0);
    for (const [k, v] of Object.entries(S.entries[h.id] || {})) if (k.startsWith(y + '-') && Array.isArray(v)) v.forEach(id => { const i = h.subs.findIndex(s => s.id === id); if (i >= 0) cnt[i]++; });
    const bm = Math.max(1, ...cnt), surface = getComputedStyle(document.documentElement).getPropertyValue('--panel').trim();
    extra = `<div class="frame"><h3>Verteilung</h3><div class="bars">${h.subs.map((s, i) => `<div><span>${esc(s.name)}</span><span class="b" style="width:${cnt[i] / bm * 100}%;background:${visible(s.color, surface)}"></span><span style="text-align:right">${cnt[i]}</span></div>`).join('')}</div></div>`;
  }
  if (h.type === 'amount') {
    let sum = 0, n = 0;
    for (const [k, v] of Object.entries(S.entries[h.id] || {})) if (k.startsWith(y + '-') && +v > 0) { sum += +v; n++; }
    extra = `<div class="tiles"><div class="tile"><b>${sum}</b><small>${esc(h.unit)} insgesamt</small></div><div class="tile"><b>${n ? Math.round(sum / n) : 0}</b><small>${esc(h.unit)} im Schnitt pro Tag</small></div></div>`;
  }
  const wd = st.missedWd, maxWd = Math.max(...wd);
  const worst = maxWd > 0 ? `<div class="frame"><h3>Am häufigsten ausgelassen</h3><p>${WD[wd.indexOf(maxWd)]}, ${maxWd} Mal.</p></div>` : '';
  return `<div class="top"><div><h1>Statistik</h1><div class="sub">${esc(h.name)} im Jahr ${y}</div></div></div>${chips()}
    <div class="tiles"><div class="tile"><b>${stats(h).cur}</b><small>Tage aktuelle Serie</small></div><div class="tile"><b>${st.best}</b><small>Tage längste Serie</small></div>
    <div class="tile"><b>${st.rate} %</b><small>Erfolgsquote</small></div><div class="tile"><b>${st.missed}</b><small>${h.type === 'quit' ? 'Rückfälle' : 'Tage ausgelassen'}</small></div></div>
    ${extra}<div class="frame"><h3>${h.type === 'quit' ? 'Tage ohne Rückfall' : 'Erledigt'} pro Monat</h3>${chart}</div>${worst}`;
}

/* ---------- Aussehen ---------- */
function viewAussehen() {
  const s = S.settings;
  return `<div class="set"><div class="top"><div><h1>Aussehen</h1></div></div>
  <h2 style="margin-top:0">Hintergrund</h2>
  <div class="presets">${Object.entries(PRESETS).map(([id, p]) => `<button data-act="preset" data-v="${id}" aria-pressed="${!s.bg && s.preset === id}"><div class="pv" style="background:${p.bg}"><i style="background:#4D342D"></i><i style="background:#4A5566"></i><i style="background:#6A6A53"></i></div>${p.n}</button>`).join('')}</div>
  <div class="row"><span>Eigene Hintergrundfarbe</span><input type="color" id="bgpick" value="${s.bg || PRESETS[s.preset].bg}" aria-label="Eigene Hintergrundfarbe"></div>
  <h2>Karten</h2>
  <div class="seg"><button data-act="card" data-v="full" aria-pressed="${s.card === 'full'}">Farbig</button><button data-act="card" data-v="soft" aria-pressed="${s.card === 'soft'}">Hell</button></div>
  <h2>Gewohnheiten</h2>
  <div class="list">${S.habits.map(h => `<div class="row"><span style="display:flex;gap:10px;align-items:center"><i style="width:14px;height:14px;border-radius:50%;background:${h.color};display:inline-block"></i>${esc(h.name)}</span><button data-act="edit" data-id="${h.id}">Bearbeiten</button></div>`).join('') || '<p class="sub">Noch keine Gewohnheiten.</p>'}</div>
  <h2>Deine Daten</h2>
  <p class="sub" style="margin-bottom:6px">Alles bleibt auf diesem Gerät. Sichere ab und zu ein Backup, zum Beispiel in deinen Dateien.</p>
  <div class="row"><span>Backup speichern<small>Als Datei herunterladen</small></span><button class="ghost" data-act="export">Speichern</button></div>
  <div class="row"><span>Backup laden<small>Ersetzt die Daten auf diesem Gerät</small></span><label class="ghost" style="cursor:pointer">Datei wählen<input type="file" id="importfile" accept="application/json,.json" hidden></label></div>
  <div class="row"><span>Alle Daten löschen</span><button class="ghost" data-act="wipe" style="color:#9A3B3B">Löschen</button></div>
  </div>`;
}

/* ---------- Bottom Sheets ---------- */
let sheetClose = null;
function openSheet(html, onMount) {
  closeSheet();
  const b = document.createElement('div'); b.className = 'backdrop';
  b.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  b.addEventListener('click', e => { if (e.target === b) closeSheet(); });
  document.body.appendChild(b);
  const sh = b.firstElementChild;
  const onKey = e => { if (e.key === 'Escape') closeSheet(); };
  document.addEventListener('keydown', onKey);
  sheetClose = () => { document.removeEventListener('keydown', onKey); b.remove(); sheetClose = null; };
  onMount?.(sh);
  sh.querySelector('input[type=text],button')?.focus({preventScroll:true});
  return sh;
}
function closeSheet() { sheetClose?.(); }
function toast(msg) { document.querySelector('.toast')?.remove(); const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2200); }
function confirmSheet(title, text, okLabel, onOk, danger) {
  openSheet(`<h2>${title}</h2><p class="sub">${text}</p><div class="actions"><button class="btn alt" data-x="no">Abbrechen</button><button class="btn ${danger ? 'danger' : ''}" data-x="ok">${okLabel}</button></div>`, sh => {
    sh.querySelector('[data-x=no]').onclick = closeSheet;
    sh.querySelector('[data-x=ok]').onclick = () => { closeSheet(); onOk(); };
  });
}

/* Eintragen für einen Tag */
function logSheet(h, k) {
  const isToday = k === todayKey(), when = isToday ? 'Heute' : longDate(k);
  const commit = v => { const e = E(h); if (v === undefined || v === null || v === '' || v === 0 || (Array.isArray(v) && !v.length)) delete e[k]; else e[k] = v; save(); render(); };
  if (h.type === 'check') {
    const on = val(h, k) === 1;
    openSheet(`<h2>${esc(h.name)}</h2><p class="sub">${when}</p><div class="pick"><button data-x="1" aria-pressed="${on}">Erledigt</button><button data-x="0" aria-pressed="${!on}">Nicht erledigt</button></div>`, sh => {
      sh.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { commit(b.dataset.x === '1' ? 1 : 0); closeSheet(); });
    });
  } else if (h.type === 'sub') {
    const sel = new Set(Array.isArray(val(h, k)) ? val(h, k) : []);
    openSheet(`<h2>${esc(h.name)}</h2><p class="sub">${when}: Was hast du gemacht? Mehreres ist möglich.</p>
      <div class="pick">${h.subs.map(s => `<button data-s="${s.id}" aria-pressed="${sel.has(s.id)}"><i style="background:${s.color}"></i>${esc(s.name)}</button>`).join('')}</div>
      <div class="actions"><button class="btn alt" data-x="clear">Nichts</button><button class="btn" data-x="ok">Fertig</button></div>`, sh => {
      sh.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const id = b.dataset.s; sel.has(id) ? sel.delete(id) : sel.add(id); b.setAttribute('aria-pressed', sel.has(id)); });
      sh.querySelector('[data-x=clear]').onclick = () => { commit([]); closeSheet(); };
      sh.querySelector('[data-x=ok]').onclick = () => { commit([...sel]); closeSheet(); };
    });
  } else if (h.type === 'amount') {
    let v = +val(h, k) || 0;
    openSheet(`<h2>${esc(h.name)}</h2><p class="sub">${when}, Ziel: ${h.goal} ${esc(h.unit)}</p>
      <div class="counter"><button data-x="-" aria-label="Weniger">−</button><input type="number" inputmode="numeric" min="0" id="amt" value="${v}" aria-label="Menge in ${esc(h.unit)}"><button data-x="+" aria-label="Mehr">+</button></div>
      <div class="quick"><button data-q="${h.goal}">Ziel erreicht</button><button data-q="0">Auf 0</button></div>
      <div class="actions"><button class="btn" data-x="ok">Speichern</button></div>`, sh => {
      const inp = sh.querySelector('#amt');
      sh.querySelector('[data-x="-"]').onclick = () => { inp.value = Math.max(0, (+inp.value || 0) - 1); };
      sh.querySelector('[data-x="+"]').onclick = () => { inp.value = (+inp.value || 0) + 1; };
      sh.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { inp.value = b.dataset.q; });
      sh.querySelector('[data-x=ok]').onclick = () => { commit(Math.max(0, Math.round(+inp.value || 0))); closeSheet(); };
    });
  } else if (h.type === 'quit') {
    const r = val(h, k) === 'r';
    openSheet(`<h2>${esc(h.name)}</h2><p class="sub">${when}</p><div class="pick"><button data-x="ok" aria-pressed="${!r}">Durchgehalten</button><button data-x="r" aria-pressed="${r}">Rückfall</button></div>`, sh => {
      sh.querySelector('[data-x=ok]').onclick = () => { commit(null); closeSheet(); };
      sh.querySelector('[data-x=r]').onclick = () => { commit('r'); closeSheet(); };
    });
  }
}

/* Gewohnheit anlegen oder bearbeiten */
const TYPES = [['check','Abhaken'],['sub','Mit Arten'],['amount','Menge'],['quit','Abgewöhnen']];
const TYPE_HINT = {check:'Einmal am Tag abhaken, zum Beispiel Meditation.', sub:'Du wählst jeden Tag, was du gemacht hast, zum Beispiel Laufen oder Yoga. Jede Art hat ihre Farbe.', amount:'Du trägst eine Zahl ein, zum Beispiel Seiten oder Gläser Wasser.', quit:'Jeder Tag ohne Rückfall zählt. Du trägst nur Rückfälle ein.'};
function editSheet(existing) {
  const h = existing ? JSON.parse(JSON.stringify(existing)) : {id:uid(), name:'', note:'', type:'check', color:PALETTE[S.habits.length % PALETTE.length], icon:'stern', subs:[], goal:20, unit:'Seiten', created:todayKey()};
  if (h.type === 'sub' && !h.subs.length) h.subs = [];
  const draw = sh => {
    sh.innerHTML = `<h2>${existing ? 'Gewohnheit bearbeiten' : 'Neue Gewohnheit'}</h2>
    <label for="f-name">Name</label><input type="text" id="f-name" value="${esc(h.name)}" placeholder="zum Beispiel Sport" maxlength="40" autocomplete="off">
    <label for="f-note">Beschreibung, optional</label><input type="text" id="f-note" value="${esc(h.note)}" placeholder="zum Beispiel Handy weg ab 22 Uhr" maxlength="60" autocomplete="off">
    <label>Art</label><div class="seg" role="group">${TYPES.map(([id, n]) => `<button data-t="${id}" aria-pressed="${h.type === id}" ${existing && existing.type !== id && Object.keys(S.entries[h.id] || {}).length ? 'disabled style="opacity:.35"' : ''}>${n}</button>`).join('')}</div>
    <p class="sub" style="margin:8px 0 0">${TYPE_HINT[h.type]}</p>
    ${h.type === 'sub' ? `<label>Arten und ihre Farben</label><div id="subs">${h.subs.map((s, i) => `<div class="subrow"><span class="dot" style="background:${s.color}"><input type="color" data-sc="${i}" value="${s.color}" aria-label="Farbe für ${esc(s.name || 'Art')}"></span><input type="text" data-sn="${i}" value="${esc(s.name)}" placeholder="zum Beispiel Laufen" maxlength="30"><button class="del" data-sd="${i}" aria-label="Art entfernen">×</button></div>`).join('')}</div><button class="ghost" data-x="addsub">Art hinzufügen</button>` : ''}
    ${h.type === 'amount' ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div><label for="f-goal">Tagesziel</label><input type="number" id="f-goal" min="1" inputmode="numeric" value="${h.goal}"></div><div><label for="f-unit">Einheit</label><input type="text" id="f-unit" value="${esc(h.unit)}" maxlength="16"></div></div>` : ''}
    <label>Farbe</label><div class="pal">${PALETTE.map(c => `<button data-c="${c}" style="background:${c}" aria-label="Farbe ${c}" aria-pressed="${h.color.toLowerCase() === c.toLowerCase()}"></button>`).join('')}</div>
    <div class="row" style="border:0"><span>Eigene Farbe</span><input type="color" id="f-color" value="${h.color}" aria-label="Eigene Farbe"></div>
    <label>Symbol</label><div class="icons">${Object.keys(ICONS).map(n => `<button data-i="${n}" aria-pressed="${h.icon === n}" aria-label="Symbol ${n}">${svgIcon(n)}</button>`).join('')}</div>
    <div class="actions">${existing ? '<button class="btn alt" data-x="del">Löschen</button>' : '<button class="btn alt" data-x="no">Abbrechen</button>'}<button class="btn" data-x="ok">${existing ? 'Speichern' : 'Anlegen'}</button></div>`;
    const keep = () => { h.name = sh.querySelector('#f-name').value; h.note = sh.querySelector('#f-note').value;
      sh.querySelectorAll('[data-sn]').forEach(i => h.subs[+i.dataset.sn].name = i.value);
      if (sh.querySelector('#f-goal')) { h.goal = Math.max(1, Math.round(+sh.querySelector('#f-goal').value || 1)); h.unit = sh.querySelector('#f-unit').value; } };
    sh.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { keep(); h.type = b.dataset.t; if (h.type === 'sub' && !h.subs.length) h.subs = [{id:uid(), name:'', color:PALETTE[4]}, {id:uid(), name:'', color:PALETTE[10]}]; draw(sh); });
    sh.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { keep(); h.color = b.dataset.c; draw(sh); });
    sh.querySelector('#f-color').oninput = e => { h.color = e.target.value; sh.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', false)); };
    sh.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { keep(); h.icon = b.dataset.i; draw(sh); });
    sh.querySelectorAll('[data-sc]').forEach(i => i.oninput = () => { h.subs[+i.dataset.sc].color = i.value; i.parentElement.style.background = i.value; });
    sh.querySelectorAll('[data-sd]').forEach(b => b.onclick = () => { keep(); h.subs.splice(+b.dataset.sd, 1); draw(sh); });
    sh.querySelector('[data-x=addsub]')?.addEventListener('click', () => { keep(); h.subs.push({id:uid(), name:'', color:PALETTE[(h.subs.length * 3 + 2) % PALETTE.length]}); draw(sh); sh.querySelector(`[data-sn="${h.subs.length - 1}"]`)?.focus(); });
    sh.querySelector('[data-x=no]')?.addEventListener('click', closeSheet);
    sh.querySelector('[data-x=del]')?.addEventListener('click', () => confirmSheet(`${esc(existing.name)} löschen?`, 'Die Gewohnheit und alle ihre Einträge werden gelöscht. Das lässt sich nicht rückgängig machen.', 'Endgültig löschen', () => {
      S.habits = S.habits.filter(x => x.id !== h.id); delete S.entries[h.id]; save(); render(); toast('Gelöscht'); }, true));
    sh.querySelector('[data-x=ok]').onclick = () => {
      keep(); h.name = h.name.trim();
      if (!h.name) { sh.querySelector('#f-name').focus(); toast('Gib der Gewohnheit einen Namen.'); return; }
      if (h.type === 'sub') { h.subs = h.subs.filter(s => s.name.trim()); h.subs.forEach(s => s.name = s.name.trim()); if (!h.subs.length) { toast('Leg mindestens eine Art an.'); draw(sh); return; } }
      const i = S.habits.findIndex(x => x.id === h.id);
      if (i >= 0) S.habits[i] = h; else { S.habits.push(h); ui.habit = h.id; }
      save(); closeSheet(); render(); toast(existing ? 'Gespeichert' : 'Angelegt');
    };
  };
  openSheet('', draw);
}

/* ---------- Beispieldaten ---------- */
function demo() {
  const t = todayKey(), y = new Date().getFullYear(), start = `${y}-01-01`;
  let a = 20261218; const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let q = Math.imul(a ^ a >>> 15, 1 | a); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  const sp = {id:uid(), name:'Sport', note:'', type:'sub', color:'#4D342D', icon:'hantel', created:start, subs:[{id:uid(), name:'Laufen', color:'#C98F86'}, {id:uid(), name:'Krafttraining', color:'#7C8DA6'}, {id:uid(), name:'Yoga', color:'#C9B79C'}]};
  const le = {id:uid(), name:'Lesen', note:'', type:'amount', color:'#4A2433', icon:'buch', created:start, goal:20, unit:'Seiten', subs:[]};
  const me = {id:uid(), name:'Meditation', note:'Einmal am Tag', type:'check', color:'#4A5566', icon:'ruhe', created:start, subs:[]};
  const qu = {id:uid(), name:'Kein Doomscrolling', note:'Handy weg ab 22 Uhr', type:'quit', color:'#6A6A53', icon:'handy', created:start, subs:[]};
  S.habits = [sp, le, me, qu]; S.entries = {[sp.id]:{}, [le.id]:{}, [me.id]:{}, [qu.id]:{}};
  for (let k = start; k < t; k = addDays(k, 1)) {
    const wd = dateOf(k).getDay();
    if (r() < (wd === 0 ? .35 : .64)) S.entries[sp.id][k] = [sp.subs[r() < .45 ? 0 : r() < .6 ? 1 : 2].id];
    if (r() < .72) S.entries[le.id][k] = r() < .8 ? 20 + Math.round(r() * 10) : Math.round(5 + r() * 12);
    if (r() < .7) S.entries[me.id][k] = 1;
    if (r() < (k < `${y}-03-20` ? .4 : .08)) S.entries[qu.id][k] = 'r';
  }
  S.entries[le.id][t] = 12;
  ui.habit = sp.id; save(); render(); toast('Beispiel geladen');
}

/* ---------- Ereignisse ---------- */
app.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, h = S.habits.find(x => x.id === (b.dataset.id || ui.habit));
  switch (act) {
    case 'tab': ui.tab = b.dataset.v; render(); scrollTo(0, 0); break;
    case 'new': editSheet(null); break;
    case 'demo': demo(); break;
    case 'open': ui.habit = h.id; ui.tab = 'jahr'; ui.year = new Date().getFullYear(); render(); scrollTo(0, 0); break;
    case 'pick': ui.habit = h.id; render(); break;
    case 'year': ui.year += +b.dataset.v; render(); break;
    case 'edit': editSheet(h); break;
    case 'log': {
      const t = todayKey();
      if (h.type === 'check') { const e2 = E(h); if (e2[t] === 1) delete e2[t]; else e2[t] = 1; save(); render(); }
      else logSheet(h, t);
      break; }
    case 'day': logSheet(h, b.dataset.k); break;
    case 'preset': S.settings.preset = b.dataset.v; S.settings.bg = null; save(); render(); break;
    case 'card': S.settings.card = b.dataset.v; save(); render(); break;
    case 'export': exportData(); break;
    case 'wipe': confirmSheet('Alle Daten löschen?', 'Alle Gewohnheiten und Einträge auf diesem Gerät werden gelöscht. Das lässt sich nicht rückgängig machen. Speichere vorher ein Backup, wenn du sie behalten willst.', 'Alles löschen', () => {
      S = empty(); save(); ui.habit = null; ui.tab = 'heute'; render(); toast('Alle Daten gelöscht'); }, true); break;
  }
});
app.addEventListener('input', e => {
  if (e.target.id === 'bgpick') { S.settings.bg = e.target.value; applyTheme(); }
});
app.addEventListener('change', e => {
  if (e.target.id === 'bgpick') { save(); render(); }
  if (e.target.id === 'importfile') importData(e.target.files[0]);
});

function exportData() {
  const blob = new Blob([JSON.stringify(S, null, 1)], {type:'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `gewohnheiten-backup-${todayKey()}.json`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('Backup gespeichert');
}
function importData(file) {
  if (!file) return;
  file.text().then(txt => {
    const d = JSON.parse(txt);
    if (!Array.isArray(d.habits) || typeof d.entries !== 'object') throw new Error('Format');
    confirmSheet('Backup laden?', `Das Backup enthält ${d.habits.length} Gewohnheiten. Die Daten auf diesem Gerät werden dadurch ersetzt.`, 'Laden', () => {
      S = {...empty(), ...d, settings:{...empty().settings, ...(d.settings || {})}}; save(); ui.habit = null; render(); toast('Backup geladen'); });
  }).catch(() => toast('Diese Datei ist kein gültiges Backup.'));
}

render();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
// Um Mitternacht oder nach dem Zurückkehren in die App das Datum neu prüfen
let lastDay = todayKey();
document.addEventListener('visibilitychange', () => { if (!document.hidden && todayKey() !== lastDay) { lastDay = todayKey(); render(); } });
}
