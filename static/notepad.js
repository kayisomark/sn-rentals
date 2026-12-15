/* S & N Rentals · Director's notepad (v2.1)
   A private notepad for each director, on the phone and the computer:
   - type, or write and draw with a pen / finger / mouse on lined, grid or dotted paper in 7 colours
   - say what each page is for (to-do, idea, call, meeting, money, repair, urgent ...), pin, tick lists, search, bin
   - smart reminders: "call plumber for A3 tomorrow 9am" sets the reminder by itself (English and Luganda: enkya, leero)
   - the reminder rings inside the system (sound, banner, phone notification) on every device the director has open
   - house numbers in a note (A1 ... B5) become buttons that open that tenant's account
   Notes are private: only the director who wrote them sees them (server: /api/notepad). Loaded before app.js. */
'use strict';

/* ---------- look ---------- */
const NPC = {
  sun: { n: 'Sunshine', bg: '#fff4bf', ln: 'rgba(161,120,8,.26)', ink: '#3b2f05', acc: '#e59a00', mg: 'rgba(229,154,0,.45)' },
  mint: { n: 'Mint', bg: '#d9f7e4', ln: 'rgba(21,128,61,.2)', ink: '#0b3b24', acc: '#16a34a', mg: 'rgba(22,163,74,.4)' },
  sky: { n: 'Sky', bg: '#dbeafe', ln: 'rgba(37,99,235,.2)', ink: '#0c2557', acc: '#2563eb', mg: 'rgba(37,99,235,.4)' },
  rose: { n: 'Rose', bg: '#ffe1ea', ln: 'rgba(219,39,119,.18)', ink: '#4c0b26', acc: '#db2777', mg: 'rgba(219,39,119,.4)' },
  lilac: { n: 'Lilac', bg: '#ece6ff', ln: 'rgba(124,58,237,.18)', ink: '#2e1065', acc: '#7c3aed', mg: 'rgba(124,58,237,.4)' },
  paper: { n: 'Paper', bg: '#fbfaf5', ln: 'rgba(37,99,235,.16)', ink: '#1f2937', acc: '#0f766e', mg: 'rgba(239,68,68,.45)' },
  night: { n: 'Night', bg: '#0f2a30', ln: 'rgba(159,216,207,.13)', ink: '#eaf4f2', acc: '#bef264', mg: 'rgba(190,242,100,.35)' },
};
const NPI = {
  note: { n: 'Note', e: '📝' }, todo: { n: 'To-do', e: '✅' }, remind: { n: 'Reminder', e: '⏰' }, idea: { n: 'Idea', e: '💡' }, call: { n: 'Call', e: '📞' },
  meet: { n: 'Meeting', e: '🤝' }, money: { n: 'Money', e: '💰' }, repair: { n: 'Repair', e: '🔧' }, urgent: { n: 'Urgent', e: '🔥' },
};
const NPPAPER = { lined: 'Lined', grid: 'Squares', dots: 'Dots', plain: 'Plain' };
const NPINK = ['#111827', '#0f766e', '#2563eb', '#dc2626', '#f2701d', '#16a34a', '#7c3aed', '#ffffff'];
const NPHL = ['#fde047', '#86efac', '#93c5fd', '#f9a8d4'];
const NPPEN = [1.8, 3.2, 6]; // fine, medium, bold (units: the page is 600 units wide)
const NPU = 600;
const NPLH = 34; // typed line height (px), matches the ruled lines
const npI = {
  pen: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z', kb: 'M2 6h20v12H2zM6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10', hl: 'M9 11l-6 6v3h3l6-6M22 4l-4-2-9 9 4 4 9-9z',
  er: 'M20 20H7L3 16l10-10 7 7-6 7M6.5 13.5l5 5', undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3', redo: 'M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3', chk: 'M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01', time: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 6v6l4 2', mic: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3M19 10v2a7 7 0 0 1-14 0v-2M12 19v3',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0', pin: 'M12 17v5M9 10.8V4h6v6.8l3 3.2H6z', back: 'M15 18l-6-6 6-6', dots: 'M12 5h.01M12 12h.01M12 19h.01',
  share: 'M4 12v8h16v-8M16 6l-4-4-4 4M12 2v14', pal: 'M12 22a10 10 0 1 1 10-10c0 2.8-2.2 4-4 4h-2a2 2 0 0 0-1 3.7A1.9 1.9 0 0 1 12 22M7.5 10.5h.01M12 7.5h.01M16.5 10.5h.01',
  x: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14', search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16M21 21l-4.3-4.3', trash: 'M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15', img: 'M3 3h18v18H3zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M21 15l-5-5L5 21',
  spark: 'M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4zM19 17l.8 2.2L22 20l-2.2.8L19 23l-.8-2.2L16 20l2.2-.8z', rep: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3',
};
const npic = (n, c = 'i') => `<svg class="${c}" viewBox="0 0 24 24"><path d="${npI[n] || npI.dots}"/></svg>`;
const npEsc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const npAp = () => window.SNAPP || {}; // read-only bridge to the main app (app.js keeps its variables private)
const npME = () => npAp().ME || null;
const npToast = (t) => { try { npAp().toast(t); } catch (e) {} };
const npOn = () => { const m = npME(); return !!(m && m.role === 'director'); };

/* ---------- smart dates: "tomorrow 9am", "in 2 hours", "on friday", "12 dec 3pm", "enkya ku 10" ---------- */
const NPMON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const NPDAY = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
function npWhen(txt, now = new Date()) {
  const t = ' ' + String(txt || '').toLowerCase().replace(/[,]/g, ' ').replace(/\s+/g, ' ') + ' ';
  let m;
  if ((m = t.match(/\bin (\d{1,3}|an?|one|two|three|four|five|half an?) ?(mins?|minutes?|hours?|hrs?|days?|weeks?)\b/))) {
    const w = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5 }; let n = /^half/.test(m[1]) ? 0.5 : w[m[1]] != null ? w[m[1]] : +m[1];
    const u = m[2][0] === 'm' ? 6e4 : m[2][0] === 'h' ? 36e5 : m[2][0] === 'd' ? 864e5 : 6048e5;
    return { at: new Date(Math.round((now.getTime() + n * u) / 6e4) * 6e4), phrase: m[0].trim() };
  }
  let day = null, H = null, M = 0, phrase = [];
  const d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if ((m = t.match(/\bday after tomorrow\b/))) { day = new Date(d0.getTime() + 2 * 864e5); phrase.push(m[0]); }
  else if ((m = t.match(/\b(tomorrow|tmrw|tmr|tomoro|tommorow|tomorow|enkya)\b/))) { day = new Date(d0.getTime() + 864e5); phrase.push(m[0]); }
  else if ((m = t.match(/\b(today|leero|olwaleero)\b/))) { day = d0; phrase.push(m[0]); }
  else if ((m = t.match(/\btonight\b/))) { day = d0; H = 20; phrase.push(m[0]); }
  else if ((m = t.match(/\bnext week\b/))) { day = new Date(d0.getTime() + 7 * 864e5); phrase.push(m[0]); }
  else if ((m = t.match(/\b(?:(on|next|this) )?(monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tues?|wed|thu|thurs?|fri|sat|sun)\b/)) && (m[1] || m[2].length > 4)) {
    const want = NPDAY.indexOf(m[2].slice(0, 3)); let add = (want - d0.getDay() + 7) % 7; if (add === 0) add = 7; // "friday" / "next friday" = the coming friday
    day = new Date(d0.getTime() + add * 864e5); phrase.push(m[0]);
  } else if ((m = t.match(/\b(\d{1,2})(?:st|nd|rd|th)? (?:of )?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/)) || (m = t.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* (\d{1,2})(?:st|nd|rd|th)?\b/))) {
    const dd = /\d/.test(m[1]) ? +m[1] : +m[2], mo = NPMON.indexOf((/\d/.test(m[1]) ? m[2] : m[1]).slice(0, 3));
    day = new Date(now.getFullYear(), mo, dd); if (day < d0) day = new Date(now.getFullYear() + 1, mo, dd); phrase.push(m[0]);
  } else if ((m = t.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/)) && +m[2] >= 1 && +m[2] <= 12 && +m[1] >= 1 && +m[1] <= 31) {
    let y = m[3] ? +m[3] : now.getFullYear(); if (y < 100) y += 2000; day = new Date(y, +m[2] - 1, +m[1]); if (!m[3] && day < d0) day = new Date(y + 1, +m[2] - 1, +m[1]); phrase.push(m[0]);
  }
  const ap = (h, s) => { if (!s) return h; s = s.replace(/\./g, ''); if (s === 'pm' && h < 12) return h + 12; if (s === 'am' && h === 12) return 0; return h; };
  if ((m = t.match(/\b(?:at |by |@ ?)?(\d{1,2}):(\d{2}) ?(am|pm|a\.m\.|p\.m\.)?/)) && +m[1] < 24 && +m[2] < 60) { H = ap(+m[1], m[3]); M = +m[2]; phrase.push(m[0].trim()); }
  else if ((m = t.match(/\b(?:at |by |@ ?)?(\d{1,2})\.(\d{2}) ?(am|pm|a\.m\.|p\.m\.)/)) && +m[1] <= 12) { H = ap(+m[1], m[3]); M = +m[2]; phrase.push(m[0].trim()); }
  else if ((m = t.match(/\b(?:at |by |@ ?)?(\d{1,2}) ?(am|pm|a\.m\.|p\.m\.)/)) && +m[1] <= 12 && +m[1] > 0) { H = ap(+m[1], m[2]); phrase.push(m[0].trim()); }
  else if ((m = t.match(/\b(?:at|by) (\d{1,2})\b(?![:\/.]|\s?(?:k|m|million|days?|hours?|mins?|weeks?|months?|people|houses?|ugx|shs?|%))/)) && +m[1] <= 23) { let h = +m[1]; if (h >= 1 && h <= 6) h += 12; H = h; phrase.push(m[0].trim()); }
  else if ((m = t.match(/\b(noon|midday|lunch(?: ?time)?|morning|afternoon|evening)\b/))) { H = { noon: 12, midday: 12, morning: 9, afternoon: 14, evening: 18 }[m[1]] || 13; phrase.push(m[0]); }
  if (!day && H == null) return null;
  let at;
  if (!day) { at = new Date(d0); at.setHours(H, M, 0, 0); if (at <= now) at = new Date(at.getTime() + 864e5); }
  else if (H == null && +day === +d0) { at = new Date(Math.ceil((now.getTime() + 36e5) / 36e5) * 36e5); } // "today" with no time: within the next hour or so
  else { at = new Date(day); at.setHours(H == null ? 9 : H, M, 0, 0); if (at <= now) at = new Date(Math.ceil((now.getTime() + 36e5) / 36e5) * 36e5); }
  return { at, phrase: phrase.join(' ') };
}
function npFmt(ms, withDay = true) {
  const d = new Date(ms), now = new Date(); const d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime(); const dd = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const tm = d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(':00', '').replace(' ', '').toUpperCase();
  if (!withDay) return tm;
  const diff = Math.round((dd - d0) / 864e5);
  const day = diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : diff === -1 ? 'Yesterday' : diff > 1 && diff < 7 ? d.toLocaleDateString('en-GB', { weekday: 'long' }) : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + (d.getFullYear() !== now.getFullYear() ? ' ' + d.getFullYear() : '');
  return day + ' · ' + tm;
}
function npAgo(ms) { const s = (Date.now() - ms) / 1000; if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' h ago'; if (s < 7 * 86400) return Math.floor(s / 86400) + ' d ago'; return new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); }
function npGuess(txt) {
  const t = String(txt || '').toLowerCase();
  if (/\b(urgent|asap|emergency|immediately|now now|mangu)\b/.test(t)) return 'urgent';
  if (/\b(call|phone|ring|whatsapp|text|kuba essimu)\b/.test(t)) return 'call';
  if (/\b(meet|meeting|appointment|visit|see the|lukiiko)\b/.test(t)) return 'meet';
  if (/\b(fix|repair|leak|broken|plumb|plumber|electric|bulb|paint|roof|tap|toilet|door|lock)\w*/.test(t)) return 'repair';
  if (/\b(pay|paid|money|bank|ugx|shs|cash|loan|fee|bill|invoice|rent|deposit|sente)\b|\d+\s?(k|m)\b/.test(t)) return 'money';
  if (/\b(idea|maybe|what if|could we|plan to|think about)\b/.test(t)) return 'idea';
  if (/^\s*(☐|☑|\[ \]|- \[)/m.test(t) || /\b(buy|get|check|send|collect|remember to|to do|todo)\b/.test(t)) return 'todo';
  if (npWhen(t)) return 'remind';
  return 'note';
}

/* ---------- data: private notes, synced phone <-> computer ---------- */
let NP = { user: null, notes: [], dirty: new Set(), sending: false, pulled: 0, hooked: false };
let npEd = null; // the open editor
const npRung = new Set();
const npSrv = () => { try { return npAp().MODE === 'server'; } catch (e) { return false; } };
const npKey = () => 'sn-notepad-' + NP.user;
const npVis = () => NP.notes.filter((n) => !n.gone && !n.bin);
const npGet = (id) => NP.notes.find((n) => n.id === id);
const npNewId = () => 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function npReset() {
  npFlush(); NP = { user: null, notes: [], dirty: new Set(), sending: false, pulled: 0, hooked: false }; npRung.clear();
  const r = document.getElementById('npRing'); if (r) r.remove(); const e = document.getElementById('npEd'); if (e) e.remove(); npEd = null; const f = document.getElementById('npFab'); if (f) f.remove();
}
function npEnsure() {
  if (!npOn()) { if (NP.user) npReset(); return false; }
  if (NP.user !== npME().id) { npReset(); NP.user = npME().id; npLoadLocal(); npPull(); npHook(); }
  return true;
}
function npLoadLocal() {
  let arr = []; try { arr = JSON.parse(localStorage.getItem(npKey()) || '[]'); } catch (e) { arr = []; }
  if (!Array.isArray(arr)) arr = [];
  npMergeIn(arr, true); if (npSrv()) arr.forEach((n) => NP.dirty.add(n.id)); // in office-server mode only unsent notes wait here
  const cut = Date.now() - 30 * 864e5; NP.notes.forEach((n) => { if (n.bin && n.bin < cut && !n.gone) npForget(n); });
}
function npPersist() {
  try { const keep = npSrv() ? NP.notes.filter((n) => NP.dirty.has(n.id)) : NP.notes; if (keep.length) localStorage.setItem(npKey(), JSON.stringify(keep)); else localStorage.removeItem(npKey()); } catch (e) { if (true) npToast('This device is full: the notepad could not keep a copy here.'); }
}
function npMergeIn(list, force) {
  let ch = false;
  (list || []).forEach((n) => {
    if (!n || typeof n.id !== 'string') return; const i = NP.notes.findIndex((x) => x.id === n.id);
    if (i < 0) { NP.notes.push(n); ch = true; return; }
    const o = NP.notes[i]; if ((n.up || 0) <= (o.up || 0)) return; if (!force && (NP.dirty.has(n.id) || (npEd && npEd.n.id === n.id && !n.gone))) return;
    NP.notes[i] = n; ch = true;
  });
  return ch;
}
function npChanged(n, quiet) { n.up = Math.max(Date.now(), (n.up || 0) + 1); NP.dirty.add(n.id); npPersist(); clearTimeout(npChanged.t); npChanged.t = setTimeout(npPush, 900); if (!quiet) npRefresh(); }
async function npPush() {
  if (!NP.user || !NP.dirty.size) return;
  if (!npSrv()) { NP.dirty.clear(); npPersist(); npDocSave(); return; }
  if (NP.sending) { clearTimeout(npChanged.t); npChanged.t = setTimeout(npPush, 700); return; }
  const user = NP.user, send = NP.notes.filter((n) => NP.dirty.has(n.id)), stamp = new Map(send.map((n) => [n.id, n.up]));
  NP.sending = true;
  try {
    const r = await npAp().api('/api/notepad', { notes: send }); if (NP.user !== user) return;
    stamp.forEach((up, id) => { const n = npGet(id); if (n && n.up === up) NP.dirty.delete(id); });
    npPersist(); if (npMergeIn(r.notes)) npRefresh();
  } catch (e) { /* stays waiting on this device; sent with the next change or pull */ }
  finally { NP.sending = false; }
}
function npFlush() { if (NP.user && NP.dirty.size) { clearTimeout(npChanged.t); npPush(); } }
async function npPull() {
  if (!NP.user || !npSrv()) return; const user = NP.user;
  try { const r = await npAp().api('/api/notepad'); if (NP.user !== user) return; NP.pulled = Date.now(); const ch = npMergeIn(r.notes); if (NP.dirty.size) npPush(); if (ch) npRefresh(); npCheck(); } catch (e) {}
}
let npDocRef = null;
function npHook() { // practice / single-device mode: keep a copy in the online store when there is one
  if (NP.hooked || npSrv()) return; NP.hooked = true;
  try { const DB = npAp().DB; if (!DB) return; npDocRef = DB.doc('lacade/notepad-' + NP.user);
    npDocRef.onSnapshot((snap) => { try { if (snap.metadata && snap.metadata.hasPendingWrites) return; if (!snap.exists) return; if (npMergeIn(JSON.parse(snap.data().json))) { npPersist(); npRefresh(); } } catch (e) {} }, () => {});
  } catch (e) { npDocRef = null; }
}
function npDocSave() { if (!npDocRef) return; try { npDocRef.set({ json: JSON.stringify(NP.notes), at: Date.now() }).catch(() => {}); } catch (e) {} }
function npForget(n) { Object.assign(n, { gone: true, title: '', text: '', ink: null, remind: null, pin: false }); npChanged(n, true); }
function npCreate(o) { const n = Object.assign({ id: npNewId(), title: '', text: '', ink: null, color: npCreate.last || 'sun', paper: 'lined', intent: 'note', pin: false, done: false, remind: null, created: Date.now(), up: Date.now() }, o || {}); NP.notes.unshift(n); return n; }

/* ---------- reminders ---------- */
function npNext(at, rep) { const d = new Date(at); if (rep === 'day') d.setDate(d.getDate() + 1); else if (rep === 'week') d.setDate(d.getDate() + 7); else if (rep === 'month') d.setMonth(d.getMonth() + 1); else return null; return d.getTime(); }
const npDue = () => npVis().filter((n) => n.remind && !n.remind.off && n.remind.at <= Date.now());
function npDueCount() { try { return npOn() && NP.user === npME().id ? npDue().length : 0; } catch (e) { return 0; } }
function npUpcoming(days = 7) { const end = Date.now() + days * 864e5; return npVis().filter((n) => n.remind && !n.remind.off && n.remind.at <= end).sort((a, b) => a.remind.at - b.remind.at); }
function npSetRemind(n, at, rep) { if (!at) { n.remind = null; } else { n.remind = { at: +at, base: +at, rep: rep || (n.remind && n.remind.rep) || 'none', off: false }; npRung.forEach((k) => k.startsWith(n.id + '@') && npRung.delete(k)); } npChanged(n); }
function npDone(n) { const r = n.remind; if (!r) return; if (r.rep && r.rep !== 'none') { let b = r.base || r.at; while (b && b <= Date.now()) b = npNext(b, r.rep); r.base = b; r.at = b; } else r.off = true; if (n.intent === 'todo' && (!r.rep || r.rep === 'none')) n.done = true; npChanged(n); }
function npSnooze(n, ms) { n.remind.at = Date.now() + ms; n.remind.off = false; npChanged(n); }
let npAC = null;
addEventListener('pointerdown', () => { try { if (!npAC && (window.AudioContext || window.webkitAudioContext)) npAC = new (window.AudioContext || window.webkitAudioContext)(); if (npAC && npAC.state === 'suspended') npAC.resume(); } catch (e) {} }, { passive: true, capture: true });
function npChime() {
  try { if (!npAC) return; const t0 = npAC.currentTime; [[880, 0], [1175, .16], [1568, .32], [1175, .9], [1568, 1.06], [2093, 1.22]].forEach(([f, d]) => { const o = npAC.createOscillator(), g = npAC.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t0 + d); g.gain.linearRampToValueAtTime(.22, t0 + d + .02); g.gain.exponentialRampToValueAtTime(.001, t0 + d + .5); o.connect(g).connect(npAC.destination); o.start(t0 + d); o.stop(t0 + d + .55); }); } catch (e) {}
  try { if (navigator.vibrate) navigator.vibrate([220, 120, 220, 120, 400]); } catch (e) {}
}
function npCheck() {
  if (!npEnsure()) return; const due = npDue(); const fresh = due.filter((n) => !npRung.has(n.id + '@' + n.remind.at));
  if (true) try { npAp().renderNavCounts(); } catch (e) {}
  if (!fresh.length) { if (document.getElementById('npRing') && !due.length) document.getElementById('npRing').remove(); return; }
  fresh.forEach((n) => npRung.add(n.id + '@' + n.remind.at));
  npChime();
  if ('Notification' in window && Notification.permission === 'granted') fresh.slice(0, 3).forEach((n) => { const o = { body: npTitle(n) + (n.text && n.title ? '\n' + n.text.slice(0, 120) : ''), icon: 'img/icon-192.png', badge: 'img/icon-192.png', tag: 'np-' + n.id, requireInteraction: true, data: { url: './#notepad' } }; try { if (npAp().swReg && npAp().swReg.showNotification) npAp().swReg.showNotification('⏰ Reminder · ' + (npAp().S.settings.name || 'S & N Rentals'), o); else new Notification('⏰ Reminder', o); } catch (e) {} });
  npRingShow();
}
function npRingShow() {
  const due = npDue().filter((n) => npRung.has(n.id + '@' + n.remind.at)); let r = document.getElementById('npRing');
  if (!due.length) { if (r) r.remove(); return; }
  if (!r) { r = document.createElement('div'); r.id = 'npRing'; r.className = 'npring'; document.body.appendChild(r); }
  r.innerHTML = `<div class="npr-hd"><span class="npr-bell">${npic('bell')}</span><div><b>${due.length === 1 ? 'Reminder' : due.length + ' reminders'}</b><small>from your notepad</small></div><span class="sp"></span><button class="npr-x" data-rx aria-label="Hide">${npic('x')}</button></div>
  ${due.slice(0, 3).map((n) => `<div class="npr-it np-${n.color}"><div class="npr-t"><span>${NPI[n.intent] ? NPI[n.intent].e : '📝'}</span><b>${npEsc(npTitle(n))}</b></div>${n.text && n.title ? `<p>${npEsc(n.text.slice(0, 160))}</p>` : ''}<small>${npFmt(n.remind.at)}${n.remind.rep && n.remind.rep !== 'none' ? ' · repeats ' + { day: 'daily', week: 'weekly', month: 'monthly' }[n.remind.rep] : ''}</small>
  <div class="npr-a"><button class="npb sol" data-rd="${n.id}">${npic('chk')}Done</button><button class="npb" data-rs="${n.id}:6e5">10 min</button><button class="npb" data-rs="${n.id}:36e5">1 hour</button><button class="npb" data-rs="${n.id}:tm">Tomorrow</button><button class="npb" data-ro="${n.id}">Open</button></div></div>`).join('')}`;
  r.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.rx != null) { r.remove(); return; }
    if (b.dataset.rd) { npDone(npGet(b.dataset.rd)); if (true) npToast('Done ✓'); }
    if (b.dataset.rs) { const [id, v] = b.dataset.rs.split(':'); const n = npGet(id); let ms = +v; if (v === 'tm') { const t = new Date(); t.setDate(t.getDate() + 1); t.setHours(9, 0, 0, 0); ms = t - Date.now(); } npSnooze(n, ms); if (true) npToast('I will remind you ' + npFmt(n.remind.at)); }
    if (b.dataset.ro) { const n = npGet(b.dataset.ro); r.remove(); npOpen(n); return; }
    npRingShow();
  };
}
setInterval(() => { try { npCheck(); } catch (e) {} }, 15000);
setInterval(() => { try { if (npOn() && npSrv() && !document.hidden) npPull(); } catch (e) {} }, 30000);
document.addEventListener('visibilitychange', () => { try { if (!document.hidden && npOn()) { npPull(); npCheck(); } else npFlush(); } catch (e) {} });
addEventListener('pagehide', () => { try { npFlush(); } catch (e) {} });
addEventListener('popstate', () => { if (npEd && npEd.pushed) { npEd.pushed = false; npClose(true); } });

/* ---------- shared bits ---------- */
function npTitle(n) { return (n.title || '').trim() || (n.text || '').split('\n').map((x) => x.replace(/^[☐☑•]\s*/, '').trim()).find(Boolean) || (n.ink && n.ink.s && n.ink.s.length ? 'Handwritten page' : 'Empty page'); }
function npHouses(n) { const ids = new Set(); try { const hs = new Set(npAp().S.houses.map((h) => h.id.toUpperCase())); ((n.title || '') + ' ' + (n.text || '')).replace(/\b([ab]\d{1,2})\b/gi, (m, h) => { h = h.toUpperCase(); if (hs.has(h)) ids.add(h); }); } catch (e) {} return [...ids]; }
function npHouseChip(h) { let t = null; try { t = npAp().houseTenant(h); } catch (e) {} return `<button class="nph" data-nph="${h}" title="${t ? 'Open ' + npEsc(t.name) + "'s account" : 'House ' + h}">🏠 ${h}${t ? ' · ' + npEsc(t.name.split(' ')[0]) : ''}</button>`; }
function npOpenHouse(h) { try { const t = npAp().houseTenant(h); if (t) npAp().statement(t); else npToast('House ' + h + ' is vacant.'); } catch (e) {} }
function npRemPill(n) { if (!n.remind) return ''; const r = n.remind; const late = !r.off && r.at <= Date.now(); return `<span class="nprp${r.off ? ' off' : late ? ' late' : ''}">${npic('bell')}${r.off ? 'Done' : (late ? 'Missed · ' : '') + npFmt(r.at)}${r.rep && r.rep !== 'none' ? ' ' + npic('rep') : ''}</span>`; }
function npJotHTML(id, big) {
  return `<form class="npjot${big ? ' big' : ''}" data-jot="${id}" autocomplete="off"><span class="npj-ic">${npic('spark')}</span><input name="t" placeholder="${big ? 'Jot anything… e.g. “Call the plumber about A3 tomorrow 9am”' : 'Quick note… “collect rent from B2 friday 10am”'}" aria-label="Quick note">
  <span class="npj-hint" hidden></span><button class="npb sol" type="submit">${npic('plus')}<span>Save</span></button><button class="npb pen" type="button" data-npnew="pen" title="Write with a pen">${npic('pen')}<span>Pen</span></button></form>`;
}
function npBindJot(f) {
  const inp = f.querySelector('input'), hint = f.querySelector('.npj-hint'); let skip = '';
  const upd = () => { const v = inp.value.trim(); const w = v && skip !== v ? npWhen(v) : null; const g = v ? npGuess(v) : null;
    hint.hidden = !v; hint.innerHTML = v ? `${g ? `<i>${NPI[g].e} ${NPI[g].n}</i>` : ''}${w ? `<i class="w">${npic('bell')}${npFmt(w.at)}<b data-nw title="No reminder">×</b></i>` : ''}` : ''; f._w = w; f._g = g; };
  inp.oninput = upd; hint.onclick = (e) => { if (e.target.closest('[data-nw]')) { skip = inp.value.trim(); upd(); inp.focus(); } };
  f.onsubmit = (e) => { e.preventDefault(); const v = inp.value.trim(); if (!v) { npOpen(npCreate()); return; } upd();
    const lines = v.split(/\s*\n\s*/); const n = npCreate({ title: v.length <= 60 ? v : '', text: v.length <= 60 ? '' : v, intent: f._g || 'note' });
    if (f._w) n.remind = { at: f._w.at.getTime(), base: f._w.at.getTime(), rep: 'none', off: false };
    npChanged(n, true); inp.value = ''; skip = ''; void lines; const id = f.dataset.jot;
    if (document.getElementById('npRoot')) npBoard(); if (document.getElementById('npDash')) npDash(); try { npAp().renderNavCounts(); } catch (er) {}
    const ni = document.querySelector(`form[data-jot="${id}"] input`); if (ni) ni.focus();
    if (true) npToast(n.remind ? 'Saved · I will remind you ' + npFmt(n.remind.at) : 'Saved to your notepad'); };
  f.querySelector('[data-npnew]').onclick = () => npOpen(npCreate(), 'pen');
}

/* ---------- the notepad page ---------- */
let npFilter = 'all', npQ = '';
function vNotepad() { return '<div id="npRoot" class="nproot"></div>'; }
function npDashCard() { return '<section class="npdash" id="npDash"></section>'; }
function npBind(rt) {
  if (!npEnsure()) return;
  npFab(rt);
  if (document.getElementById('npRoot')) npBoard();
  if (document.getElementById('npDash')) npDash();
  npCheck();
}
function npRefresh() {
  if (document.getElementById('npRoot')) { const a = document.activeElement; if (!(a && a.id === 'npSearch')) npBoard(); else npGrid(); }
  if (document.getElementById('npDash') && !(document.activeElement && document.activeElement.closest && document.activeElement.closest('#npDash'))) npDash();
  try { npAp().renderNavCounts(); } catch (e) {}
}
function npFab(rt) {
  let f = document.getElementById('npFab');
  if (!f) { f = document.createElement('button'); f.id = 'npFab'; f.className = 'npfab'; f.title = 'New note (your notepad)'; f.setAttribute('aria-label', 'New note'); f.innerHTML = npic('pen') + '<i hidden></i>'; f.onclick = () => npOpen(npCreate()); document.body.appendChild(f); }
  f.hidden = ['rent-till', 'expense-till', 'notepad'].includes(rt); const c = npDueCount(); const b = f.querySelector('i'); b.hidden = !c; b.textContent = c;
}
function npDash() {
  const el = document.getElementById('npDash'); if (!el) return;
  const up = npUpcoming(7).slice(0, 4), pins = npVis().filter((n) => n.pin).slice(0, 4), due = npDue().length;
  const hr = new Date().getHours(); const hi = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  el.innerHTML = `<div class="npd-l"><div class="npd-h"><span class="npd-book">${npic('pen')}</span><div><b>${hi}, ${npEsc(npME().name.replace(/^Director\s+/i, ''))}</b><small>Your private notepad · type it or write it · I remind you</small></div><span class="sp"></span><a class="npb ghost" href="#notepad">Open notepad →</a></div>${npJotHTML('dash')}</div>
  <div class="npd-r"><div class="npd-st">${due ? `<span class="late">${npic('bell')}${due} due now</span>` : ''}<span>${npVis().length} note${npVis().length === 1 ? '' : 's'}</span><span>${npUpcoming(7).length} reminder${npUpcoming(7).length === 1 ? '' : 's'} this week</span></div>
  ${up.length ? up.map((n) => `<button class="npd-it np-${n.color}" data-npo="${n.id}"><span class="e">${NPI[n.intent] ? NPI[n.intent].e : '📝'}</span><span class="t">${npEsc(npTitle(n))}</span>${npRemPill(n)}</button>`).join('') : pins.length ? pins.map((n) => `<button class="npd-it np-${n.color}" data-npo="${n.id}"><span class="e">📌</span><span class="t">${npEsc(npTitle(n))}</span></button>`).join('') : `<p class="npd-empty">Nothing coming up. Type “meet the caretaker friday 10am” and it becomes a reminder.</p>`}</div>`;
  npBindJot(el.querySelector('form')); el.querySelectorAll('[data-npo]').forEach((b) => (b.onclick = () => npOpen(npGet(b.dataset.npo))));
}
function npBoard() {
  const root = document.getElementById('npRoot'); if (!root) return;
  const vis = npVis(), up = npUpcoming(7), due = npDue(), todo = vis.filter((n) => n.intent === 'todo' && !n.done).length;
  const now = new Date(); const used = new Set(vis.map((n) => n.intent));
  const chips = [['all', 'All', '🗂️'], ['pinned', 'Pinned', '📌'], ['remind', 'Reminders', '⏰'], ...Object.keys(NPI).filter((k) => k !== 'remind' && used.has(k)).map((k) => [k, NPI[k].n, NPI[k].e]), ['bin', 'Bin', '🗑️']];
  const perm = 'Notification' in window && Notification.permission === 'default';
  root.innerHTML = `<section class="nphero"><div class="nph-rings" aria-hidden="true"></div>
  <div class="nph-top"><div><span class="nph-date">${now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span><h1>My notepad</h1><p>Private to ${npEsc(npME().name)}. Type or write with a pen, say what each page is for, and set reminders: the system calls you back on this phone or computer.</p></div>
  <div class="nph-st"><div><b>${vis.length}</b><small>notes</small></div><div class="${due.length ? 'late' : ''}"><b>${due.length}</b><small>due now</small></div><div><b>${up.length}</b><small>this week</small></div><div><b>${todo}</b><small>to-dos open</small></div></div></div>
  ${npJotHTML('board', true)}
  <div class="nph-new"><button class="npb sol big" data-npnew="type">${npic('kb')}New typed page</button><button class="npb big pen" data-npnew="pen">${npic('pen')}New handwritten page</button>${perm ? `<button class="npb ghost" id="npPerm">${npic('bell')}Ring reminders on this device</button>` : ''}</div></section>
  ${up.length || due.length ? `<section class="npup"><h3>${npic('bell')}Coming up</h3><div class="npup-row">${[...due, ...up.filter((n) => !due.includes(n))].slice(0, 12).map((n) => `<button class="npup-it np-${n.color}${n.remind.at <= Date.now() ? ' late' : ''}" data-npo="${n.id}"><small>${npFmt(n.remind.at)}</small><b>${NPI[n.intent] ? NPI[n.intent].e : ''} ${npEsc(npTitle(n))}</b></button>`).join('')}</div></section>` : ''}
  <div class="npbar"><label class="nps">${npic('search')}<input id="npSearch" type="search" placeholder="Search your notes" value="${npEsc(npQ)}"></label><div class="npchips">${chips.map(([k, l, e]) => `<button class="npchip${npFilter === k ? ' on' : ''}" data-npf="${k}">${e} ${l}${k === 'bin' ? ` <i>${NP.notes.filter((n) => n.bin && !n.gone).length || ''}</i>` : ''}</button>`).join('')}</div></div>
  <div id="npGrid" class="npgrid"></div>`;
  npBindJot(root.querySelector('form.npjot'));
  root.querySelectorAll('[data-npnew]').forEach((b) => { if (!b.closest('form')) b.onclick = () => npOpen(npCreate(), b.dataset.npnew); });
  root.querySelectorAll('[data-npo]').forEach((b) => (b.onclick = () => npOpen(npGet(b.dataset.npo))));
  root.querySelectorAll('[data-npf]').forEach((b) => (b.onclick = () => { npFilter = b.dataset.npf; npBoard(); }));
  const s = document.getElementById('npSearch'); s.oninput = () => { npQ = s.value; npGrid(); };
  const pm = document.getElementById('npPerm'); if (pm) pm.onclick = async () => { try { const r = await Notification.requestPermission(); npToast(r === 'granted' ? 'Reminders will also show as phone / computer notifications while the system is open.' : 'Notifications were not allowed (browser settings).'); npBoard(); } catch (e) {} };
  npGrid();
}
function npGrid() {
  const g = document.getElementById('npGrid'); if (!g) return; const q = npQ.trim().toLowerCase();
  let list = npFilter === 'bin' ? NP.notes.filter((n) => n.bin && !n.gone) : npVis();
  if (npFilter === 'pinned') list = list.filter((n) => n.pin); else if (npFilter === 'remind') list = list.filter((n) => n.remind && !n.remind.off); else if (NPI[npFilter]) list = list.filter((n) => n.intent === npFilter);
  if (q) list = list.filter((n) => ((n.title || '') + ' ' + (n.text || '') + ' ' + (NPI[n.intent] || {}).n).toLowerCase().includes(q));
  list.sort((a, b) => (npFilter === 'remind' ? a.remind.at - b.remind.at : (+!!b.pin - +!!a.pin) || (+!!a.done - +!!b.done) || b.up - a.up));
  if (!list.length) { g.innerHTML = `<div class="npempty"><div class="npe-art">${npic(npFilter === 'bin' ? 'trash' : 'pen')}</div><b>${npFilter === 'bin' ? 'The bin is empty' : q ? 'Nothing matches “' + npEsc(npQ) + '”' : 'A fresh notepad'}</b><p>${npFilter === 'bin' ? 'Deleted notes wait here for 30 days.' : 'Tap “New handwritten page” to write with a pen, or type in the box above.'}</p></div>`; return; }
  g.innerHTML = list.map((n, i) => npCard(n, i)).join('');
  g.querySelectorAll('canvas[data-thumb]').forEach((c) => npThumb(c, npGet(c.dataset.thumb)));
  g.onclick = (e) => {
    const b = e.target.closest('[data-npchk],[data-nppin],[data-npdone],[data-nprest],[data-npkill],[data-nph]'); const card = e.target.closest('[data-np]');
    if (b) { e.stopPropagation();
      if (b.dataset.nph) return npOpenHouse(b.dataset.nph);
      if (b.dataset.npchk) { const [id, li] = b.dataset.npchk.split(':'); const n = npGet(id); const L = n.text.split('\n'); L[+li] = L[+li].startsWith('☑') ? '☐' + L[+li].slice(1) : '☑' + L[+li].slice(1); n.text = L.join('\n'); npChanged(n); return; }
      if (b.dataset.nppin) { const n = npGet(b.dataset.nppin); n.pin = !n.pin; npChanged(n); return; }
      if (b.dataset.npdone) { const n = npGet(b.dataset.npdone); n.done = !n.done; if (n.done && n.remind && (!n.remind.rep || n.remind.rep === 'none')) n.remind.off = true; npChanged(n); return; }
      if (b.dataset.nprest) { const n = npGet(b.dataset.nprest); delete n.bin; npChanged(n); npToast('Restored'); return; }
      if (b.dataset.npkill) { const n = npGet(b.dataset.npkill); npForget(n); npRefresh(); npToast('Deleted for good'); return; }
    }
    if (card && npFilter !== 'bin') npOpen(npGet(card.dataset.np));
  };
}
function npCard(n, i) {
  const lines = (n.text || '').split('\n'); const it = NPI[n.intent] || NPI.note; const hs = npHouses(n); const bin = !!n.bin;
  const body = lines.slice(n.title ? 0 : 1).slice(0, 9).map((l, k) => { const li = k + (n.title ? 0 : 1);
    if (/^[☐☑]/.test(l)) return `<div class="npcl${l[0] === '☑' ? ' on' : ''}"><button data-npchk="${n.id}:${li}" aria-label="Tick">${l[0] === '☑' ? '✓' : ''}</button><span>${npEsc(l.slice(1).trim())}</span></div>`;
    return l.trim() ? `<p>${npEsc(l)}</p>` : ''; }).join('');
  return `<article class="npcard np-${n.color}${n.pin ? ' pinned' : ''}${n.done ? ' done' : ''}" data-np="${n.id}" style="--tilt:${[-.7, .5, -.3, .8, -.5, .3][i % 6]}deg">
  <div class="npc-top"><span class="npc-int">${it.e} ${it.n}</span><span class="sp"></span>${bin ? '' : `${n.intent === 'todo' ? `<button class="npc-b" data-npdone="${n.id}" title="${n.done ? 'Not done' : 'Mark done'}">${npic('chk')}</button>` : ''}<button class="npc-b${n.pin ? ' on' : ''}" data-nppin="${n.id}" title="${n.pin ? 'Unpin' : 'Pin to the top'}">${npic('pin')}</button>`}</div>
  <h3>${npEsc(npTitle(n))}</h3>${n.ink && n.ink.s && n.ink.s.length ? `<canvas class="npthumb" data-thumb="${n.id}"></canvas>` : ''}<div class="npc-body">${body}</div>
  <div class="npc-foot">${npRemPill(n)}${hs.slice(0, 3).map(npHouseChip).join('')}<span class="sp"></span><time>${npAgo(n.up)}</time></div>
  ${bin ? `<div class="npc-bin"><button class="npb sol" data-nprest="${n.id}">Restore</button><button class="npb" data-npkill="${n.id}">Delete for good</button></div>` : ''}</article>`;
}
function npThumb(c, n) {
  if (!n || !n.ink) return; const W = c.clientWidth || 260; let maxY = 0; n.ink.s.forEach((s) => { for (let i = 1; i < s.p.length; i += 3) maxY = Math.max(maxY, s.p[i] + s.w); });
  const k = W / NPU; const H = Math.min(180, Math.max(50, (maxY + 10) * k)); const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = W * dpr; c.height = H * dpr; c.style.height = H + 'px'; const x = c.getContext('2d'); x.scale(dpr, dpr); n.ink.s.forEach((s) => npStroke(x, s, k));
}

/* ---------- ink ---------- */
const npF = (p) => 0.45 + (p / 100) * 1.1;
function npStroke(ctx, s, k) {
  const p = s.p, n = p.length / 3; if (!n) return; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = s.c; ctx.fillStyle = s.c;
  if (s.t === 'hl') { ctx.globalAlpha = 0.38; ctx.lineWidth = s.w * k; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(p[0] * k, p[1] * k); if (n === 1) ctx.lineTo(p[0] * k + 0.1, p[1] * k); for (let i = 1; i < n; i++) ctx.lineTo(p[i * 3] * k, p[i * 3 + 1] * k); ctx.stroke(); ctx.restore(); return; }
  if (n === 1) { ctx.beginPath(); ctx.arc(p[0] * k, p[1] * k, (s.w * npF(p[2]) * k) / 2, 0, 7); ctx.fill(); ctx.restore(); return; }
  let px = p[0], py = p[1];
  for (let i = 1; i < n; i++) {
    const cx = p[(i - 1) * 3], cy = p[(i - 1) * 3 + 1], x = p[i * 3], y = p[i * 3 + 1]; const ex = i === n - 1 ? x : (cx + x) / 2, ey = i === n - 1 ? y : (cy + y) / 2;
    ctx.lineWidth = Math.max(0.6, s.w * npF((p[(i - 1) * 3 + 2] + p[i * 3 + 2]) / 2) * k); ctx.beginPath(); ctx.moveTo(px * k, py * k); ctx.quadraticCurveTo(cx * k, cy * k, ex * k, ey * k); ctx.stroke(); px = ex; py = ey;
  }
  ctx.restore();
}
function npHit(s, x, y, r) { const p = s.p; const rr = r + s.w / 2; for (let i = 0; i < p.length; i += 3) { const dx = p[i] - x, dy = p[i + 1] - y; if (dx * dx + dy * dy <= rr * rr) return true; if (i >= 3) { const ax = p[i - 3], ay = p[i - 2], bx = p[i], by = p[i + 1]; const L = (bx - ax) ** 2 + (by - ay) ** 2; if (L) { let t = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / L; t = Math.max(0, Math.min(1, t)); const qx = ax + t * (bx - ax) - x, qy = ay + t * (by - ay) - y; if (qx * qx + qy * qy <= rr * rr) return true; } } } return false; }

/* ---------- the editor (a full page, outside the dashboard so nothing interrupts writing) ---------- */
function npOpen(n, mode) {
  if (!n || !npEnsure()) return; if (npEd) npClose(); if (n.bin) { delete n.bin; npChanged(n, true); }
  const ink = n.ink && n.ink.s ? n.ink.s : [];
  npEd = { n, mode: mode || (ink.length && !(n.text || '').trim() ? 'pen' : 'type'), tool: 'pen', color: npEd_last.color, size: npEd_last.size, hlc: NPHL[0], undo: [], redo: [], penSeen: false, panel: null, pushed: false, rec: null };
  npEd.wasEmpty = !(n.title || '').trim() && !(n.text || '').trim() && !ink.length && !n.remind;
  if (!n.ink) n.ink = { h: 1400, s: [] }; if (!n.ink.h) n.ink.h = 1400;
  const el = document.createElement('div'); el.id = 'npEd'; el.className = 'nped np-' + n.color; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Note');
  el.innerHTML = `<header class="npe-bar"><button class="npe-ib" data-a="close" aria-label="Back">${npic('back')}</button><input class="npe-title" id="npeTitle" placeholder="Title" maxlength="120" value="${npEsc(n.title)}">
  <button class="npe-ib${n.pin ? ' on' : ''}" data-a="pin" title="Pin">${npic('pin')}</button><button class="npe-ib" data-a="share" title="Share">${npic('share')}</button><div class="npe-more"><button class="npe-ib" data-a="more" title="More">${npic('dots')}</button><div class="npe-menu" hidden>
  <button data-a="img">${npic('img')}Save as picture</button><button data-a="copy">${npic('list')}Copy text</button><button data-a="dup">${npic('plus')}Duplicate</button>${n.intent === 'todo' ? `<button data-a="done">${npic('chk')}${n.done ? 'Not done' : 'Mark done'}</button>` : ''}<button data-a="clear">${npic('er')}Clear handwriting</button><button data-a="bin" class="red">${npic('trash')}Move to bin</button></div></div></header>
  <div class="npe-tools"><div class="npe-seg"><button data-mode="type">${npic('kb')}<span>Type</span></button><button data-mode="pen">${npic('pen')}<span>Pen</span></button></div><span class="npe-div"></span><div class="npe-tt" id="npeTT"></div><span class="npe-div"></span>
  <button class="npe-tb" data-a="style" title="Colour, paper, what it is for">${npic('pal')}<span>Style</span></button><button class="npe-tb rem" data-a="remind" title="Reminder">${npic('bell')}<span id="npeRemL">Remind me</span></button></div>
  <div class="npe-panel" id="npePanel" hidden></div><div class="npe-smart" id="npeSmart" hidden></div>
  <div class="npe-scroll" id="npeScroll"><div class="npe-sheet"><div class="npe-paper" id="npePaper"><textarea id="npeText" placeholder="Start typing… or switch to Pen and write.\n\nTip: “☐” makes a tick list. Write a time like “friday 10am” and I can remind you." spellcheck="true"></textarea><canvas id="npeInk"></canvas><canvas id="npeLive"></canvas></div></div></div>
  <footer class="npe-foot"><span id="npeSaved">${npic('chk')}Saved</span><span id="npeHouses"></span><span class="sp"></span><span id="npeCount"></span></footer>`;
  document.body.appendChild(el); document.documentElement.classList.add('np-lock');
  try { history.pushState({ npEd: 1 }, ''); npEd.pushed = true; } catch (e) {}
  const ta = el.querySelector('#npeText'); ta.value = n.text || '';
  npEd.el = el; npEd.ta = ta; npEd.cv = el.querySelector('#npeInk'); npEd.live = el.querySelector('#npeLive'); npEd.paper = el.querySelector('#npePaper'); npEd.scroll = el.querySelector('#npeScroll');
  npPaperClass(); npMode(npEd.mode); npRemLabel(); npFoot();
  el.querySelector('#npeTitle').oninput = (e) => { n.title = e.target.value; npSave(); };
  ta.oninput = () => { n.text = ta.value; npSize(); npSave(); npSmart(); };
  ta.onkeydown = npKeys; ta.onclick = npTickInText;
  el.addEventListener('click', npEdClick);
  npEd.ro = new ResizeObserver(() => npSize(true)); npEd.ro.observe(npEd.scroll);
  npInkBind();
  npSize(true); npSmart();
  if (npEd.mode === 'type' && !(n.text || n.title)) setTimeout(() => ta.focus(), 60);
}
const npEd_last = { color: '#111827', size: 1 };
function npClose(fromPop) {
  if (!npEd) return; const e = npEd; npEd = null; if (e.rec) try { e.rec.stop(); } catch (er) {}
  e.ro && e.ro.disconnect(); clearTimeout(npSave.t);
  const n = e.n; const empty = !(n.title || '').trim() && !(n.text || '').trim() && !(n.ink && n.ink.s.length) && !n.remind;
  if (empty && e.wasEmpty && !e.saved && !NP.dirty.has(n.id)) { NP.notes = NP.notes.filter((x) => x !== n); npPersist(); } // opened and left blank: nothing to keep
  else if (empty) npForget(n);
  else if (e.changed) npChanged(n, true);
  e.el.remove(); document.documentElement.classList.remove('np-lock');
  if (!fromPop && e.pushed) { try { history.back(); } catch (er) {} }
  npRefresh(); npCheck();
}
function npSave() { if (!npEd) return; npEd.changed = true; const s = npEd.el.querySelector('#npeSaved'); s.classList.add('busy'); s.innerHTML = 'Saving…'; clearTimeout(npSave.t); npSave.t = setTimeout(() => { if (!npEd) return; npChanged(npEd.n, true); npEd.changed = false; npEd.saved = true; s.classList.remove('busy'); s.innerHTML = npic('chk') + 'Saved'; npFoot(); }, 500); }
function npFoot() { if (!npEd) return; const t = (npEd.n.text || '').trim(); const w = t ? t.split(/\s+/).length : 0; const st = npEd.n.ink.s.length; npEd.el.querySelector('#npeCount').textContent = `${w} word${w === 1 ? '' : 's'}${st ? ' · ' + st + ' pen stroke' + (st === 1 ? '' : 's') : ''} · ${npAgo(npEd.n.created)}`; const hs = npHouses(npEd.n); npEd.el.querySelector('#npeHouses').innerHTML = hs.map(npHouseChip).join(''); }
function npPaperClass() { const p = npEd.paper; p.className = 'npe-paper paper-' + (npEd.n.paper || 'lined'); npEd.el.className = 'nped np-' + npEd.n.color + (npEd.mode === 'pen' ? ' penmode' : ''); }
function npMode(m) {
  npEd.mode = m; npPaperClass(); npEd.el.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('on', b.dataset.mode === m));
  const tt = npEd.el.querySelector('#npeTT');
  if (m === 'type') tt.innerHTML = `<button class="npe-tb" data-a="chk" title="Tick list">${npic('chk')}<span>Tick list</span></button><button class="npe-tb" data-a="bul" title="Bullets">${npic('list')}<span>Bullets</span></button><button class="npe-tb" data-a="stamp" title="Insert date and time">${npic('time')}<span>Time</span></button>${window.SpeechRecognition || window.webkitSpeechRecognition ? `<button class="npe-tb" data-a="mic" title="Speak to type">${npic('mic')}<span>Speak</span></button>` : ''}`;
  else tt.innerHTML = `<button class="npe-tb${npEd.tool === 'pen' ? ' on' : ''}" data-tool="pen" title="Pen">${npic('pen')}</button><button class="npe-tb${npEd.tool === 'hl' ? ' on' : ''}" data-tool="hl" title="Highlighter">${npic('hl')}</button><button class="npe-tb${npEd.tool === 'er' ? ' on' : ''}" data-tool="er" title="Eraser">${npic('er')}</button><span class="npe-div"></span>
  ${npEd.tool === 'hl' ? NPHL.map((c) => `<button class="npe-dot${npEd.hlc === c ? ' on' : ''}" data-hlc="${c}" style="--c:${c}" aria-label="Highlighter colour"></button>`).join('') : NPINK.map((c) => `<button class="npe-dot${npEd.color === c ? ' on' : ''}" data-ink="${c}" style="--c:${c}" aria-label="Ink colour"></button>`).join('')}
  ${npEd.tool === 'pen' ? `<span class="npe-div"></span>${NPPEN.map((w, i) => `<button class="npe-sz${npEd.size === i ? ' on' : ''}" data-sz="${i}" title="${['Fine', 'Medium', 'Bold'][i]}"><i style="width:${4 + i * 4}px;height:${4 + i * 4}px"></i></button>`).join('')}` : ''}<span class="npe-div"></span><button class="npe-tb" data-a="undo" title="Undo">${npic('undo')}</button><button class="npe-tb" data-a="redo" title="Redo">${npic('redo')}</button>`;
  if (m === 'pen') npEd.ta.blur();
}
function npRemLabel() { const r = npEd.n.remind; const b = npEd.el.querySelector('[data-a="remind"]'); b.classList.toggle('set', !!(r && !r.off)); npEd.el.querySelector('#npeRemL').textContent = r && !r.off ? npFmt(r.at) : 'Remind me'; }
function npPanel(kind) {
  const P = npEd.el.querySelector('#npePanel'); if (npEd.panel === kind || !kind) { npEd.panel = null; P.hidden = true; return; } npEd.panel = kind; P.hidden = false; const n = npEd.n;
  if (kind === 'style') P.innerHTML = `<div class="npp-row"><b>What is this page for?</b><div class="npp-chips">${Object.keys(NPI).map((k) => `<button class="npchip${n.intent === k ? ' on' : ''}" data-int="${k}">${NPI[k].e} ${NPI[k].n}</button>`).join('')}</div></div>
  <div class="npp-row"><b>Page colour</b><div class="npp-chips">${Object.keys(NPC).map((k) => `<button class="npp-col${n.color === k ? ' on' : ''}" data-col="${k}" style="--bg:${NPC[k].bg};--ac:${NPC[k].acc}" title="${NPC[k].n}"><span>${NPC[k].n}</span></button>`).join('')}</div></div>
  <div class="npp-row"><b>Paper</b><div class="npp-chips">${Object.keys(NPPAPER).map((k) => `<button class="npp-pap paper-${k}${(n.paper || 'lined') === k ? ' on' : ''}" data-pap="${k}">${NPPAPER[k]}</button>`).join('')}</div></div>`;
  else {
    const r = n.remind; const d = new Date(); const at = (h, add) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + add, h, 0, 0); return x.getTime(); };
    const mon = (() => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + (((8 - x.getDay()) % 7) || 7)); x.setHours(9); return x.getTime(); })();
    const ev = at(18, 0) > Date.now() + 6e5 ? at(18, 0) : at(18, 1); const sm = npWhen((n.title || '') + '\n' + (n.text || ''));
    const v = r ? new Date(r.at - new Date(r.at).getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : '';
    P.innerHTML = `<div class="npp-row"><b>Remind me</b><div class="npp-chips">${sm ? `<button class="npchip smart" data-rat="${sm.at.getTime()}">✨ From your note: ${npFmt(sm.at.getTime())}</button>` : ''}
    <button class="npchip" data-rat="${Math.round((Date.now() + 36e5) / 6e4) * 6e4}">In 1 hour</button><button class="npchip" data-rat="${ev}">${ev === at(18, 0) ? 'This evening' : 'Tomorrow evening'} · 6PM</button><button class="npchip" data-rat="${at(9, 1)}">Tomorrow · 9AM</button><button class="npchip" data-rat="${mon}">Monday · 9AM</button><button class="npchip" data-rat="${at(9, 7)}">In a week</button></div></div>
    <div class="npp-row npp-pick"><label>Date and time<input type="datetime-local" id="npeDT" value="${v}"></label><label>Repeat<select id="npeRep">${[['none', 'Does not repeat'], ['day', 'Every day'], ['week', 'Every week'], ['month', 'Every month']].map(([k, l]) => `<option value="${k}"${(r ? r.rep : 'none') === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
    ${r ? `<button class="npb" data-a="remoff">${npic('x')}No reminder</button>` : ''}</div>
    ${r ? `<p class="npp-note">${r.off ? 'This reminder is done.' : '⏰ ' + npFmt(r.at) + (r.rep !== 'none' ? ', then ' + { day: 'every day', week: 'every week', month: 'every month' }[r.rep] : '')}. It rings in the system on every phone or computer where you are signed in.</p>` : `<p class="npp-note">The reminder rings in the system with a sound and a banner, and as a notification while the system is open on this phone or computer.</p>`}`;
    const dt = P.querySelector('#npeDT'), rp = P.querySelector('#npeRep');
    dt.onchange = () => { if (!dt.value) return; const t = new Date(dt.value).getTime(); if (t < Date.now() - 6e4) { npToast('That time has passed. Pick a later time.'); return; } npSetRemind(n, t, rp.value); npEd.changed = false; npRemLabel(); npPanel(null); npPanel('remind'); npToast('I will remind you ' + npFmt(t)); };
    rp.onchange = () => { if (n.remind) { n.remind.rep = rp.value; npChanged(n, true); npPanel(null); npPanel('remind'); } };
  }
}
function npSmart() {
  const box = npEd.el.querySelector('#npeSmart'); const n = npEd.n; const w = npWhen((n.title || '') + '\n' + (n.text || ''));
  if (!w || (n.remind && !n.remind.off && Math.abs(n.remind.at - w.at.getTime()) < 6e4) || npEd.dismiss === w.phrase) { box.hidden = true; return; }
  box.hidden = false; box.innerHTML = `${npic('spark')}<span>You wrote “${npEsc(w.phrase)}”. Remind you <b>${npFmt(w.at.getTime())}</b>?</span><button class="npb sol" data-smart="${w.at.getTime()}">Yes, remind me</button><button class="npe-ib" data-smartx="${npEsc(w.phrase)}" aria-label="No">${npic('x')}</button>`;
}
function npEdClick(e) {
  if (!npEd) return; const b = e.target.closest('button'); const menu = npEd.el.querySelector('.npe-menu');
  if (!b || b.dataset.a !== 'more') menu.hidden = true; if (!b) return; const n = npEd.n, a = b.dataset.a;
  if (b.dataset.mode) return npMode(b.dataset.mode);
  if (b.dataset.tool) { npEd.tool = b.dataset.tool; return npMode('pen'); }
  if (b.dataset.ink) { npEd.color = npEd_last.color = b.dataset.ink; if (npEd.tool === 'er') npEd.tool = 'pen'; return npMode('pen'); }
  if (b.dataset.hlc) { npEd.hlc = b.dataset.hlc; return npMode('pen'); }
  if (b.dataset.sz) { npEd.size = npEd_last.size = +b.dataset.sz; return npMode('pen'); }
  if (b.dataset.nph) return npOpenHouse(b.dataset.nph);
  if (b.dataset.int) { n.intent = b.dataset.int; npSave(); npPanel(null); return npPanel('style'); }
  if (b.dataset.col) { n.color = npCreate.last = b.dataset.col; npPaperClass(); npSave(); npInkDraw(); npPanel(null); return npPanel('style'); }
  if (b.dataset.pap) { n.paper = b.dataset.pap; npPaperClass(); npSave(); npPanel(null); return npPanel('style'); }
  if (b.dataset.rat) { npSetRemind(n, +b.dataset.rat, (npEd.el.querySelector('#npeRep') || {}).value || 'none'); if (n.intent === 'note') n.intent = 'remind'; npRemLabel(); npPanel(null); npSmart(); return npToast('I will remind you ' + npFmt(+b.dataset.rat)); }
  if (b.dataset.smart) { npSetRemind(n, +b.dataset.smart, 'none'); if (n.intent === 'note') n.intent = 'remind'; npRemLabel(); npSmart(); return npToast('I will remind you ' + npFmt(+b.dataset.smart)); }
  if (b.dataset.smartx != null) { npEd.dismiss = b.dataset.smartx; return npSmart(); }
  switch (a) {
    case 'close': return npClose();
    case 'pin': n.pin = !n.pin; b.classList.toggle('on', n.pin); npSave(); return npToast(n.pin ? 'Pinned to the top' : 'Unpinned');
    case 'more': { const m = npEd.el.querySelector('.npe-menu'); m.hidden = !m.hidden; return; }
    case 'style': return npPanel('style');
    case 'remind': return npPanel('remind');
    case 'remoff': npSetRemind(n, null); npRemLabel(); npPanel(null); npSmart(); return npToast('Reminder removed');
    case 'chk': return npLinePrefix('☐ ');
    case 'bul': return npLinePrefix('• ');
    case 'stamp': { const s = new Date().toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); return npInsert('— ' + s + ' — '); }
    case 'mic': return npMic(b);
    case 'undo': if (npEd.undo.length) { npEd.redo.push(n.ink.s); n.ink.s = npEd.undo.pop(); npInkDraw(); npSave(); } return;
    case 'redo': if (npEd.redo.length) { npEd.undo.push(n.ink.s); n.ink.s = npEd.redo.pop(); npInkDraw(); npSave(); } return;
    case 'clear': if (!n.ink.s.length) return; npEd.undo.push(n.ink.s); n.ink.s = []; npInkDraw(); npSave(); return npToast('Handwriting cleared · Undo brings it back');
    case 'done': n.done = !n.done; if (n.done && n.remind && n.remind.rep === 'none') n.remind.off = true; npSave(); return npClose();
    case 'dup': { const c = npCreate(JSON.parse(JSON.stringify(Object.assign({}, n, { id: npNewId(), created: Date.now(), up: Date.now(), pin: false, remind: null, done: false })))); c.title = (n.title || npTitle(n)) + ' (copy)'; npChanged(c, true); npClose(); return npOpen(c); }
    case 'bin': n.bin = Date.now(); n.pin = false; if (n.remind) n.remind.off = true; npEd.changed = true; npClose(); return npToast('Moved to the bin · restore it from “Bin” for 30 days');
    case 'copy': try { navigator.clipboard.writeText(npPlain(n)).then(() => npToast('Copied')); } catch (er) { npToast('Copy is not allowed here'); } return;
    case 'share': return npShare(n);
    case 'img': return npPicture(n, true);
  }
}
function npPlain(n) { return [n.title, n.text].filter((x) => (x || '').trim()).join('\n\n'); }
async function npShare(n) {
  const txt = npPlain(n); const hasInk = n.ink && n.ink.s.length;
  try { if (hasInk && navigator.canShare) { const blob = await npPicture(n, false); const f = new File([blob], 'note.png', { type: 'image/png' }); if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: npTitle(n), text: txt }); return; } } if (navigator.share && txt) { await navigator.share({ title: npTitle(n), text: txt }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  if (txt) window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank'); else npPicture(n, true);
}
function npPicture(n, download) {
  const W = 1200, k = W / NPU, pad = 70, lh = 46, c = NPC[n.color] || NPC.sun; const cv = document.createElement('canvas'); const x0 = cv.getContext('2d'); x0.font = '500 26px Poppins, sans-serif';
  const lines = []; (n.text || '').split('\n').forEach((L) => { const w = L.split(' '); let cur = ''; w.forEach((wd) => { const t = cur ? cur + ' ' + wd : wd; if (x0.measureText(t).width > W - pad * 2 && cur) { lines.push(cur); cur = wd; } else cur = t; }); lines.push(cur); });
  let maxY = 0; n.ink.s.forEach((s) => { for (let i = 1; i < s.p.length; i += 3) maxY = Math.max(maxY, s.p[i] + s.w); });
  const top = 130; const H = Math.max(top + lines.length * lh + 60, (maxY + 30) * k + top, 700); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  x.fillStyle = c.bg; x.fillRect(0, 0, W, H); x.strokeStyle = c.ln; x.lineWidth = 2; if ((n.paper || 'lined') === 'lined') for (let y = top + lh; y < H; y += lh) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
  x.fillStyle = c.acc; x.font = '800 40px Poppins, sans-serif'; x.fillText(npTitle(n).slice(0, 60), pad, 80); x.fillStyle = c.ink; x.font = '500 26px Poppins, sans-serif'; lines.forEach((l, i) => x.fillText(l, pad, top + lh * (i + 1) - 12));
  x.save(); x.translate(0, top); n.ink.s.forEach((s) => npStroke(x, s, k)); x.restore();
  x.fillStyle = c.ink; x.globalAlpha = .5; x.font = '500 18px Poppins, sans-serif'; x.fillText(new Date(n.up).toLocaleString('en-GB') + ' · ' + ((npAp().S && npAp().S.settings && npAp().S.settings.name) || 'S & N Rentals'), pad, H - 24); x.globalAlpha = 1;
  return new Promise((res) => cv.toBlob((b) => { if (download) { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = (npTitle(n).replace(/[^\w\s-]/g, '').trim().slice(0, 40) || 'note') + '.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); npToast('Picture saved'); } res(b); }, 'image/png'));
}
function npInsert(s) { const ta = npEd.ta; if (npEd.mode !== 'type') npMode('type'); const a = ta.selectionStart || 0, b = ta.selectionEnd || 0; ta.value = ta.value.slice(0, a) + s + ta.value.slice(b); ta.selectionStart = ta.selectionEnd = a + s.length; ta.focus(); ta.oninput(); }
function npLinePrefix(pre) {
  if (npEd.mode !== 'type') npMode('type'); const ta = npEd.ta, v = ta.value, a = ta.selectionStart || 0; const ls = v.lastIndexOf('\n', a - 1) + 1; const rest = v.slice(ls);
  const has = /^[☐☑•] /.test(rest); const nv = v.slice(0, ls) + (has ? (rest.startsWith(pre) ? '' : pre) + rest.slice(2) : pre + rest); const d = nv.length - v.length;
  ta.value = nv; ta.selectionStart = ta.selectionEnd = Math.max(ls, a + d); ta.focus(); ta.oninput();
}
function npKeys(e) {
  if (e.key === 'Enter' && !e.shiftKey) { const ta = npEd.ta, v = ta.value, a = ta.selectionStart; const ls = v.lastIndexOf('\n', a - 1) + 1; const line = v.slice(ls, a); const m = line.match(/^([☐☑•]) /);
    if (m) { e.preventDefault(); if (line.trim().length <= 1) { ta.value = v.slice(0, ls) + v.slice(a); ta.selectionStart = ta.selectionEnd = ls; } else { const ins = '\n' + (m[1] === '•' ? '• ' : '☐ '); ta.value = v.slice(0, a) + ins + v.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = a + ins.length; } ta.oninput(); } }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); npSave(); }
  if (e.key === 'Escape') npClose();
}
function npTickInText() { const ta = npEd.ta, v = ta.value, a = ta.selectionStart; if (ta.selectionEnd !== a) return; const ls = v.lastIndexOf('\n', a - 1) + 1; if (a - ls > 1 || !/^[☐☑]/.test(v.slice(ls))) return; ta.value = v.slice(0, ls) + (v[ls] === '☐' ? '☑' : '☐') + v.slice(ls + 1); ta.selectionStart = ta.selectionEnd = ls + 2; ta.oninput(); }
function npMic(b) {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return;
  if (npEd.rec) { npEd.rec.stop(); return; }
  const r = new R(); r.lang = 'en-GB'; r.interimResults = false; r.continuous = true; npEd.rec = r; b.classList.add('rec'); b.querySelector('span').textContent = 'Listening… tap to stop';
  r.onresult = (e) => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) { const t = e.results[i][0].transcript.trim(); if (t && npEd) npInsert((npEd.ta.value && !/\s$/.test(npEd.ta.value.slice(0, npEd.ta.selectionStart)) ? ' ' : '') + t.charAt(0).toUpperCase() + t.slice(1)); } };
  r.onend = () => { if (npEd) { npEd.rec = null; b.classList.remove('rec'); b.querySelector('span').textContent = 'Speak'; } };
  r.onerror = () => npToast('The microphone is not available here.'); try { r.start(); } catch (e) {}
}

/* sizes: the paper grows with the text and the handwriting */
function npSize(full) {
  if (!npEd) return; const { ta, paper, scroll, n } = npEd; const W = paper.clientWidth || 600; const k = W / NPU;
  ta.style.height = '0px'; const th = ta.scrollHeight + NPLH * 3; const H = Math.max(th, Math.ceil(n.ink.h * k), scroll.clientHeight - 40);
  ta.style.height = H + 'px'; if (paper.style.height !== H + 'px') { paper.style.height = H + 'px'; full = true; }
  if (full || npEd.k !== k) { npEd.k = k; const dpr0 = window.devicePixelRatio || 1; const dpr = Math.max(1, Math.min(dpr0, Math.sqrt(1.5e7 / (W * H)))); npEd.dpr = dpr;
    [npEd.cv, npEd.live].forEach((c) => { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); c.style.width = W + 'px'; c.style.height = H + 'px'; }); npInkDraw(); }
}
function npInkDraw() { if (!npEd) return; const c = npEd.cv, x = c.getContext('2d'); x.setTransform(npEd.dpr, 0, 0, npEd.dpr, 0, 0); x.clearRect(0, 0, c.width, c.height); npEd.n.ink.s.forEach((s) => npStroke(x, s, npEd.k)); npFoot(); }
function npInkBind() {
  const cv = npEd.live; const pts = new Map(); let cur = null, pan = null, erased = false, raf = 0;
  const pos = (e) => { const r = cv.getBoundingClientRect(); const k = npEd.k; return [Math.round(((e.clientX - r.left) / k) * 10) / 10, Math.round(((e.clientY - r.top) / k) * 10) / 10, e.pointerType === 'pen' && e.pressure > 0 ? Math.round(e.pressure * 100) : 50]; };
  const liveDraw = () => { raf = 0; if (!npEd) return; const x = cv.getContext('2d'); x.setTransform(npEd.dpr, 0, 0, npEd.dpr, 0, 0); x.clearRect(0, 0, cv.width, cv.height); if (cur) npStroke(x, cur, npEd.k); };
  const end = () => { if (!npEd) return; if (cur && cur.p.length) { npEd.undo.push(npEd.n.ink.s); npEd.redo = []; npEd.n.ink.s = npEd.n.ink.s.concat([cur]); const x = npEd.cv.getContext('2d'); x.setTransform(npEd.dpr, 0, 0, npEd.dpr, 0, 0); npStroke(x, cur, npEd.k); npSave(); npFoot(); }
    cur = null; liveDraw(); if (erased) { erased = false; npSave(); } };
  const erase = (p) => { const s = npEd.n.ink.s; const keep = s.filter((st) => !npHit(st, p[0], p[1], 9)); if (keep.length !== s.length) { if (!erased) { npEd.undo.push(s); npEd.redo = []; } erased = true; npEd.n.ink.s = keep; npInkDraw(); } };
  cv.addEventListener('pointerdown', (e) => {
    if (!npEd || npEd.mode !== 'pen') return; if (e.pointerType === 'pen') npEd.penSeen = true; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (e.pointerType === 'touch' && (npEd.penSeen || pts.size > 1)) { cur = null; liveDraw(); pan = { y: e.clientY, x: e.clientX, top: npEd.scroll.scrollTop }; return; }
    if (e.button > 0) return; e.preventDefault(); npPanel(null);
    const p = pos(e); if (npEd.tool === 'er') { erase(p); cur = { er: 1, p: [] }; return; }
    cur = npEd.tool === 'hl' ? { t: 'hl', c: npEd.hlc, w: 16, p: p.slice() } : { t: 'pen', c: npEd.color, w: NPPEN[npEd.size], p: p.slice() }; if (!raf) raf = requestAnimationFrame(liveDraw);
  });
  cv.addEventListener('pointermove', (e) => {
    if (!npEd || !pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pan) { const ys = [...pts.values()].reduce((t, q) => t + q.y, 0) / pts.size; npEd.scroll.scrollTop = pan.top - (ys - pan.y); return; }
    if (!cur) return; e.preventDefault();
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of evs.length ? evs : [e]) { const p = pos(ev); if (cur.er) { erase(p); continue; } const L = cur.p.length; const dx = p[0] - cur.p[L - 3], dy = p[1] - cur.p[L - 2]; if (dx * dx + dy * dy < 0.6) continue; cur.p.push(p[0], p[1], p[2]);
      if (p[1] > npEd.n.ink.h - 160) { npEd.n.ink.h += 500; npSize(true); } }
    if (!cur.er && !raf) raf = requestAnimationFrame(liveDraw);
  });
  const up = (e) => { pts.delete(e.pointerId); if (pan) { if (!pts.size) pan = null; else { const q = [...pts.values()][0]; pan = { y: q.y, x: q.x, top: npEd.scroll.scrollTop }; } return; } if (cur && cur.er) { cur = null; if (erased) { erased = false; npSave(); } return; } end(); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', (e) => { pts.delete(e.pointerId); cur = null; pan = null; liveDraw(); });
  cv.addEventListener('touchstart', (e) => { if (npEd && npEd.mode === 'pen' && e.touches.length > 1) { cur = null; liveDraw(); } }, { passive: true });
}
