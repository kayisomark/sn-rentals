{
'use strict';
/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const pd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const TODAY = () => iso(new Date());
const addMonths = (s, n) => { const [y, m, d] = s.split('-').map(Number); const t = new Date(y, m - 1 + n, 1); const last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate(); t.setDate(Math.min(d, last)); return iso(t); };
const addDays = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return iso(d); };
const days = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fd = (s) => { if (!s) return '—'; const [y, m, d] = s.split('-'); return +d + ' ' + MON[+m - 1] + ' ' + y; };
const fdShort = (s) => { const [, m, d] = s.split('-'); return +d + ' ' + MON[+m - 1]; };
const ym = (s) => s.slice(0, 7);
const ymLabel = (k) => MON[+k.slice(5, 7) - 1] + ' ' + k.slice(2, 4);
const neg = (n) => (Math.round(n) ? '−' + nf(n) : '0');
const nf = (n) => Math.round(n).toLocaleString('en-US');
const cur = () => (S && S.settings.currency) || 'UGX';
const money = (n) => cur() + ' ' + nf(n);
const short = (n) => { const a = Math.abs(n); return (n < 0 ? '−' : '') + (a >= 1e6 ? (a / 1e6).toFixed(a >= 1e7 ? 1 : 2).replace(/\.?0+$/, '') + 'M' : a >= 1e3 ? Math.round(a / 1e3) + 'k' : nf(a)); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const sum = (a, f) => a.reduce((t, x) => t + (f ? f(x) : x), 0);
const phoneDigits = (p) => { let d = String(p || '').replace(/\D/g, ''); if (!d) return ''; if (d.startsWith('0')) d = (S.settings.cc || '256') + d.slice(1); else if (d.length <= 9) d = (S.settings.cc || '256') + d; return d; };
const waLink = (phone, text) => 'https://wa.me/' + phoneDigits(phone) + '?text=' + encodeURIComponent(text);
const ICON = {
  pen: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z', agency: 'M3 8h18v12H3zM8 8V5h8v3M3 13h18M11 12h2v3h-2z', broker: 'M3 11l4-4 4 3 2-1 4-2 4 4-7 7-3-2-2 2zM7 13l3 3M10 12l3 3', edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', save: 'M5 3h11l4 4v14H5zM8 3v6h8M8 21v-7h8v7', blockadd: 'M3 21V9l7-5 7 5v12M10 21v-6M17 13h5M19.5 10.5v5',
  dash: 'M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z', till: 'M4 7h16v13H4zM8 7V4h8v3M8 12h3M8 16h3M14 12h2M14 16h2', exp: 'M12 3v18M17 7.5C17 5.6 14.8 4.5 12 4.5S7 5.6 7 7.5s2 2.8 5 3.5 5 1.6 5 3.5-2.2 3-5 3-5-1.1-5-3',
  ten: 'M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 20v-2a4 4 0 0 0-3-3.9M16 2.1a4 4 0 0 1 0 7.8', credit: 'M2 6h20v12H2zM2 10h20M6 15h4', bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
  wa: 'M3 21l1.6-4.7A8.5 8.5 0 1 1 7.8 19.6zM8.5 9.5c.5 2.5 3 5 5.5 5.5l1.2-1.4 2 .9-.5 1.9c-4 .3-9.5-5-9-9l1.8-.5 1 2z', bank: 'M3 21h18M4 10h16M5 10v8M9.5 10v8M14.5 10v8M19 10v8M12 3l9 5H3z', blk: 'M3 21V8l6-4 6 4v13M15 21V11h6v10M7 10h4M7 14h4M7 18h4', fb: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM8 9h8M8 13h5',
  imp: 'M12 3v12M7 10l5 5 5-5M4 20h16', set: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1',
  cash: 'M2 6h20v12H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6 9v.01M18 15v.01', momo: 'M7 2h10v20H7zM11 18h2', home: 'M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6', qr: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3zM17 14h4M14 18v3',
  rcpt: 'M5 2h14v20l-3-2-2 2-2-2-2 2-2-2-3 2zM9 7h6M9 11h6M9 15h4', drop: 'M12 2.7l5.7 5.7a8 8 0 1 1-11.3 0z', bolt: 'M13 2L3 14h9l-1 8 10-12h-9z', shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10', broom: 'M14 4l6 6M4 20l7-7M9 11l4 4-5 5H4v-4z', wrench: 'M14.7 6.3a4 4 0 0 0 5 5L14 17l-3-3 5.7-5.7zM11 14l-7 7', trash: 'M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15', users: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8', wifi: 'M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M2 9a15 15 0 0 1 20 0M12 20h.01', paint: 'M4 4h14v6H4zM18 7h2v6h-8v3M11 16h2v6h-2z', tax: 'M9 14l6-6M9.5 8.5h.01M14.5 13.5h.01M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-3-2-2 2-2-2-2 2-2-2z', dots: 'M5 12h.01M12 12h.01M19 12h.01',
  mic: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3M19 10v2a7 7 0 0 1-14 0v-2M12 19v3M8 22h8', doc: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5', cv: 'M12 15a7 7 0 1 0 0-14 7 7 0 0 0 0 14M8.2 13.9L7 23l5-3 5 3-1.2-9.1M9 8l2 2 4-4', cam: 'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8', split: 'M16 3h5v5M8 3H3v5M21 3l-9 9-9-9M12 12v10', swap: 'M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3', pin: 'M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6', out: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9', mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M22 6l-10 7L2 6', share: 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6M8.6 13.5l6.8 4M15.4 6.5l-6.8 4', eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
  menu: 'M4 7h16M4 12h16M4 17h16', x: 'M6 6l12 12M18 6L6 18', back: 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3', plus: 'M12 5v14M5 12h14', dl: 'M12 3v12M7 10l5 5 5-5M4 20h16', up: 'M12 21V9M7 14l5-5 5 5M4 4h16', star: 'M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z', clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 6v6l4 2', check: 'M20 6L9 17l-5-5', alert: 'M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0',
};
const ic = (n, c = 'i') => `<svg class="${c}" viewBox="0 0 24 24"><path d="${ICON[n] || ICON.dots}"/></svg>`;
const CATS = [
  { k: 'Water', ic: 'drop', c: '#0ea5e9' }, { k: 'Electricity', ic: 'bolt', c: '#eab308' }, { k: 'Security', ic: 'shield', c: '#0f766e' }, { k: 'Cleaning', ic: 'broom', c: '#16a34a' },
  { k: 'Repairs & maintenance', ic: 'wrench', c: '#f2701d' }, { k: 'Garbage collection', ic: 'trash', c: '#78716c' }, { k: 'Salaries & wages', ic: 'users', c: '#7c3aed' }, { k: 'Internet & DSTV', ic: 'wifi', c: '#2563eb' },
  { k: 'Painting & renovation', ic: 'paint', c: '#db2777' }, { k: 'Rates & taxes', ic: 'tax', c: '#dc2626' }, { k: 'Retainer refund', ic: 'back', c: '#64748b' },
  { k: 'Agency fees', ic: 'agency', c: '#0891b2' }, { k: 'Brokerage fee', ic: 'broker', c: '#b45309' }, { k: 'Other', ic: 'dots', c: '#475569' },
];
const catOf = (k) => CATS.find((c) => c.k === k) || CATS[CATS.length - 1];
const METH = { cash: { n: 'Cash', ic: 'cash', acc: 'cash' }, momo: { n: 'Mobile money', ic: 'momo', acc: 'momo' }, bank: { n: 'Bank', ic: 'bank', acc: 'bank' }, pos: { n: 'POS / card', ic: 'credit', acc: 'bank' }, plan: { n: 'Split-rent funder', ic: 'split', acc: 'bank' } };
const TILLM = ['cash', 'momo', 'bank', 'pos'];
const CAN_PRINT = (() => { try { return window.self === window.top; } catch (e) { return false; } })();
const ACC = { cash: 'Cash at hand', momo: 'Mobile money', bank: 'Cash at bank' };
/* blocks are data now (S.blocks): add a block and its houses in Houses & tenants. 'S' means shared by all blocks. */
const BCOLS = ['#0f9d8f', '#f2701d', '#2563eb', '#db2777', '#65a30d', '#7c3aed', '#0891b2', '#b45309', '#475569', '#dc2626'];
const DEFBLOCKS = () => [{ id: 'A', name: 'Block A', color: '#0f9d8f' }, { id: 'B', name: 'Block B', color: '#f2701d' }];
const blocksL = () => (typeof S !== 'undefined' && S && Array.isArray(S.blocks) && S.blocks.length ? S.blocks : DEFBLOCKS());
const blockIds = () => blocksL().map((b) => b.id);
const bname = (b) => (b === 'S' ? 'Shared (' + (blocksL().length === 2 ? 'both' : 'all') + ' blocks)' : (blocksL().find((x) => x.id === b) || { name: 'Block ' + b }).name);
const bcol = (b) => (b === 'S' ? '#7c3aed' : (blocksL().find((x) => x.id === b) || {}).color || '#475569');
const bshort = (b) => (b === 'S' ? 'Shared' : b);
const shade = (hex, f) => { const n = parseInt(String(hex).slice(1), 16); const c = (v) => Math.max(0, Math.min(255, Math.round(v + (f < 0 ? v : 255 - v) * f))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => c(v).toString(16).padStart(2, '0')).join(''); };
const BNAME = new Proxy({}, { get: (o, k) => (typeof k === 'string' ? bname(k) : undefined) });
const ymLong = (k) => (k ? MON[+k.slice(5, 7) - 1] + ' ' + k.slice(0, 4) : '');
const forLabel = (a, b) => (!a ? '' : !b || a === b ? ymLong(a) : ymLong(a) + ' – ' + ymLong(b));
const KIND = { rent: 'Rent', ret: 'Retainer', auto: 'Rent + retainer' };
const PHOTOS = window.SN_PHOTOS || window.LACADE_PHOTOS;
const ROLE = { director: 'Director (owner)', manager: 'Management company', caretaker: 'Caretaker (voice)' };

/* ================= state & storage ================= */
let S = null, ME = null, DB = null, DOCS = {}, synced = false;
const GROUPS = { core: ['v', 'settings', 'users', 'blocks', 'houses', 'tenants', 'opening', 'seq'], pay: ['payments'], exp: ['expenses', 'transfers'], misc: ['feedback', 'notes', 'reminders', 'meta'], more: ['agreements', 'plans', 'requests', 'interest', 'voice', 'cvs', 'photos'] };
const LS = 'lacade-apt-v1';
const saveLocal = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} };
const loadLocal = () => { try { const j = localStorage.getItem(LS); return j ? JSON.parse(j) : null; } catch (e) { return null; } };
const writing = {}, pending = {};
async function writeGroup(g) {
  if (!DB) return;
  if (writing[g]) { pending[g] = true; return; }
  writing[g] = true;
  const body = {}; GROUPS[g].forEach((k) => (body[k] = S[k]));
  try { await DOCS[g].set({ json: JSON.stringify(body), at: Date.now() }); setSync(true); }
  catch (e) { setSync(false, e && e.code === 'quota_exceeded' ? 'Storage full' : 'Not saved online'); if (e && e.code === 'invalid_argument') toast('This account can only view: changes stay on this device.'); }
  writing[g] = false;
  if (pending[g]) { pending[g] = false; writeGroup(g); }
}
/* ---- office server (server.py): shared by directors and the company over WiFi or the internet ---- */
let MODE = 'local', TOKEN = null, REV = 0, INFO = null, PARTIAL = false, REPLACE = false, srvReplace = false, srvBusy = false, srvT = null; const srvQ = new Set();
const pick = (g) => GROUPS[g].reduce((o, k) => ((o[k] = S[k]), o), {});
async function api(path, body) {
  const r = await fetch(path, { method: body ? 'POST' : 'GET', cache: 'no-store', headers: Object.assign({ 'Content-Type': 'application/json' }, TOKEN ? { 'X-Token': TOKEN } : {}), body: body ? JSON.stringify(body) : undefined });
  let j = {}; try { j = await r.json(); } catch (e) {}
  if (!r.ok) { const e = new Error(j.error || 'The office computer did not answer.'); e.status = r.status; throw e; }
  return j;
}
function softRerender() { if (!ME || $('#modal') || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) renderNavCounts(); else rerender(); }
function applyGroups(groups, quiet) { let ch = false; for (const g in groups) { if (srvQ.has(g)) continue; if (groups[g] !== JSON.stringify(pick(g))) { Object.assign(S, JSON.parse(groups[g])); ch = true; } } if (ch && !quiet) softRerender(); }
async function flushSrv() {
  if (srvBusy) { clearTimeout(srvT); srvT = setTimeout(flushSrv, 300); return; }
  if (!srvQ.size) return;
  srvBusy = true; const gs = [...srvQ]; srvQ.clear(); const rep = srvReplace; srvReplace = false; const body = { groups: {}, replace: rep };
  gs.forEach((g) => (body.groups[g] = JSON.stringify(pick(g))));
  try { const r = await api('/api/state', body); REV = Math.max(REV, r.rev); srvBusy = false; applyGroups(r.groups); setSync(true); }
  catch (e) { srvBusy = false; gs.forEach((g) => srvQ.add(g)); if (rep) srvReplace = true; setSync(false, e.status === 401 ? 'Logged out: log in again to save' : 'Not saved yet: is the office computer on?'); if (e.status !== 401) srvT = setTimeout(flushSrv, 8000); }
}
async function loadAll() { const r = await api('/api/state?since=0'); const base = blankState(); for (const g in r.groups) Object.assign(base, JSON.parse(r.groups[g])); S = base; REV = r.rev; PARTIAL = false; }
function partialState() { const b = blankState(); Object.assign(b.settings, INFO.settings || {}); b.users = INFO.users || b.users; b.houses = INFO.houses || b.houses; b.blocks = INFO.blocks || b.blocks; b.meta = { demo: INFO.demo }; return b; }
async function bootServer() {
  try { TOKEN = sessionStorage.getItem('lacade-token'); } catch (e) {}
  if (INFO.empty) { if (INFO.demo) { S = demoState(); REPLACE = true; save(); return rerender(); } return showStart(); }
  if (TOKEN) { try { await loadAll(); try { const id = sessionStorage.getItem('lacade-me'); ME = S.users.find((u) => u.id === id) || null; } catch (e) {} if (ME) dailyCheck(); setSync(true); return rerender(); } catch (e) { TOKEN = null; } }
  S = partialState(); PARTIAL = true; rerender();
}
setInterval(async () => {
  if (MODE !== 'server' || !TOKEN || PARTIAL || srvBusy || srvQ.size) return;
  try { const r = await api('/api/state?since=' + REV); REV = Math.max(REV, r.rev); applyGroups(r.groups); setSync(true); }
  catch (e) { setSync(false, e.status === 401 ? 'Logged out: log in again' : 'Office computer not reachable'); }
}, 15000);
function save(...groups) {
  if (PARTIAL || !S) return;
  const gs = groups.length ? groups : Object.keys(GROUPS);
  if (MODE === 'server') { gs.forEach((g) => srvQ.add(g)); if (REPLACE) { srvReplace = true; REPLACE = false; } clearTimeout(srvT); srvT = setTimeout(flushSrv, 250); }
  else { REPLACE = false; saveLocal(); gs.forEach(writeGroup); }
  renderNavCounts();
}
function setSync(ok, txt) { const el = $('#sync'); synced = ok; if (!el) return; el.className = 'sync' + (ok ? '' : ' off'); el.textContent = txt || (ok ? (MODE === 'server' ? 'Saved · shared with directors and the company' : 'Saved online · shared with directors') : 'Saved on this device only'); }
async function connectDB() {
  let db = null;
  for (let i = 0; i < 30 && !(window.claude && window.claude.use); i++) await new Promise((r) => setTimeout(r, 100));
  try { db = window.claude && window.claude.use ? await window.claude.use('db') : null; } catch (e) { db = null; }
  if (!db) { setSync(false); return; }
  DB = db; Object.keys(GROUPS).forEach((g) => (DOCS[g] = db.doc('lacade/' + g)));
  const got = {}; let first = true;
  const timer = setTimeout(() => setSync(false, 'Online store not reachable yet'), 10000);
  Object.keys(GROUPS).forEach((g) => DOCS[g].onSnapshot((snap) => {
    got[g] = snap;
    if (Object.keys(got).length < Object.keys(GROUPS).length) return;
    clearTimeout(timer);
    if (first) {
      first = false;
      if (!got.core.exists) { // empty online store: push what we have (local or nothing)
        if (S) save(); else showStart();
        setSync(true); return;
      }
    }
    if (snap.metadata && snap.metadata.hasPendingWrites) return;
    if (!snap.exists) return;
    try { const j = snap.data().json; const mine = S ? JSON.stringify(GROUPS[g].reduce((o, k) => ((o[k] = S[k]), o), {})) : ''; if (j === mine) { setSync(true); return; }
      const fresh = !S; S = Object.assign(S || {}, JSON.parse(j)); saveLocal(); setSync(true);
      if (fresh || !ME || !$('#modal') && !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) rerender(); else renderNavCounts(); } catch (e) {}
  }, () => setSync(false)));
}

/* ================= demo data ================= */
function blankState() {
  const houses = [];
  ['A', 'B'].forEach((b) => { for (let i = 1; i <= 5; i++) houses.push({ id: b + i, block: b, type: b === 'A' ? (i === 5 ? '3 bedroom penthouse' : '2 bedroom') : '1 bedroom', rent: b === 'A' ? (i === 5 ? 1000000 : 800000) : 650000 }); });
  return {
    v: 1,
    settings: Object.assign({ name: 'S & N Rentals', tag: 'Rental Management System', company: 'S & N Rental Management', currency: 'UGX', cc: '256', office: '0700100200', owner: 'Sulaiman Galiwango', directors: [{ name: 'Sulaiman Galiwango', wa: '0772100301' }, { name: 'Director Aisha', wa: '0772100302' }], retMonths: 1, remindBefore: 3, repeatEvery: 7, fee: 10, expAlert: 500000, bankAlert: 1500000, posPaper: 80, autoPrint: false, receiptNote: 'Thank you for your payment.' }, NEWSET()),
    users: [{ id: 'u1', name: 'Sulaiman Galiwango', role: 'director', pin: '1111' }, { id: 'u2', name: 'Director Aisha', role: 'director', pin: '2222' }, { id: 'u3', name: 'S & N Rental Management', role: 'manager', pin: '3333' }, { id: 'u4', name: 'Caretaker', role: 'caretaker', pin: '4444' }],
    blocks: DEFBLOCKS(), houses, tenants: [], opening: { cash: 0, momo: 0, bank: 0 }, seq: { rcpt: 1000, agr: 0 },
    payments: [], expenses: [], transfers: [], feedback: [], notes: [], reminders: {}, meta: {},
    agreements: [], plans: [], requests: [], interest: [], voice: [], cvs: [], photos: [],
  };
}
function demoState() {
  const D = blankState(), T = TODAY();
  const ppl = [
    ['A1', 'Grace Namutebi', '0772410001', addDays(T, -26), 2, 0], ['A2', 'Daniel Okello', '0752410002', addMonths(addDays(T, -21), -8), 8, 300000],
    ['A3', 'Sarah Achieng', '0782410003', addMonths(addDays(T, 0), -15), 13, 0], ['A4', 'Brian Mugisha', '0702410004', addMonths(addDays(T, 3), -11), 11, 0],
    ['A5', 'Prossy Nakato', '0772410005', addMonths(addDays(T, 14), -12), 15, 0], ['B1', 'Joseph Kato', '0752410006', addMonths(addDays(T, 19), -10), 10, 0],
    ['B2', 'Esther Atim', '0782410007', addMonths(T, -6), 6, 0], ['B3', 'Moses Ssali', '0702410008', addMonths(addDays(T, -3), -7), 7, 0],
    ['B4', 'Ruth Akello', '0772410009', addMonths(addDays(T, 14), -4), 4, 200000],
  ];
  const meth = ['momo', 'cash', 'bank', 'momo', 'cash'], by = ['u3', 'u3', 'u1', 'u3', 'u2'];
  let rn = 0;
  const pays = [];
  ppl.forEach(([h, name, ph, moveIn, months, extra], i) => {
    const hs = D.houses.find((x) => x.id === h); const t = { id: 't' + (i + 1), house: h, name, phone: ph, moveIn, rent: hs.rent, retainer: hs.rent * D.settings.retMonths, status: 'active', idNo: '', note: '' };
    D.tenants.push(t);
    // first visit: retainer + first chunk of rent (1-3 months)
    const firstM = Math.min(months, i === 0 ? 2 : i % 3 === 0 ? 3 : 1);
    pays.push({ tenant: t.id, house: h, date: moveIn, amount: t.retainer + firstM * t.rent, method: meth[i % 5], by: by[i % 5] });
    let k = firstM;
    while (k < months) {
      const due = addMonths(moveIn, k); const late = (i * 7 + k * 3) % 6; const n = (i + k) % 4 === 0 && months - k >= 2 ? 2 : 1;
      const dt = addDays(due, late); if (dt > T) break;
      pays.push({ tenant: t.id, house: h, date: dt, amount: n * t.rent, method: meth[(i + k) % 5], by: by[(i + k) % 5] }); k += n;
    }
    if (extra) pays.push({ tenant: t.id, house: h, date: addDays(T, -19 + i), amount: extra, method: 'momo', by: 'u1', note: 'Part payment' });
  });
  pays.sort((a, b) => a.date.localeCompare(b.date)).forEach((p) => { rn++; D.payments.push(Object.assign({ id: uid() + rn, no: 1000 + rn, ref: p.method === 'cash' ? '' : (p.method === 'momo' ? 'MP' : 'DS') + (48211 + rn * 37), note: p.note || '', ts: Date.now() }, p)); });
  D.seq.rcpt = 1000 + rn;
  // expenses: last 7 months
  const ex = [];
  for (let m = 6; m >= 0; m--) {
    const base = addMonths(T.slice(0, 8) + '01', -m); const d = (n) => addDays(base, n);
    ex.push(['A', 'Water', 'NWSC water bill Block A', 160000 + m * 5000, d(4), 'cash'], ['B', 'Water', 'NWSC water bill Block B', 130000 + m * 4000, d(4), 'cash'], ['A', 'Electricity', 'Umeme common areas Block A', 210000, d(6), 'momo'], ['B', 'Electricity', 'Umeme common areas Block B', 175000, d(6), 'momo'],
      ['S', 'Security', 'Guards (2) monthly', 600000, d(0), 'bank'], ['S', 'Cleaning', 'Compound cleaning', 250000, d(1), 'cash'], ['S', 'Garbage collection', 'KCCA garbage pickup', 60000, d(9), 'cash']);
  }
  ex.push(['A', 'Repairs & maintenance', 'Plumbing repair A3 kitchen', 350000, addDays(T, -110), 'cash'], ['B', 'Painting & renovation', 'Repaint B2 before new tenant', 900000, addMonths(T, -6), 'bank'], ['A', 'Repairs & maintenance', 'Gate motor repair', 420000, addDays(T, -18), 'cash'], ['B', 'Repairs & maintenance', 'B5 door locks and taps', 280000, addDays(T, -9), 'cash'], ['S', 'Rates & taxes', 'Property rates (half year)', 1200000, addDays(T, -60), 'bank'], ['S', 'Internet & DSTV', 'Common Wi-Fi', 150000, addDays(T, -12), 'momo']);
  ex.filter((e) => e[4] <= T).forEach(([b, c, desc, a, dt, f], i) => D.expenses.push({ id: uid() + i, date: dt, block: b, cat: c, desc, amount: a, from: f, ref: '', by: i % 3 ? 'u3' : 'u1', ts: Date.now() }));
  D.opening = { cash: 300000, momo: 0, bank: 2000000 };
  // month end: bank most of the cash and mobile money, then pay the owners from the bank
  const balAt = (acc, upto) => { let b = D.opening[acc]; D.payments.forEach((p) => { if (p.date <= upto && METH[p.method].acc === acc) b += p.amount; }); D.expenses.forEach((e) => { if (e.date <= upto && e.from === acc) b -= e.amount; }); D.transfers.forEach((x) => { if (x.date <= upto) { if (x.from === acc) b -= x.amount; if (x.to === acc) b += x.amount; } }); return b; };
  const r4 = (v) => Math.floor(v / 10000) * 10000;
  for (let m = 13; m >= 1; m--) {
    const dt = addDays(addMonths(T.slice(0, 8) + '01', -m + 1), -2); if (dt < D.payments[0].date) continue;
    const c = r4(balAt('cash', dt) * 0.85), mm = r4(balAt('momo', dt) * 0.9);
    if (c > 0) D.transfers.push({ id: uid() + 'c' + m, date: dt, from: 'cash', to: 'bank', amount: c, slip: 'SLP' + (7700 + m), by: 'u3' });
    if (mm > 0) D.transfers.push({ id: uid() + 'm' + m, date: dt, from: 'momo', to: 'bank', amount: mm, slip: 'MM' + (5500 + m), by: 'u3' });
    const o = r4((balAt('bank', dt) - 2500000) * 0.8);
    if (o > 0) D.transfers.push({ id: uid() + 'o' + m, date: addDays(dt, 1), from: 'bank', to: 'owners', amount: o, slip: 'Owners payout ' + ymLabel(ym(dt)), by: 'u1' });
  }
  D.feedback = [
    { id: 'f1', date: addDays(T, -2), house: 'A3', name: 'Sarah Achieng', type: 'Complaint', rating: 2, scores: { water: 1, security: 4, clean: 3, repairs: 2 }, msg: 'Water pressure in the evening is very low on the upper floor.', status: 'new', via: 'QR code' },
    { id: 'f2', date: addDays(T, -6), house: 'B2', name: 'Esther Atim', type: 'Praise', rating: 5, scores: { water: 5, security: 5, clean: 4, repairs: 5 }, msg: 'The new night guard is excellent. Thank you.', status: 'resolved', via: 'WhatsApp' },
    { id: 'f3', date: addDays(T, -9), house: 'A1', name: 'Grace Namutebi', type: 'Suggestion', rating: 4, scores: { water: 4, security: 4, clean: 5, repairs: 4 }, msg: 'Please add lights in the parking area.', status: 'progress', via: 'App form' },
    { id: 'f4', date: addDays(T, -1), house: 'B4', name: 'Ruth Akello', type: 'Repair request', rating: 3, scores: { water: 4, security: 4, clean: 2, repairs: 3 }, msg: 'Bathroom tap is leaking.', status: 'new', via: 'QR code' },
    { id: 'f5', date: addDays(T, -15), house: 'A4', name: 'Brian Mugisha', type: 'Praise', rating: 5, scores: { water: 4, security: 5, clean: 5, repairs: 4 }, msg: 'Quick fix of the gate. Good service.', status: 'resolved', via: 'WhatsApp' },
  ];
  D.notes = [
    { id: 'n1', ts: Date.now() - 36e5, kind: 'fb', text: 'New complaint from A3 (Sarah Achieng): water pressure.', read: false },
    { id: 'n2', ts: Date.now() - 72e5, kind: 'fb', text: 'Repair request from B4 (Ruth Akello): bathroom tap.', read: false },
    { id: 'n3', ts: Date.now() - 864e5, kind: 'pay', text: 'S & N Rental Management received UGX 300,000 part payment from A2.', read: true },
  ];
  demoExtras(D, T);
  D.meta = { demo: true };
  return D;
}

/* ================= engine ================= */
const tenantsActive = () => S.tenants.filter((t) => t.status === 'active');
const houseTenant = (h) => S.tenants.find((t) => t.house === h && t.status === 'active');
const tenantById = (id) => S.tenants.find((t) => t.id === id);
const userName = (id) => (S.users.find((u) => u.id === id) || { name: id || '—' }).name;
const blockOf = (h) => (S.houses.find((x) => x.id === h) || {}).block || h.charAt(0);
/* allocate payments: retainer first (first visit), then rent */
function alloc(t) {
  const ps = S.payments.filter((p) => p.tenant === t.id && !p.void).sort((a, b) => (a.date + a.no).localeCompare(b.date + b.no));
  let ret = 0; const parts = {};
  // p.kind: 'ret' = all of it is retainer, 'rent' = all rent, none = the old rule (retainer first, then rent)
  ps.forEach((p) => { const r = p.kind === 'ret' ? p.amount : p.kind === 'rent' ? 0 : Math.max(0, Math.min(p.amount, (+t.retainer || 0) - ret)); ret += r; parts[p.id] = { ret: r, rent: p.amount - r }; });
  const total = sum(ps, (p) => p.amount);
  return { ps, total, retHeld: ret, retOut: Math.max(0, (+t.retainer || 0) - ret), rentPaid: total - ret, parts };
}
function periods(t, asOf) {
  const end = t.status === 'left' && t.moveOut && t.moveOut < asOf ? t.moveOut : asOf; let n = 0;
  while (addMonths(t.moveIn, n) <= end && n < 600) n++;
  return n;
}
function acct(t, asOf = TODAY()) {
  if (t.pending) { const a0 = alloc(t); return Object.assign(a0, { t, n: 0, charged: 0, bal: 0, owed: 0, credit: 0, paidUntil: t.moveIn || asOf, partial: 0, dd: 999, st: 'pend', lbl: 'Confirm rent & move-in', nextAmt: t.rent, retOut: 0 }); }
  const a = alloc(t); const n = periods(t, asOf); const charged = n * t.rent; const bal = charged - a.rentPaid;
  const full = Math.floor(a.rentPaid / t.rent); const partial = a.rentPaid - full * t.rent;
  const paidUntil = addMonths(t.moveIn, full); const owed = Math.max(0, bal) + a.retOut; const credit = Math.max(0, -bal);
  const dd = days(asOf, paidUntil); // days until due (negative = overdue)
  let st = 'good', lbl = 'Paid up';
  if (t.status !== 'active') { st = 'vac'; lbl = 'Moved out'; }
  else if (owed > 0 && dd <= 0) { st = partial > 0 ? 'part' : 'bad'; lbl = dd === 0 ? 'Due today' : 'Overdue ' + -dd + ' day' + (dd === -1 ? '' : 's'); if (partial > 0) lbl += ' · part paid'; }
  else if (dd <= S.settings.remindBefore) { st = 'warn'; lbl = dd === 0 ? 'Due today' : 'Due in ' + dd + ' day' + (dd === 1 ? '' : 's'); }
  else if (credit > 0) lbl = 'Paid ahead';
  if (st === 'bad' && dd === 0) st = 'warn';
  return Object.assign(a, { t, n, charged, bal, owed, credit, paidUntil, partial, dd, st, lbl, nextAmt: t.rent - partial });
}
function houseInfo(h) { const t = houseTenant(h.id); return t ? acct(t) : null; }
function accBal(acc) {
  let b = +S.opening[acc] || 0;
  S.payments.forEach((p) => { if (!p.void && (p.acc || METH[p.method].acc) === acc) b += p.amount; });
  S.expenses.forEach((e) => { if (!e.void && e.from === acc) b -= e.amount; });
  S.transfers.forEach((x) => { if (x.void) return; if (x.from === acc) b -= x.amount; if (x.to === acc) b += x.amount; });
  return b;
}
function payParts() { const m = {}; S.tenants.forEach((t) => Object.assign(m, alloc(t).parts)); return m; }
function monthSeries(n = 7) {
  const parts = payParts(); const T = TODAY(); const keys = []; for (let i = n - 1; i >= 0; i--) keys.push(ym(addMonths(T.slice(0, 8) + '01', -i)));
  return keys.map((k) => {
    const ps = S.payments.filter((p) => !p.void && ym(p.date) === k); const es = S.expenses.filter((e) => !e.void && ym(e.date) === k);
    return { k, rent: sum(ps, (p) => (parts[p.id] || { rent: p.amount }).rent), ret: sum(ps, (p) => (parts[p.id] || { ret: 0 }).ret), exp: sum(es, (e) => e.amount), bl: blockIds().reduce((o, b) => ((o[b] = blockExp(es, b)), o), {}) };
  });
}
function blockShare(b) { const n = S.houses.length || 1; return S.houses.filter((h) => h.block === b).length / n; }
function blockExp(es, b) { return sum(es.filter((e) => e.block === b), (e) => e.amount) + sum(es.filter((e) => e.block === 'S'), (e) => e.amount) * blockShare(b); }
function blockBook(b, from, to) {
  const parts = payParts(); const inR = (d) => (!from || d >= from) && (!to || d <= to); const nb = S.houses.filter((h) => h.block === b).length, nall = S.houses.length;
  const ps = S.payments.filter((p) => !p.void && blockOf(p.house) === b && inR(p.date));
  const rent = sum(ps, (p) => (parts[p.id] || { rent: p.amount }).rent), ret = sum(ps, (p) => (parts[p.id] || { ret: 0 }).ret);
  const direct = S.expenses.filter((e) => !e.void && e.block === b && inR(e.date)); const shared = S.expenses.filter((e) => !e.void && e.block === 'S' && inR(e.date));
  const exp = sum(direct, (e) => e.amount) + sum(shared, (e) => e.amount) * nb / nall; const fee = rent * (+S.settings.fee || 0) / 100;
  const byCat = {}; direct.forEach((e) => (byCat[e.cat] = (byCat[e.cat] || 0) + e.amount)); shared.forEach((e) => (byCat[e.cat] = (byCat[e.cat] || 0) + e.amount * nb / nall));
  const ts = S.tenants.filter((t) => t.status === 'active' && blockOf(t.house) === b).map((t) => acct(t));
  return { rent, ret, exp, fee, net: rent - exp - fee, byCat, owed: sum(ts, (a) => a.owed), occ: ts.length, units: nb, retHeld: sum(ts, (a) => a.retHeld), direct, shared, nb, nall };
}
function queue() {
  const T = TODAY(), every = +S.settings.repeatEvery || 7, q = [];
  tenantsActive().forEach((t) => {
    const a = acct(t); const r = S.reminders[t.id] || {}; let kind = null;
    if (a.owed > 0 && a.dd < 0) kind = 'over'; else if (a.dd === 0 && a.owed + a.nextAmt > 0) kind = 'today'; else if (a.dd > 0 && a.dd <= S.settings.remindBefore) kind = 'soon';
    if (!kind) return;
    const sentToday = r.last === T; const due = !r.last || sentToday || days(r.last, T) >= (kind === 'over' ? every : 99) || r.lastKind !== kind;
    if (due) q.push({ t, a, kind, sent: sentToday });
  });
  const ord = { over: 0, today: 1, soon: 2 };
  return q.sort((x, y) => ord[x.kind] - ord[y.kind] || x.a.dd - y.a.dd);
}
function remindText(a, kind) {
  const t = a.t, s = S.settings; const first = t.name.split(' ')[0];
  let body;
  if (kind === 'over') body = `your rent for *House ${t.house}* was due on *${fd(a.paidUntil)}* and is now *${-a.dd} day${a.dd === -1 ? '' : 's'} overdue*.\n\nAmount outstanding: *${money(a.owed)}*${a.partial ? `\n(We have received part payment of ${money(a.partial)} for this month — thank you.)` : ''}\n\nPart payments are welcome. Please pay today or reply with the date you will pay.`;
  else if (kind === 'today') body = `this is a reminder that your rent for *House ${t.house}* is *due today, ${fd(a.paidUntil)}*.\n\nAmount: *${money(Math.max(a.owed, a.nextAmt))}*`;
  else body = `a friendly reminder that your rent for *House ${t.house}* is due on *${fd(a.paidUntil)}* (in ${a.dd} day${a.dd === 1 ? '' : 's'}).\n\nAmount: *${money(a.nextAmt)}*`;
  return `Hello ${first},\n\n${body}\n\nPay by mobile money, bank or cash at the office and you will receive an e-receipt on WhatsApp.\n\n— ${s.company} for *${s.name}*\nOffice: ${s.office}`;
}
function notify(text, kind = 'info') { S.notes.unshift({ id: uid(), ts: Date.now(), kind, text, read: false, by: ME ? ME.id : '' }); S.notes = S.notes.slice(0, 120); }
function dailyCheck() {
  const T = TODAY(); if (S.meta.daily === T) return;
  const q = queue(); S.meta.daily = T;
  if (q.length) notify(`Today's rent reminders: ${q.filter((x) => x.kind === 'over').length} overdue, ${q.filter((x) => x.kind === 'today').length} due today, ${q.filter((x) => x.kind === 'soon').length} due soon. Open Reminders to send them on WhatsApp.`, 'rem');
  save('misc');
}

/* ================= router & shell ================= */
const ROUTES = [
  { h: 'dashboard', n: 'Dashboard', ic: 'dash', f: vDash, sec: 0 }, { h: 'notepad', n: 'My notepad', ic: 'pen', f: vNotepad, sec: 0, dir: true, cnt: () => npDueCount() }, { h: 'rent-till', n: 'Rent till', ic: 'till', f: vRentTill, sec: 0 }, { h: 'expense-till', n: 'Expense till', ic: 'exp', f: vExpTill, sec: 0 },
  { h: 'voice', n: 'Voice reports', ic: 'mic', f: vVoice, sec: 0, care: true, cnt: () => (isCare() ? 0 : S.voice.filter((v) => v.status === 'pending').length) },
  { h: 'tenants', n: 'Houses & tenants', ic: 'ten', f: vTenants, sec: 1, cnt: () => S.tenants.filter((t) => t.status === 'active' && t.pending).length }, { h: 'agreements', n: 'Agreements', ic: 'doc', f: vAgreements, sec: 1, cnt: () => S.agreements.filter((a) => a.status === 'draft').length },
  { h: 'credit', n: 'Credit & arrears', ic: 'credit', f: vCredit, sec: 1, cnt: () => tenantsActive().filter((t) => acct(t).owed > 0 && acct(t).dd <= 0).length },
  { h: 'reminders', n: 'WhatsApp reminders', ic: 'wa', f: vRem, sec: 1, cnt: () => queue().filter((x) => !x.sent).length }, { h: 'plans', n: 'Split rent', ic: 'split', f: vPlans, sec: 1, cnt: () => S.requests.filter((r) => r.kind === 'split' && r.status === 'new').length },
  { h: 'records', n: 'Edit entries', ic: 'edit', f: vRecords, sec: 1 }, { h: 'cash', n: 'Cash & bank', ic: 'bank', f: vCash, sec: 1 }, { h: 'blocks', n: 'Block books', ic: 'blk', f: vBlocks, sec: 1 },
  { h: 'moves', n: 'Homes & moves', ic: 'swap', f: vMoves, sec: 2, cnt: () => S.requests.filter((r) => r.kind === 'notice' && r.status === 'new').length + S.interest.filter((x) => x.status === 'new').length },
  { h: 'feedback', n: 'Feedback & repairs', ic: 'fb', f: vFeedback, sec: 2, cnt: () => S.feedback.filter((f) => f.status === 'new').length }, { h: 'trust', n: 'Tenant Trust CV', ic: 'cv', f: vTrust, sec: 2 },
  { h: 'import', n: 'Import, export & backup', ic: 'imp', f: vImport, sec: 2 }, { h: 'setup', n: 'Setup', ic: 'set', f: vSetup, sec: 2, dir: true },
];
const PUBLIC = ['feedback-form', 'tenant'];
let lastRoute = null, route = 'dashboard', tillSel = null, expSel = { cat: 'Water', block: 'A', from: 'cash' }, tillAmt = '', tillMeth = 'cash', tillKind = null, tillDate = '', tillRef = '', tillFor = null;
function go(h) { if (location.hash !== '#' + h) location.hash = h; else rerender(); }
function current() { const h = (location.hash || '').slice(1); return ROUTES.find((r) => r.h === h) || PUBLIC.includes(h) ? h : 'dashboard'; }
function rerender() {
  if (!S) return; fixState();
  if (PUBLIC.includes(current())) { renderPublicForm(); return; }
  if (!ME) { renderLogin(); return; }
  if (!$('#shell')) renderShell();
  route = current(); const r = ROUTES.find((x) => x.h === route);
  if (isCare() && !r.care) { go('voice'); return; }
  if (r.dir && ME.role !== 'director') { go('dashboard'); return; }
  $$('.nav a,.bnav a').forEach((a) => a.classList.toggle('on', a.dataset.h === route));
  $('#ptitle').textContent = r.n; $('#side').classList.remove('open');
  const sy = window.scrollY, same = lastRoute === route; lastRoute = route; $('#page').innerHTML = r.f(); bindPage(); window.scrollTo(0, same ? sy : 0);
  renderNavCounts(); drawCharts();
}
function renderNavCounts() {
  if (!$('#nav') || !S) return;
  ROUTES.forEach((r) => { const el = $(`.nav a[data-h="${r.h}"] .cnt`); if (!el || !r.cnt) return; const n = r.cnt(); el.textContent = n; el.hidden = !n; });
  const un = S.notes.filter((n) => !n.read).length; $('#bellN').textContent = un; $('#bellN').hidden = !un; deviceNotify();
}
function logo(sz = 44) {
  return `<svg width="${sz}" height="${sz}" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#062b2e"/><circle cx="32" cy="32" r="27.5" fill="none" stroke="#84cc16" stroke-width="2"/><rect x="39" y="16" width="5" height="9" rx="1" fill="#f2701d"/><path d="M13 31L32 15.5 51 31" fill="none" stroke="#84cc16" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><text x="32" y="47.5" text-anchor="middle" font-family="Poppins,Arial,Helvetica,sans-serif" font-size="15" font-weight="800" fill="#fff">S&amp;N</text><rect x="24" y="51" width="16" height="2.6" rx="1.3" fill="#f2701d"/></svg>`;
}
function renderShell() {
  const nav = ROUTES.filter((r) => (isCare() ? r.care : !r.dir || ME.role === 'director')); const secs = ['Daily work', 'Tenants & money', 'Service & data'];
  document.body.innerHTML = `<div class="shell" id="shell">
  <aside class="side" id="side"><div class="brand">${logo()}<div><b>${esc(S.settings.name)}</b><small>${esc(S.settings.tag)}</small></div></div>
  <nav class="nav" id="nav">${secs.map((sn, i) => { const rs = nav.filter((r) => r.sec === i); return rs.length ? `<div class="sec">${sn}</div>${rs.map(navA).join('')}` : ''; }).join('')}<div class="sec">Tenants</div><a href="#tenant" data-h="tenant">${ic('home')}<span>Tenant corner</span></a></nav>
  <div class="sfoot"><div style="font-weight:700">${esc(ME.name)}</div><div style="color:#9fd8cf;margin-bottom:6px">${ROLE[ME.role] || ''} · signs out after ${S.settings.idleMin || 10} min unused</div><button id="logout">Sign out</button></div></aside>
  <div class="main"><header class="bar"><button class="bell menu" id="menuBtn" aria-label="Menu">${ic('menu')}</button><h2 id="ptitle"></h2><span class="sp"></span><span class="sync off" id="sync">Saved on this device only</span>
  ${isCare() ? '' : `<button class="btn sm p" data-go="rent-till">${ic('plus')}Rent</button><button class="bell" id="bellBtn" aria-label="Notifications">${ic('bell')}<i id="bellN" hidden>0</i></button>`}<button class="bell" id="outBtn" aria-label="Sign out" title="Sign out">${ic('out')}</button></header>
  <main class="page" id="page"></main></div></div>
  <nav class="bnav">${(isCare() ? ['voice'] : ['dashboard', 'rent-till', 'voice', 'reminders', 'credit']).map((h) => { const r = ROUTES.find((x) => x.h === h); return `<a href="#${h}" data-h="${h}">${ic(r.ic)}${r.n.split(' ')[0]}</a>`; }).join('')}</nav>`;
  $('#menuBtn').onclick = () => $('#side').classList.toggle('open');
  $('#logout').onclick = () => signOut(); $('#outBtn').onclick = () => signOut('Signed out.');
  if ($('#bellBtn')) $('#bellBtn').onclick = showNotes; if (!$('#bellN')) document.body.insertAdjacentHTML('beforeend', '<i id="bellN" hidden></i>');
  setSync(synced);
}
const navA = (r) => `<a href="#${r.h}" data-h="${r.h}">${ic(r.ic)}<span>${r.n}</span>${r.cnt ? '<span class="cnt" hidden></span>' : ''}</a>`;

/* ================= login & start ================= */
function bgRot(sel) { const els = $$(sel); let i = 0; if (els.length < 2) return; clearInterval(window._rot); window._rot = setInterval(() => { els[i].classList.remove('on'); i = (i + 1) % els.length; els[i].classList.add('on'); }, 6000); }
function renderLogin() {
  let sel = S.users[0].id;
  document.body.innerHTML = `<section class="login"><div class="lart">${PHOTOS.map((p, i) => `<div class="ph${i ? '' : ' on'}" style="background-image:url(${p})"></div>`).join('')}
  <div class="in">${logo(72)}<h1 style="margin-top:14px;color:#fff">${esc(S.settings.name)}</h1><p>Rent, tenants, agreements, expenses and cash for ${esc(blocksL().map((b) => b.name).join(', ').replace(/, ([^,]*)$/, ' and $1'))}, with WhatsApp receipts and reminders. Managed by ${esc(S.settings.company)}.</p></div></div>
  <div class="lside"><form class="lcard" id="lf"><h2>Who is working?</h2><p class="mut" style="margin:6px 0 0">Directors and ${esc(S.settings.company)} can both record rent and expenses.</p>
  <div class="ucards">${S.users.map((u, i) => `<button type="button" class="ucard${i ? '' : ' on'}" data-u="${esc(u.id)}"><span class="av" style="background:${u.role === 'director' ? 'var(--teal)' : u.role === 'caretaker' ? 'var(--violet)' : 'var(--org)'}">${u.role === 'caretaker' ? ic('mic') : esc(u.name.replace(/^Director /, '').charAt(0))}</span><span><b>${esc(u.name)}</b><br><span class="mut" style="font-size:13px">${ROLE[u.role] || ''}</span></span></button>`).join('')}</div>
  <label class="lbl" for="pin">PIN</label><input id="pin" class="pin" inputmode="numeric" maxlength="6" autocomplete="off" required><p class="err" id="lerr"></p>
  <button class="btn p w" type="submit">Open the system</button>
  ${S.meta.demo ? `<p class="hint"><b>Demo PINs</b> · Sulaiman Galiwango (director) 1111 · Director Aisha 2222 · S & N Rental Management 3333 · Caretaker 4444. Change them in Setup.</p>` : ''}
  <p class="hint">Tenants: <a href="#tenant">open the Tenant corner</a> (repairs with photos, homes free, split rent, notice)</p></form></div></section>`;
  bgRot('.lart .ph');
  $$('.ucard').forEach((b) => (b.onclick = () => { sel = b.dataset.u; $$('.ucard').forEach((x) => x.classList.toggle('on', x === b)); $('#pin').focus(); }));
  $('#lf').onsubmit = async (e) => { e.preventDefault();
    if (MODE === 'server') { const pin = $('#pin').value; $('#lerr').textContent = '';
      try { for (let i = 0; i < 60 && (srvBusy || srvQ.size); i++) { if (!srvBusy) await flushSrv(); else await new Promise((res) => setTimeout(res, 100)); } const r = await api('/api/login', { user: sel, pin }); TOKEN = r.token; await loadAll(); ME = S.users.find((x) => x.id === sel); try { sessionStorage.setItem('lacade-token', TOKEN); sessionStorage.setItem('lacade-me', sel); } catch (er) {} lastAct = Date.now(); $('body').innerHTML = ''; setSync(true); fixState(); if (!isCare()) dailyCheck(); if (isCare()) location.hash = 'voice'; rerender(); }
      catch (er) { $('#lerr').textContent = er.message; } return; }
    const u = S.users.find((x) => x.id === sel); if (!u || !String(u.pin || '') || $('#pin').value !== String(u.pin)) { $('#lerr').textContent = u && !String(u.pin || '') ? 'No PIN set for this user yet: a director sets it in Setup.' : 'Wrong PIN. Try again.'; return; } ME = u; lastAct = Date.now(); try { sessionStorage.setItem('lacade-me', u.id); } catch (er) {} $('body').innerHTML = ''; if (!isCare()) dailyCheck(); if (isCare()) location.hash = 'voice'; rerender(); };
}
function showStart() {
  document.body.innerHTML = `<section class="login"><div class="lart">${PHOTOS.map((p, i) => `<div class="ph${i ? '' : ' on'}" style="background-image:url(${p})"></div>`).join('')}<div class="in">${logo(72)}<h1 style="margin-top:14px;color:#fff">S &amp; N Rentals</h1><p>Set up your rental management system.</p></div></div>
  <div class="lside"><div class="lcard"><h2>How do you want to start?</h2><p class="mut">You can reset at any time from Setup.</p>
  <button class="btn p w" id="sDemo" style="margin:14px 0 10px">Start with demo data</button><button class="btn w" id="sEmpty">Start the real system (Blocks A and B, 5 houses each)</button><p class="hint">Real system: log in, then <b>Import &amp; export</b> → import your tenant list (the Excel file with your tenants' names and numbers).</p></div></div></section>`;
  bgRot('.lart .ph');
  $('#sDemo').onclick = () => { S = demoState(); REPLACE = true; save(); renderLogin(); };
  $('#sEmpty').onclick = () => { S = blankState(); REPLACE = true; save(); renderLogin(); };
}

/* ================= illustration: the estate ================= */
const STC = { good: '#22c55e', warn: '#f5b301', bad: '#ef4444', part: '#fb923c', vac: '#94a3b8', pend: '#a78bfa' };
function streetSVG() {
  const unit = (h, x, y, w, hh, col) => { const a = houseInfo(h); const st = a ? a.st : 'vac'; const c = STC[st];
    return `<g class="u" data-h="${h.id}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="4" fill="${col}"/><rect x="${x + 6}" y="${y + 8}" width="${w - 12}" height="${hh * .42}" rx="3" fill="${c}"/><rect x="${x + 6}" y="${y + 8}" width="${(w - 12) / 2 - 2}" height="${hh * .42}" rx="3" fill="#fff" opacity=".18"/><rect x="${x + w / 2 - 7}" y="${y + hh - 24}" width="14" height="24" rx="2" fill="#062b2e" opacity=".55"/><text x="${x + w / 2}" y="${y + hh * .5 + 14}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">${h.id}</text><title>${h.id}: ${a ? esc(a.t.name) + ' — ' + a.lbl : 'Vacant'}</title></g>`; };
  const block = (b, x0, col, roof) => { const hs = S.houses.filter((h) => h.block === b); const w = 50, g = 6; let s = `<rect x="${x0 - 8}" y="70" width="${hs.length * (w + g) + 10}" height="22" rx="4" fill="${roof}"/><rect x="${x0 - 4}" y="92" width="${hs.length * (w + g) + 2}" height="118" fill="#e8eef0" opacity=".14"/>`;
    hs.forEach((h, i) => (s += unit(h, x0 + i * (w + g), 98 + (i % 2) * 8, w, 104 - (i % 2) * 8, col)));
    return s + `<text x="${x0 + (hs.length * (w + g)) / 2 - 4}" y="62" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">${BNAME[b]}</text>`; };
  const tree = (x, s = 1) => `<g transform="translate(${x} 206) scale(${s})"><rect x="-2" y="-18" width="4" height="18" fill="#5b3a1e"/><circle cy="-30" r="15" fill="#65a30d"/><circle cx="-7" cy="-25" r="10" fill="#84cc16"/></g>`;
  const bl = blocksL().filter((b) => S.houses.some((h) => h.block === b.id)); let x = 20, body = tree(8, .7);
  bl.forEach((b, i) => { const n = S.houses.filter((h) => h.block === b.id).length; body += block(b.id, x, b.color, shade(b.color, -0.3)); x += n * 56 + 2; if (i < bl.length - 1) { body += tree(x + 10) + tree(x + 30, .8); x += 52; } });
  const W = Math.max(640, x + 20); body += tree(W - 12, .9);
  return `<svg viewBox="0 0 ${W} 240" width="100%" role="img" aria-label="${esc(bl.map((b) => b.name).join(', '))}, each house coloured by its rent status" style="display:block;max-height:300px">
  <rect x="0" y="210" width="${W}" height="30" fill="#0b3b3c"/><rect x="0" y="210" width="${W}" height="4" fill="#84cc16"/>${body}</svg>`;
}

/* ================= views ================= */
function kpi(cls, k, v, s, icn) { return `<div class="kpi ${cls}">${ic(icn, 'bgi')}<div class="k">${k}</div><div class="v num">${v}</div><div class="s">${s}</div></div>`; }
function vDash() {
  const T = TODAY(), M = ym(T), act = tenantsActive().map((t) => acct(t)); const ser = monthSeries(); const cm = ser[ser.length - 1], pm = ser[ser.length - 2];
  const exp = sum(act.filter((a) => !a.t.pending), (a) => a.t.rent); const F30 = addDays(T, -29); const parts = payParts();
  const p30 = S.payments.filter((p) => !p.void && p.date >= F30), e30 = S.expenses.filter((e) => !e.void && e.date >= F30), p60 = S.payments.filter((p) => !p.void && p.date >= addDays(T, -59) && p.date < F30);
  const rent30 = sum(p30, (p) => (parts[p.id] || { rent: p.amount }).rent), rentP = sum(p60, (p) => (parts[p.id] || { rent: p.amount }).rent), exp30 = sum(e30, (e) => e.amount);
  const half = (b) => blockExp(e30, b); const owed = sum(act, (a) => a.owed); const paidUp = act.filter((a) => a.owed === 0).length; const occ = act.length, units = S.houses.length;
  const cash = accBal('cash'), momo = accBal('momo'), bank = accBal('bank'); const q = queue(); const qn = q.filter((x) => !x.sent).length;
  const credits = sum(act, (a) => a.credit), retHeld = sum(act, (a) => a.retHeld);
  const chg = (a, b) => (b ? (a >= b ? '▲ ' : '▼ ') + Math.abs(Math.round((a - b) / b * 100)) + '% vs the 30 days before' : '');
  const BB = blocksL().map((b) => ({ b: b.id, k: blockBook(b.id, F30, T) }));
  const fbN = S.feedback.filter((f) => f.status === 'new').length; const sat = S.feedback.length ? sum(S.feedback, (f) => f.rating) / S.feedback.length : 0;
  const top = act.filter((a) => a.owed > 0).sort((x, y) => y.owed - x.owed);
  const recent = [...S.payments.filter((p) => !p.void).map((p) => ({ d: p.date, ts: p.no, t: 'pay', p })), ...S.expenses.filter((e) => !e.void).map((e) => ({ d: e.date, ts: 0, t: 'exp', e }))].sort((a, b) => (b.d + pad(b.ts)).localeCompare(a.d + pad(a.ts))).slice(0, 7);
  return `<section class="hero"><div class="bgp" style="background-image:url(${PHOTOS[0]})"></div>
  <div class="txt"><span class="chip" style="background:rgba(132,204,22,.2);color:#d9f99d;align-self:flex-start">${fd(T)} · ${occ} of ${units} houses let</span>
  <h1 style="color:#fff">${owed ? `${money(owed)} is owed by ${act.filter((a) => a.owed > 0).length} tenant${act.filter((a) => a.owed > 0).length === 1 ? '' : 's'}` : 'Every tenant is paid up'}</h1>
  <p>${paidUp} of ${occ} tenants are paid up. ${qn ? `<b style="color:#fde68a">${qn} WhatsApp reminder${qn === 1 ? ' is' : 's are'} ready to send today.</b>` : 'No reminders needed today.'}</p>
  <div class="big num">${money(cash + momo + bank)}</div><p style="margin-top:-4px">available cash · at hand ${short(cash)} · mobile money ${short(momo)} · bank ${short(bank)}</p>
  <div class="row" style="margin-top:6px"><button class="btn l" data-go="rent-till">${ic('till')}Receive rent</button><button class="btn wa" data-go="reminders">${ic('wa')}Send reminders${qn ? ' (' + qn + ')' : ''}</button></div></div>
  <div class="street">${streetSVG()}<div class="legend"><span><i style="background:${STC.good}"></i>Paid up</span><span><i style="background:${STC.warn}"></i>Due soon / today</span><span><i style="background:${STC.part}"></i>Part paid, owing</span><span><i style="background:${STC.bad}"></i>Overdue</span><span><i style="background:${STC.vac}"></i>Vacant</span><span style="opacity:.8">Tap a house for its account</span></div></div></section>
  <div class="kpis">
  ${kpi('k1', 'Rent collected · last 30 days', money(rent30), chg(rent30, rentP) || 'rent only, retainers excluded', 'cash')}
  ${kpi('k2', 'Arrears owed', money(owed), `${top.length} tenant${top.length === 1 ? '' : 's'} · ${act.filter((a) => a.st === 'part').length} part-paid`, 'alert')}
  ${kpi('k3', 'Cash at hand', money(cash), 'with the office, not yet banked', 'cash')}
  ${kpi('k4', 'Cash at bank', money(bank), `+ mobile money ${money(momo)}`, 'bank')}
  ${kpi('k6', 'Expenses · last 30 days', money(exp30), blocksL().map((b) => b.name + ' ' + short(half(b.id))).join(' · ') + ' (shared split)', 'exp')}
  ${kpi('k7', 'Monthly rent roll', money(exp), `occupancy ${Math.round(occ / units * 100)}% · ${units - occ} vacant`, 'home')}
  ${kpi('k8', 'Retainers held', money(retHeld), `tenants paid ahead ${money(credits)}`, 'shield')}
  ${kpi('k5', 'Tenant satisfaction', sat ? sat.toFixed(1) + ' / 5' : '—', `${fbN} new complaint${fbN === 1 ? '' : 's'} to work on`, 'star')}</div>
  ${isDir() ? npDashCard() : ''}
  ${glance(act)}
  <div class="grid">${attention()}
  <div class="card s7"><div class="hd"><h3>Rent record · last 12 months</h3><span class="sp"></span><a class="btn sm" href="#trust">${ic('cv')}Trust CVs</a></div>${heatmap()}</div>
  <div class="card s5"><div class="hd"><h3>Rent calendar · next 30 days</h3></div>${dueStrip(act)}</div>
  <div class="card s8"><div class="hd"><h3>Rent in vs expenses out, by month</h3><span class="sp"></span><span class="legend" style="color:var(--mut)"><span><i style="background:var(--teal)"></i>Rent</span><span><i style="background:var(--lime)"></i>Retainers</span><span><i style="background:var(--org)"></i>Expenses</span><span><i style="background:var(--blue);height:3px"></i>Net</span></span></div><div class="fig" id="chMonths"></div></div>
  <div class="card s4"><div class="hd"><h3>Who owes, by how late</h3></div>${ageBars(act)}<hr style="border:0;border-top:1px solid var(--line);margin:14px 0">
  <h3 style="margin-bottom:8px">Rent paid in the last 30 days by</h3>${methBars()}</div>
  <div class="card s6"><div class="hd"><h3>${esc(blocksL().map((b) => b.name).join(' vs '))} · last 30 days</h3><span class="sp"></span><a class="btn sm" href="#blocks">Block books</a></div>${blockCompare(BB)}</div>
  <div class="card s6"><div class="hd"><h3>Where the money went · last 6 months</h3></div><div class="fig" id="chDonut" style="min-height:220px"></div><div id="dLeg" class="legend" style="color:var(--ink2);margin-top:12px;font-size:12.5px"></div></div>
  <div class="card s6"><div class="hd"><h3>Biggest arrears</h3><span class="sp"></span><a class="btn sm" href="#credit">Credit & arrears</a></div>${top.length ? `<div class="list">${top.slice(0, 5).map((a) => `<div class="it"><span class="dot st-${a.st}">${esc(a.t.house)}</span><div style="flex:1"><b>${esc(a.t.name)}</b><div class="mut" style="font-size:13px">${a.lbl}</div></div><b class="num">${money(a.owed)}</b><a class="btn sm wa" href="${esc(waLink(a.t.phone, remindText(a, a.dd < 0 ? 'over' : 'today')))}" target="_blank" rel="noopener" data-rem="${a.t.id}">${ic('wa')}</a></div>`).join('')}</div>` : '<div class="empty">Nobody owes rent.</div>'}</div>
  <div class="card s6"><div class="hd"><h3>Latest entries</h3></div><div class="list">${recent.map((r) => r.t === 'pay' ? `<div class="it"><span class="dot" style="background:var(--teal)">${ic('rcpt')}</span><div style="flex:1"><b>${esc((tenantById(r.p.tenant) || {}).name || '')} · ${esc(r.p.house)}</b><div class="mut" style="font-size:13px">Receipt ${r.p.no} · ${fd(r.p.date)} · ${esc(METH[r.p.method].n)} · by ${esc(userName(r.p.by))}</div></div><b class="num" style="color:var(--good)">+${short(r.p.amount)}</b></div>` : `<div class="it"><span class="dot" style="background:${catOf(r.e.cat).c}">${ic(catOf(r.e.cat).ic)}</span><div style="flex:1"><b>${esc(r.e.desc || r.e.cat)}</b><div class="mut" style="font-size:13px">${esc(bname(r.e.block))} · ${fd(r.e.date)} · by ${esc(userName(r.e.by))}</div></div><b class="num" style="color:var(--bad)">−${short(r.e.amount)}</b></div>`).join('')}</div></div>
  <div class="card s12"><div class="hd"><h3>The estate</h3><span class="mut">Your photos · add more in a later version</span></div><div class="photos">${PHOTOS.map((p) => `<div style="background-image:url(${p})"></div>`).join('')}</div></div></div>`;
}
function ageBars(act) {
  const B = [['Due today / soon', (a) => a.dd >= 0 && a.owed > 0, 'var(--warn)'], ['1–30 days', (a) => a.dd < 0 && a.dd >= -30, 'var(--part)'], ['31–60 days', (a) => a.dd < -30 && a.dd >= -60, 'var(--bad)'], ['Over 60 days', (a) => a.dd < -60, '#7f1d1d']];
  const vals = B.map((b) => sum(act.filter((a) => a.owed > 0 && b[1](a)), (a) => a.owed)); const mx = Math.max(1, ...vals);
  return B.map((b, i) => `<div class="hbar"><span>${b[0]}</span><span class="tr"><b style="width:${vals[i] / mx * 100}%;background:${b[2]}"></b></span><b class="num">${short(vals[i])}</b></div>`).join('');
}
function methBars() {
  const F = addDays(TODAY(), -29); const ps = S.payments.filter((p) => !p.void && p.date >= F); const t = sum(ps, (p) => p.amount) || 1;
  return Object.keys(METH).map((m) => { const v = sum(ps.filter((p) => p.method === m), (p) => p.amount); return `<div class="hbar"><span>${METH[m].n}</span><span class="tr"><b style="width:${v / t * 100}%;background:var(--${m})"></b></span><b class="num">${short(v)}</b></div>`; }).join('');
}
function blockCompare(BB) {
  const rows = [['Rent collected', 'rent'], ['Expenses (incl. share of shared)', 'exp'], ['Management fee ' + S.settings.fee + '%', 'fee'], ['Net to owners', 'net'], ['Arrears owed', 'owed']];
  const mx = Math.max(1, ...rows.map((r) => Math.max(...BB.map((x) => Math.abs(x.k[r[1]])))));
  return `<div class="row" style="gap:10px;margin-bottom:6px">${BB.map((x) => `<span class="chip" style="background:${bcol(x.b)};color:#fff">${esc(bname(x.b))} · ${x.k.occ}/${x.k.units} let</span>`).join('')}</div>` +
    rows.map((r) => `<div style="margin:10px 0 4px;font-size:13px;font-weight:600">${r[0]}</div>` + BB.map((x) => `<div class="hbar" style="margin:3px 0;grid-template-columns:28px minmax(0,1fr) auto"><b style="color:${bcol(x.b)}">${esc(x.b)}</b><span class="tr"><b style="width:${Math.abs(x.k[r[1]]) / mx * 100}%;background:${bcol(x.b)}"></b></span><b class="num">${short(x.k[r[1]])}</b></div>`).join('')).join('');
}

/* ---- rent till ---- */
function vRentTill() {
  const sel = tillSel && houseTenant(tillSel) ? acct(houseTenant(tillSel)) : null;
  const blk = (b) => `<div class="blk"><h3><span class="chip" style="background:${bcol(b)};color:#fff">${esc(bname(b))}</span></h3><div class="houses">${S.houses.filter((h) => h.block === b).map((h) => { const a = houseInfo(h);
    return `<button class="house st-${a ? a.st : 'vac'}${tillSel === h.id ? ' on' : ''}" data-house="${h.id}">${ic('home', 'roof')}<b>${h.id}</b><span class="nm">${a ? esc(a.t.name) : 'Vacant'}</span><span class="nm" style="opacity:.85;font-weight:500">${a ? esc(a.lbl) : esc(h.type)}</span><span class="am num">${a ? (a.owed ? 'Owes ' + short(a.owed) : a.credit ? 'Ahead ' + short(a.credit) : 'Paid') : short(h.rent) + '/mo'}</span></button>`; }).join('')}</div></div>`;
  const amt = +tillAmt || 0; const kind = tillKindFor(sel); const fm = sel ? tillMonths(sel, amt, kind) : null;
  let preview = '';
  if (sel && amt > 0) {
    const t = sel.t; const r = kind === 'ret' ? amt : kind === 'rent' ? 0 : Math.min(amt, sel.retOut); const rent = amt - r; const paid = sel.rentPaid + rent; const full = Math.floor(paid / t.rent); const until = addMonths(t.moveIn, full); const part = paid - full * t.rent; const bal = sel.charged - paid;
    preview = `<div class="split">${kind === 'ret' ? `<div class="tinfo" style="background:rgba(219,39,119,.12);margin-bottom:8px"><b>Retainer:</b> all ${money(amt)} is kept as the retainer (refundable at move-out). Rent is not changed: ${t.name.split(' ')[0]} still ${sel.owed ? 'owes ' + money(Math.max(0, sel.bal)) + ' rent' : 'is paid until ' + fd(sel.paidUntil)}.</div>` : r ? `<div class="tinfo" style="background:rgba(132,204,22,.15);margin-bottom:8px"><b>Retainer first:</b> ${money(r)} is kept as the retainer. The rest, ${money(rent)}, pays rent${rent ? ' for ' + (rent / t.rent).toFixed(rent % t.rent ? 1 : 0) + ' month' + (rent === t.rent ? '' : 's') : ''}.</div>` : ''}
    ${kind === 'ret' ? '' : `<div class="ln" style="display:flex;justify-content:space-between"><span>Rent will be paid until</span><b>${fd(until)}</b></div>${part ? `<div style="display:flex;justify-content:space-between"><span>Part paid toward next month</span><b class="num">${money(part)}</b></div>` : ''}
    <div style="display:flex;justify-content:space-between"><span>${bal > 0 ? 'Still owing after this' : bal < 0 ? 'Credit (paid ahead)' : 'Balance'}</span><b class="num" style="color:${bal > 0 ? 'var(--bad)' : 'var(--good)'}">${bal ? money(Math.abs(bal)) : 'Nil'}</b></div>${until > TODAY() ? `<div class="mut" style="font-size:12.5px;margin-top:4px">WhatsApp reminder goes out ${S.settings.remindBefore} days before ${fd(until)}.</div>` : ''}`}</div>`;
  }
  const qa = sel ? [...new Set((kind === 'ret' ? [sel.retOut, sel.t.rent] : [sel.owed, sel.nextAmt, sel.t.rent, sel.t.rent * 2, sel.t.rent * 3]).filter((x) => x > 0))].slice(0, 5) : [];
  return `<div class="tbanner"><div class="bgp" style="background-image:url(${PHOTOS[1]})"></div><h1 style="color:#fff">Rent till</h1><p>Tap a house, choose <b>Rent</b> or <b>Retainer</b>, type what the tenant paid (full or part), the month it is for and the date it was paid, pick cash, mobile money, bank or POS / card, save. The e-receipt goes on WhatsApp${CAN_PRINT ? ' and prints on the POS printer' : ''}.</p><div class="row" style="margin-top:12px"><button class="btn sm l" id="dayRep">${ic('rcpt')}Today's till report</button><button class="btn sm" id="phoneBtn" style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.3)">${ic('momo')}Use on a phone</button><a class="btn sm" href="#records" style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.3)">${ic('edit')}Edit or correct a payment</a></div></div>
  <div class="till"><div>${blocksL().map((b) => blk(b.id)).join('')}<p class="mut" style="font-size:13px">Colours: green paid up · yellow due soon · orange part paid · red overdue · grey vacant. A vacant house: add a tenant in Houses &amp; tenants.</p></div>
  <div class="pad">${sel ? `<div class="row" style="justify-content:space-between"><div><h2>${esc(sel.t.house)} · ${esc(sel.t.name)}</h2><span class="chip c-${sel.st === 'vac' ? 'vac' : sel.st}">${esc(sel.lbl)}</span></div><button class="btn sm" data-stmt="${sel.t.id}">Statement</button></div>
  <div class="tinfo" style="margin-top:10px"><div class="ln"><span>Monthly rent</span><b class="num">${money(sel.t.rent)}</b></div><div class="ln"><span>Paid until</span><b>${fd(sel.paidUntil)}</b></div>${sel.retOut ? `<div class="ln"><span>Retainer still to pay</span><b class="num" style="color:var(--bad)">${money(sel.retOut)}</b></div>` : `<div class="ln"><span>Retainer held</span><b class="num">${money(sel.retHeld)}</b></div>`}<div class="ln"><span>${sel.owed ? 'Owes now' : 'Credit'}</span><b class="num" style="color:${sel.owed ? 'var(--bad)' : 'var(--good)'}">${money(sel.owed || sel.credit)}</b></div></div>
  <label class="lbl" style="margin-top:12px">What is this money for?</label>
  <div class="paykind">${[['rent', 'Rent', 'home', 'pays months of rent'], ['ret', 'Retainer', 'shield', 'refundable deposit'], ['auto', 'Rent + retainer', 'split', 'retainer first, rest rent']].map(([k, n, icn, sub]) => `<button data-kind="${k}" class="pk-${k}${kind === k ? ' on' : ''}">${ic(icn)}<b>${n}</b><small>${sub}</small></button>`).join('')}</div>` : `<h2>Choose a house</h2><p class="mut">Tap a house on the left to start.</p>`}
  <div class="amt" id="amt">${amt ? nf(amt) : '0'}</div>
  ${qa.length ? `<div class="quick">${qa.map((v) => `<button data-q="${v}">${short(v)}</button>`).join('')}</div>` : ''}
  <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '000', 0, '⌫'].map((k) => `<button data-k="${k}">${k}</button>`).join('')}</div>
  <div class="meth m4">${TILLM.map((m) => `<button data-m="${m}" class="${tillMeth === m ? 'on' : ''}">${ic(METH[m].ic)}${METH[m].n}</button>`).join('')}</div>
  <div class="g2"><div class="fld"><label class="lbl" for="tDate">${ic('clock', 'i lblic')}Date paid (the day the money came)</label><input type="date" id="tDate" value="${tillDate || TODAY()}" max="${addDays(TODAY(), 1)}"></div><div class="fld"><label class="lbl" for="tRef">${tillMeth === 'cash' ? 'Note (optional)' : tillMeth === 'momo' ? 'Mobile money transaction ID' : tillMeth === 'pos' ? 'POS approval code / slip no.' : 'Bank slip / reference'}</label><input id="tRef" autocomplete="off" value="${esc(tillRef)}"></div></div>
  ${sel && kind !== 'ret' ? `<div class="formonth"><div class="fmh">${ic('clock')}<b>Month paid for</b><span class="sp"></span>${tillFor ? '<button class="btn sm" id="tForAuto">Auto</button>' : '<span class="chip c-teal">filled in for you</span>'}</div><div class="g2"><div class="fld"><label class="lbl" for="tFrom">From month</label><input type="month" id="tFrom" value="${fm.from}"></div><div class="fld"><label class="lbl" for="tTo">To month</label><input type="month" id="tTo" value="${fm.to}"></div></div><div class="mut" style="font-size:12.5px">${amt > 0 ? `This payment is for <b>${esc(forLabel(fm.from, fm.to))}</b>.` : 'Type the amount: the months fill in by themselves.'}${fm.from !== fm.auto ? ` The account always clears the oldest unpaid month first (${esc(ymLong(fm.auto))}).` : ''}</div></div>` : ''}
  ${preview}<button class="btn p w" id="tSave" ${sel && amt > 0 ? '' : 'disabled style="opacity:.5"'}>${ic('rcpt')}Save ${kind === 'ret' ? 'retainer' : 'payment'} and make e-receipt</button></div></div>`;
}
/* the month(s) a rent payment is for: starts at the oldest unpaid month; the director can change it */
function tillKindFor(sel) { if (tillKind) return tillKind; return sel && sel.retOut > 0 ? 'auto' : 'rent'; }
function firstUnpaidMonth(a) { return ym(a.paidUntil); }
function monthsCovered(a, amt, kind) {
  const r = kind === 'ret' ? amt : kind === 'rent' ? 0 : Math.min(amt, a.retOut); const rent = amt - r; const from = firstUnpaidMonth(a);
  const n = Math.max(1, Math.ceil((a.partial + rent) / (a.t.rent || 1) - 1e-9)); return { from, to: ym(addMonths(from + '-01', n - 1)), auto: from };
}
function tillMonths(a, amt, kind) { const m = monthsCovered(a, amt, kind); return tillFor ? { from: tillFor.from || m.from, to: tillFor.to || tillFor.from || m.to, auto: m.auto } : m; }
function savePayment() {
  const t = houseTenant(tillSel); const amt = +tillAmt; if (!t || !(amt > 0)) return;
  const date = $('#tDate').value || TODAY(); const ref = $('#tRef').value.trim(); const a0 = acct(t); const kind = tillKindFor(a0);
  if (date > addDays(TODAY(), 1)) { toast('The date paid cannot be in the future.'); return; }
  if (ref && S.payments.some((p) => !p.void && p.ref && p.ref === ref && p.method === tillMeth)) { toast('That reference is already recorded. Check before saving twice.'); return; }
  const fm = tillMonths(a0, amt, kind); if (kind !== 'ret' && fm.to < fm.from) { toast('"To month" is before "From month".'); return; }
  S.seq.rcpt++; const p = { id: uid(), no: S.seq.rcpt, tenant: t.id, house: t.house, date, amount: amt, method: tillMeth, ref: tillMeth === 'cash' ? '' : ref, note: tillMeth === 'cash' ? ref : '', by: ME.id, ts: Date.now() };
  if (kind !== 'auto') p.kind = kind; if (kind !== 'ret') { p.forFrom = fm.from; p.forTo = fm.to; }
  S.payments.push(p);
  const a = acct(t); notify(`${ME.name} received ${money(amt)} ${kind === 'ret' ? 'retainer ' : ''}from ${t.house} (${t.name}) by ${METH[tillMeth].n}${p.forFrom ? ' for ' + forLabel(p.forFrom, p.forTo) : ''}, paid ${fd(date)}. ${a.owed ? 'Still owes ' + money(a.owed) + '.' : 'Paid until ' + fd(a.paidUntil) + '.'}`, 'pay');
  if (S.reminders[t.id]) delete S.reminders[t.id];
  save('core', 'pay', 'misc'); tillAmt = ''; tillKind = null; tillFor = null; tillRef = ''; tillDate = ''; rerender(); showReceipt(p.id); if (S.settings.autoPrint && CAN_PRINT) posPrint(receiptPos(p.id));
}

/* ---- receipts ---- */
function receiptData(pid) {
  const p = S.payments.find((x) => x.id === pid); const t = tenantById(p.tenant); const all = acct(t); const part = all.parts[p.id] || { ret: 0, rent: p.amount };
  // state right after this payment
  const before = S.payments.filter((x) => x.tenant === t.id && !x.void && (x.date + x.no) <= (p.date + p.no));
  const paidRent = sum(before, (x) => (all.parts[x.id] || { rent: x.amount }).rent); const full = Math.floor(paidRent / t.rent); const until = addMonths(t.moveIn, full);
  const bal = periods(t, p.date) * t.rent - paidRent; const retOut = t.retainer - sum(before, (x) => (all.parts[x.id] || { ret: 0 }).ret);
  return { p, t, part, until, bal, retOut: Math.max(0, retOut), partial: paidRent - full * t.rent, forTxt: forLabel(p.forFrom, p.forTo) };
}
function receiptText(pid) {
  const r = receiptData(pid), s = S.settings;
  return `*${s.name.toUpperCase()}*\n_E-receipt No. ${r.p.no}_\n\nDate: ${fd(r.p.date)}\nTenant: ${r.t.name}\nHouse: ${r.t.house} (${BNAME[blockOf(r.t.house)]})\n\n*Amount paid: ${money(r.p.amount)}*\nPaid by: ${METH[r.p.method].n}${r.p.ref ? ' · ref ' + r.p.ref : ''}\n${r.forTxt ? `Rent for: *${r.forTxt}*\n` : ''}${r.part.ret ? `• Retainer (held, refundable): ${money(r.part.ret)}\n` : ''}• Rent: ${money(r.part.rent)}\n\nRent paid until: *${fd(r.until)}*\n${r.bal > 0 ? `Balance owing: *${money(r.bal + Math.max(0, r.retOut))}*` : r.bal < 0 ? `Credit (paid ahead): ${money(-r.bal)}` : 'Balance: Nil'}${r.retOut > 0 ? `\nRetainer still to pay: ${money(r.retOut)}` : ''}\n\nReceived by: ${userName(r.p.by)}\n${s.receiptNote}\nFeedback or complaints: reply here any time.\n— ${s.company}`;
}
function receiptSVG(pid) {
  const r = receiptData(pid), s = S.settings; const W = 720; let y = 0; const L = [];
  const line = (k, v, o = {}) => { L.push(`<text x="48" y="${y}" font-size="${o.fs || 22}" fill="#566d72">${esc(k)}</text><text x="${W - 48}" y="${y}" text-anchor="end" font-size="${o.fs || 22}" font-weight="${o.b ? 800 : 600}" fill="${o.c || '#0b1d22'}">${esc(v)}</text>`); y += o.gap || 40; };
  y = 300; line('Date', fd(r.p.date)); line('Tenant', r.t.name); line('House', r.t.house + ' · ' + BNAME[blockOf(r.t.house)]); line('Paid by', METH[r.p.method].n + (r.p.ref ? ' · ' + r.p.ref : '')); if (r.forTxt) line('Rent for', r.forTxt, { b: true, c: '#0f766e' });
  y += 10; L.push(`<line x1="48" x2="${W - 48}" y1="${y - 30}" y2="${y - 30}" stroke="#dbe5e3" stroke-width="2"/>`);
  if (r.part.ret) line('Retainer (held, refundable)', money(r.part.ret)); line('Rent', money(r.part.rent));
  y += 6; L.push(`<rect x="36" y="${y - 34}" width="${W - 72}" height="62" rx="14" fill="#0f766e"/><text x="56" y="${y + 6}" font-size="24" fill="#d9f99d" font-weight="700">Amount paid</text><text x="${W - 56}" y="${y + 8}" text-anchor="end" font-size="32" fill="#fff" font-weight="800">${esc(money(r.p.amount))}</text>`); y += 70;
  line('Rent paid until', fd(r.until), { b: true });
  line(r.bal > 0 ? 'Balance owing' : r.bal < 0 ? 'Credit (paid ahead)' : 'Balance', r.bal ? money(Math.abs(r.bal) + (r.bal > 0 ? Math.max(0, r.retOut) : 0)) : 'Nil', { b: true, c: r.bal > 0 ? '#dc2626' : '#16a34a' });
  if (r.retOut > 0) line('Retainer still to pay', money(r.retOut), { c: '#dc2626' });
  line('Received by', userName(r.p.by));
  const H = y + 120;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Poppins, Arial, sans-serif"><rect width="${W}" height="${H}" fill="#fff"/>
  <rect width="${W}" height="210" fill="#062b2e"/><rect y="204" width="${W}" height="8" fill="#84cc16"/><rect x="${W - 190}" y="204" width="190" height="8" fill="#f2701d"/>
  <g transform="translate(48 44) scale(1.6)">${logo(64).replace(/<svg[^>]*>|<\/svg>/g, '')}</g><text x="170" y="96" font-size="36" font-weight="800" fill="#fff">${esc(s.name)}</text><text x="170" y="130" font-size="19" fill="#9fd8cf">${esc(s.company)} · ${esc(s.office)}</text>
  <text x="48" y="178" font-size="20" fill="#bef264" font-weight="700">E-RECEIPT No. ${r.p.no}</text><text x="${W - 48}" y="178" text-anchor="end" font-size="18" fill="#cdeee7">${r.p.kind === 'ret' ? 'Retainer payment' : r.part.ret ? 'Retainer + rent' : r.bal > 0 ? 'Part payment' : 'Rent payment'}</text>
  ${L.join('')}<text x="${W / 2}" y="${H - 64}" text-anchor="middle" font-size="19" fill="#0f766e" font-weight="700">${esc(s.receiptNote)}</text><text x="${W / 2}" y="${H - 34}" text-anchor="middle" font-size="15" fill="#7b8f93">Feedback or complaints: WhatsApp ${esc(s.office)}</text></svg>`;
}
function svgToPng(svg) {
  return new Promise((res, rej) => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = img.width * 1.5; c.height = img.height * 1.5; const x = c.getContext('2d'); x.scale(1.5, 1.5); x.drawImage(img, 0, 0); c.toBlob((b) => (b ? res(b) : rej()), 'image/png'); }; img.onerror = rej; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
}
async function download(filename, blob) {
  try { const d = window.claude && window.claude.use ? await window.claude.use('downloads') : null; if (d) { await d.save({ filename, data: blob }); toast('Saved ' + filename); return; } } catch (e) { if (e && e.code) { toast('Download was not saved.'); return; } }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); a.remove(); toast('Downloading ' + filename); } catch (e) { toast('Downloads are not available here.'); }
}
function showReceipt(pid) {
  const r = receiptData(pid); const svg = receiptSVG(pid); const txt = receiptText(pid);
  modal(`<div class="hd"><h2>E-receipt ${r.p.no}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  <div class="rcpt"><img alt="Receipt ${r.p.no}" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}"></div>
  <div class="row" style="margin-top:14px"><a class="btn wa" href="${esc(waLink(r.t.phone, txt))}" target="_blank" rel="noopener">${ic('wa')}Send to ${esc(r.t.name.split(' ')[0])} on WhatsApp</a>${CAN_PRINT ? `<button class="btn o" id="rPrint">${ic('rcpt')}Print on POS printer</button>` : ''}<button class="btn" id="rDl">${ic('dl')}Download picture</button></div>
  <p class="mut" style="font-size:13px;margin-bottom:0">WhatsApp opens with the receipt written out for ${esc(phoneDigits(r.t.phone))}. To send the picture as well, download it and attach it in the same chat.${CAN_PRINT ? ' Print on POS printer prints a slip for the tenant.' : ' To print, open the downloaded picture and print it.'}</p>
  <details style="margin-top:10px"><summary>See the WhatsApp message</summary><div class="wapre" style="margin-top:8px">${esc(txt)}</div></details>
  <div class="row" style="margin-top:12px">${isCare() ? '' : `<button class="btn sm" data-editpay="${r.p.id}">${ic('edit')}Edit this payment</button>`}${ME.role === 'director' ? `<button class="btn sm d" id="rVoid">Cancel this receipt</button>` : ''}</div>`, 'wide');
  const pr = $('#rPrint'); if (pr) pr.onclick = () => posPrint(receiptPos(pid));
  $('#rDl').onclick = async () => { try { download(`receipt-${r.p.no}-${r.t.house}.png`, await svgToPng(svg)); } catch (e) { toast('Could not make the picture in this browser.'); } };
  const v = $('#rVoid'); if (v) v.onclick = () => ask(`Cancel receipt ${r.p.no} (${money(r.p.amount)})? It stays in the history marked cancelled.`, 'Cancel receipt', () => { r.p.void = true; r.p.voidBy = ME.id; notify(`${ME.name} cancelled receipt ${r.p.no} (${money(r.p.amount)}, ${r.t.house}).`, 'warn'); save('pay', 'misc'); closeModal(); rerender(); });
}

/* ---- POS printer (58 or 80 mm thermal), till report, phones ---- */
function posPrint(html) {
  const w = +S.settings.posPaper === 58 ? 58 : 80; const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
  const d = f.contentDocument; d.open(); d.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Receipt</title><style>@page{size:${w}mm auto;margin:2mm}*{box-sizing:border-box}body{font:${w === 58 ? 11 : 12.5}px/1.35 'Courier New',Courier,monospace;width:${w - 4}mm;margin:0;color:#000}.c{text-align:center}.b{font-weight:700}.big{font-size:1.45em;font-weight:700}.ln{display:flex;justify-content:space-between;gap:6px}.ln span:last-child{text-align:right;white-space:nowrap}hr{border:0;border-top:1px dashed #000;margin:5px 0}svg{width:${w === 58 ? 26 : 32}mm;height:auto}</style></head><body>${html}</body></html>`); d.close();
  setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { toast('Printing is not available in this browser.'); } setTimeout(() => f.remove(), 60000); }, 350);
}
const pl = (k, v, b) => `<div class="ln${b ? ' b' : ''}"><span>${esc(k)}</span><span>${esc(v)}</span></div>`;
function receiptPos(pid) {
  const r = receiptData(pid), s = S.settings;
  return `<div class="c b big">${esc(s.name)}</div><div class="c">${esc(s.company)}</div><div class="c">Tel/WhatsApp ${esc(s.office)}</div><hr><div class="c b">E-RECEIPT No. ${r.p.no}</div><div class="c">${fd(r.p.date)} ${new Date(r.p.ts || Date.now()).toTimeString().slice(0, 5)}</div><hr>
  ${pl('Tenant', r.t.name)}${pl('House', r.t.house + ' · ' + BNAME[blockOf(r.t.house)])}${pl('Paid by', METH[r.p.method].n)}${r.p.ref ? pl('Ref', r.p.ref) : ''}${r.forTxt ? pl('Rent for', r.forTxt, 1) : ''}<hr>
  ${r.part.ret ? pl('Retainer (held)', nf(r.part.ret)) : ''}${pl('Rent', nf(r.part.rent))}<hr><div class="ln big"><span>PAID</span><span>${esc(cur())} ${nf(r.p.amount)}</span></div><hr>
  ${pl('Rent paid until', fd(r.until), 1)}${pl(r.bal > 0 ? 'Balance owing' : r.bal < 0 ? 'Credit (ahead)' : 'Balance', r.bal ? nf(Math.abs(r.bal) + (r.bal > 0 ? Math.max(0, r.retOut) : 0)) : 'Nil', 1)}${r.retOut > 0 ? pl('Retainer to pay', nf(r.retOut)) : ''}${pl('Served by', userName(r.p.by))}<hr>
  <div class="c">${esc(s.receiptNote)}</div>${window.LCQR ? `<div class="c" style="margin-top:4px">${window.LCQR.svg(waLink(s.office, s.name + ' feedback, House ' + r.t.house + ': '), 120).replace(/#0b1f4b/g, '#000')}</div><div class="c">Scan for feedback or complaints</div>` : ''}<div class="c" style="margin-top:6px">*** Thank you ***</div>`;
}
function dayReport(date) {
  date = date || TODAY(); const ps = S.payments.filter((p) => !p.void && p.date === date), es = S.expenses.filter((e) => !e.void && e.date === date), bk = S.transfers.filter((x) => !x.void && x.date === date && x.to === 'bank');
  const byM = Object.keys(METH).map((m) => [METH[m].n, sum(ps.filter((p) => p.method === m), (p) => p.amount)]); const users = [...new Set(ps.map((p) => p.by))];
  const cashIn = sum(ps.filter((p) => p.method === 'cash'), (p) => p.amount), cashOut = sum(es.filter((e) => e.from === 'cash'), (e) => e.amount), banked = sum(bk.filter((x) => x.from === 'cash'), (x) => x.amount);
  const tot = sum(ps, (p) => p.amount);
  const txt = `*${S.settings.name}* · Till report ${fd(date)}\n\n*Rent received: ${money(tot)}* (${ps.length} receipt${ps.length === 1 ? '' : 's'})\n` + byM.filter((x) => x[1]).map((x) => `• ${x[0]}: ${money(x[1])}`).join('\n') + `\n\nExpenses paid: ${money(sum(es, (e) => e.amount))}\nCash in ${money(cashIn)} − cash expenses ${money(cashOut)} − banked ${money(banked)} = *${money(cashIn - cashOut - banked)}*\nCash at hand now: ${money(accBal('cash'))}\n\n` + ps.map((p) => `${p.no} ${p.house} ${METH[p.method].n} ${nf(p.amount)} (${userName(p.by)})`).join('\n');
  const pos = `<div class="c b big">${esc(S.settings.name)}</div><div class="c b">TILL REPORT</div><div class="c">${fd(date)} · printed ${new Date().toTimeString().slice(0, 5)}</div><hr>${ps.map((p) => pl(p.no + ' ' + p.house + ' ' + METH[p.method].n.split(' ')[0], nf(p.amount))).join('') || '<div class="c">No rent received</div>'}<hr>${byM.map((x) => pl(x[0], nf(x[1]))).join('')}<div class="ln big"><span>TOTAL</span><span>${nf(tot)}</span></div><hr>${es.map((e) => pl(e.cat.slice(0, 18) + ' ' + (e.block === 'S' ? 'Sh' : e.block), '-' + nf(e.amount))).join('')}${pl('Expenses', '-' + nf(sum(es, (e) => e.amount)), 1)}<hr>${pl('Cash in', nf(cashIn))}${pl('Cash expenses', '-' + nf(cashOut))}${pl('Banked', '-' + nf(banked))}${pl('Cash to hand over', nf(cashIn - cashOut - banked), 1)}${pl('Cash at hand now', nf(accBal('cash')))}<hr>${users.map((u) => pl(userName(u), nf(sum(ps.filter((p) => p.by === u), (p) => p.amount)))).join('')}<div class="c" style="margin-top:8px">Signature ..................</div>`;
  modal(`<div class="hd"><h2>Till report</h2><span class="sp"></span><input type="date" id="drDate" value="${date}" style="width:auto"><button class="x" data-close>${ic('x')}</button></div>
  <div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr));margin:0 0 12px">${kpi('k1', 'Rent received', money(tot), ps.length + ' receipts', 'cash')}${kpi('k2', 'Expenses paid', money(sum(es, (e) => e.amount)), es.length + ' entries', 'exp')}${kpi('k3', 'Cash to hand over', money(cashIn - cashOut - banked), 'cash in − cash expenses − banked', 'check')}</div>
  ${byM.map((x) => `<div class="hbar"><span>${x[0]}</span><span class="tr"><b style="width:${tot ? x[1] / tot * 100 : 0}%;background:var(--${Object.keys(METH).find((m) => METH[m].n === x[0])})"></b></span><b class="num">${short(x[1])}</b></div>`).join('')}
  <div class="scroll" style="margin-top:10px"><table class="stack"><thead><tr><th>Receipt</th><th>House</th><th>Paid by</th><th>By</th><th class="r">Amount</th></tr></thead><tbody>${ps.map((p) => `<tr><td>${p.no}</td><td>${esc(p.house)}</td><td>${METH[p.method].n}</td><td>${esc(userName(p.by))}</td><td class="r num">${nf(p.amount)}</td></tr>`).join('') || '<tr><td colspan="5" class="mut">No rent received on this day.</td></tr>'}</tbody></table></div>
  <div class="row" style="margin-top:14px">${CAN_PRINT ? `<button class="btn o" id="drPrint">${ic('rcpt')}Print on POS printer</button>` : ''}${S.settings.directors.map((d) => `<a class="btn wa" target="_blank" rel="noopener" href="${esc(waLink(d.wa, txt))}">${ic('wa')}${esc(d.name)}</a>`).join('')}</div>`, 'wide');
  $('#drDate').onchange = (e) => dayReport(e.target.value); const b = $('#drPrint'); if (b) b.onclick = () => posPrint(pos);
}
function phoneSetup() {
  const urls = MODE === 'server' ? [...new Set([location.origin + '/'].concat(INFO.lan || []))].filter((u) => !/localhost|127\.0\.0\.1/.test(u) || (INFO.lan || []).length === 0) : [];
  modal(`<div class="hd"><h2>Use the till on a phone</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  ${urls.length ? `<p>Scan with the phone camera (the phone must be on the office WiFi${/pythonanywhere|https:/.test(location.origin) ? ', or anywhere with internet' : ''}):</p><div class="row" style="justify-content:center;gap:18px">${urls.map((u) => `<div style="text-align:center"><div class="qr">${window.LCQR.svg(u + '#rent-till', 190)}</div><div class="num" style="font-size:13px;font-weight:600;margin-top:6px">${esc(u)}</div></div>`).join('')}</div>`
    : `<p>Open this same page on the phone: from the Share menu copy the link and open it in the Claude app or the phone's browser, and log in with your PIN. In the office version (the Windows install or PythonAnywhere) this window shows a QR code to scan.</p>`}
  <ol style="font-size:14.5px;padding-left:20px"><li>Log in with your name and PIN.</li><li>Browser menu (⋮ or Share) → <b>Add to Home screen</b>. The S &amp; N icon opens straight into the till, full screen. It signs out by itself after ${S.settings.idleMin || 10} minutes without use.</li><li>Bottom bar: Rent, Expense, Reminders, Credit. The big keypad and Save button stay in reach of your thumb.</li>
  <li><b>POS printer</b>: a Bluetooth or USB thermal printer (58 or 80 mm, set in Setup). On Android install a print service such as RawBT or the printer maker's app, then "Print on POS printer" sends the receipt to it.</li><li><b>POS / card</b> payments: take the card on your POS machine as usual, then choose POS / card in the till and type the approval code from the POS slip.</li></ol>`, 'wide');
}

/* ---- expense till ---- */
function vExpTill() {
  const T = TODAY(); const amt = +tillAmt || 0; const M = ym(T);
  const recent = S.expenses.filter((e) => !e.void).sort((a, b) => b.date.localeCompare(a.date) || b.ts - a.ts).slice(0, 8);
  const tot = (b) => sum(S.expenses.filter((e) => !e.void && e.block === b && ym(e.date) === M), (e) => e.amount);
  return `<div class="tbanner"><div class="bgp" style="background-image:url(${PHOTOS[2]})"></div><h1 style="color:#fff">Expense till</h1><p>Each block keeps its own books. Pick the block (or Shared, split between the blocks by number of houses), the kind of expense, the amount and where the money came from.</p></div>
  <div class="till"><div><div class="card" style="margin-bottom:16px"><label class="lbl">Which block pays?</label><div class="seg segwrap">${blockIds().concat('S').map((b) => `<button data-b="${b}" class="${expSel.block === b ? 'on' : ''}"${expSel.block === b ? ` style="background:${bcol(b)};color:#fff"` : ''}>${esc(bname(b))}</button>`).join('')}</div>
  <div class="row" style="margin-top:10px;font-size:13px">${blockIds().concat('S').map((b) => `<span class="chip" style="background:${bcol(b)};color:#fff">${b === 'S' ? 'Shared' : esc(b)} this month ${short(tot(b))}</span>`).join('')}</div></div>
  <div class="cats">${CATS.map((c) => `<button class="cat${expSel.cat === c.k ? ' on' : ''}" data-cat="${esc(c.k)}" style="background:${c.c}">${ic(c.ic)}${esc(c.k)}</button>`).join('')}</div>
  <div class="card" style="margin-top:16px"><div class="hd"><h3>Latest expenses</h3></div><div class="scroll"><table class="stack"><thead><tr><th>Date</th><th>Block</th><th>Expense</th><th>From</th><th class="r">Amount</th><th></th></tr></thead><tbody>${recent.map((e) => `<tr><td>${fdShort(e.date)}</td><td><span class="chip" style="background:${bcol(e.block)};color:#fff">${esc(bshort(e.block))}</span></td><td>${esc(e.cat)}<div class="mut" style="font-size:12.5px">${esc(e.desc)}</div></td><td>${ACC[e.from]}</td><td class="r num">${nf(e.amount)}</td><td><div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn sm" data-editexp="${e.id}">${ic('edit')}Edit</button>${ME.role === 'director' ? `<button class="btn sm d" data-voidexp="${e.id}">Cancel</button>` : ''}</div></td></tr>`).join('')}</tbody></table></div><div class="row" style="margin-top:10px"><a class="btn sm" href="#records" data-rectab="exp">${ic('edit')}All expenses · edit or correct</a></div></div></div>
  <div class="pad"><h2>${esc(expSel.cat)}</h2><span class="chip" style="background:${bcol(expSel.block)};color:#fff;margin-top:6px">${esc(bname(expSel.block))}</span>
  <div class="amt" id="amt">${amt ? nf(amt) : '0'}</div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '000', 0, '⌫'].map((k) => `<button data-k="${k}">${k}</button>`).join('')}</div>
  <label class="lbl" style="margin-top:12px">Paid from</label><div class="meth">${Object.keys(ACC).map((m) => `<button data-from="${m}" data-m="${m}" class="${expSel.from === m ? 'on' : ''}">${ic(METH[m].ic)}${m === 'cash' ? 'Cash at hand' : m === 'momo' ? 'Mobile money' : 'Bank'}<span class="num" style="font-weight:500;font-size:11.5px">${short(accBal(m))}</span></button>`).join('')}</div>
  <div class="fld"><label class="lbl" for="eDesc">What was it for?</label><input id="eDesc" placeholder="e.g. Plumber fixed A3 kitchen sink"></div>
  <div class="g2"><div class="fld"><label class="lbl" for="eDate">Date</label><input type="date" id="eDate" value="${T}"></div><div class="fld"><label class="lbl" for="eRef">Receipt / invoice no.</label><input id="eRef"></div></div>
  ${amt > accBal(expSel.from) ? `<p class="err">That is more than the ${ACC[expSel.from].toLowerCase()} balance (${money(accBal(expSel.from))}).</p>` : ''}
  <button class="btn o w" id="eSave" ${amt > 0 ? '' : 'disabled style="opacity:.5"'}>${ic('check')}Save expense</button></div></div>`;
}
function saveExpense() {
  const amt = +tillAmt; if (!(amt > 0)) return;
  const e = { id: uid(), date: $('#eDate').value || TODAY(), block: expSel.block, cat: expSel.cat, desc: $('#eDesc').value.trim(), amount: amt, from: expSel.from, ref: $('#eRef').value.trim(), by: ME.id, ts: Date.now() };
  S.expenses.push(e); if (amt >= +S.settings.expAlert || ME.role !== 'director') notify(`${ME.name} recorded an expense: ${e.cat}${e.desc ? ' (' + e.desc + ')' : ''}, ${money(amt)} for ${BNAME[e.block]}, paid from ${ACC[e.from].toLowerCase()}.`, 'exp');
  save('exp', 'misc'); tillAmt = ''; toast('Expense saved: ' + money(amt)); rerender();
}

/* ---- tenants ---- */
function vTenants() {
  const more = (t) => `<details class="mnu"><summary class="btn sm">More</summary><div><button data-stmt="${t.id}">${ic('rcpt')}Statement</button><button data-edit="${t.id}">${ic('ten')}Edit details</button><button data-agfor="${t.id}">${ic('doc')}Agreement</button><button data-photos="${t.id}">${ic('cam')}Condition photos</button><button data-notice="${t.id}">${ic('out')}${t.notice ? 'Change notice' : 'Gives notice'}</button><button data-planfor="${t.id}">${ic('split')}Split rent</button><button data-cv="${t.id}">${ic('cv')}Trust CV</button><button data-out="${t.id}">${ic('back')}Move out</button></div></details>`;
  const pend = S.tenants.filter((t) => t.status === 'active' && t.pending);
  return `<div class="row" style="margin-bottom:14px"><h1 style="flex:1">Houses &amp; tenants</h1>${isCare() ? '' : `<button class="btn p" data-addblock="1">${ic('blockadd')}Add a block</button>`}<button class="btn" data-go="agreements">${ic('doc')}Agreements</button><button class="btn wa" id="bulkBtn">${ic('wa')}Notice to all tenants</button></div>
  ${pend.length ? `<div class="card attn" style="margin-bottom:16px"><div class="hd"><h3>Confirm the details of ${plural(pend.length, 'tenant')}</h3></div><p class="mut" style="margin-top:-6px;font-size:13.5px">These tenants came from your list without a rent amount or move-in date. Until you confirm them they get no reminders and no rent is counted.</p><div class="row">${pend.map((t) => `<button class="btn sm p" data-edit="${t.id}">${esc(t.house)} · ${esc(t.name)}</button>`).join('')}</div></div>` : ''}
  ${blockIds().map((b) => `<div class="card" style="margin-bottom:16px;border-top:6px solid ${bcol(b)}"><div class="hd"><h2><span class="chip" style="background:${bcol(b)};color:#fff;font-size:14px">${esc(bname(b))}</span></h2><span class="mut" style="font-size:13px">${plural(S.houses.filter((h) => h.block === b).length, 'house')}</span><span class="sp"></span><button class="btn sm p" data-addhouse="${b}">${ic('plus')}Add a house</button><button class="btn sm" data-editblock="${b}">${ic('edit')}Block details</button></div>${S.houses.some((h) => h.block === b) ? '' : '<div class="empty" style="padding:18px">No houses in this block yet. Tap <b>Add a house</b>.</div>'}<div class="scroll"><table class="stack"><thead><tr><th>House</th><th>Tenant</th><th>Moved in</th><th class="r">Rent</th><th class="r">Retainer held</th><th>Paid until</th><th class="r">Owes / credit</th><th>Status</th><th></th></tr></thead><tbody>
  ${S.houses.filter((h) => h.block === b).map((h) => { const a = houseInfo(h); const ag = a && S.agreements.find((x) => x.tenant === a.t.id); return a ? `<tr><td><b>${h.id}</b> <button class="lnk" data-edithouse="${h.id}" title="Edit house">${ic('edit')}</button><div class="mut" style="font-size:12px">${esc(h.type)}</div></td><td><b>${esc(a.t.name)}</b><div class="mut" style="font-size:12.5px">${esc(a.t.phone)}${ag ? ` · <span class="chip ${agrStat[ag.status][1]}" style="font-size:10.5px;padding:1px 7px">${agrStat[ag.status][0]}</span>` : ''}</div></td><td>${a.t.pending ? '<span class="mut">to confirm</span>' : fd(a.t.moveIn)}</td><td class="r num">${nf(a.t.rent)}${a.t.pending ? '<div class="mut" style="font-size:11px">to confirm</div>' : ''}</td><td class="r num">${nf(a.retHeld)}${a.retOut ? `<div style="color:var(--bad);font-size:12px">${nf(a.retOut)} to pay</div>` : ''}</td><td>${a.t.pending ? '—' : fd(a.paidUntil)}</td><td class="r num" style="color:${a.owed ? 'var(--bad)' : 'var(--good)'};font-weight:700">${a.owed ? nf(a.owed) : a.credit ? '+' + nf(a.credit) : '0'}</td><td><span class="chip c-${a.st}">${esc(a.lbl)}</span>${a.t.notice ? `<div><span class="chip c-warn" style="margin-top:4px">Leaving ${fdShort(a.t.notice.moveOut)}</span></div>` : ''}</td><td><div class="row" style="gap:6px;flex-wrap:nowrap">${a.t.pending ? `<button class="btn sm p" data-edit="${a.t.id}">Confirm</button>` : `<button class="btn sm" data-stmt="${a.t.id}">Statement</button>`}${more(a.t)}</div></td></tr>`
    : `<tr><td><b>${h.id}</b> <button class="lnk" data-edithouse="${h.id}" title="Edit house">${ic('edit')}</button><div class="mut" style="font-size:12px">${esc(h.type)}</div></td><td colspan="6" class="mut">Vacant · ${money(h.rent)} a month</td><td><span class="chip c-vac">Vacant</span></td><td><div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn sm p" data-agnew="${h.id}">${ic('doc')}New tenant + agreement</button><button class="btn sm" data-new="${h.id}">Tenant only</button></div></td></tr>`; }).join('')}</tbody></table></div></div>`).join('')}
  <div class="card"><div class="hd"><h3>Past tenants</h3></div>${S.tenants.filter((t) => t.status === 'left').length ? `<div class="scroll"><table class="stack"><thead><tr><th>House</th><th>Tenant</th><th>Stayed</th><th>Left the house</th><th>Retainer</th><th></th></tr></thead><tbody>${S.tenants.filter((t) => t.status === 'left').map((t) => `<tr><td>${esc(t.house)}</td><td>${esc(t.name)}</td><td>${fd(t.moveIn)} – ${fd(t.moveOut)}</td><td>${esc(t.cond || '—')}</td><td>${esc(t.outNote || '')}</td><td><div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn sm" data-stmt="${t.id}">Statement</button><button class="btn sm p" data-cv="${t.id}">${ic('cv')}Trust CV</button></div></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No past tenants yet.</div>'}</div>`;
}
function tenantForm(t, houseId) {
  const isNew = !t; const h = S.houses.find((x) => x.id === (t ? t.house : houseId));
  modal(`<div class="hd"><h2>${isNew ? 'New tenant for ' + h.id : (t.pending ? 'Confirm ' : 'Edit ') + esc(t.name)}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  ${t && t.pending ? '<div class="tinfo" style="background:rgba(167,139,250,.16);margin-bottom:12px">Check the <b>monthly rent</b> and the <b>move-in date</b>, then save. From then on rent is counted from the move-in date and reminders start.</div>' : ''}
  <form id="tf"><div class="fld"><label class="lbl" for="fn">Full name</label><input id="fn" required value="${esc(t ? t.name : '')}"></div>
  <div class="g2"><div class="fld"><label class="lbl" for="fp">WhatsApp number</label><input id="fp" inputmode="tel" required value="${esc(t ? t.phone : '')}" placeholder="0772 123456"></div><div class="fld"><label class="lbl" for="fid">National ID (optional)</label><input id="fid" value="${esc(t ? t.idNo || '' : '')}"></div></div>
  <div class="g2"><div class="fld"><label class="lbl" for="fr">Monthly rent (${cur()})</label><input id="fr" inputmode="numeric" required value="${t ? t.rent : h.rent}"></div><div class="fld"><label class="lbl" for="fm">Move-in date</label><input id="fm" type="date" required value="${t ? t.moveIn : TODAY()}"></div></div>
  <div class="fld"><label class="lbl" for="fret">Retainer (kept from the first payment)</label><input id="fret" inputmode="numeric" value="${t ? t.retainer : h.rent * S.settings.retMonths}"><p class="mut" style="font-size:12.5px;margin:6px 0 0">Example: rent 100,000 and the tenant pays 300,000 on the first visit → 100,000 is kept as the retainer, 200,000 pays 2 months. The reminder goes out ${S.settings.remindBefore} days before those 2 months end.</p></div>
  <div class="g2"><div class="fld"><label class="lbl" for="fem">Email (optional, for email reminders)</label><input id="fem" type="email" value="${esc(t ? t.email || '' : '')}"></div><div class="fld"><label class="lbl" for="fnote">Notes</label><input id="fnote" value="${esc(t ? t.note || '' : '')}"></div></div>
  <div class="g2"><div class="fld"><label class="lbl" for="fkn">Next of kin</label><input id="fkn" value="${esc(t ? t.nokName || '' : '')}"></div><div class="fld"><label class="lbl" for="fkp">Next of kin phone</label><input id="fkp" inputmode="tel" value="${esc(t ? t.nokPhone || '' : '')}"></div></div>
  <div class="row"><button class="btn p" type="submit">${isNew ? 'Add tenant' : t.pending ? 'Confirm and start counting rent' : 'Save changes'}</button></div></form>`);
  $('#tf').onsubmit = (e) => { e.preventDefault(); const v = { name: $('#fn').value.trim(), phone: $('#fp').value.trim(), idNo: $('#fid').value.trim(), rent: +$('#fr').value.replace(/\D/g, ''), moveIn: $('#fm').value, retainer: +$('#fret').value.replace(/\D/g, '') || 0, note: $('#fnote').value.trim(), email: $('#fem').value.trim(), nokName: $('#fkn').value.trim(), nokPhone: $('#fkp').value.trim() };
    if (!v.name || !v.rent || !v.moveIn) return;
    if (isNew) { const nt = Object.assign({ id: uid(), house: h.id, status: 'active' }, v); S.tenants.push(nt); notify(`${ME.name} added a new tenant: ${v.name} in ${h.id}.`, 'ten'); tillSel = h.id; save('core', 'misc');
      modal(`<div class="hd"><h2>${esc(v.name)} added to ${h.id}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div><p>Next steps:</p><div class="sendgrid"><button class="btn p w" data-agfor="${nt.id}">${ic('doc')}Make the tenancy agreement (PDF)</button><button class="btn w" data-pay="${h.id}">${ic('till')}Take the first payment</button><button class="btn w" data-photos="${nt.id}">${ic('cam')}Take move-in photos</button></div>`); rerender(); }
    else { const wasP = t.pending; Object.assign(t, v); delete t.pending; if (wasP) notify(`${ME.name} confirmed ${t.house} (${t.name}): rent ${money(t.rent)} from ${fd(t.moveIn)}.`, 'ten'); save('core', 'misc'); closeModal(); rerender(); } };
}
function moveOut(t) {
  const a = acct(t); const refund = a.retHeld - a.owed;
  modal(`<div class="hd"><h2>Move out ${esc(t.name)} (${esc(t.house)})</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  <div class="tinfo"><div class="ln"><span>Retainer held</span><b class="num">${money(a.retHeld)}</b></div><div class="ln"><span>Rent owed</span><b class="num">${money(a.owed)}</b></div><div class="ln"><span>${refund >= 0 ? 'Refund to tenant' : 'Tenant still owes'}</span><b class="num">${money(Math.abs(refund))}</b></div></div>
  <div class="g2" style="margin-top:12px"><div class="fld"><label class="lbl" for="mo">Move-out date</label><input type="date" id="mo" value="${TODAY()}"></div><div class="fld"><label class="lbl" for="mded">Deductions for damage (${cur()})</label><input id="mded" inputmode="numeric" value="0"></div></div>
  <div class="g2"><div class="fld"><label class="lbl" for="mfrom">Pay the refund from</label><select id="mfrom">${Object.keys(ACC).map((k) => `<option value="${k}">${ACC[k]}</option>`).join('')}</select></div><div class="fld"><label class="lbl" for="mcond">How the house was left</label><select id="mcond">${CONDS.map((c) => `<option>${c}</option>`).join('')}</select></div></div>
  <p class="mut" style="font-size:13px">Tip: take move-out photos first (Houses &amp; tenants → More → Condition photos) to compare with move-in.</p>
  <button class="btn o" id="moGo">Confirm move out</button>`);
  $('#moGo').onclick = () => { const ded = +$('#mded').value.replace(/\D/g, '') || 0; const r = Math.max(0, refund - ded); t.status = 'left'; t.moveOut = $('#mo').value; t.cond = $('#mcond').value; t.refund = r; t.ded = ded; delete t.notice; t.outNote = `Retainer ${nf(a.retHeld)}, refunded ${nf(r)}${ded ? ', deducted ' + nf(ded) : ''}`;
    if (r > 0) S.expenses.push({ id: uid(), date: t.moveOut, block: blockOf(t.house), cat: 'Retainer refund', desc: 'Retainer refund ' + t.name + ' (' + t.house + ')', amount: r, from: $('#mfrom').value, ref: '', by: ME.id, ts: Date.now() });
    notify(`${ME.name} moved out ${t.name} from ${t.house}. ${t.outNote}.`, 'ten'); save('core', 'exp', 'misc'); closeModal(); rerender();
    const k = trustStats(t); if (k.tot) modal(`<div class="hd"><h2>${esc(t.name)} has moved out</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div><div class="cvhead"><span class="grade big" style="background:${k.grade[2]}">${k.grade[0]}</span><div><b>${esc(k.grade[1])}</b><div class="mut">Paid on time ${k.on} of ${k.tot} rent months.</div></div></div><p>Give ${esc(t.name.split(' ')[0])} a <b>Tenant Trust CV</b> for the next landlord?</p><div class="row"><button class="btn p" data-cv="${t.id}">${ic('cv')}Make Trust CV</button><button class="btn" data-close>Not now</button></div>`); };
}
function statement(t) {
  const a = acct(t); const ev = [];
  for (let i = 0; i < a.n; i++) ev.push({ d: addMonths(t.moveIn, i), k: 'Rent for ' + fdShort(addMonths(t.moveIn, i)) + ' – ' + fdShort(addDays(addMonths(t.moveIn, i + 1), -1)), dr: t.rent, cr: 0 });
  a.ps.forEach((p) => { const pr = a.parts[p.id]; if (pr.ret) ev.push({ d: p.date, k: 'Retainer kept from receipt ' + p.no, dr: 0, cr: 0, ret: pr.ret }); ev.push({ d: p.date, k: (p.kind === 'ret' ? 'Retainer payment' : 'Payment') + ', receipt ' + p.no + ' (' + METH[p.method].n + ')' + (p.forFrom && p.kind !== 'ret' ? ' · for ' + forLabel(p.forFrom, p.forTo) : ''), dr: 0, cr: pr.rent, pid: p.id }); });
  ev.sort((x, y) => x.d.localeCompare(y.d) || (x.dr ? -1 : 1)); let run = 0;
  const rows = ev.map((e) => { run += e.dr - e.cr; return `<tr><td>${fd(e.d)}</td><td>${esc(e.k)}${e.ret ? ` <span class="chip c-teal">${nf(e.ret)} held</span>` : ''}</td><td class="r num">${e.dr ? nf(e.dr) : ''}</td><td class="r num">${e.cr ? nf(e.cr) : ''}</td><td class="r num" style="font-weight:700;color:${run > 0 ? 'var(--bad)' : 'var(--good)'}">${nf(run)}</td><td>${e.pid ? `<div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn sm" data-rcpt="${e.pid}">Receipt</button>${isCare() ? '' : `<button class="btn sm" data-editpay="${e.pid}" title="Edit">${ic('edit')}</button>`}</div>` : ''}</td></tr>`; }).join('');
  const txt = `*${S.settings.name}* · Statement\n${t.name} · House ${t.house}\n\nMonths charged: ${a.n} × ${money(t.rent)} = ${money(a.charged)}\nRent paid: ${money(a.rentPaid)}\nRetainer held: ${money(a.retHeld)}${a.retOut ? ' (still to pay ' + money(a.retOut) + ')' : ''}\nPaid until: *${fd(a.paidUntil)}*\n${a.owed ? '*Amount owing: ' + money(a.owed) + '*' : a.credit ? 'Credit (paid ahead): ' + money(a.credit) : 'Balance: Nil'}\n\n— ${S.settings.company}`;
  modal(`<div class="hd"><div><h2>${esc(t.name)} · ${esc(t.house)}</h2><span class="chip c-${a.st}">${esc(a.lbl)}</span></div><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  <div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr));margin:0 0 14px">${kpi('k1', 'Paid until', fd(a.paidUntil), a.partial ? 'plus ' + money(a.partial) + ' part' : '', 'clock')}${kpi(a.owed ? 'k5' : 'k3', a.owed ? 'Owes' : 'Credit', money(a.owed || a.credit), a.n + ' months charged', 'credit')}${kpi('k8', 'Retainer held', money(a.retHeld), a.retOut ? money(a.retOut) + ' still to pay' : 'refundable at move-out', 'shield')}</div>
  <div class="scroll"><table class="stack"><thead><tr><th>Date</th><th>Item</th><th class="r">Charged</th><th class="r">Paid</th><th class="r">Balance</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
  <div class="row" style="margin-top:14px"><a class="btn wa" href="${esc(waLink(t.phone, txt))}" target="_blank" rel="noopener">${ic('wa')}Send statement on WhatsApp</a>${t.status === 'active' ? `<button class="btn p" data-pay="${t.house}">${ic('till')}Receive payment</button><button class="btn" data-promise="${t.id}">Promise to pay</button>` : ''}</div>`, 'wide');
}

/* ---- credit & arrears ---- */
function vCredit() {
  const act = tenantsActive().map((t) => acct(t)); const owe = act.filter((a) => a.owed > 0).sort((x, y) => x.dd - y.dd); const ahead = act.filter((a) => a.credit > 0 && !a.owed).sort((x, y) => y.credit - x.credit);
  const tot = sum(owe, (a) => a.owed); const partial = owe.filter((a) => a.partial > 0); const retOut = sum(act, (a) => a.retOut); const brk = act.filter((a) => a.t.promise && a.t.promise.date < TODAY() && a.owed > 0);
  return `<h1 style="margin-bottom:14px">Credit &amp; arrears</h1><div class="kpis">${kpi('k5', 'Total arrears', money(tot), owe.length + ' tenants owe', 'alert')}${kpi('k2', 'Part-paid this month', partial.length + ' tenant' + (partial.length === 1 ? '' : 's'), money(sum(partial, (a) => a.partial)) + ' received toward next month', 'credit')}${kpi('k3', 'Paid ahead (credit)', money(sum(ahead, (a) => a.credit)), ahead.length + ' tenants', 'check')}${kpi('k6', 'Promises broken', String(brk.length), retOut ? 'retainers unpaid ' + money(retOut) : 'all retainers paid', 'clock')}</div>
  <div class="grid"><div class="card s8"><div class="hd"><h3>Tenants who owe</h3><span class="sp"></span><a class="btn sm wa" href="#reminders">${ic('wa')}Reminder queue</a></div>${owe.length ? `<div class="scroll"><table class="stack"><thead><tr><th>House</th><th>Tenant</th><th>Due since</th><th class="r">Part paid</th><th class="r">Owes</th><th>Promise</th><th></th></tr></thead><tbody>${owe.map((a) => `<tr><td><span class="chip st-${a.st}" style="color:#fff">${esc(a.t.house)}</span></td><td><b>${esc(a.t.name)}</b><div class="mut" style="font-size:12.5px">${esc(a.lbl)}</div></td><td>${fd(a.paidUntil)}</td><td class="r num">${a.partial ? nf(a.partial) : '—'}</td><td class="r num" style="font-weight:800;color:var(--bad)">${nf(a.owed)}</td><td>${a.t.promise ? `<span class="chip ${a.t.promise.date < TODAY() ? 'c-bad' : 'c-teal'}">${fdShort(a.t.promise.date)} · ${short(a.t.promise.amount)}</span>` : '<span class="mut">—</span>'}</td><td><div class="row" style="gap:6px;flex-wrap:nowrap"><a class="btn sm wa" target="_blank" rel="noopener" href="${esc(waLink(a.t.phone, remindText(a, a.dd < 0 ? 'over' : 'today')))}" data-rem="${a.t.id}">${ic('wa')}</a><button class="btn sm p" data-pay="${a.t.house}">Pay</button><button class="btn sm" data-promise="${a.t.id}">Promise</button><button class="btn sm" data-stmt="${a.t.id}">Statement</button></div></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Nobody owes rent. Well done.</div>'}</div>
  <div class="card s4"><div class="hd"><h3>Ageing</h3></div>${ageBars(act)}<hr style="border:0;border-top:1px solid var(--line);margin:14px 0"><h3 style="margin-bottom:8px">Paid ahead</h3>${ahead.length ? ahead.map((a) => `<div class="hbar"><span>${esc(a.t.house)} ${esc(a.t.name.split(' ')[0])}</span><span class="tr"><b style="width:${Math.min(100, a.credit / a.t.rent / 4 * 100)}%;background:var(--good)"></b></span><b class="num">${short(a.credit)}</b></div>`).join('') : '<p class="mut">Nobody is paid ahead.</p>'}
  <p class="mut" style="font-size:13px">How it works: every month from the move-in date adds one month's rent. Payments clear the retainer first (first visit), then rent. Any amount is accepted, so part payments simply lower what is owed.</p></div></div>`;
}
function promiseForm(t) {
  const a = acct(t);
  modal(`<div class="hd"><h2>Promise to pay · ${esc(t.house)}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div><p>${esc(t.name)} owes <b>${money(a.owed)}</b>.</p>
  <div class="g2"><div class="fld"><label class="lbl" for="pdt">Will pay on</label><input type="date" id="pdt" value="${t.promise ? t.promise.date : addDays(TODAY(), 7)}"></div><div class="fld"><label class="lbl" for="pam">Amount</label><input id="pam" inputmode="numeric" value="${t.promise ? t.promise.amount : a.owed}"></div></div>
  <div class="fld"><label class="lbl" for="pnt">Note</label><input id="pnt" value="${esc(t.promise ? t.promise.note : '')}" placeholder="e.g. Salary comes on the 5th"></div><div class="row"><button class="btn p" id="pSave">Save promise</button>${t.promise ? '<button class="btn d" id="pDel">Clear promise</button>' : ''}</div>`);
  $('#pSave').onclick = () => { t.promise = { date: $('#pdt').value, amount: +$('#pam').value.replace(/\D/g, '') || a.owed, note: $('#pnt').value.trim(), by: ME.id }; notify(`${t.house} (${t.name}) promised to pay ${money(t.promise.amount)} on ${fd(t.promise.date)}.`, 'pay'); save('core', 'misc'); closeModal(); rerender(); };
  const d = $('#pDel'); if (d) d.onclick = () => { delete t.promise; save('core'); closeModal(); rerender(); };
}

/* ---- reminders ---- */
function vRem() {
  const q = queue(); const lab = { over: ['Overdue', 'c-bad'], today: ['Due today', 'c-warn'], soon: ['Due soon', 'c-teal'] }; const s = S.settings;
  const dirTxt = `*${s.name}* · Rent summary ${fd(TODAY())}\n\n` + (q.length ? q.map((x) => `• ${x.t.house} ${x.t.name}: ${lab[x.kind][0].toLowerCase()} (${fd(x.a.paidUntil)})${x.a.owed ? ', owes ' + money(x.a.owed) : ''}`).join('\n') : 'Nobody is due or overdue today.') + `\n\nTotal arrears: ${money(sum(tenantsActive().map((t) => acct(t)), (a) => a.owed))}\nCash at hand ${money(accBal('cash'))} · Bank ${money(accBal('bank'))}`;
  return `<div class="tbanner"><div class="bgp" style="background-image:url(${PHOTOS[0]})"></div><h1 style="color:#fff">WhatsApp reminders</h1><p>The list builds itself every day from each tenant's paid-until date: ${s.remindBefore} days before, on the day, and every ${s.repeatEvery} days while overdue. Tap Send: WhatsApp opens with the message ready.</p></div>
  <div class="grid"><div class="card s8"><div class="hd"><h3>Today's queue · ${q.filter((x) => !x.sent).length} to send</h3><span class="sp"></span>${q.filter((x) => !x.sent).length ? `<button class="btn wa" id="sendAll">${ic('wa')}Send all, one by one</button>` : ''}</div>
  ${q.length ? `<div class="list">${q.map((x) => `<div class="it"><span class="dot st-${x.a.st}">${esc(x.t.house)}</span><div style="flex:1"><b>${esc(x.t.name)}</b> <span class="chip ${lab[x.kind][1]}">${lab[x.kind][0]}</span><div class="mut" style="font-size:13px">Due ${fd(x.a.paidUntil)} · ${x.a.owed ? 'owes ' + money(x.a.owed) : 'next ' + money(x.a.nextAmt)}${S.reminders[x.t.id] ? ' · last reminded ' + fd(S.reminders[x.t.id].last) + ' (' + S.reminders[x.t.id].count + '×)' : ''}</div></div>${x.sent ? `<span class="chip c-good">${ic('check')}Sent today</span>` : `<a class="btn sm wa" target="_blank" rel="noopener" href="${esc(waLink(x.t.phone, remindText(x.a, x.kind)))}" data-rem="${x.t.id}" data-kind="${x.kind}">${ic('wa')}Send</a>`}<button class="btn sm" data-preview="${x.t.id}" data-kind="${x.kind}">See message</button>${x.t.email ? `<a class="btn sm" href="mailto:${esc(x.t.email)}?subject=${encodeURIComponent(S.settings.name + ' rent reminder · House ' + x.t.house)}&body=${encodeURIComponent(remindText(x.a, x.kind).replace(/\*/g, ''))}" title="Email">${ic('mail')}</a>` : ''}</div>`).join('')}</div>` : '<div class="empty">No reminders are due today. The next ones appear automatically.</div>'}</div>
  <div class="card s4"><div class="hd"><h3>Tell the directors</h3></div><p class="mut" style="font-size:13.5px;margin-top:0">A daily summary of who is due and who owes, for each director.</p>${s.directors.map((d) => `<a class="btn wa w" style="margin-bottom:8px" target="_blank" rel="noopener" href="${esc(waLink(d.wa, dirTxt))}">${ic('wa')}${esc(d.name)}</a>`).join('')}<details><summary>See the summary</summary><div class="wapre" style="margin-top:8px">${esc(dirTxt)}</div></details>
  <hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><h3>Email reminders</h3><p class="mut" style="font-size:13.5px">Tenants with an email address get an email button. ${MODE === 'server' && INFO && INFO.smtp ? 'Email is set up on the server: send all due reminders by email in one go.' : 'To email all due tenants in one go, a director adds the email settings (SN_SMTP_…) to the server: see the README.'}</p>${MODE === 'server' && INFO && INFO.smtp ? `<button class="btn w" id="mailAll">${ic('mail')}Email all due tenants (${q.filter((x) => x.t.email).length})</button>` : ''}
  <hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><h3>Fully automatic WhatsApp</h3><p class="mut" style="font-size:13.5px">This page prepares every message and opens WhatsApp for one tap. Sending with no tap at all needs a WhatsApp Business API account (Meta) or an SMS gateway; the messages here are ready for that step.</p></div></div>`;
}
function markReminded(id, kind) { const r = S.reminders[id] || { count: 0 }; r.last = TODAY(); r.lastKind = kind || r.lastKind; r.count = (r.count || 0) + 1; r.by = ME.id; S.reminders[id] = r; save('misc'); setTimeout(rerender, 400); }
function sendAll() {
  const q = queue().filter((x) => !x.sent); let i = 0;
  const step = () => { if (i >= q.length) { closeModal(); toast('All reminders sent.'); rerender(); return; } const x = q[i];
    modal(`<div class="hd"><h2>Reminder ${i + 1} of ${q.length}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div><p><b>${esc(x.t.house)} · ${esc(x.t.name)}</b> · ${esc(phoneDigits(x.t.phone))}</p><div class="wapre">${esc(remindText(x.a, x.kind))}</div>
    <div class="row" style="margin-top:14px"><a class="btn wa" id="saNext" target="_blank" rel="noopener" href="${esc(waLink(x.t.phone, remindText(x.a, x.kind)))}">${ic('wa')}Send and go to next</a><button class="btn" id="saSkip">Skip</button></div>`);
    $('#saNext').onclick = () => { const r = S.reminders[x.t.id] || { count: 0 }; r.last = TODAY(); r.lastKind = x.kind; r.count++; r.by = ME.id; S.reminders[x.t.id] = r; save('misc'); i++; setTimeout(step, 300); };
    $('#saSkip').onclick = () => { i++; step(); }; };
  step();
}
function bulkNotice() {
  const act = tenantsActive();
  modal(`<div class="hd"><h2>Notice to all tenants</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  <div class="fld"><label class="lbl" for="bm">Message</label><textarea id="bm" rows="5">Dear tenant, water will be off on Saturday from 9am to 1pm for tank cleaning. Sorry for the inconvenience. — ${esc(S.settings.company)}</textarea></div>
  <div class="fld"><label class="lbl" for="bw">Send to</label><select id="bw"><option value="all">All ${act.length} tenants</option>${blocksL().map((b) => `<option value="${esc(b.id)}">${esc(b.name)}</option>`).join('')}<option value="owe">Only tenants who owe</option></select></div><div id="blist" class="list"></div>`);
  const draw = () => { const w = $('#bw').value; const m = $('#bm').value; const ls = act.filter((t) => w === 'all' || (w === 'owe' ? acct(t).owed > 0 : blockOf(t.house) === w));
    $('#blist').innerHTML = ls.map((t) => `<div class="it"><b style="flex:1">${esc(t.house)} · ${esc(t.name)}</b><a class="btn sm wa" target="_blank" rel="noopener" href="${esc(waLink(t.phone, m))}">${ic('wa')}Send</a></div>`).join(''); };
  $('#bw').onchange = draw; $('#bm').oninput = draw; draw();
}

/* ---- cash & bank ---- */
function vCash() {
  const c = accBal('cash'), m = accBal('momo'), b = accBal('bank'); const T = TODAY(); const M = ym(T);
  const mv = []; S.payments.filter((p) => !p.void).forEach((p) => mv.push({ d: p.date, k: 'Rent ' + p.house + ' · receipt ' + p.no + (p.method === 'plan' ? ' · split-rent funder' : ''), acc: p.acc || METH[p.method].acc, v: p.amount }));
  S.expenses.filter((e) => !e.void).forEach((e) => mv.push({ d: e.date, k: e.cat + ' · ' + bname(e.block) + (e.desc ? ' · ' + e.desc : ''), acc: e.from, v: -e.amount }));
  S.transfers.filter((x) => !x.void).forEach((x) => { if (x.to === 'owners') { mv.push({ d: x.date, k: 'Paid out to the owners' + (x.slip ? ' · ' + x.slip : ''), acc: x.from, v: -x.amount }); return; } mv.push({ d: x.date, k: 'Banked ' + (x.slip ? '· slip ' + x.slip : ''), acc: x.from, v: -x.amount }); mv.push({ d: x.date, k: 'Deposit from ' + ACC[x.from].toLowerCase() + (x.slip ? ' · slip ' + x.slip : ''), acc: x.to, v: x.amount }); });
  mv.sort((a, b2) => b2.d.localeCompare(a.d));
  const mIn = sum(S.payments.filter((p) => !p.void && ym(p.date) === M), (p) => p.amount), mOut = sum(S.expenses.filter((e) => !e.void && ym(e.date) === M), (e) => e.amount), mBank = sum(S.transfers.filter((x) => !x.void && x.to === 'bank' && ym(x.date) === M), (x) => x.amount), mOwn = sum(S.transfers.filter((x) => !x.void && x.to === 'owners' && x.date > addDays(T, -365)), (x) => x.amount);
  return `<h1 style="margin-bottom:14px">Cash at hand, mobile money and bank</h1>
  <div class="kpis">${kpi('k3', 'Cash at hand', money(c), c >= S.settings.bankAlert ? 'Time to bank: over ' + short(S.settings.bankAlert) : 'with the office', 'cash')}${kpi('k7', 'Mobile money', money(m), 'on the business line', 'momo')}${kpi('k4', 'Cash at bank', money(b), 'after deposits and bank spending', 'bank')}${kpi('k1', 'Available cash', money(c + m + b), 'at hand + mobile money + bank', 'check')}</div>
  <div class="grid"><div class="card s5"><div class="hd"><h3>Bank money (move to bank)</h3></div>
  <div class="g2"><div class="fld"><label class="lbl" for="bf">From</label><select id="bf"><option value="cash">Cash at hand (${short(c)})</option><option value="momo">Mobile money (${short(m)})</option></select></div><div class="fld"><label class="lbl" for="ba">Amount</label><input id="ba" inputmode="numeric" placeholder="0"></div></div>
  <div class="g2"><div class="fld"><label class="lbl" for="bs">Deposit slip no.</label><input id="bs"></div><div class="fld"><label class="lbl" for="bd">Date</label><input type="date" id="bd" value="${T}"></div></div><button class="btn p w" id="bGo">${ic('bank')}Record banking</button>
  ${ME.role === 'director' ? `<hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><h3 style="margin-bottom:10px">Pay out to the owners (from the bank)</h3><div class="g2"><div class="fld"><label class="lbl" for="oa">Amount</label><input id="oa" inputmode="numeric" placeholder="0"></div><div class="fld"><label class="lbl" for="on">Note</label><input id="on" placeholder="e.g. November payout"></div></div><button class="btn w" id="oGo">Record payout</button><p class="mut" style="font-size:12.5px">Paid to owners in the last 12 months: ${money(mOwn)}</p>` : ''}
  <hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><h3 style="margin-bottom:10px">This month's flow</h3>
  ${[['Money in (rent and retainers)', mIn, 'var(--good)'], ['Expenses paid', mOut, 'var(--org)'], ['Moved to the bank', mBank, 'var(--blue)']].map((r) => `<div class="hbar"><span>${r[0]}</span><span class="tr"><b style="width:${r[1] / Math.max(1, mIn, mOut, mBank) * 100}%;background:${r[2]}"></b></span><b class="num">${short(r[1])}</b></div>`).join('')}
  ${ME.role === 'director' ? `<details style="margin-top:14px"><summary>Starting balances</summary><div class="g2" style="margin-top:10px">${Object.keys(ACC).map((k) => `<div class="fld"><label class="lbl" for="op${k}">${ACC[k]}</label><input id="op${k}" inputmode="numeric" value="${S.opening[k]}"></div>`).join('')}</div><button class="btn sm" id="opSave">Save starting balances</button></details>` : ''}</div>
  <div class="card s7"><div class="hd"><h3>Money movements</h3><span class="sp"></span><div class="tabs" style="margin:0" id="accTabs">${['all', 'cash', 'momo', 'bank'].map((k, i) => `<button data-acc="${k}" class="${i ? '' : 'on'}">${k === 'all' ? 'All' : ACC[k]}</button>`).join('')}</div></div>
  <div class="scroll" style="max-height:560px;overflow-y:auto"><table class="stack"><thead><tr><th>Date</th><th>What</th><th>Account</th><th class="r">Amount</th></tr></thead><tbody id="mvb">${mv.slice(0, 300).map((x) => `<tr data-a="${x.acc}"><td>${fdShort(x.d)}</td><td>${esc(x.k)}</td><td>${ACC[x.acc]}</td><td class="r num" style="font-weight:700;color:${x.v > 0 ? 'var(--good)' : 'var(--bad)'}">${x.v > 0 ? '+' : '−'}${nf(Math.abs(x.v))}</td></tr>`).join('')}</tbody></table></div></div></div>`;
}

/* ---- block books ---- */
let bookMonth = null;
function vBlocks() {
  const T = TODAY(); const months = monthSeries(12).map((x) => x.k).reverse(); bookMonth = bookMonth || (+T.slice(8) <= 10 ? months[1] : months[0]);
  const from = bookMonth === 'all' ? null : bookMonth + '-01', to = bookMonth === 'all' ? null : addDays(addMonths(bookMonth + '-01', 1), -1);
  const card = (b) => { const k = blockBook(b, from, to); const cats = Object.entries(k.byCat).sort((x, y) => y[1] - x[1]); const mx = Math.max(1, ...cats.map((c) => c[1]));
    const txt = `*${S.settings.name}* · ${BNAME[b]} owner statement\n${bookMonth === 'all' ? 'All time' : ymLabel(bookMonth)}\n\nRent collected: ${money(k.rent)}\nExpenses (incl. share of shared): ${money(k.exp)}\nManagement fee ${S.settings.fee}%: ${money(k.fee)}\n*Net to owners: ${money(k.net)}*\n\nRetainers held: ${money(k.retHeld)}\nArrears now: ${money(k.owed)}\nOccupancy: ${k.occ}/${k.units}\n— ${S.settings.company}`;
    return `<div class="card s6" style="border-top:6px solid ${bcol(b)}"><div class="hd"><h2 style="color:${bcol(b)}">${esc(bname(b))}</h2><span class="chip c-teal">${k.occ}/${k.units} let</span><span class="sp"></span>${S.settings.directors.map((d) => `<a class="btn sm wa" target="_blank" rel="noopener" href="${esc(waLink(d.wa, txt))}">${ic('wa')}${esc(d.name.replace('Director ', ''))}</a>`).join('')}</div>
    <table><tbody><tr><td>Rent collected</td><td class="r num" style="color:var(--good);font-weight:700">${nf(k.rent)}</td></tr><tr><td>Expenses for this block</td><td class="r num">${neg(sum(k.direct, (e) => e.amount))}</td></tr><tr><td>Share of shared expenses (${k.nb}/${k.nall})</td><td class="r num">${neg(sum(k.shared, (e) => e.amount) * k.nb / k.nall)}</td></tr><tr><td>Management fee ${S.settings.fee}% (${esc(S.settings.company)})</td><td class="r num">${neg(k.fee)}</td></tr>
    <tr><td><b>Net to owners</b></td><td class="r num" style="font-size:20px;font-weight:800;color:${k.net >= 0 ? 'var(--teal)' : 'var(--bad)'}">${money(k.net)}</td></tr><tr><td class="mut">Retainers received (held, not income)</td><td class="r num mut">${nf(k.ret)}</td></tr><tr><td class="mut">Arrears owed now</td><td class="r num mut">${nf(k.owed)}</td></tr></tbody></table>
    <h3 style="margin:16px 0 6px">Expenses by kind</h3>${cats.length ? cats.map(([c, v]) => `<div class="hbar"><span>${esc(c)}</span><span class="tr"><b style="width:${v / mx * 100}%;background:${catOf(c).c}"></b></span><b class="num">${short(v)}</b></div>`).join('') : '<p class="mut">No expenses in this period.</p>'}</div>`; };
  return `<div class="row" style="margin-bottom:14px"><h1 style="flex:1">Block books</h1><label class="lbl" for="bm" style="margin:0">Period</label><select id="bmSel" style="width:auto">${months.map((k) => `<option value="${k}" ${k === bookMonth ? 'selected' : ''}>${ymLabel(k)}</option>`).join('')}<option value="all" ${bookMonth === 'all' ? 'selected' : ''}>All time</option></select></div>
  <p class="mut" style="margin-top:-6px">Each block keeps its own books: its rent, its own expenses, and its share of the shared ones (security, cleaning, rates), by number of houses. The management company's fee is ${S.settings.fee}% of rent collected.</p>
  <div class="grid">${blockIds().map(card).join('')}<div class="card s12"><div class="hd"><h3>Expenses per block, by month</h3><span class="sp"></span><span class="legend" style="color:var(--mut)">${blocksL().map((b) => `<span><i style="background:${b.color}"></i>${esc(b.name)}</span>`).join('')}</span></div><div class="fig" id="chBlocks" style="min-height:240px"></div></div></div>`;
}

/* ---- feedback ---- */
const QS = [['water', 'Water and electricity'], ['security', 'Security'], ['clean', 'Cleanliness'], ['repairs', 'Repairs and response']];
function fbWaText(house) { return `${S.settings.name.toUpperCase()} FEEDBACK\nHouse: ${house || ''}\nName: \nType (Complaint / Repair / Suggestion / Praise): \nOverall rating 1-5: \nWater & electricity 1-5: \nSecurity 1-5: \nCleanliness 1-5: \nRepairs & response 1-5: \nMessage: `; }
function vFeedback() {
  const F = S.feedback.slice().sort((a, b) => b.date.localeCompare(a.date)); const avg = (k) => { const v = F.filter((f) => f.scores && f.scores[k]); return v.length ? sum(v, (f) => f.scores[k]) / v.length : 0; };
  const overall = F.length ? sum(F, (f) => f.rating) / F.length : 0; const stc = { new: ['New', 'c-bad'], progress: ['Being worked on', 'c-warn'], resolved: ['Resolved', 'c-good'] };
  const qrW = window.LCQR ? window.LCQR.svg(waLink(S.settings.office, fbWaText('')), 200) : '';
  return `<div class="tbanner"><div class="bgp" style="background-image:url(${PHOTOS[2]})"></div><h1 style="color:#fff">Feedback &amp; repairs</h1><p>Tenants scan the QR code on their door, or use the Tenant corner: repair photos arrive stamped with the time and GPS, so nobody can say "you broke it". Directors are notified.</p></div>
  <div class="kpis">${kpi('k5', 'New, not yet worked on', String(F.filter((f) => f.status === 'new').length), 'directors are notified', 'alert')}${kpi('k7', 'Overall satisfaction', overall ? overall.toFixed(1) + ' / 5' : '—', F.length + ' responses', 'star')}${kpi('k2', 'Being worked on', String(F.filter((f) => f.status === 'progress').length), 'repairs and follow-ups', 'wrench')}${kpi('k3', 'Resolved', String(F.filter((f) => f.status === 'resolved').length), 'closed with the tenant', 'check')}</div>
  <div class="grid"><div class="card s8"><div class="hd"><h3>All feedback</h3><span class="sp"></span><button class="btn sm p" id="fbAdd">${ic('plus')}Log feedback</button></div>${F.length ? `<div class="list">${F.map((f) => `<div class="it" style="align-items:flex-start"><span class="dot" style="background:${f.type === 'Praise' ? 'var(--good)' : f.type === 'Suggestion' ? 'var(--blue)' : f.type === 'Repair request' ? 'var(--org)' : 'var(--bad)'}">${esc(f.house || '?')}</span><div style="flex:1"><b>${esc(f.type)}</b> · ${'★'.repeat(f.rating || 0)}<span class="mut">${'★'.repeat(5 - (f.rating || 0))}</span> <span class="chip ${stc[f.status][1]}">${stc[f.status][0]}</span><div>${esc(f.msg)}</div><div class="mut" style="font-size:12.5px">${esc(f.name || 'Anonymous')} · ${fd(f.date)} · via ${esc(f.via || 'app')}${f.reply ? ' · reply: ' + esc(f.reply) : ''}</div>${f.ev && f.ev.url ? `<button class="evthumb" data-fbev="${f.id}" style="background-image:url('${esc(f.ev.url)}')"><span>${ic('cam')}${f.ev.gps && f.ev.gps.lat != null ? ic('pin') : ''}${esc((f.ev.server || '').replace('T', ' ').slice(0, 16))}</span></button>` : ''}</div><div class="row" style="gap:6px;flex-direction:column;align-items:stretch">${f.status !== 'resolved' ? `<button class="btn sm" data-fbst="${f.id}" data-to="${f.status === 'new' ? 'progress' : 'resolved'}">${f.status === 'new' ? 'Start work' : 'Mark resolved'}</button>` : ''}${houseTenant(f.house) ? `<a class="btn sm wa" target="_blank" rel="noopener" href="${esc(waLink(houseTenant(f.house).phone, `Hello ${(f.name || '').split(' ')[0]}, thank you for your ${f.type.toLowerCase()}: "${f.msg}". ` + (f.status === 'resolved' ? 'This has now been resolved.' : 'We are working on it and will update you.') + ' — ' + S.settings.company))}">${ic('wa')}Reply</a>` : ''}</div></div>`).join('')}</div>` : '<div class="empty">No feedback yet.</div>'}</div>
  <div class="card s4"><div class="hd"><h3>Tenant QR code</h3></div><div style="text-align:center"><div class="qr">${qrW}</div><p class="mut" style="font-size:13px">Scan → WhatsApp to the office (${esc(S.settings.office)}) with the feedback questions ready to fill.</p>${MODE === 'server' && window.LCQR ? `<div class="qr" style="margin-top:8px">${window.LCQR.svg(location.origin + '/#feedback-form', 160)}</div><p class="mut" style="font-size:13px">Or scan for the feedback form on this system (${esc(location.host)}).</p>` : ''}<div class="row" style="justify-content:center"><button class="btn sm" id="qrDl">${ic('dl')}Download door stickers</button><a class="btn sm" href="#feedback-form">${ic('fb')}In-app form</a></div></div>
  <hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><h3 style="margin-bottom:8px">Scores by service</h3>${QS.map(([k, n]) => { const v = avg(k); return `<div class="hbar"><span>${n}</span><span class="tr"><b style="width:${v / 5 * 100}%;background:${v >= 4 ? 'var(--good)' : v >= 3 ? 'var(--warn)' : 'var(--bad)'}"></b></span><b class="num">${v ? v.toFixed(1) : '—'}</b></div>`; }).join('')}</div></div>`;
}
function fbForm(pub) {
  return `<form id="fbf"><div class="g2"><div class="fld"><label class="lbl" for="fbh">Your house</label><select id="fbh">${S.houses.map((h) => `<option>${h.id}</option>`).join('')}</select></div><div class="fld"><label class="lbl" for="fbn">Your name (optional)</label><input id="fbn"></div></div>
  <div class="fld"><label class="lbl">What is this about?</label><div class="seg" id="fbt">${['Complaint', 'Repair request', 'Suggestion', 'Praise'].map((t, i) => `<button type="button" data-t="${t}" class="${i ? '' : 'on'}">${t}</button>`).join('')}</div></div>
  <div class="fld"><label class="lbl">Overall, how happy are you with ${esc(S.settings.name)}?</label><div class="stars" data-q="rating">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-v="${n}">★</button>`).join('')}</div></div>
  ${QS.map(([k, n]) => `<div class="fld"><label class="lbl">${n}</label><div class="stars" data-q="${k}">${[1, 2, 3, 4, 5].map((v) => `<button type="button" data-v="${v}">★</button>`).join('')}</div></div>`).join('')}
  <div class="fld"><label class="lbl" for="fbm">Tell us more</label><textarea id="fbm" rows="4" required></textarea></div>${pub ? '' : `<div class="fld"><label class="lbl" for="fbv">Received via</label><select id="fbv"><option>WhatsApp</option><option>QR code</option><option>Phone call</option><option>In person</option></select></div>`}
  <button class="btn p w" type="submit">${pub ? 'Send to the office' : 'Save and notify directors'}</button></form>`;
}
function bindFb(pub, done) {
  const val = { rating: 0 }; let type = 'Complaint';
  $$('#fbt button').forEach((b) => (b.onclick = () => { type = b.dataset.t; $$('#fbt button').forEach((x) => x.classList.toggle('on', x === b)); }));
  $$('.stars').forEach((g) => $$('button', g).forEach((b) => (b.onclick = () => { val[g.dataset.q] = +b.dataset.v; $$('button', g).forEach((x) => x.classList.toggle('on', +x.dataset.v <= +b.dataset.v)); })));
  $('#fbf').onsubmit = (e) => { e.preventDefault(); const f = { id: uid(), date: TODAY(), house: $('#fbh').value, name: $('#fbn').value.trim(), type, rating: val.rating || 3, scores: { water: val.water || 0, security: val.security || 0, clean: val.clean || 0, repairs: val.repairs || 0 }, msg: $('#fbm').value.trim(), status: type === 'Praise' ? 'resolved' : 'new', via: pub ? 'App form' : $('#fbv').value };
    if (MODE === 'server' && pub) { api('/api/feedback', f).then(() => done(f)).catch((er) => toast(er.message)); return; }
    S.feedback.push(f); notify(`New ${f.type.toLowerCase()} from ${f.house}${f.name ? ' (' + f.name + ')' : ''}: ${f.msg}`, 'fb'); save('misc'); done(f); };
}

async function qrSheet() {
  const W = 1240, cw = W / 2, ch = 1754 / 5, H = Math.max(5, Math.ceil(S.houses.length / 2)) * ch; let g = '';
  S.houses.forEach((h, i) => { const x = (i % 2) * cw, y = Math.floor(i / 2) * ch; const q = window.LCQR.svg(waLink(S.settings.office, fbWaText(h.id)), 260).replace('<svg ', `<svg x="${x + 40}" y="${y + 50}" `);
    g += `<rect x="${x + 16}" y="${y + 16}" width="${cw - 32}" height="${ch - 32}" rx="24" fill="#fff" stroke="#0f766e" stroke-width="4"/><rect x="${x + 16}" y="${y + 16}" width="${cw - 32}" height="22" rx="11" fill="${bcol(h.block)}"/>${q}<text x="${x + 330}" y="${y + 120}" font-size="64" font-weight="800" fill="#062b2e">${h.id}</text><text x="${x + 330}" y="${y + 170}" font-size="26" font-weight="700" fill="#0f766e">Scan to give feedback</text><text x="${x + 330}" y="${y + 208}" font-size="21" fill="#566d72">Complaints · repairs · ideas</text><text x="${x + 330}" y="${y + 242}" font-size="21" fill="#566d72">WhatsApp ${esc(S.settings.office)}</text><text x="${x + 330}" y="${y + 290}" font-size="22" font-weight="800" fill="#84cc16">${esc(S.settings.name)}</text>`; });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Arial, sans-serif"><rect width="${W}" height="${H}" fill="#eef3f2"/>${g}</svg>`;
  try { download('sn-rentals-door-qr-stickers.png', await svgToPng(svg)); } catch (e) { toast('Could not make the picture in this browser.'); }
}

/* ---- import & export (v2.2: Blocks & houses sheet; payments have the date paid, the month paid for and the type) ---- */
const SHEETS = {
  'Blocks & houses': ['Block', 'Block name', 'House', 'Type', 'Monthly rent'],
  Tenants: ['House', 'Tenant name', 'WhatsApp number', 'Monthly rent', 'Move-in date', 'Retainer', 'National ID', 'Notes'],
  Payments: ['Date paid', 'House', 'Amount', 'Method (Cash / Mobile money / Bank / POS)', 'Reference', 'Month paid for (from)', 'Month paid for (to)', 'Type (Rent / Retainer / Rent + retainer)', 'Note'],
  Expenses: ['Date', 'Block (A / B / Shared)', 'Category', 'Description', 'Amount', 'Paid from (Cash at hand / Mobile money / Bank)', 'Receipt no.'],
  Banking: ['Date', 'From (Cash at hand / Mobile money / Bank)', 'To (Bank / Owners)', 'Amount', 'Deposit slip / note'],
};
let impMode = 'add';
function vImport() {
  return `<div class="tbanner"><div class="bgp" style="background-image:url(${PHOTOS[1]})"></div><h1 style="color:#fff">Import, export &amp; backup</h1><p>Download the Excel template, fill in blocks, houses, tenants, payments (with the date paid and the month paid for), expenses and banking, then import it. Keep a backup of everything below.</p></div>
  <div class="grid"><div class="card s6"><div class="hd"><h3>1 · Download the template</h3></div><p class="mut">Sheets: Start here, Blocks &amp; houses, Tenants, Payments, Expenses, Banking. Dates like 05/11/2026 or 5 Nov 2026 both work; months like Nov 2026.</p><div class="row"><button class="btn p" id="xEmpty">${ic('dl')}Empty template</button><button class="btn" id="xFull">${ic('dl')}Template with everything in the system</button></div>
  <hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><h3 style="margin-bottom:8px">What each sheet does</h3><ul class="mut" style="margin:0;padding-left:18px;font-size:14px"><li><b>Blocks &amp; houses</b>: add a new block (e.g. C, "Block C") and its houses (C1, C2…) with type and rent. Existing houses are updated.</li><li><b>Tenants</b>: one row per occupied house. A new name on a house moves the old tenant out. A row with no rent or no move-in date is added as "confirm details".</li><li><b>Payments</b>: <b>Date paid</b> = the day the money came. <b>Month paid for</b> = the rent month(s) it covers. <b>Type</b> = Rent, Retainer, or Rent + retainer (retainer first, the rest rent).</li><li><b>Expenses</b>: a block or Shared. Kinds include Agency fees and Brokerage fee.</li><li><b>Banking</b>: money moved to the bank, or paid out to the owners.</li></ul></div>
  <div class="card s6"><div class="hd"><h3>2 · Import the filled template</h3></div>
  <div class="impmode"><label class="${impMode === 'add' ? 'on' : ''}"><input type="radio" name="im" value="add" ${impMode === 'add' ? 'checked' : ''}><b>Add new rows</b><span>Rows already in the system are skipped, so importing twice is safe.</span></label><label class="${impMode === 'replace' ? 'on' : ''}"><input type="radio" name="im" value="replace" ${impMode === 'replace' ? 'checked' : ''} ${isDir() ? '' : 'disabled'}><b>Update: make the system match this file</b><span>Payments, expenses and banking are replaced by the file. Use it with a corrected copy of "Template with everything in the system".${isDir() ? '' : ' Directors only.'}</span></label></div>
  <label class="drop" for="xFile" style="display:block;cursor:pointer;margin-top:12px">${ic('up')}<br><b>Choose the Excel file (.xlsx)</b><br><span class="mut">Nothing is saved until you check the preview</span></label><input type="file" id="xFile" accept=".xlsx" hidden><div id="xPrev" style="margin-top:14px"></div></div>
  ${backupCard()}</div>`;
}
async function makeTemplate(full) {
  const H = (cols) => ({ cells: cols.map((c) => ({ v: c, s: 1 })), ht: 32 });
  const dcell = (d) => ({ v: window.LCX.serial(d), s: 2 }), mcell = (v) => ({ v, s: 4 }), mo = (k) => (k ? ymLong(k) : '');
  const bh = [H(SHEETS['Blocks & houses'])], ten = [H(SHEETS.Tenants)], pay = [H(SHEETS.Payments)], exp = [H(SHEETS.Expenses)], bk = [H(SHEETS.Banking)];
  S.houses.forEach((h) => bh.push([h.block, bname(h.block), h.id, h.type, mcell(h.rent)]));
  if (full) {
    const parts = payParts();
    tenantsActive().forEach((t) => ten.push([t.house, t.name, t.phone, mcell(t.rent), dcell(t.moveIn), mcell(t.retainer), t.idNo || '', t.note || '']));
    S.payments.filter((p) => !p.void).sort((a, b) => a.date.localeCompare(b.date) || a.no - b.no).forEach((p) => pay.push([dcell(p.date), p.house, mcell(p.amount), METH[p.method].n, p.ref || ('R' + p.no), mo(p.forFrom), mo(p.forTo), p.kind === 'ret' ? 'Retainer' : p.kind === 'rent' ? 'Rent' : (parts[p.id] || {}).ret ? 'Rent + retainer' : 'Rent', p.note || '']));
    S.expenses.filter((e) => !e.void).forEach((e) => exp.push([dcell(e.date), e.block === 'S' ? 'Shared' : e.block, e.cat, e.desc, mcell(e.amount), ACC[e.from].replace('Cash at bank', 'Bank'), e.ref || '']));
    S.transfers.filter((x) => !x.void).forEach((x) => bk.push([dcell(x.date), ACC[x.from].replace('Cash at bank', 'Bank'), x.to === 'owners' ? 'Owners' : 'Bank', mcell(x.amount), x.slip || '']));
  } else { const h = S.houses[S.houses.length - 1] || { id: 'B5', rent: 650000 }; ten.push([h.id, 'Example: Jane Doe', '0772000000', mcell(h.rent), dcell(TODAY()), mcell(h.rent), '', 'Delete this example row']); pay.push([dcell(TODAY()), h.id, mcell(h.rent), 'Mobile money', 'MP000000', '', '', 'Retainer', 'Example: retainer paid on the first visit. Delete this row']); pay.push([dcell(TODAY()), h.id, mcell(h.rent * 2), 'Mobile money', 'MP000001', ymLong(ym(TODAY())), ymLong(ym(addMonths(TODAY(), 1))), 'Rent', 'Example: 2 months of rent. Delete this row']); }
  const start = [[{ v: S.settings.name + ' · import template', s: 6 }], [], [{ v: 'How to use', s: 7 }], [{ v: '1. Fill the sheets. Keep the first row (the headings) as it is.', s: 8 }], [{ v: '2. Blocks & houses: to add a block, write its letter (e.g. C), its name and one row per house (C1, C2 …). Houses now: ' + S.houses.map((h) => h.id).join(', ') + '.', s: 8 }], [{ v: '3. Payments: "Date paid" is the day the money came; "Month paid for" is the rent month (e.g. Nov 2026), and "to" the last month if it covers more. Type: Rent, Retainer, or Rent + retainer.', s: 8 }], [{ v: '4. "Add new rows" skips payments already in the system (same date, house, amount and reference). "Update" makes the system match the file: use it after correcting a copy of "Template with everything in the system".', s: 8 }], [{ v: '5. In the system: Import, export & backup → choose this file → check the preview → Import.', s: 8 }], [], [{ v: 'Expense kinds: ' + CATS.map((c) => c.k).join(', '), s: 16 }], [{ v: 'Blocks: ' + blocksL().map((b) => b.id + ' = ' + b.name).join(', ') + ', Shared = split between all blocks by number of houses.', s: 16 }]];
  const hl = '"' + S.houses.map((h) => h.id).join(',') + '"'; const hval = hl.length < 250 ? [{ col: 0, from: 2, to: 200, list: hl }] : [];
  const sheets = [{ name: 'Start here', widths: [130], rows: start, tab: 'FF84CC16' },
    { name: 'Blocks & houses', widths: [9, 20, 10, 24, 16], rows: bh, freeze: 1, tab: 'FF7C3AED' },
    { name: 'Tenants', widths: [9, 26, 18, 14, 14, 14, 16, 40], rows: ten, freeze: 1, tab: 'FF0F766E', validations: hval },
    { name: 'Payments', widths: [14, 9, 14, 22, 14, 16, 16, 18, 40], rows: pay, freeze: 1, tab: 'FF16A34A', validations: hval.map((v) => Object.assign({}, v, { col: 1, to: 2000 })).concat([{ col: 3, from: 2, to: 2000, list: '"Cash,Mobile money,Bank,POS / card"' }, { col: 7, from: 2, to: 2000, list: '"Rent,Retainer,Rent + retainer"' }]) },
    { name: 'Expenses', widths: [14, 14, 22, 34, 14, 26, 14], rows: exp, freeze: 1, tab: 'FFF2701D', validations: [{ col: 1, from: 2, to: 2000, list: '"' + blockIds().concat('Shared').join(',') + '"' }, { col: 5, from: 2, to: 2000, list: '"Cash at hand,Mobile money,Bank"' }] },
    { name: 'Banking', widths: [14, 24, 14, 14, 22], rows: bk, freeze: 1, tab: 'FF2563EB', validations: [{ col: 1, from: 2, to: 500, list: '"Cash at hand,Mobile money,Bank"' }, { col: 2, from: 2, to: 500, list: '"Bank,Owners"' }] }];
  download(full ? 'sn-rentals-data-' + TODAY() + '.xlsx' : 'sn-rentals-import-template.xlsx', await window.LCX.write(sheets));
}
function pDate(v) {
  if (v == null || v === '') return null; if (typeof v === 'number') { const d = new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 864e5); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  const s = String(v).trim(); let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return m[1] + '-' + pad(m[2]) + '-' + pad(m[3]);
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/); if (m) { const y = m[3].length === 2 ? '20' + m[3] : m[3]; return y + '-' + pad(m[2]) + '-' + pad(m[1]); }
  m = s.match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})$/); if (m) { const i = MON.findIndex((x) => x.toLowerCase() === m[2].toLowerCase()); if (i >= 0) return m[3] + '-' + pad(i + 1) + '-' + pad(m[1]); }
  return null;
}
function pMonth(v) {
  if (v == null || v === '') return ''; if (typeof v === 'number') { const d = pDate(v); return d ? d.slice(0, 7) : ''; }
  const s = String(v).trim(); let m = s.match(/^(\d{4})-(\d{1,2})/); if (m) return m[1] + '-' + pad(m[2]);
  m = s.match(/^([A-Za-z]{3})[a-z]*[\s,.-]+(\d{4})$/); if (m) { const i = MON.findIndex((x) => x.toLowerCase() === m[1].toLowerCase()); if (i >= 0) return m[2] + '-' + pad(i + 1); }
  m = s.match(/^(\d{1,2})[/.-](\d{4})$/); if (m) return m[2] + '-' + pad(m[1]);
  const d = pDate(s); return d ? d.slice(0, 7) : '';
}
const pNum = (v) => (typeof v === 'number' ? v : +String(v || '').replace(/[^\d.]/g, '') || 0);
const pMeth = (v) => { const s = String(v || '').toLowerCase(); return /\bpos\b|card|visa|master/.test(s) ? 'pos' : s.includes('mob') || s.includes('momo') || s.includes('mtn') || s.includes('airtel') ? 'momo' : s.includes('bank') ? 'bank' : 'cash'; };
const pKind = (v) => { const s = String(v || '').toLowerCase(); if (!s.trim()) return ''; const r = /retain|deposit/.test(s), n = /rent/.test(s); return r && n ? 'auto' : r ? 'ret' : n ? 'rent' : ''; };
const pBlock = (v) => { const s = String(v || '').trim().toUpperCase(); if (/^(SHARED|BOTH|ALL|S)$/.test(s) || /^SHARED/.test(s)) return 'S'; return s.replace(/^BLOCK\s*/, ''); };
let PLAN = null;
async function readImport(file) {
  const box = $('#xPrev'); box.innerHTML = '<p class="mut">Reading…</p>'; const rep = impMode === 'replace' && isDir();
  let wb; try { wb = await window.LCX.read(await file.arrayBuffer()); } catch (e) { box.innerHTML = `<p class="err">${esc(e.message || 'Could not read the file.')}</p>`; return; }
  const sheet = (n) => wb.find((s) => s.name.trim().toLowerCase() === n.toLowerCase()) || { rows: [] };
  const sh = (n) => sheet(n).rows.slice(1).filter((r) => r && r.some((c) => c !== '' && c != null));
  const hdr = (n) => (sheet(n).rows[0] || []).map((h) => String(h || '').trim().toLowerCase());
  const col = (h, res, def) => { const i = h.findIndex((x) => res.some((re) => re.test(x))); return i >= 0 ? i : def; };
  const P = { blk: [], hs: [], ten: [], pay: [], exp: [], bk: [], prob: [], skip: 0, rep };
  // blocks & houses
  const bids = new Set(blockIds()), hid = new Set(S.houses.map((h) => h.id));
  sh('Blocks & houses').forEach((r, i) => { const b = pBlock(r[0]).replace(/[^A-Z0-9]/g, ''), h = String(r[2] || '').trim().toUpperCase().replace(/\s+/g, ''); if (!b || b === 'S') return P.prob.push(`Blocks & houses row ${i + 2}: needs a block letter (not S)`);
    if (!bids.has(b)) { bids.add(b); P.blk.push({ id: b, name: String(r[1] || '').trim() || 'Block ' + b }); } else { const ex = blocksL().find((x) => x.id === b); const nm = String(r[1] || '').trim(); if (ex && nm && nm !== ex.name && !P.blk.some((x) => x.id === b)) P.blk.push({ id: b, name: nm, upd: true }); }
    if (!h) return; const rent = pNum(r[4]); const ex = S.houses.find((x) => x.id === h);
    if (ex) { if (ex.block !== b || (rent && ex.rent !== rent) || (r[3] && String(r[3]).trim() !== ex.type)) P.hs.push({ id: h, block: b, type: String(r[3] || ex.type).trim(), rent: rent || ex.rent, upd: true }); }
    else if (!P.hs.some((x) => x.id === h)) { hid.add(h); P.hs.push({ id: h, block: b, type: String(r[3] || 'House').trim(), rent }); } });
  const rentOf = (h) => (S.houses.find((x) => x.id === h) || P.hs.find((x) => x.id === h) || { rent: 0 }).rent;
  sh('Tenants').forEach((r, i) => { const h = String(r[0] || '').trim().toUpperCase(); if (!hid.has(h)) return P.prob.push(`Tenants row ${i + 2}: there is no house "${r[0]}" (add it on Blocks & houses)`); const d = pDate(r[4]); if (!r[1]) return P.prob.push(`Tenants row ${i + 2}: needs the tenant's name`); if (/^example/i.test(String(r[1]))) return; const rent = pNum(r[3]) || rentOf(h); const pend = !d || !pNum(r[3]); P.ten.push(Object.assign({ house: h, name: String(r[1]).trim(), phone: String(r[2] || '').trim(), rent, moveIn: d || TODAY(), retainer: r[5] === '' || r[5] == null ? rent * S.settings.retMonths : pNum(r[5]), idNo: String(r[6] || ''), note: String(r[7] || '') }, pend ? { pending: true } : {})); });
  const ph = hdr('Payments'); const PC = { d: col(ph, [/^date/], 0), h: col(ph, [/^house/], 1), a: col(ph, [/^amount/], 2), m: col(ph, [/^method/], 3), r: col(ph, [/^ref/], 4), f: col(ph, [/\(from\)/, /^month paid for$/, /^month$/], -1), t: col(ph, [/\(to\)/], -1), k: col(ph, [/^type/], -1), n: col(ph, [/^note/], 5) };
  sh('Payments').forEach((r, i) => { const d = pDate(r[PC.d]), h = String(r[PC.h] || '').trim().toUpperCase(), a = pNum(r[PC.a]); if (!d || !hid.has(h) || !(a > 0)) return P.prob.push(`Payments row ${i + 2}: needs a date paid, a house and an amount`); const note = String(r[PC.n] || ''); if (/^example/i.test(note)) return; if (!houseTenant(h) && !P.ten.some((t) => t.house === h)) return P.prob.push(`Payments row ${i + 2}: nobody lives in ${h} yet. Add the tenant on the Tenants sheet first`);
    const ref = String(r[PC.r] || '').trim(); if (!rep && S.payments.some((p) => !p.void && p.date === d && p.house === h && p.amount === a && (p.ref || 'R' + p.no) === ref)) { P.skip++; return; }
    const kind = PC.k >= 0 ? pKind(r[PC.k]) : ''; const ff = PC.f >= 0 ? pMonth(r[PC.f]) : '', ft = PC.t >= 0 ? pMonth(r[PC.t]) : '';
    if (ff && ft && ft < ff) return P.prob.push(`Payments row ${i + 2}: "to" month is before the "from" month`);
    const v = { date: d, house: h, amount: a, method: pMeth(r[PC.m]), ref: /^R\d+$/.test(ref) ? '' : ref, note }; if (/^R\d+$/.test(ref)) v.rno = +ref.slice(1); if (kind && kind !== 'auto') v.kind = kind; if (kind !== 'ret' && ff) { v.forFrom = ff; v.forTo = ft || ff; } P.pay.push(v); });
  const okB = (b) => b === 'S' || bids.has(b);
  sh('Expenses').forEach((r, i) => { const d = pDate(r[0]), a = pNum(r[4]); const b = pBlock(r[1]); if (!d || !okB(b) || !(a > 0)) return P.prob.push(`Expenses row ${i + 2}: needs a date, a block (${[...bids].join('/')}/Shared) and an amount`); const cat = CATS.find((c) => c.k.toLowerCase() === String(r[2] || '').trim().toLowerCase()) || catOf('Other'); if (!rep && S.expenses.some((e) => !e.void && e.date === d && e.amount === a && e.block === b && e.desc === String(r[3] || ''))) { P.skip++; return; } P.exp.push({ date: d, block: b, cat: cat.k, desc: String(r[3] || ''), amount: a, from: pMeth(r[5]), ref: String(r[6] || '') }); });
  const bh = hdr('Banking'); const BC = { d: col(bh, [/^date/], 0), f: col(bh, [/^from/], 1), t: col(bh, [/^to\b/], -1), a: col(bh, [/^amount/], 2), s: col(bh, [/slip|note/], 3) };
  sh('Banking').forEach((r, i) => { const d = pDate(r[BC.d]), a = pNum(r[BC.a]); if (!d || !(a > 0)) return P.prob.push(`Banking row ${i + 2}: needs a date and an amount`); const to = BC.t >= 0 && /own/i.test(String(r[BC.t] || '')) ? 'owners' : 'bank'; const fm = pMeth(r[BC.f]); const from = to === 'owners' ? 'bank' : fm === 'momo' ? 'momo' : 'cash'; const slip = String(r[BC.s] || ''); if (!rep && S.transfers.some((x) => !x.void && x.date === d && x.amount === a && x.slip === slip)) { P.skip++; return; } P.bk.push({ date: d, from, to, amount: a, slip }); });
  const tenNew = P.ten.filter((t) => { const c = houseTenant(t.house); return !c || c.name.toLowerCase() !== t.name.toLowerCase(); }).length;
  const keepT = rep ? tenantsActive().filter((t) => !P.ten.some((v) => v.house === t.house)) : [];
  PLAN = P;
  box.innerHTML = `${rep ? `<div class="tinfo" style="background:rgba(242,112,29,.13);margin-bottom:12px"><b>Update mode.</b> The system will match this file: the ${S.payments.filter((p) => !p.void).length} payments, ${S.expenses.filter((e) => !e.void).length} expenses and ${S.transfers.filter((x) => !x.void).length} banking entries now in the system are replaced by the ones below.${MODE === 'server' ? ' The server keeps a full backup first.' : ' Download a backup first (below).'}${keepT.length ? `<br><b>Not in the file (kept as they are):</b> ${keepT.map((t) => esc(t.house + ' ' + t.name)).join(', ')}.` : ''}</div>` : ''}
  <div class="kpis" style="grid-template-columns:repeat(2,minmax(0,1fr));margin:0 0 12px">${P.blk.length || P.hs.length ? kpi('k8', 'Blocks & houses', P.blk.filter((b) => !b.upd).length + ' new block' + (P.blk.filter((b) => !b.upd).length === 1 ? '' : 's'), P.hs.filter((h) => !h.upd).length + ' new houses, ' + P.hs.filter((h) => h.upd).length + ' updated', 'home') : ''}${kpi('k1', 'Tenants', String(P.ten.length), tenNew + ' new, ' + (P.ten.length - tenNew) + ' updated' + (P.ten.some((t) => t.pending) ? ' · ' + P.ten.filter((t) => t.pending).length + ' need rent / move-in later' : ''), 'ten')}${kpi('k3', 'Payments', String(P.pay.length), money(sum(P.pay, (p) => p.amount)) + ' · ' + P.pay.filter((p) => p.kind === 'ret').length + ' retainer', 'cash')}${kpi('k2', 'Expenses', String(P.exp.length), money(sum(P.exp, (e) => e.amount)), 'exp')}${kpi('k4', 'Banking', String(P.bk.length), rep ? 'replaces what is in the system' : P.skip + ' rows already in the system (skipped)', 'bank')}</div>
  ${P.prob.length ? `<details open><summary style="color:var(--bad)">${P.prob.length} row${P.prob.length === 1 ? '' : 's'} need fixing (they will be left out)</summary><ul style="font-size:13px">${P.prob.slice(0, 40).map((p) => `<li>${esc(p)}</li>`).join('')}</ul></details>` : ''}
  <button class="btn ${rep ? 'o' : 'p'} w" id="xGo" ${P.blk.length + P.hs.length + P.ten.length + P.pay.length + P.exp.length + P.bk.length || rep ? '' : 'disabled style="opacity:.5"'}>${ic('check')}${rep ? 'Update the system now' : 'Import now'}</button>`;
  $('#xGo').onclick = () => (rep ? ask('Make the system match this file? Payments, expenses and banking now in the system are replaced.', 'Update now', applyImport) : applyImport());
}
function applyImport() {
  const P = PLAN; if (!P) return; const rep = P.rep;
  if (P.blk.length) { const bl = blocksL().map((b) => Object.assign({}, b)); P.blk.forEach((b) => { const ex = bl.find((x) => x.id === b.id); if (ex) ex.name = b.name; else bl.push({ id: b.id, name: b.name, color: BCOLS.find((c) => !bl.some((x) => x.color === c)) || '#475569' }); }); S.blocks = bl; }
  unRemove('removedBlocks', P.blk.map((b) => b.id)); unRemove('removedHouses', P.hs.map((h) => h.id));
  P.hs.forEach((h) => { const ex = S.houses.find((x) => x.id === h.id); if (ex) Object.assign(ex, { block: h.block, type: h.type, rent: h.rent || ex.rent }); else S.houses.push({ id: h.id, block: h.block, type: h.type, rent: h.rent }); });
  P.ten.forEach((v) => { const c = houseTenant(v.house); if (c && c.name.toLowerCase() === v.name.toLowerCase()) { if (v.pending) { c.phone = v.phone || c.phone; c.idNo = v.idNo || c.idNo; c.note = v.note || c.note; } else { delete c.pending; Object.assign(c, v); } } else { if (c) { c.status = 'left'; c.moveOut = addDays(v.moveIn, -1); c.outNote = 'Replaced by import'; } S.tenants.push(Object.assign({ id: uid(), status: 'active' }, v)); } });
  if (rep) { S.payments = []; S.expenses = []; S.transfers = []; }
  const used = new Set(S.payments.map((p) => p.no)); const rn = P.pay.map((v) => v.rno).filter((n) => n && !used.has(n)); const dup = new Set(rn.filter((n, i) => rn.indexOf(n) !== i));
  P.pay.sort((a, b) => a.date.localeCompare(b.date)).forEach((v) => { const t = S.tenants.filter((x) => x.house === v.house && x.moveIn <= v.date).sort((a, b) => b.moveIn.localeCompare(a.moveIn))[0] || houseTenant(v.house); if (!t) return; let no; if (rep && v.rno && !used.has(v.rno) && !dup.has(v.rno)) no = v.rno; else { S.seq.rcpt = Math.max(S.seq.rcpt, ...used) + 1; no = S.seq.rcpt; } used.add(no); const p = Object.assign({ id: uid(), no, tenant: t.id, by: ME.id, ts: Date.now() }, v); delete p.rno; S.payments.push(p); });
  S.seq.rcpt = Math.max(S.seq.rcpt || 0, ...S.payments.map((p) => p.no || 0));
  P.exp.forEach((v) => S.expenses.push(Object.assign({ id: uid(), by: ME.id, ts: Date.now() }, v)));
  P.bk.forEach((v) => S.transfers.push(Object.assign({ id: uid(), by: ME.id }, v)));
  notify(`${ME.name} ${rep ? 'updated the system from' : 'imported from'} Excel: ${P.hs.filter((h) => !h.upd).length ? P.hs.filter((h) => !h.upd).length + ' new houses, ' : ''}${P.ten.length} tenants, ${P.pay.length} payments, ${P.exp.length} expenses, ${P.bk.length} bankings.`, 'imp');
  S.meta.demo = S.meta.demo && !P.ten.length; PLAN = null; if (rep) REPLACE = true; save(); closeModal(); toast(rep ? 'The system now matches the file. The dashboard is updated.' : 'Imported. The dashboard is updated.'); $('#shell') && $('#shell').remove(); go('dashboard');
}

/* ---- setup ---- */
function vSetup() {
  const s = S.settings; const f = (id, l, v, t = 'text') => `<div class="fld"><label class="lbl" for="${id}">${l}</label><input id="${id}" type="${t}" value="${esc(v)}"></div>`;
  return `<h1 style="margin-bottom:14px">Setup</h1><div class="grid"><div class="card s6"><div class="hd"><h3>Business</h3></div>${f('sName', 'Name (on receipts, agreements and PDFs)', s.name)}${f('sComp', 'Management company (on all receipts)', s.company)}${f('sOwner', 'Owner / director (named on agreements)', s.owner || '')}${f('sAddr', 'Estate address (printed in agreements)', s.address || '')}<div class="g2">${f('sCur', 'Currency', s.currency)}${f('sCc', 'Country code for WhatsApp', s.cc)}</div>${f('sOff', 'Office WhatsApp (receives feedback)', s.office)}${f('sNote', 'Line at the bottom of receipts', s.receiptNote)}</div>
  <div class="card s6"><div class="hd"><h3>Rent rules</h3></div><div class="g2">${f('sRet', 'Retainer = months of rent', s.retMonths, 'number')}${f('sFee', 'Management fee %', s.fee, 'number')}${f('sBefore', 'Remind days before due', s.remindBefore, 'number')}${f('sEvery', 'Repeat overdue reminder every (days)', s.repeatEvery, 'number')}${f('sGrace', '"On time" = paid within (days)', s.grace, 'number')}${f('sExp', 'Tell directors about expenses from', s.expAlert, 'number')}${f('sBank', 'Banking reminder when cash at hand is over', s.bankAlert, 'number')}</div></div>
  <div class="card s6"><div class="hd"><h3>Agreements</h3></div><div class="g2">${f('sTerm', 'Usual term (months)', s.termMonths, 'number')}${f('sNotice', 'Notice to leave (months)', s.noticeMonths, 'number')}</div><div class="fld"><label class="lbl" for="sTerms">Terms printed in every agreement (one per line; {notice} becomes the notice period)</label><textarea id="sTerms" rows="9">${esc(s.agrTerms || '')}</textarea></div><p class="mut" style="font-size:12.5px">A starting template in plain words. Have a lawyer read it once before you rely on it.</p></div>
  <div class="card s6"><div class="hd"><h3>Split rent, voice, sign-out</h3></div><div class="g2">${f('sSp', 'Split-rent funder (partner)', s.splitPartner)}${f('sSf', 'Funder fee %', s.splitFee, 'number')}${f('sSd', 'Days between the 2 parts', s.splitDays, 'number')}<div class="fld"><label class="lbl" for="sVl">Caretaker speaks</label><select id="sVl"><option value="lug" ${s.voiceLang === 'lug' ? 'selected' : ''}>Luganda (and English)</option><option value="eng" ${s.voiceLang === 'eng' ? 'selected' : ''}>English</option></select></div>${f('sIdle', 'Sign out after (minutes without use)', s.idleMin, 'number')}</div>
  <label class="row" style="gap:10px;font-weight:600"><input type="checkbox" id="sDevN" style="width:22px;min-height:22px" ${s.devNotify !== false ? 'checked' : ''}>Show notifications on phones that allowed them</label>
  <p class="mut" style="font-size:12.5px">Voice: ${MODE === 'server' && INFO && INFO.stt ? 'Sunbird AI speech-to-text is switched on.' : 'to turn Luganda speech into text, add a Sunbird AI token (SN_SUNBIRD_TOKEN) to the server. Until then the caretaker can type, and English speech works in Chrome.'}</p>
  ${MODE === 'server' ? `<button class="btn d" id="outAll">${ic('out')}Sign out every device now</button>` : ''}</div>
  <div class="card s6"><div class="hd"><h3>Phones &amp; POS printer</h3><span class="sp"></span><button class="btn sm" id="phoneBtn2">${ic('qr')}Phone QR code</button></div>
  <div class="fld"><label class="lbl" for="sPaper">POS receipt printer paper</label><select id="sPaper"><option value="80" ${+s.posPaper !== 58 ? 'selected' : ''}>80 mm (wide)</option><option value="58" ${+s.posPaper === 58 ? 'selected' : ''}>58 mm (small Bluetooth printers)</option></select></div>
  <label class="row" style="gap:10px;font-weight:600"><input type="checkbox" id="sAuto" style="width:22px;min-height:22px" ${s.autoPrint ? 'checked' : ''}>Print the receipt by itself after every rent payment</label>
  <p class="mut" style="font-size:13px">Payments: cash, mobile money, bank and POS / card (card money goes to the bank balance).${CAN_PRINT ? '' : ' Printing works in the office version (Windows install or PythonAnywhere); here, download the receipt picture.'}</p></div>
  <div class="card s6"><div class="hd"><h3>Directors (get WhatsApp summaries)</h3></div>${s.directors.map((d, i) => `<div class="g2">${f('dn' + i, 'Name', d.name)}${f('dw' + i, 'WhatsApp', d.wa)}</div>`).join('')}</div>
  <div class="card s12"><div class="hd"><h3>Users and PINs</h3></div><div class="grid" style="gap:0 16px">${S.users.map((u, i) => `<div class="s6"><div class="g2">${f('un' + i, (ROLE[u.role] || u.role) + ' name', u.name)}${f('up' + i, 'PIN' + (u.pin ? '' : ' (not set: cannot log in)'), u.pin || '')}</div></div>`).join('')}</div></div>
  <div class="card s12"><div class="hd"><h3>Blocks, houses and rent</h3><span class="sp"></span><button class="btn sm p" data-addblock="1">${ic('blockadd')}Add a block</button>${blocksL().map((b) => `<button class="btn sm" data-addhouse="${esc(b.id)}" style="border-color:${b.color};color:${b.color}">${ic('plus')}House in ${esc(b.name)}</button>`).join('')}</div><div class="scroll"><table><thead><tr><th>House</th><th>Block</th><th>Type</th><th class="r">Rent for new tenants</th></tr></thead><tbody>${S.houses.map((h, i) => `<tr><td><b>${h.id}</b></td><td><span class="chip" style="background:${bcol(h.block)};color:#fff">${esc(bname(h.block))}</span></td><td><input id="ht${i}" value="${esc(h.type)}"></td><td><input id="hr${i}" inputmode="numeric" value="${h.rent}" style="text-align:right"></td></tr>`).join('')}</tbody></table></div>
  <div class="row" style="margin-top:14px"><button class="btn p" id="setSave">${ic('check')}Save setup</button><span class="sp" style="flex:1"></span><button class="btn" id="setDemo">Reload demo data</button><button class="btn d" id="setEmpty">Start empty (delete everything)</button></div></div></div>`;
}
function saveSetup() {
  const s = S.settings, v = (id) => $('#' + id).value.trim();
  Object.assign(s, { name: v('sName') || 'S & N Rentals', company: v('sComp') || 'S & N Rental Management', address: v('sAddr'), owner: v('sOwner'), currency: v('sCur') || 'UGX', cc: v('sCc').replace(/\D/g, '') || '256', office: v('sOff'), receiptNote: v('sNote'), posPaper: +$('#sPaper').value, autoPrint: $('#sAuto').checked, retMonths: Math.max(0, +v('sRet')), fee: +v('sFee') || 0, remindBefore: Math.max(0, +v('sBefore')), repeatEvery: Math.max(1, +v('sEvery')), grace: Math.max(0, +v('sGrace') || 0), expAlert: +v('sExp') || 0, bankAlert: +v('sBank') || 0,
    termMonths: Math.max(1, +v('sTerm') || 12), noticeMonths: Math.max(0, +v('sNotice') || 1), agrTerms: $('#sTerms').value.trim() || NEWSET().agrTerms, splitPartner: v('sSp') || s.company, splitFee: Math.max(0, +v('sSf') || 0), splitDays: Math.max(1, +v('sSd') || 15), voiceLang: $('#sVl').value, idleMin: Math.max(2, +v('sIdle') || 10), devNotify: $('#sDevN').checked });
  s.directors.forEach((d, i) => { d.name = v('dn' + i); d.wa = v('dw' + i); }); S.users.forEach((u, i) => { u.name = v('un' + i) || u.name; u.pin = v('up' + i).replace(/\D/g, '') || u.pin; });
  S.houses.forEach((h, i) => { h.type = v('ht' + i); h.rent = +v('hr' + i).replace(/\D/g, '') || h.rent; });
  save(); toast('Setup saved.'); $('#shell').remove(); rerender();
}
/* ================= S & N Rentals v2: settings, shape, records ================= */
function NEWSET() {
  return { address: 'Kampala, Uganda', termMonths: 12, noticeMonths: 1, grace: 3, splitPartner: 'S & N Rental Management', splitFee: 0, splitDays: 15, idleMin: 10, voiceLang: 'lug', devNotify: true,
    agrTerms: [
      'The Tenant pays rent in advance, on or before the due date each month, and gets a receipt for every payment.',
      'The Tenant uses the house as a private home only and does not sublet it or hand it over to another person without the Landlord\'s written consent.',
      'The Tenant keeps the house, its fittings and the compound clean and in good order, and reports any damage or needed repair at once (photo through the Tenant corner or WhatsApp to the office).',
      'The Tenant pays for damage caused by the Tenant, family or visitors, except fair wear and tear.',
      'The Tenant pays own electricity (Yaka) and water bills unless agreed otherwise in writing.',
      'The Tenant makes no structural changes, painting or major fixings without the Landlord\'s written consent.',
      'The Tenant keeps the peace: no loud noise after 10 pm and no illegal activity on the premises.',
      'The Landlord keeps the structure, roof, water and sewer lines in good repair and provides security for the common areas.',
      'The Landlord gives the Tenant quiet use of the house and gives at least 24 hours\' notice before an inspection, except in an emergency.',
      'Either party may end this agreement by giving {notice} written notice (WhatsApp counts). The retainer is not used as the last month\'s rent.',
      'At move-out the house is inspected against the move-in condition photos. The retainer is refunded within 14 days, less any unpaid rent and the cost of damage beyond fair wear.',
      'Rent may be reviewed at renewal, with at least one month\'s notice.',
    ].join('\n') };
}
let shapeDone = null;
function fixState() {
  if (!S || shapeDone === S) return; shapeDone = S; let ch = false; const s = S.settings || (S.settings = {});
  if (s.name === 'Lacade Apartments') { s.name = 'S & N Rentals'; ch = true; }
  if (!s.tag || s.tag === 'Apartment Management System') { s.tag = 'Rental Management System'; ch = true; }
  if (/prime\s*estates/i.test(s.company || '')) { s.company = 'S & N Rental Management'; ch = true; }
  (S.users || []).forEach((u) => { if (/prime\s*estates/i.test(u.name || '')) { u.name = 'S & N Rental Management'; ch = true; } });
  const d = NEWSET(); for (const k in d) if (s[k] == null) { s[k] = d[k]; ch = true; }
  Object.keys(GROUPS).forEach((g) => GROUPS[g].forEach((k) => { if (S[k] == null) S[k] = ['reminders', 'meta', 'settings', 'opening', 'seq'].includes(k) ? {} : []; }));
  S.seq = S.seq || {}; if (S.seq.agr == null) S.seq.agr = 0;
  if (!Array.isArray(S.blocks) || !S.blocks.length) { const ids = [...new Set((S.houses || []).map((h) => h.block))]; S.blocks = (ids.length ? ids : ['A', 'B']).map((b, i) => ({ id: b, name: 'Block ' + b, color: b === 'A' ? '#0f9d8f' : b === 'B' ? '#f2701d' : BCOLS[i % BCOLS.length] })); ch = true; }
  (S.houses || []).forEach((h) => { if (!S.blocks.some((b) => b.id === h.block)) { S.blocks.push({ id: h.block, name: 'Block ' + h.block, color: BCOLS[S.blocks.length % BCOLS.length] }); ch = true; } });
  if (!s.ownerSet) { s.ownerSet = true; s.owner = s.owner || 'Sulaiman Galiwango'; const d1 = (S.users || []).find((u) => u.role === 'director'); if (d1) d1.name = s.owner; if (Array.isArray(s.directors) && s.directors[0]) s.directors[0].name = s.owner; ch = true; }
  if (S.users && !S.users.some((u) => u.role === 'caretaker')) { S.users.push({ id: 'u' + uid(), name: 'Caretaker', role: 'caretaker', pin: '' }); ch = true; }
  if (ch && ME && !PARTIAL) setTimeout(() => save('core'), 50);
}
const isDir = () => ME && ME.role === 'director';
const isCare = () => ME && ME.role === 'caretaker';
const houseById = (id) => S.houses.find((h) => h.id === id) || { id, block: (id || '?').charAt(0), type: '', rent: 0 };
const fdLong = (s) => { if (!s) return '—'; const d = pd(s); return d.getDate() + ' ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getMonth()] + ' ' + d.getFullYear(); };
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
function demoExtras(D, T) {
  // a past tenant, for the Tenant Trust CV
  const h = 'B5'; const t = { id: 'tpast', house: h, name: 'Peter Wasswa', phone: '0772410010', moveIn: addMonths(T, -17), rent: 650000, retainer: 650000, status: 'left', moveOut: addDays(T, -20), idNo: 'CM90012345ABCD', note: '', cond: 'Clean', outNote: 'Retainer 650,000, refunded 650,000' };
  D.tenants.push(t); let n = D.seq.rcpt; const first = { id: 'pp0', no: ++n, tenant: t.id, house: h, date: t.moveIn, amount: 650000 * 2, method: 'momo', ref: 'MP77001', note: '', by: 'u3', ts: Date.now() }; D.payments.push(first);
  for (let i = 1; i < 17; i++) { const late = i === 7 ? 12 : 0; D.payments.push({ id: 'pp' + i, no: ++n, tenant: t.id, house: h, date: addDays(addMonths(t.moveIn, i), late - 1), amount: 650000, method: i % 2 ? 'cash' : 'momo', ref: '', note: '', by: 'u3', ts: Date.now() }); }
  D.seq.rcpt = n;
  const b3 = D.tenants.find((x) => x.house === 'B3'); if (b3) b3.notice = { given: addDays(T, -5), moveOut: addDays(T, 26), by: 'u3', via: 'WhatsApp' };
  D.interest = [{ id: 'i1', kind: 'interest', date: addDays(T, -2), ts: Date.now() - 1728e5, house: 'A1', want: 'B3', name: 'Grace Namutebi', phone: '0772410001', msg: 'We need one more room.', status: 'new' }];
  D.requests = [{ id: 'r1', kind: 'split', date: addDays(T, -1), ts: Date.now() - 864e5, house: 'B4', name: 'Ruth Akello', phone: '0772410009', msg: 'Salary comes in two parts this month.', status: 'new' }];
  const a2 = D.tenants.find((x) => x.house === 'A2');
  if (a2) D.agreements = [{ id: 'ag1', no: 'SN-AGR-' + T.slice(0, 4) + '-001', tenant: a2.id, house: 'A2', name: a2.name, phone: a2.phone, email: '', idNo: 'CM88001234WXYZ', nokName: 'Mary Okello', nokPhone: '0700111222', occupation: 'Teacher', moveIn: a2.moveIn, rent: a2.rent, retainer: a2.retainer, first: a2.retainer + a2.rent, term: 12, notice: 1, special: '', status: 'signed', created: a2.moveIn, sentOn: a2.moveIn, signedOn: a2.moveIn, by: 'u3' }];
  D.seq.agr = 1;
  D.voice = [{ id: 'v1', ts: Date.now() - 3 * 36e5, date: T, house: 'A2', kind: 'pay', amount: 50000, text: 'Olupya lwa A2 bali 50k', by: 'u4', status: 'pending', audio: '' }];
}

/* ---- payment record (on time, late, unpaid) ---- */
function payRecord(t, upto) {
  upto = upto || TODAY(); if (t.pending) return [];
  const a = alloc(t); const g = +S.settings.grace || 0; const n = periods(t, upto); const out = []; let cum = 0; const hits = [];
  a.ps.forEach((p) => { cum += (a.parts[p.id] || { rent: 0 }).rent; hits.push([p.date, cum]); });
  for (let i = 0; i < n; i++) {
    const due = addMonths(t.moveIn, i), need = (i + 1) * t.rent; const hit = hits.find((h) => h[1] >= need - 0.5); const lim = addDays(due, g);
    const tot = hits.length ? hits[hits.length - 1][1] : 0; let st; if (hit) st = hit[0] <= lim ? 'ontime' : 'late'; else st = lim < upto ? (tot > i * t.rent + 0.5 ? 'part' : 'unpaid') : 'due';
    out.push({ i, due, st, paidOn: hit ? hit[0] : null, late: hit ? Math.max(0, days(due, hit[0])) : null });
  }
  return out;
}
const CONDS = ['Clean and in good order', 'Fair (normal wear)', 'Needed cleaning', 'Damaged (repairs deducted)'];
function trustStats(t) {
  const end = t.status === 'left' && t.moveOut ? t.moveOut : TODAY(); const rec = payRecord(t, end).filter((r) => r.st !== 'due');
  const on = rec.filter((r) => r.st === 'ontime').length, tot = rec.length; const a = acct(t, end); const owed = t.status === 'left' ? Math.max(0, a.owed + (+t.ded || 0) - a.retHeld) : a.owed;
  let months = 0; while (addMonths(t.moveIn, months + 1) <= end && months < 600) months++; const extraDays = days(addMonths(t.moveIn, months), end);
  const cond = t.cond || (t.status === 'left' ? '' : 'Still living there');
  const r = tot ? on / tot : 0; let g = r >= .9 ? 0 : r >= .75 ? 1 : r >= .5 ? 2 : 3; if (owed > 0) g = Math.max(g, 2); if (/damaged/i.test(cond)) g = Math.min(3, g + 1);
  const grades = [['A', 'Excellent tenant', '#16a34a'], ['B', 'Good tenant', '#0f766e'], ['C', 'Fair record', '#e59a00'], ['D', 'Needs care', '#dc2626']];
  return { t, end, rec, on, tot, late: rec.filter((x) => x.st === 'late').length, miss: rec.filter((x) => x.st === 'unpaid' || x.st === 'part').length, owed, months, extraDays, cond, grade: grades[g], pct: tot ? Math.round(r * 100) : 0 };
}

/* ---- files, sharing, PDFs ---- */
const toB64 = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(blob); });
async function putFile(blob, kind, name, meta) {
  if (MODE === 'server') { const r = await api('/api/file', { data: await toB64(blob), mime: blob.type, kind, name, meta }); return { id: r.id, url: r.url, meta: r.meta }; }
  return { id: uid(), url: 'data:' + blob.type + ';base64,' + (await toB64(blob)), meta: Object.assign({ server: new Date().toISOString().slice(0, 19), local: true }, meta) };
}
const absUrl = (u) => (!u ? '' : /^(data:|https?:)/.test(u) ? u : location.origin + u);
/* send a PDF: link on WhatsApp (uploaded to the system), the phone's share sheet (pick WhatsApp), download, or open to print */
function sendDoc(o) {
  const file = new File([o.blob], o.name, { type: 'application/pdf' }); const canShare = !!(navigator.canShare && navigator.canShare({ files: [file] }));
  modal(`<div class="hd"><h2>${esc(o.title)}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  <div class="pdfcard">${ic('doc')}<div><b>${esc(o.name)}</b><div class="mut" style="font-size:13px">${Math.max(1, Math.round(o.blob.size / 1024))} KB · PDF with the ${esc(S.settings.name)} logo</div></div></div>
  <div class="sendgrid">
  ${MODE === 'server' && o.phone ? `<a class="btn wa w" id="sdWa" target="_blank" rel="noopener" aria-disabled="true" style="opacity:.6">${ic('wa')}<span>Preparing the link…</span></a>` : ''}
  ${canShare ? `<button class="btn p w" id="sdShare">${ic('share')}Share the PDF (choose WhatsApp)</button>` : ''}
  <button class="btn w" id="sdOpen">${ic('eye')}Open / print</button><button class="btn w" id="sdDl">${ic('dl')}Download PDF</button></div>
  <p class="mut" style="font-size:13px;margin-bottom:0">${MODE === 'server' && o.phone ? `<b>Send on WhatsApp</b> opens ${esc(o.who || 'the tenant')}'s chat (${esc(phoneDigits(o.phone))}) with a message and a private link to this PDF. ` : ''}${canShare ? '<b>Share the PDF</b> sends the file itself: pick WhatsApp, then the tenant. ' : ''}${!canShare && MODE !== 'server' ? 'Download the PDF, then attach it in the tenant\'s WhatsApp chat.' : ''}</p>`, 'wide');
  $('#sdOpen').onclick = () => { const u = URL.createObjectURL(o.blob); const w = window.open(u, '_blank'); if (!w) download(o.name, o.blob); };
  $('#sdDl').onclick = () => download(o.name, o.blob);
  const sh = $('#sdShare'); if (sh) sh.onclick = async () => { try { await navigator.share({ files: [file], title: o.title, text: o.text }); if (o.onSent) o.onSent('share'); } catch (e) { if (e && e.name !== 'AbortError') toast('Sharing did not work here. Use Download.'); } };
  const wa = $('#sdWa');
  if (wa) (o.url ? Promise.resolve({ url: o.url }) : putFile(o.blob, 'pdf', o.name, { title: o.title })).then((r) => { if (o.onUrl) o.onUrl(r.url); wa.href = waLink(o.phone, o.text + '\n\n' + absUrl(r.url)); wa.removeAttribute('aria-disabled'); wa.style.opacity = ''; wa.querySelector('span').textContent = 'Send on WhatsApp to ' + (o.who || 'the tenant'); wa.onclick = () => o.onSent && o.onSent('wa'); })
    .catch((e) => { wa.querySelector('span').textContent = 'Link not ready: ' + (e.message || 'offline'); });
}
function pdfHeader(P, title, sub) {
  const s = S.settings, W = P.W;
  P.rect(0, 0, W, 96, { fill: '#062b2e' }); P.rect(0, 96, W, 5, { fill: '#84cc16' }); P.rect(W - 170, 96, 170, 5, { fill: '#f2701d' });
  P.logo(46, 16, 64);
  P.text(s.name, 122, 48, { size: 21, bold: true, color: '#ffffff' });
  P.text(s.company + ' · ' + s.office, 122, 66, { size: 9.5, color: '#9fd8cf' });
  if (s.address) P.text(s.address, 122, 80, { size: 9, color: '#9fd8cf' });
  P.text(title, W - 46, 46, { size: 14, bold: true, color: '#ffffff', align: 'right' });
  if (sub) P.text(sub, W - 46, 64, { size: 9.5, color: '#bef264', align: 'right' });
}
function pdfCard(P, x, y, w, title, rows, color) {
  const h = 30 + rows.length * 26; P.rect(x, y, w, h, { fill: '#f3f7f6', r: 10 }); P.rect(x, y, 5, h, { fill: color || '#0f766e', r: 2 });
  P.text(title, x + 16, y + 20, { size: 9, bold: true, color: color || '#0f766e' });
  rows.forEach(([k, v], i) => { const yy = y + 34 + i * 26; P.text(k, x + 16, yy + 6, { size: 7.8, color: '#566d72' }); P.text(String(v || '—').slice(0, 52), x + 16, yy + 18, { size: 10, bold: true }); });
  return y + h;
}
function pdfTile(P, x, y, w, h, label, value, sub, fill) {
  P.rect(x, y, w, h, { fill, r: 10 }); P.text(label, x + 12, y + 18, { size: 8.5, bold: true, color: '#ffffff' });
  let sz = 16; while (P.width(value, sz, true) > w - 22 && sz > 8) sz -= .5; P.text(value, x + 12, y + 42, { size: sz, bold: true, color: '#ffffff' }); if (sub) P.text(sub, x + 12, y + h - 10, { size: 7.8, color: '#e6fffb' });
}
function pdfSection(P, y, n, title) { y = P.ensure(y, 50); P.circle(P.ml + 9, y + 9, 9, { fill: '#0f766e' }); P.text(String(n), P.ml + 9, y + 12.5, { size: 9.5, bold: true, color: '#ffffff', align: 'center' }); P.text(title.toUpperCase(), P.ml + 26, y + 13, { size: 11, bold: true, color: '#062b2e' }); P.line(P.ml + 26 + P.width(title.toUpperCase(), 11, true) + 8, y + 9, P.W - P.mr, y + 9, { color: '#dbe5e3' }); return y + 26; }
function pdfFooter(label) {
  return (P, i, n) => { P.line(P.ml, P.H - 40, P.W - P.mr, P.H - 40, { color: '#dbe5e3' }); P.text(S.settings.name + ' · ' + label, P.ml, P.H - 26, { size: 8, color: '#7b8f93' }); P.text('Page ' + i + ' of ' + n, P.W - P.mr, P.H - 26, { size: 8, color: '#7b8f93', align: 'right' }); };
}

/* ================= agreements ================= */
function agrCalc(v) {
  const ret = +v.retainer || 0, rent = +v.rent || 0, first = +v.first || 0; const retPaid = Math.min(first, ret), rentPart = Math.max(0, first - ret);
  const months = rent ? Math.floor(rentPart / rent) : 0, part = rentPart - months * rent; const until = v.moveIn ? addMonths(v.moveIn, months) : '';
  return { retPaid, retOut: ret - retPaid, rentPart, months, part, until, remind: until ? addDays(until, -(+S.settings.remindBefore || 0)) : '', end: v.moveIn ? addDays(addMonths(v.moveIn, +v.term || 12), -1) : '' };
}
const agrStat = { draft: ['Draft', 'c-warn'], sent: ['Sent to tenant', 'c-teal'], signed: ['Signed', 'c-good'] };
function vAgreements() {
  const A = S.agreements.slice().sort((a, b) => (b.created || '').localeCompare(a.created || ''));
  const noAgr = tenantsActive().filter((t) => !S.agreements.some((a) => a.tenant === t.id));
  return `<div class="tbanner"><div class="bgp" style="background-image:url(${PHOTOS[1]})"></div><h1 style="color:#fff">Tenancy agreements</h1><p>Draft the agreement for a new tenant: the house, rent, the ${S.settings.retMonths}-month retainer and the months the first payment covers fill in by themselves. Make the PDF with the ${esc(S.settings.name)} logo and send it to the tenant's WhatsApp to sign.</p><div class="row" style="margin-top:12px"><button class="btn l" id="agNew">${ic('plus')}New agreement</button></div></div>
  <div class="kpis">${kpi('k1', 'Agreements', String(A.length), A.filter((a) => a.status === 'signed').length + ' signed', 'doc')}${kpi('k7', 'Waiting for signature', String(A.filter((a) => a.status === 'sent').length), 'sent to the tenant', 'clock')}${kpi('k2', 'Drafts', String(A.filter((a) => a.status === 'draft').length), 'not sent yet', 'doc')}${kpi('k6', 'Tenants without one', String(noAgr.length), noAgr.length ? noAgr.map((t) => t.house).join(', ') : 'everyone has an agreement', 'ten')}</div>
  <div class="card"><div class="hd"><h3>All agreements</h3></div>${A.length ? `<div class="scroll"><table class="stack"><thead><tr><th>No.</th><th>House</th><th>Tenant</th><th>Move-in</th><th class="r">Rent</th><th>First payment covers</th><th>Status</th><th></th></tr></thead><tbody>${A.map((a) => { const c = agrCalc(a); return `<tr><td><b>${esc(a.no)}</b></td><td>${esc(a.house)}</td><td><b>${esc(a.name)}</b><div class="mut" style="font-size:12.5px">${esc(a.phone)}</div></td><td>${fd(a.moveIn)}</td><td class="r num">${nf(a.rent)}</td><td>${nf(c.retPaid)} retainer + ${plural(c.months, 'month')}${c.months ? ' (to ' + fdShort(c.until) + ')' : ''}</td><td><span class="chip ${agrStat[a.status][1]}">${agrStat[a.status][0]}${a.status === 'signed' && a.signedOn ? ' ' + fdShort(a.signedOn) : ''}</span></td><td><div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn sm p" data-agpdf="${a.id}">${ic('doc')}PDF &amp; send</button><button class="btn sm" data-agedit="${a.id}">Edit</button>${a.status !== 'signed' ? `<button class="btn sm" data-agsign="${a.id}">Signed</button>` : ''}</div></td></tr>`; }).join('')}</tbody></table></div>` : '<div class="empty">No agreements yet. Tap <b>New agreement</b>.</div>'}</div>
  ${noAgr.length ? `<div class="card" style="margin-top:16px"><div class="hd"><h3>Current tenants without an agreement</h3></div><div class="row">${noAgr.map((t) => `<button class="btn sm" data-agfor="${t.id}">${ic('doc')}${esc(t.house)} · ${esc(t.name)}</button>`).join('')}</div></div>` : ''}`;
}
function agreementForm(a, pre) {
  const isNew = !a; pre = pre || {};
  const t = pre.tenant ? tenantById(pre.tenant) : a && a.tenant ? tenantById(a.tenant) : null;
  const hid = (a && a.house) || (t && t.house) || pre.house || (S.houses.find((h) => !houseTenant(h.id)) || S.houses[0]).id; const h = houseById(hid);
  const rent = a ? a.rent : t ? t.rent : h.rent; const at = t ? acct(t) : null;
  const v = a ? Object.assign({}, a) : { house: hid, name: t ? t.name : pre.name || '', phone: t ? t.phone : pre.phone || '', email: (t && t.email) || '', idNo: (t && t.idNo) || '', nokName: (t && t.nokName) || '', nokPhone: (t && t.nokPhone) || '', occupation: '', moveIn: t ? t.moveIn : TODAY(), rent, retainer: t ? t.retainer : rent * (+S.settings.retMonths || 0), first: at && at.total ? at.total : rent * (+S.settings.retMonths || 0) + rent, term: +S.settings.termMonths || 12, notice: +S.settings.noticeMonths || 1, special: '' };
  const f = (id, l, val, ty = 'text', x = '') => `<div class="fld"><label class="lbl" for="${id}">${l}</label><input id="${id}" type="${ty}" value="${esc(val)}" ${x}></div>`;
  modal(`<div class="hd"><h2>${isNew ? 'New tenancy agreement' : 'Agreement ' + esc(a.no)}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  <form id="agf"><div class="g2"><div class="fld"><label class="lbl" for="agH">House</label><select id="agH">${S.houses.map((x) => `<option value="${x.id}" ${x.id === v.house ? 'selected' : ''}>${x.id} · ${esc(x.type)} · ${houseTenant(x.id) ? esc(houseTenant(x.id).name) : 'vacant'}</option>`).join('')}</select></div>${f('agN', 'Tenant full name', v.name, 'text', 'required')}</div>
  <div class="g2">${f('agP', 'WhatsApp number', v.phone, 'tel', 'required inputmode="tel"')}${f('agI', 'National ID no.', v.idNo)}</div>
  <div class="g2">${f('agE', 'Email (optional)', v.email, 'email')}${f('agO', 'Occupation / employer (optional)', v.occupation)}</div>
  <div class="g2">${f('agKn', 'Next of kin', v.nokName)}${f('agKp', 'Next of kin phone', v.nokPhone, 'tel')}</div>
  <div class="g2">${f('agM', 'Move-in date', v.moveIn, 'date', 'required')}${f('agR', 'Monthly rent (' + cur() + ')', v.rent, 'text', 'inputmode="numeric" required')}</div>
  <div class="g2">${f('agRt', 'Retainer (' + S.settings.retMonths + ' month, refundable)', v.retainer, 'text', 'inputmode="numeric"')}${f('agF', t && at && at.total ? 'Paid so far (from the till)' : 'First payment (' + cur() + ')', v.first, 'text', 'inputmode="numeric"')}</div>
  <div class="g2">${f('agT', 'Term (months)', v.term, 'number')}${f('agNo', 'Notice to leave (months)', v.notice, 'number')}</div>
  <div id="agCalc"></div>
  <div class="fld"><label class="lbl" for="agS">Special terms (optional, printed in the agreement)</label><textarea id="agS" rows="2" placeholder="e.g. Parking slot 4 included. Pets not allowed.">${esc(v.special || '')}</textarea></div>
  <div class="row"><button class="btn p" type="submit">${ic('doc')}Save and make the PDF</button><button class="btn" type="button" id="agDraft">Save draft</button>${!t && isNew ? '<label class="row mut" style="gap:8px;font-size:13px"><input type="checkbox" id="agAdd" checked style="width:20px;min-height:20px">Also add this person as the tenant of the house</label>' : ''}</div></form>`, 'wide');
  const num2 = (id) => +String($('#' + id).value).replace(/\D/g, '') || 0;
  const read = () => ({ house: $('#agH').value, name: $('#agN').value.trim(), phone: $('#agP').value.trim(), idNo: $('#agI').value.trim(), email: $('#agE').value.trim(), occupation: $('#agO').value.trim(), nokName: $('#agKn').value.trim(), nokPhone: $('#agKp').value.trim(), moveIn: $('#agM').value, rent: num2('agR'), retainer: num2('agRt'), first: num2('agF'), term: Math.max(1, +$('#agT').value || 12), notice: Math.max(0, +$('#agNo').value || 1), special: $('#agS').value.trim() });
  const calc = () => { const x = read(), c = agrCalc(x); $('#agCalc').innerHTML = `<div class="split agcalc"><div class="eq"><span><small>First payment</small><b>${short(x.first)}</b></span><i>=</i><span style="background:rgba(132,204,22,.18)"><small>Retainer</small><b>${short(c.retPaid)}</b></span><i>+</i><span style="background:rgba(15,118,110,.14)"><small>Rent</small><b>${short(c.rentPart)}</b></span><i>→</i><span style="background:var(--deep);color:#fff"><small style="color:#9fd8cf">Months paid</small><b>${c.months}${c.part ? '+' : ''}</b></span></div>
    ${monthStrip(x.moveIn, c.months, c.part, x.rent)}
    <div class="mut" style="font-size:13px;margin-top:6px">${c.retOut > 0 ? `<b style="color:var(--bad)">Retainer still to pay: ${money(c.retOut)}.</b> ` : ''}${c.months ? `Rent is paid until <b>${fd(c.until)}</b>; WhatsApp reminder on ${fd(c.remind)}.` : 'No rent month is covered yet.'}${c.part ? ` Plus ${money(c.part)} toward the next month.` : ''} Agreement runs to ${fd(c.end)}.</div></div>`; };
  $$('#agf input, #agf select').forEach((el) => el.addEventListener('input', calc));
  $('#agH').onchange = () => { const hh = houseById($('#agH').value); if (!a && !t) { $('#agR').value = hh.rent; $('#agRt').value = hh.rent * (+S.settings.retMonths || 0); $('#agF').value = hh.rent * (+S.settings.retMonths || 0) + hh.rent; } calc(); };
  $('#agR').addEventListener('change', () => { if (!a && !t) $('#agRt').value = num2('agR') * (+S.settings.retMonths || 0); calc(); });
  calc();
  const store = (thenPdf) => {
    const x = read(); if (!x.name || !x.phone || !x.moveIn || !x.rent) { toast('Name, WhatsApp number, move-in date and rent are needed.'); return; }
    let rec = a;
    if (!rec) { S.seq.agr = (S.seq.agr || 0) + 1; rec = { id: uid(), no: 'SN-AGR-' + x.moveIn.slice(0, 4) + '-' + String(S.seq.agr).padStart(3, '0'), tenant: t ? t.id : null, status: 'draft', created: TODAY(), by: ME.id }; S.agreements.push(rec); }
    Object.assign(rec, x); if (rec.url) delete rec.url;
    const add = $('#agAdd'); if (add && add.checked && !rec.tenant) { const cur2 = houseTenant(x.house); if (cur2) { toast(x.house + ' already has a tenant (' + cur2.name + '). Not added.'); } else { const nt = { id: uid(), house: x.house, name: x.name, phone: x.phone, idNo: x.idNo, email: x.email, nokName: x.nokName, nokPhone: x.nokPhone, rent: x.rent, moveIn: x.moveIn, retainer: x.retainer, status: 'active', note: '' }; S.tenants.push(nt); rec.tenant = nt.id; notify(`${ME.name} added a new tenant with an agreement: ${x.name} in ${x.house}.`, 'ten'); } }
    else if (rec.tenant) { const tt = tenantById(rec.tenant); if (tt) ['email', 'idNo', 'nokName', 'nokPhone'].forEach((k) => { if (x[k]) tt[k] = x[k]; }); }
    save('core', 'more', 'misc'); closeModal(); rerender(); if (thenPdf) agreementSend(rec);
  };
  $('#agf').onsubmit = (e) => { e.preventDefault(); store(true); }; $('#agDraft').onclick = () => store(false);
}
function monthStrip(moveIn, months, part, rent) {
  if (!moveIn) return ''; const n = Math.max(6, Math.min(12, months + 3)); let s = '';
  for (let i = 0; i < n; i++) { const d = addMonths(moveIn, i); const st = i < months ? 'p' : i === months && part ? 'h' : 'o'; s += `<span class="ms ${st}" title="${fd(d)}"><b>${MON[+d.slice(5, 7) - 1]}</b><small>${d.slice(2, 4)}</small></span>`; }
  return `<div class="mstrip">${s}</div><div class="legend" style="color:var(--mut);margin-top:4px"><span><i style="background:var(--teal)"></i>Paid by the first payment</span><span><i style="background:var(--org)"></i>Part paid</span><span><i style="background:var(--s3)"></i>Still to pay</span></div>`;
}
function agreementPDF(a) {
  const s = S.settings, c = agrCalc(a), h = houseById(a.house); const P = SNPDF.doc({ title: 'Tenancy agreement ' + a.no, top: 124, bottom: 62 });
  P.onNewPage = (D) => pdfHeader(D, 'TENANCY AGREEMENT', 'No. ' + a.no); P.footer = (D, i, n) => { pdfFooter('Tenancy agreement ' + a.no)(D, i, n); D.text('Tenant\'s initials: ________', D.W - D.mr - 70, D.H - 26, { size: 8, color: '#7b8f93', align: 'right' }); };
  P.page(); const L = P.ml, R = P.W - P.mr, CW = R - L; let y = 122;
  y = P.para(`This agreement is made on ${fdLong(a.created || TODAY())} between ${s.name} (the Landlord)${s.owner ? ', represented by its Director ' + s.owner : ''}, managed by ${s.company} (the Agent), and the Tenant named below, for the house described below.`, L, y, CW, { size: 10, color: '#2a3f45' }) + 10;
  const half = (CW - 14) / 2;
  const y1 = pdfCard(P, L, y, half, 'THE TENANT', [['Full name', a.name], ['WhatsApp / phone', a.phone], ['National ID no.', a.idNo], ['Next of kin', [a.nokName, a.nokPhone].filter(Boolean).join(' · ')], ['Occupation / employer', a.occupation || a.email]], '#0f766e');
  const y2 = pdfCard(P, L + half + 14, y, half, 'THE HOUSE', [['House', a.house + ' · ' + BNAME[h.block || blockOf(a.house)]], ['Type', h.type], ['Address', s.address], ['Move-in date', fdLong(a.moveIn)], ['Term', a.term + ' months, to ' + fdLong(c.end)]], '#f2701d');
  y = Math.max(y1, y2) + 18;
  y = pdfSection(P, y, 1, 'Rent, retainer and first payment');
  const tw = (CW - 30) / 4; [['MONTHLY RENT', money(a.rent), 'due on day ' + pd(a.moveIn).getDate() + ' of each month', '#0f766e'], ['RETAINER', money(a.retainer), (+s.retMonths || 1) + ' month, refundable', '#65a30d'], ['FIRST PAYMENT', money(a.first), 'retainer is kept first', '#2563eb'], ['RENT PAID UNTIL', c.months ? fd(c.until) : 'Not yet', plural(c.months, 'month') + ' covered', '#f2701d']]
    .forEach((x, i) => pdfTile(P, L + i * (tw + 10), y, tw, 64, x[0], x[1], x[2], x[3]));
  y += 78;
  // equation
  P.rect(L, y, CW, 36, { fill: '#f3f7f6', r: 8 }); const eq = `${money(a.first)}  =  ${money(c.retPaid)} retainer  +  ${money(c.rentPart)} rent  →  ${plural(c.months, 'month')} paid${c.part ? ' + ' + money(c.part) + ' toward the next' : ''}`;
  P.text(eq, L + CW / 2, y + 22, { size: 10, bold: true, color: '#062b2e', align: 'center' }); y += 48;
  // month strip
  const n = Math.max(6, Math.min(12, c.months + 3)), bw = (CW - (n - 1) * 4) / n;
  for (let i = 0; i < n; i++) { const d = addMonths(a.moveIn, i); const fill = i < c.months ? '#0f766e' : i === c.months && c.part ? '#f2701d' : '#e3ecea'; const tc = i < c.months || (i === c.months && c.part) ? '#ffffff' : '#566d72'; const x = L + i * (bw + 4);
    P.rect(x, y, bw, 34, { fill, r: 6 }); P.text(MON[+d.slice(5, 7) - 1], x + bw / 2, y + 15, { size: 9, bold: true, color: tc, align: 'center' }); P.text(d.slice(0, 4), x + bw / 2, y + 27, { size: 7, color: tc, align: 'center' }); }
  y += 42; P.rect(L, y + 2, 8, 8, { fill: '#0f766e', r: 2 }); P.text('Paid by the first payment', L + 12, y + 9.5, { size: 8, color: '#566d72' }); P.rect(L + 130, y + 2, 8, 8, { fill: '#f2701d', r: 2 }); P.text('Part paid', L + 142, y + 9.5, { size: 8, color: '#566d72' }); P.rect(L + 196, y + 2, 8, 8, { fill: '#e3ecea', r: 2 }); P.text('Still to pay', L + 208, y + 9.5, { size: 8, color: '#566d72' });
  y += 20;
  if (c.retOut > 0) y = P.para(`Retainer still to pay: ${money(c.retOut)}. No rent month is counted until the retainer is complete.`, L, y, CW, { size: 9.5, bold: true, color: '#dc2626' }) + 4;
  y = P.para(`Rent is due on or before day ${pd(a.moveIn).getDate()} of each month${c.months ? ', next on ' + fdLong(c.until) : ''}. A WhatsApp reminder is sent ${s.remindBefore} days before. Pay by mobile money, bank or cash at the office and an e-receipt is sent on WhatsApp. Part payments are accepted; the balance stays owing. The retainer (${money(a.retainer)}) is held for the whole tenancy and refunded at move-out as in the terms below.`, L, y, CW, { size: 9.5, color: '#2a3f45' }) + 10;
  y = pdfSection(P, y, 2, 'Terms');
  const terms = String(s.agrTerms || NEWSET().agrTerms).split('\n').map((x) => x.trim()).filter(Boolean).map((x) => x.replace('{notice}', plural(+a.notice || 1, 'month') + '\'s'));
  if (a.special) terms.push('Special terms: ' + a.special);
  terms.forEach((tx, i) => { const lines = P.wrap(tx, CW - 22, 9.5); y = P.ensure(y, lines.length * 13 + 4); P.text((i + 1) + '.', L, y + 10, { size: 9.5, bold: true, color: '#0f766e' }); lines.forEach((ln, j) => P.text(ln, L + 20, y + 10 + j * 13, { size: 9.5, color: '#2a3f45' })); y += lines.length * 13 + 5; });
  y += 6; y = pdfSection(P, y, 3, 'Move-in check');
  y = P.ensure(y, 70); const cw3 = (CW - 20) / 3; ['Keys handed over (number)', 'Yaka meter reading', 'Water meter reading'].forEach((k, i) => { const x = L + i * (cw3 + 10); P.rect(x, y, cw3, 46, { stroke: '#cfdcda', r: 8, lw: 1 }); P.text(k, x + 10, y + 15, { size: 8, color: '#566d72' }); P.line(x + 10, y + 36, x + cw3 - 10, y + 36, { color: '#9fb3b0', dash: [2, 2] }); });
  y += 54; y = P.para('The house was inspected with the Tenant at move-in. Condition photos (time-stamped) are kept by the Agent and used at move-out.', L, y, CW, { size: 9, color: '#566d72' }) + 10;
  y = pdfSection(P, y, 4, 'Signatures'); y = P.ensure(y, 120);
  const sw = (CW - 20) / 3; [['TENANT', a.name], ['FOR ' + s.company.toUpperCase(), 'Name and title'], ['WITNESS', 'Name']].forEach(([k, v], i) => { const x = L + i * (sw + 10); P.rect(x, y, sw, 104, { fill: '#f9fbfb', stroke: '#dbe5e3', r: 10, lw: 1 }); P.text(k.length > 30 ? k.slice(0, 30) + '…' : k, x + 10, y + 16, { size: 8, bold: true, color: '#0f766e' }); P.text(v, x + 10, y + 32, { size: 9, color: '#2a3f45' }); P.line(x + 10, y + 66, x + sw - 10, y + 66, { color: '#0b1d22' }); P.text('Signature', x + 10, y + 77, { size: 7.5, color: '#7b8f93' }); P.line(x + 10, y + 94, x + sw - 10, y + 94, { color: '#9fb3b0', dash: [2, 2] }); P.text('Date', x + 10, y + 101, { size: 7, color: '#7b8f93' }); });
  return P.blob();
}
function agreementSend(a) {
  let blob; try { blob = agreementPDF(a); } catch (e) { toast('Could not make the PDF: ' + e.message); return; }
  const first = a.name.split(' ')[0]; const c = agrCalc(a);
  sendDoc({ blob, name: `Tenancy-agreement-${a.house}-${a.name.replace(/[^A-Za-z0-9]+/g, '-')}.pdf`, title: 'Agreement ' + a.no, phone: a.phone, who: first, url: a.url,
    text: `Hello ${first},\n\nWelcome to *${S.settings.name}*. Here is your tenancy agreement for *House ${a.house}*.\n\nRent: ${money(a.rent)} a month · Retainer: ${money(a.retainer)} (refundable)\nFirst payment ${money(a.first)} covers ${plural(c.months, 'month')}${c.months ? ', rent paid until *' + fd(c.until) + '*' : ''}.\n\nPlease read it, sign it and bring or send back the signed copy.\n\n— ${S.settings.company}\nOffice: ${S.settings.office}`,
    onUrl: (u) => { if (a.url !== u) { a.url = u; save('more'); } }, onSent: () => { if (a.status === 'draft') { a.status = 'sent'; a.sentOn = TODAY(); save('more'); setTimeout(rerender, 300); } } });
}

/* ================= Tenant Trust CV ================= */
function vTrust() {
  const past = S.tenants.filter((t) => t.status === 'left' && !t.pending), act = tenantsActive().filter((t) => !t.pending);
  const row = (t) => { const k = trustStats(t); const cv = S.cvs.filter((c) => c.tenant === t.id).slice(-1)[0];
    return `<div class="it"><span class="grade" style="background:${k.grade[2]}">${k.grade[0]}</span><div style="flex:1"><b>${esc(t.name)}</b> · ${esc(t.house)} <span class="mut" style="font-size:12.5px">${fdShort(t.moveIn)} ${t.moveIn.slice(2, 4)} – ${t.status === 'left' ? fdShort(t.moveOut) + ' ' + t.moveOut.slice(2, 4) : 'now'}</span>
    <div class="dots">${k.rec.slice(-24).map((r) => `<i class="d-${r.st}" title="${fd(r.due)}: ${r.st === 'ontime' ? 'on time' : r.st}"></i>`).join('')}</div>
    <div class="mut" style="font-size:12.5px">Lived ${plural(k.months, 'month')} · paid on time ${k.on}/${k.tot} · ${esc(k.cond || 'condition not recorded')}${k.owed ? ' · owes ' + money(k.owed) : ''}${cv ? ' · CV ' + esc(cv.code) + ' issued ' + fdShort(cv.issued) : ''}</div></div>
    <button class="btn sm p" data-cv="${t.id}">${ic('cv')}${cv ? 'Re-issue' : 'Make'} Trust CV</button></div>`; };
  return `<div class="tbanner"><div class="bgp" style="background-image:url(${PHOTOS[2]})"></div><h1 style="color:#fff">Tenant Trust CV</h1><p>When a good tenant leaves, give them a verified PDF: months lived, rent paid on time, how the house was left. The next landlord scans the QR code to check it. Only with the tenant's consent.</p>
  <div class="row" style="margin-top:12px"><input id="cvCode" placeholder="Check a code, e.g. SN-7K3P-9QX2" style="max-width:300px;background:rgba(255,255,255,.95);color:#0b1d22"><button class="btn sm l" id="cvCheck">${ic('eye')}Check a tenant</button></div></div>
  <div class="grid"><div class="card s7"><div class="hd"><h3>Tenants who moved out</h3></div>${past.length ? `<div class="list">${past.map(row).join('')}</div>` : '<div class="empty">Nobody has moved out yet.</div>'}</div>
  <div class="card s5"><div class="hd"><h3>Current tenants · record so far</h3></div>${act.length ? `<div class="list">${act.map(row).join('')}</div>` : '<div class="empty">No current tenants.</div>'}
  <div class="legend" style="color:var(--mut);margin-top:10px"><span><i class="d-ontime"></i>On time (within ${S.settings.grace} days)</span><span><i class="d-late"></i>Late</span><span><i class="d-part"></i>Part paid</span><span><i class="d-unpaid"></i>Unpaid</span></div></div></div>`;
}
function trustForm(t) {
  const k = trustStats(t);
  modal(`<div class="hd"><h2>Tenant Trust CV · ${esc(t.name)}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  <div class="cvhead"><span class="grade big" style="background:${k.grade[2]}">${k.grade[0]}</span><div><b style="font-size:18px">${esc(k.grade[1])}</b><div class="mut">Lived ${plural(k.months, 'month')}, paid on time ${k.on} of ${k.tot}, ${esc((k.cond || 'condition not recorded').toLowerCase())}.</div></div></div>
  <div class="dots big" style="margin:12px 0">${k.rec.map((r) => `<i class="d-${r.st}" title="${fd(r.due)}"></i>`).join('')}</div>
  <div class="fld"><label class="lbl" for="cvCond">How the house was left</label><select id="cvCond">${[...CONDS, 'Still living there'].map((c) => `<option ${c === k.cond ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
  <div class="fld"><label class="lbl" for="cvNote">Note from the landlord (optional)</label><input id="cvNote" value="${esc(t.cvNote || '')}" placeholder="e.g. Kept the compound tidy. Good neighbour."></div>
  <label class="row" style="gap:10px;font-weight:600;margin-bottom:12px"><input type="checkbox" id="cvOk" style="width:22px;min-height:22px">${esc(t.name.split(' ')[0])} agrees that this record may be shared with other landlords</label>
  <button class="btn p w" id="cvGo">${ic('cv')}Make the verified PDF</button><p class="mut" style="font-size:12.5px">Uganda's Data Protection and Privacy Act needs the tenant's consent to share this. ${MODE === 'server' ? 'The PDF carries a code and QR that any landlord can check on this system.' : 'Verification codes work in the office version (PythonAnywhere or the office computer).'}</p>`, 'wide');
  $('#cvGo').onclick = async () => {
    if (!$('#cvOk').checked) { toast('Tick the consent box first.'); return; }
    t.cond = $('#cvCond').value === 'Still living there' ? t.cond : $('#cvCond').value; t.cvNote = $('#cvNote').value.trim(); const k2 = trustStats(t);
    const rows = [['Tenant', t.name], ['House', t.house + ' · ' + BNAME[blockOf(t.house)] + ' · ' + S.settings.name], ['Lived', fd(t.moveIn) + ' – ' + (t.status === 'left' ? fd(t.moveOut) : 'still living there') + ' (' + plural(k2.months, 'month') + ')'], ['Rent paid on time', k2.on + ' of ' + k2.tot + ' months (' + k2.pct + '%)'], ['House left', k2.cond || '—'], ['Balance', k2.owed ? money(k2.owed) + ' owing' : 'Nil — fully paid'], ['Grade', k2.grade[0] + ' — ' + k2.grade[1]]];
    let code = 'SN-LOCAL-' + uid().slice(-4).toUpperCase(), url = '';
    if (MODE === 'server') { try { const r = await api('/api/verify', { rows }); code = r.code; url = absUrl(r.url); } catch (e) { toast('Could not register the code: ' + e.message); return; } }
    const cv = { id: uid(), tenant: t.id, code, url, issued: TODAY(), by: ME.id, grade: k2.grade[0], on: k2.on, tot: k2.tot }; S.cvs.push(cv);
    notify(`${ME.name} issued a Tenant Trust CV for ${t.name} (${t.house}): grade ${k2.grade[0]}, code ${code}.`, 'ten'); save('core', 'more', 'misc');
    const blob = trustPDF(t, k2, cv); const first = t.name.split(' ')[0];
    sendDoc({ blob, name: `Tenant-Trust-CV-${t.name.replace(/[^A-Za-z0-9]+/g, '-')}.pdf`, title: 'Tenant Trust CV', phone: t.phone, who: first,
      text: `Hello ${first},\n\nThank you for being our tenant at *${S.settings.name}*. Here is your *Tenant Trust CV*: lived ${plural(k2.months, 'month')}, rent paid on time ${k2.on} of ${k2.tot} months${k2.cond ? ', ' + k2.cond.toLowerCase() : ''}.\n\nShow it to your next landlord. They can check it with code *${code}*${url ? ' at ' + url : ''}.\n\n— ${S.settings.company}` });
  };
}
function trustPDF(t, k, cv) {
  const s = S.settings, P = SNPDF.doc({ title: 'Tenant Trust CV ' + t.name, top: 124 }); P.onNewPage = (D) => pdfHeader(D, 'TENANT TRUST CV', 'Verified rental record'); P.footer = pdfFooter('Tenant Trust CV ' + cv.code);
  P.page(); const L = P.ml, R = P.W - P.mr, CW = R - L; let y = 128;
  P.text(t.name, L, y + 22, { size: 24, bold: true, color: '#062b2e' }); P.text(`Tenant of House ${t.house} · ${BNAME[blockOf(t.house)]} · ${s.name}`, L, y + 42, { size: 11, color: '#2a3f45' });
  P.text(`${fdLong(t.moveIn)} – ${t.status === 'left' ? fdLong(t.moveOut) : 'still living there'}`, L, y + 58, { size: 10, color: '#566d72' });
  if (t.idNo) P.text('National ID ending …' + t.idNo.slice(-4), L, y + 73, { size: 9, color: '#7b8f93' });
  P.circle(R - 44, y + 38, 40, { fill: k.grade[2] }); P.text(k.grade[0], R - 44, y + 52, { size: 40, bold: true, color: '#ffffff', align: 'center' }); P.text(k.grade[1], R - 44, y + 94, { size: 9, bold: true, color: k.grade[2], align: 'center' });
  y += 112;
  const tw = (CW - 30) / 4, th = 118; const tiles = [['MONTHS LIVED', String(k.months), k.extraDays > 0 ? '+ ' + plural(k.extraDays, 'day') : 'full months', Math.min(1, k.months / 24), '#0f766e'], ['PAID ON TIME', k.on + '/' + k.tot, k.pct + '% of months', k.tot ? k.on / k.tot : 0, '#16a34a'], ['HOUSE LEFT', (k.cond || '—').split(' ')[0], (k.cond || 'not recorded').split('(')[0].replace(/^\S+\s?/, '').trim() || ' ', /clean/i.test(k.cond) ? 1 : /fair/i.test(k.cond) ? .75 : /needed/i.test(k.cond) ? .5 : .25, '#2563eb'], ['BALANCE', k.owed ? short(k.owed) : 'Nil', k.owed ? 'still owing' : 'fully paid', k.owed ? .2 : 1, k.owed ? '#dc2626' : '#65a30d']];
  tiles.forEach(([lab, big, sub, frac, col], i) => { const x = L + i * (tw + 10); P.rect(x, y, tw, th, { fill: '#f3f7f6', r: 12 }); const cx = x + tw / 2, cy = y + 50, r = 30; P.arc(cx, cy, r, 0, Math.PI * 2 - .001, { color: '#dfe8e6', lw: 7 }); if (frac > 0) P.arc(cx, cy, r, 0, Math.PI * 2 * Math.min(.999, frac), { color: col, lw: 7 });
    P.text(big, cx, cy + 6, { size: big.length > 5 ? 12 : 16, bold: true, color: '#062b2e', align: 'center' }); P.text(lab, cx, y + 96, { size: 8, bold: true, color: col, align: 'center' }); P.text(sub, cx, y + 109, { size: 7.5, color: '#566d72', align: 'center' }); });
  y += th + 22;
  P.text('RENT PAYMENT HISTORY', L, y, { size: 10, bold: true, color: '#062b2e' }); y += 10;
  const rec = k.rec.slice(-36); const per = Math.min(18, Math.max(12, rec.length)); const bw = (CW - (per - 1) * 3) / per; const colr = { ontime: '#16a34a', late: '#f5b301', part: '#fb923c', unpaid: '#dc2626', due: '#cbd5e1' };
  rec.forEach((r, i) => { const row = Math.floor(i / per), col = i % per; const x = L + col * (bw + 3), yy = y + row * 34; P.rect(x, yy, bw, 22, { fill: colr[r.st], r: 4 }); P.text(MON[+r.due.slice(5, 7) - 1].charAt(0), x + bw / 2, yy + 14.5, { size: 8, bold: true, color: '#ffffff', align: 'center' }); P.text(r.due.slice(2, 4), x + bw / 2, yy + 31, { size: 6.5, color: '#7b8f93', align: 'center' }); });
  y += Math.ceil(rec.length / per) * 34 + 6;
  [['On time', '#16a34a'], ['Late', '#f5b301'], ['Part paid', '#fb923c'], ['Unpaid', '#dc2626']].forEach(([l, c], i) => { P.rect(L + i * 80, y, 8, 8, { fill: c, r: 2 }); P.text(l, L + i * 80 + 12, y + 7.5, { size: 8, color: '#566d72' }); });
  y += 26;
  P.rect(L, y, CW, 56, { fill: '#062b2e', r: 12 }); P.text('In short', L + 16, y + 20, { size: 8.5, bold: true, color: '#bef264' });
  P.text(`Lived ${plural(k.months, 'month')}, paid on time ${k.on}/${k.tot}${k.cond ? ', ' + k.cond.split('(')[0].trim().toLowerCase() : ''}${k.owed ? ', owes ' + money(k.owed) : ', no balance'}.`, L + 16, y + 40, { size: 12, bold: true, color: '#ffffff' });
  y += 70;
  if (t.cvNote) { y = P.para('Landlord\'s note: "' + t.cvNote + '"', L, y, CW, { size: 10, color: '#2a3f45' }) + 10; }
  const vh = 128; P.rect(L, y, CW, vh, { stroke: '#0f766e', lw: 1.4, r: 12 });
  if (cv.url) P.qr(cv.url, L + 12, y + 12, vh - 24); const tx = L + (cv.url ? vh + 6 : 16);
  P.text('VERIFICATION', tx, y + 24, { size: 9, bold: true, color: '#0f766e' }); P.text(cv.code, tx, y + 50, { size: 20, bold: true, color: '#062b2e' });
  y = P.para(cv.url ? 'Scan the QR code or open ' + cv.url + ' to check that this record is genuine.' : 'Call the office to confirm this code: ' + s.office + '.', tx, y + 60, R - tx - 14, { size: 9, color: '#2a3f45' });
  P.text(`Issued ${fdLong(cv.issued)} by ${s.company} · ${s.office}`, tx, y + 12, { size: 8.5, color: '#566d72' });
  y = Math.max(y + 30, y);
  P.para('Issued with the tenant\'s consent from ' + s.name + '\'s rent records. "On time" means paid within ' + s.grace + ' days of the due date. Check the code before relying on this record.', L, P.H - 82, CW, { size: 7.5, color: '#7b8f93' });
  return P.blob();
}

/* ================= homes & moves (move-out marketplace) ================= */
function listingsLocal() {
  const out = []; S.houses.forEach((h) => { const t = houseTenant(h.id); if (!t) out.push({ house: h.id, block: h.block, type: h.type, rent: h.rent, from: TODAY(), now: true }); else if (t.notice && t.notice.moveOut) out.push({ house: h.id, block: h.block, type: h.type, rent: h.rent, from: t.notice.moveOut, now: false, t }); });
  return out;
}
function vMoves() {
  const L = listingsLocal(); const reqs = S.requests.filter((r) => r.status === 'new'); const I = S.interest.slice().sort((a, b) => (b.ts || 0) - (a.ts || 0));
  return `<div class="tbanner"><div class="bgp" style="background-image:url(${PHOTOS[0]})"></div><h1 style="color:#fff">Homes &amp; moves</h1><p>When a tenant gives notice, the house is listed here and in the Tenant corner for other tenants who want to move. No broker fee. Tenants can also ask to split rent here.</p></div>
  <div class="kpis">${kpi('k1', 'Homes free or soon free', String(L.length), L.filter((l) => l.now).length + ' now · ' + L.filter((l) => !l.now).length + ' after notice', 'home')}${kpi('k2', 'Tenants giving notice', String(tenantsActive().filter((t) => t.notice).length), 'move-outs coming', 'out')}${kpi('k3', 'Interested tenants', String(I.filter((x) => x.status === 'new').length), 'no broker fee', 'users')}${kpi('k6', 'Requests to answer', String(reqs.length), 'from the Tenant corner', 'bell')}</div>
  ${reqs.length ? `<div class="card" style="margin-bottom:16px"><div class="hd"><h3>Requests from tenants</h3></div><div class="list">${reqs.map((r) => `<div class="it"><span class="dot" style="background:${r.kind === 'split' ? 'var(--violet)' : 'var(--org)'}">${ic(r.kind === 'split' ? 'split' : 'out')}</span><div style="flex:1"><b>${r.kind === 'split' ? 'Split my rent' : 'Notice to move out'}</b> · ${esc(r.house)} ${esc(r.name)} <span class="mut">${fd(r.date)}</span><div class="mut" style="font-size:13px">${r.kind === 'notice' ? 'Moving out on ' + (r.moveOut ? fd(r.moveOut) : 'a date to agree') + '. ' : ''}${esc(r.msg || '')}</div></div><div class="row" style="gap:6px">${r.kind === 'notice' ? `<button class="btn sm p" data-reqok="${r.id}">Confirm notice</button>` : `<button class="btn sm p" data-reqplan="${r.id}">Make a plan</button>`}${houseTenant(r.house) || r.phone ? `<a class="btn sm wa" target="_blank" rel="noopener" href="${esc(waLink(r.phone || (houseTenant(r.house) || {}).phone, 'Hello ' + (r.name || '').split(' ')[0] + ', we received your request. '))}">${ic('wa')}</a>` : ''}<button class="btn sm" data-reqno="${r.id}">Close</button></div></div>`).join('')}</div></div>` : ''}
  <div class="listings">${L.map((l) => { const ii = I.filter((x) => x.want === l.house && x.status !== 'closed'); return `<div class="lcard"><div class="lhead" style="background:${bcol(l.block)}"><b>${l.house}</b><span>${esc(l.type)}</span>${ic('home', 'roof')}</div>
  <div class="lbody"><div class="num" style="font-size:20px;font-weight:800">${money(l.rent)}<small class="mut" style="font-size:12px;font-weight:500"> / month</small></div><span class="chip ${l.now ? 'c-good' : 'c-warn'}">${l.now ? 'Free now' : 'Free from ' + fd(l.from)}</span> <span class="chip c-teal">No broker fee</span>
  ${l.t ? `<p class="mut" style="font-size:12.5px;margin:8px 0 0">${esc(l.t.name)} gave notice on ${fd(l.t.notice.given)}.</p>` : ''}
  <h4 style="margin:12px 0 6px">${ii.length ? plural(ii.length, 'tenant') + ' interested' : 'Nobody interested yet'}</h4>${ii.map((x) => `<div class="row" style="gap:6px;font-size:13px;margin-bottom:6px"><b style="flex:1">${esc(x.name)}${x.house ? ' (' + esc(x.house) + ')' : ''}</b><a class="btn sm wa" target="_blank" rel="noopener" href="${esc(waLink(x.phone, `Hello ${x.name.split(' ')[0]}, House ${l.house} (${l.type}, ${money(l.rent)}/month) can be yours from ${fd(l.from)}. No broker fee. Shall we arrange a viewing? — ${S.settings.company}`))}">${ic('wa')}Offer</a>${!houseTenant(l.house) ? `<button class="btn sm" data-movein="${x.id}">Move in</button>` : ''}</div>`).join('')}
  <div class="row" style="margin-top:10px"><button class="btn sm wa" data-shareall="${l.house}">${ic('wa')}Tell all tenants</button>${l.t ? `<button class="btn sm" data-unnotice="${l.t.id}">Cancel notice</button>` : `<button class="btn sm p" data-agnew="${l.house}">${ic('doc')}Agreement</button>`}</div></div></div>`; }).join('') || '<div class="card empty" style="grid-column:1/-1">Every house is let and nobody has given notice.</div>'}</div>
`;
}
const shareText = (l) => `*${S.settings.name}* · House ${l.house} is ${l.now ? '*available now*' : '*available from ' + fd(l.from) + '*'}\n${l.type} · ${money(l.rent)} a month · ${BNAME[l.block]}\n\nOur tenants first, *no broker fee*. Interested? Reply here${MODE === 'server' ? ' or open the Tenant corner: ' + location.origin + '/#tenant' : ''}.\n— ${S.settings.company}`;
function shareListing(house) {
  const l = listingsLocal().find((x) => x.house === house); if (!l) return; const txt = shareText(l); const to = tenantsActive().filter((t) => t.house !== house);
  modal(`<div class="hd"><h2>Tell tenants about ${esc(house)}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div><div class="wapre">${esc(txt)}</div><div class="list" style="margin-top:10px">${to.map((t) => `<div class="it"><b style="flex:1">${esc(t.house)} · ${esc(t.name)}</b><a class="btn sm wa" target="_blank" rel="noopener" href="${esc(waLink(t.phone, txt))}">${ic('wa')}Send</a></div>`).join('')}</div>`);
}
function noticeForm(t) {
  modal(`<div class="hd"><h2>${esc(t.name)} gives notice · ${esc(t.house)}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  <div class="g2"><div class="fld"><label class="lbl" for="nGiven">Notice given on</label><input type="date" id="nGiven" value="${t.notice ? t.notice.given : TODAY()}"></div><div class="fld"><label class="lbl" for="nOut">Moving out on</label><input type="date" id="nOut" value="${t.notice ? t.notice.moveOut : addMonths(TODAY(), +S.settings.noticeMonths || 1)}"></div></div>
  <p class="mut" style="font-size:13px">${esc(t.house)} will be listed in Homes &amp; moves and in the Tenant corner, so other tenants can ask for it with no broker fee.</p>
  <div class="row"><button class="btn p" id="nSave">Save notice</button>${t.notice ? '<button class="btn d" id="nDel">Cancel the notice</button>' : ''}</div>`);
  $('#nSave').onclick = () => { t.notice = { given: $('#nGiven').value, moveOut: $('#nOut').value, by: ME.id, via: 'Office' }; notify(`${t.house} (${t.name}) gave notice: moving out on ${fd(t.notice.moveOut)}. Listed in Homes & moves.`, 'ten'); save('core', 'misc'); closeModal(); rerender(); };
  const d = $('#nDel'); if (d) d.onclick = () => { delete t.notice; save('core'); closeModal(); rerender(); };
}

/* ================= split rent ("Rent now, pay small") ================= */
function vPlans() {
  const P = S.plans.slice().sort((a, b) => (b.created || '').localeCompare(a.created || '')); const act = P.filter((p) => p.status === 'active');
  const out = sum(act, (p) => sum(p.inst, (i) => i.amount - (i.paid || 0))); const adv = sum(P.filter((p) => p.status !== 'cancelled'), (p) => p.rent);
  const reqs = S.requests.filter((r) => r.kind === 'split' && r.status === 'new'); const s = S.settings;
  return `<div class="tbanner"><div class="bgp" style="background-image:url(${PHOTOS[1]})"></div><h1 style="color:#fff">Rent now, pay small</h1><p>The tenant pays the month's rent in 2 parts. The funder (${esc(s.splitPartner)}) pays the landlord the full rent on the due date, so the block books always get the whole month. Instalments are collected for the funder.</p><div class="row" style="margin-top:12px"><button class="btn l" id="plNew">${ic('plus')}New split plan</button></div></div>
  <div class="kpis">${kpi('k6', 'Active plans', String(act.length), plural(reqs.length, 'request') + ' waiting', 'split')}${kpi('k1', 'Rent paid to landlord by funder', money(adv), 'counted as rent on the due date', 'cash')}${kpi('k2', 'Still to collect for the funder', money(out), 'from tenants, in instalments', 'clock')}${kpi('k3', 'Fee', (+s.splitFee || 0) + '%', 'set in Setup · partner ' + esc(s.splitPartner), 'tax')}</div>
  <div class="card"><div class="hd"><h3>Plans</h3></div>${P.length ? `<div class="list">${P.map((p) => `<div class="it" style="align-items:flex-start"><span class="dot" style="background:var(--violet)">${esc(p.house)}</span><div style="flex:1"><b>${esc(p.name)}</b> · ${money(p.rent)} for rent due ${fd(p.due)} <span class="chip ${p.status === 'active' ? 'c-warn' : p.status === 'done' ? 'c-good' : 'c-vac'}">${p.status === 'active' ? 'Paying' : p.status === 'done' ? 'Completed' : 'Cancelled'}</span>
  <div class="inst">${p.inst.map((i, k) => `<div class="ibox ${i.paid >= i.amount ? 'ok' : i.date < TODAY() ? 'late' : ''}"><small>Part ${k + 1} · ${fd(i.date)}</small><b class="num">${nf(i.amount)}</b><small>${i.paid >= i.amount ? 'Paid ' + fdShort(i.paidOn) : i.paid ? 'Paid ' + nf(i.paid) : 'Not paid'}</small>${p.status === 'active' && i.paid < i.amount ? `<div class="row" style="gap:4px;margin-top:4px"><button class="btn sm p" data-instpay="${p.id}:${k}">Paid</button><a class="btn sm wa" target="_blank" rel="noopener" href="${esc(waLink((tenantById(p.tenant) || {}).phone, `Hello ${p.name.split(' ')[0]}, part ${k + 1} of your split rent, ${money(i.amount - (i.paid || 0))}, is due on ${fd(i.date)}. — ${S.settings.company}`))}">${ic('wa')}</a></div>` : ''}</div>`).join('')}</div>
  <div class="mut" style="font-size:12.5px">Funder: ${esc(p.funder)}${p.fee ? ' · fee ' + money(p.fee) : ''} · landlord receipt ${p.payNo || '—'}</div></div>${p.status === 'active' ? `<button class="btn sm d" data-plcancel="${p.id}">Cancel</button>` : ''}</div>`).join('')}</div>` : '<div class="empty">No split plans yet.</div>'}</div>
  <p class="mut" style="font-size:13px">To work with a financing partner (for example a company such as Watu or Tugende), you first need an agreement with them; then put their name and fee in Setup. Until then ${esc(s.company)} can fund plans itself.</p>`;
}
function planForm(pre) {
  pre = pre || {}; const act = tenantsActive().filter((t) => !t.pending); const t0 = pre.tenant ? tenantById(pre.tenant) : act[0]; if (!t0) { toast('No tenants yet.'); return; }
  modal(`<div class="hd"><h2>New split plan</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  <div class="fld"><label class="lbl" for="plT">Tenant</label><select id="plT">${act.map((t) => `<option value="${t.id}" ${t.id === t0.id ? 'selected' : ''}>${t.house} · ${esc(t.name)}</option>`).join('')}</select></div>
  <div class="g2"><div class="fld"><label class="lbl" for="plA">Rent the funder pays now</label><input id="plA" inputmode="numeric"></div><div class="fld"><label class="lbl" for="plFee">Fee %</label><input id="plFee" type="number" value="${+S.settings.splitFee || 0}"></div></div>
  <div class="g2"><div class="fld"><label class="lbl" for="plD1">Part 1 due</label><input type="date" id="plD1"></div><div class="fld"><label class="lbl" for="plD2">Part 2 due</label><input type="date" id="plD2"></div></div>
  <div class="g2"><div class="fld"><label class="lbl" for="plF">Funder</label><input id="plF" value="${esc(S.settings.splitPartner)}"></div><div class="fld"><label class="lbl" for="plTo">Funder's money arrives in</label><select id="plTo"><option value="bank">Cash at bank</option><option value="momo">Mobile money</option><option value="cash">Cash at hand</option></select></div></div>
  <div id="plSum" class="split"></div><button class="btn p w" id="plGo">${ic('split')}Start the plan and record the full rent</button>`, 'wide');
  const fill = () => { const t = tenantById($('#plT').value), a = acct(t); $('#plA').value = Math.max(a.owed, a.nextAmt) || t.rent; $('#plD1').value = a.paidUntil < TODAY() ? TODAY() : a.paidUntil; $('#plD2').value = addDays($('#plD1').value, +S.settings.splitDays || 15); draw(); };
  const draw = () => { const amt = +$('#plA').value.replace(/\D/g, '') || 0, fee = Math.round(amt * (+$('#plFee').value || 0) / 100), tot = amt + fee, p1 = Math.ceil(tot / 2 / 1000) * 1000; $('#plSum').innerHTML = `<div class="ln" style="display:flex;justify-content:space-between"><span>Landlord gets now (full rent)</span><b class="num">${money(amt)}</b></div><div style="display:flex;justify-content:space-between"><span>Tenant pays part 1 on ${fd($('#plD1').value)}</span><b class="num">${money(p1)}</b></div><div style="display:flex;justify-content:space-between"><span>Tenant pays part 2 on ${fd($('#plD2').value)}</span><b class="num">${money(tot - p1)}</b></div>${fee ? `<div class="mut" style="font-size:12.5px">Includes a fee of ${money(fee)} for the funder.</div>` : ''}`; };
  $('#plT').onchange = fill; ['plA', 'plFee', 'plD1', 'plD2'].forEach((i) => ($('#' + i).oninput = draw)); fill();
  $('#plGo').onclick = () => { const t = tenantById($('#plT').value), amt = +$('#plA').value.replace(/\D/g, '') || 0; if (!(amt > 0)) return toast('Type the amount.'); const fee = Math.round(amt * (+$('#plFee').value || 0) / 100), tot = amt + fee, p1 = Math.ceil(tot / 2 / 1000) * 1000;
    S.seq.rcpt++; const pid = uid(); const funder = $('#plF').value.trim() || S.settings.splitPartner; const to = $('#plTo').value;
    S.payments.push({ id: pid, no: S.seq.rcpt, tenant: t.id, house: t.house, date: TODAY(), amount: amt, method: 'plan', acc: to, ref: 'Split plan · ' + funder, note: 'Paid by ' + funder + ' (split rent)', by: ME.id, ts: Date.now() });
    const plan = { id: uid(), tenant: t.id, house: t.house, name: t.name, rent: amt, fee, funder, due: acct(t).paidUntil, created: TODAY(), status: 'active', payId: pid, payNo: S.seq.rcpt, by: ME.id, inst: [{ date: $('#plD1').value, amount: p1, paid: 0 }, { date: $('#plD2').value, amount: tot - p1, paid: 0 }] };
    S.plans.push(plan); if (pre.req) { const r = S.requests.find((x) => x.id === pre.req); if (r) r.status = 'done'; }
    notify(`${ME.name} started a split-rent plan for ${t.house} (${t.name}): ${funder} pays ${money(amt)} now, tenant pays in 2 parts.`, 'pay'); save('core', 'pay', 'more', 'misc'); closeModal(); rerender(); showReceipt(pid); };
}

/* ================= voice reports (caretaker) ================= */
const LGN = { emu: 1, gumu: 1, kimu: 1, bbiri: 2, biri: 2, ebiri: 2, bubiri: 2, ssatu: 3, satu: 3, esatu: 3, busatu: 3, nnya: 4, ena: 4, buna: 4, ttaano: 5, taano: 5, etaano: 5, butaano: 5, mukaaga: 6, musanvu: 7, munaana: 8, mwenda: 9, kkumi: 10, kumi: 10 };
const ENN = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100 };
function parseVoice(raw) {
  let s = ' ' + String(raw || '').toLowerCase().replace(/[,]/g, '').replace(/\s+/g, ' ') + ' '; const r = { text: raw, house: '', amount: 0, kind: '' };
  const hn = { emu: 1, one: 1, bbiri: 2, biri: 2, two: 2, ssatu: 3, satu: 3, three: 3, nnya: 4, four: 4, ttaano: 5, taano: 5, five: 5 };
  let m = s.match(/\b([ab])\s*-?\s*([1-5])(?!\d)/) || s.match(/\b([ab])\s+(emu|bbiri|biri|ssatu|satu|nnya|ttaano|taano|one|two|three|four|five)\b/);
  if (m) { r.house = m[1].toUpperCase() + (hn[m[2]] || m[2]); s = s.replace(m[0], ' '); }
  else { const b = s.match(/block\s*([ab])\b/), h = s.match(/(?:house|nnyumba|enju|nyumba)\s*(?:no\.?\s*)?([1-5])\b/); if (b && h) r.house = b[1].toUpperCase() + h[1]; }
  if (r.house && !S.houses.some((h) => h.id === r.house)) r.house = '';
  let amt = 0; const w = s.trim().split(' ');
  const unit = (x) => (LGN[x] != null ? LGN[x] : /^\d+$/.test(x) ? +x : null);
  for (let i = 0; i < w.length; i++) {
    const x = w[i], nx = w[i + 1] || '';
    if (/^(omutwalo|mutwalo)$/.test(x)) amt += 10000; else if (/^(emitwalo|mitwalo)$/.test(x)) { amt += 10000 * (unit(nx) || 1); i++; }
    else if (/^(akakadde|kakadde)$/.test(x)) amt += 1e6; else if (/^(obukadde|bukadde)$/.test(x)) { amt += 1e6 * (unit(nx) || 1); i++; }
    else if (/^(akasiriivu|kasiriivu)$/.test(x)) amt += 1e5; else if (/^(obusiriivu|busiriivu)$/.test(x)) { amt += 1e5 * (unit(nx) || 1); i++; }
    else if (/^(olukumi|lukumi)$/.test(x)) amt += 1000; else if (/^(enkumi|nkumi)$/.test(x)) { amt += 1000 * (unit(nx) || 1); i++; }
  }
  if (!amt) { const d = s.match(/(\d+(?:\.\d+)?)\s*(k|m|million|thousand|000)?\b/); if (d) { let v = +d[1]; const u = d[2]; if (u === 'k' || u === 'thousand') v *= 1000; else if (u === 'm' || u === 'million') v *= 1e6; else if (u === '000') v *= 1000; amt = v; } }
  if (!amt) { let tot = 0, curr = 0, hit = false; w.forEach((x) => { if (ENN[x] != null) { hit = true; if (x === 'hundred') curr = (curr || 1) * 100; else curr += ENN[x]; } else if (x === 'thousand' && hit) { tot += (curr || 1) * 1000; curr = 0; } else if (x === 'million' && hit) { tot += (curr || 1) * 1e6; curr = 0; } }); amt = tot + (tot ? curr : 0); }
  r.amount = Math.round(amt);
  if (/(bbanja|banja|balance|basigazza|asigazza|owes|owing|sigadde|bammye)/.test(s)) r.kind = r.amount ? 'pay' : 'bal';
  if (/(kyonoon|yonoon|kukulukut|kutuse|kyafudde|broken|leak|repair|damage|ddaabiriz|ttaala|bulb|payipu|pipe|toilet|kabuyonjo)/.test(s) && !r.amount) r.kind = 'repair';
  if (!r.kind && r.amount) r.kind = 'pay';
  if (!r.kind && /(sasul|sasudd|wadde|aleese|baleese|paid|received)/.test(s)) r.kind = 'pay';
  return r;
}
let REC = null;
function vVoice() {
  const mine = isCare(); const V = S.voice.slice().sort((a, b) => b.ts - a.ts); const pend = V.filter((v) => v.status === 'pending'); const kn = { pay: 'Paid', bal: 'Balance asked', repair: 'Repair' };
  return `${mine ? '' : `<div class="tbanner"><div class="bgp" style="background-image:url(${PHOTOS[0]})"></div><h1 style="color:#fff">Voice reports</h1><p>The caretaker speaks in Luganda or English ("Olupya lwa A3 bali 50k"). The system writes it down, reads it back, and it waits here for you to approve before it counts.</p></div>`}
  <div class="grid"><div class="card ${mine ? 's12' : 's6'} voicecard"><div class="hd"><h3>${mine ? 'Speak, then check' : 'Record a report'}</h3><span class="sp"></span><span class="chip c-teal">${esc(S.settings.voiceLang === 'lug' ? 'Luganda + English' : 'English')}</span></div>
  <button class="mic" id="micBtn" aria-label="Start speaking">${ic('mic')}<span id="micTxt">Tap and speak</span><small id="micT"></small></button>
  <div class="examples"><span>"Olupya lwa A3 bali 50k"</span><span>"A ssatu basasudde emitwalo etaano"</span><span>"B2 bbanja"</span><span>"A4 payipu ekutuse"</span></div>
  <div class="fld" style="margin-top:12px"><label class="lbl" for="vTxt">What was heard (you can correct it)</label><textarea id="vTxt" rows="2" placeholder="Or type here"></textarea></div><button class="btn w" id="vRead">${ic('check')}Check this</button><div id="vCard"></div></div>
  <div class="card ${mine ? 's12' : 's6'}"><div class="hd"><h3>${mine ? 'My reports' : 'Waiting for approval · ' + pend.length}</h3></div><div class="list">${(mine ? V.filter((v) => v.by === ME.id).slice(0, 20) : V.slice(0, 40)).map((v) => `<div class="it vrow"><span class="dot" style="background:${v.kind === 'repair' ? 'var(--org)' : 'var(--teal)'}">${esc(v.house || '?')}</span><div style="flex:1"><b>${kn[v.kind] || 'Report'}${v.amount ? ' · ' + money(v.amount) : ''}</b> <span class="chip ${v.status === 'pending' ? 'c-warn' : v.status === 'approved' ? 'c-good' : 'c-vac'}">${v.status === 'pending' ? 'Waiting' : v.status === 'approved' ? 'Approved' : 'Not approved'}</span><div class="mut" style="font-size:12.5px">"${esc(v.text)}" · ${esc(userName(v.by))} · ${new Date(v.ts).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</div>${v.audio ? `<audio controls preload="none" src="${esc(v.audio)}"></audio>` : ''}</div>${!mine && v.status === 'pending' ? `<div class="row" style="gap:6px;flex-direction:column;align-items:stretch"><button class="btn sm p" data-vok="${v.id}">${ic('check')}Approve</button><button class="btn sm d" data-vno="${v.id}">Reject</button></div>` : ''}</div>`).join('') || '<div class="empty">No voice reports yet.</div>'}</div></div></div>`;
}
function speak(text) { try { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = .92; speechSynthesis.speak(u); } catch (e) {} }
async function toWav(blob) {
  const AC = window.AudioContext || window.webkitAudioContext; const ac = new AC(); const buf = await ac.decodeAudioData(await blob.arrayBuffer()); try { ac.close(); } catch (e) {}
  const rate = 16000, len = Math.max(1, Math.ceil(buf.duration * rate)); const off = new OfflineAudioContext(1, len, rate); const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start(); const r = await off.startRendering(); const d = r.getChannelData(0);
  const dv = new DataView(new ArrayBuffer(44 + d.length * 2)); const w = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); dv.setUint32(4, 36 + d.length * 2, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, rate, true); dv.setUint32(28, rate * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, d.length * 2, true);
  for (let i = 0; i < d.length; i++) { const v = Math.max(-1, Math.min(1, d[i])); dv.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true); }
  return new Blob([dv], { type: 'audio/wav' });
}
function bindVoice() {
  const btn = $('#micBtn'); if (!btn) return; let audioUrl = '';
  const setUI = (st, t) => { btn.classList.toggle('on', st === 'rec'); btn.classList.toggle('busy', st === 'busy'); $('#micTxt').textContent = t; };
  btn.onclick = async () => {
    if (REC && REC.mr && REC.mr.state === 'recording') { REC.mr.stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { toast('This phone browser cannot record. Type the report instead.'); return; }
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { toast('Allow the microphone to record (browser settings).'); return; }
    const chunks = []; const mr = new MediaRecorder(stream); REC = { mr, t0: Date.now(), live: '' };
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (SR) { try { const sr = new SR(); sr.lang = 'en-UG'; sr.interimResults = true; sr.continuous = true; sr.onresult = (e) => { REC.live = Array.from(e.results).map((x) => x[0].transcript).join(' '); if (!$('#vTxt').value || $('#vTxt').dataset.live) { $('#vTxt').value = REC.live; $('#vTxt').dataset.live = '1'; } }; sr.start(); REC.sr = sr; } catch (e) {} }
    mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    mr.onstop = async () => { stream.getTracks().forEach((x) => x.stop()); clearInterval(REC.tk); try { REC.sr && REC.sr.stop(); } catch (e) {} setUI('busy', 'Writing it down…');
      try { const wav = await toWav(new Blob(chunks, { type: mr.mimeType || 'audio/webm' }));
        if (MODE === 'server') { const r = await api('/api/voice', { data: await toB64(wav), mime: 'audio/wav', lang: S.settings.voiceLang || 'lug' }); audioUrl = r.url; if (r.text) { $('#vTxt').value = r.text; delete $('#vTxt').dataset.live; } else if (!$('#vTxt').value) toast(r.problem || 'Could not write it down. Type it.'); }
        else if (!$('#vTxt').value) toast('Speech-to-text works in the office version. Type the report.');
      } catch (e) { toast('Recording problem: ' + (e.message || e)); }
      setUI('idle', 'Tap and speak'); $('#micT').textContent = ''; if ($('#vTxt').value) readCard(); };
    mr.start(); setUI('rec', 'Listening… tap to stop'); REC.tk = setInterval(() => { const s = Math.round((Date.now() - REC.t0) / 1000); $('#micT').textContent = s + ' s'; if (s >= 20) mr.stop(); }, 500);
  };
  const readCard = () => {
    const p = parseVoice($('#vTxt').value); const box = $('#vCard'); const a = p.house && houseTenant(p.house) ? acct(houseTenant(p.house)) : null;
    if (!p.house) { box.innerHTML = `<div class="vres bad"><b>Which house?</b> Say the house, e.g. "A3" or "B ssatu".</div>`; speak('Which house? Please say the house again.'); return; }
    if (p.kind === 'bal') { const msg = a ? (a.owed ? `${p.house}, ${a.t.name.split(' ')[0]}, owes ${nf(a.owed)} shillings.` : `${p.house}, ${a.t.name.split(' ')[0]}, has no balance. Paid until ${fd(a.paidUntil)}.`) : `${p.house} is vacant.`; box.innerHTML = `<div class="vres"><span class="vh">${p.house}</span><div><small>Bbanja · Balance</small><b>${a && a.owed ? money(a.owed) : 'Nil'}</b><small>${esc(a ? a.t.name : 'Vacant')}</small></div></div>`; speak(msg); return; }
    const lab = p.kind === 'repair' ? ['Repair', 'Okuddaabiriza', 'var(--org)'] : ['Paid', 'Basasudde', 'var(--teal)'];
    box.innerHTML = `<div class="vres" style="border-color:${lab[2]}"><span class="vh" style="background:${lab[2]}">${p.house}</span><div><small>${lab[1]} · ${lab[0]}</small><b>${p.kind === 'repair' ? esc($('#vTxt').value.slice(0, 60)) : p.amount ? money(p.amount) : 'Amount?'}</b><small>${esc(a ? a.t.name : 'Vacant house')}</small></div></div>
    <div class="row" style="margin-top:10px"><button class="btn p" id="vYes" style="flex:1;min-height:60px;font-size:18px" ${p.kind === 'pay' && !p.amount ? 'disabled' : ''}>${ic('check')}Kituufu · Correct</button><button class="btn d" id="vNo" style="flex:1;min-height:60px;font-size:18px">${ic('x')}Sikyo · Again</button></div>`;
    speak(p.kind === 'repair' ? `${p.house}. Repair. Is that correct?` : p.amount ? `${p.house}. Paid ${nf(p.amount)} shillings. Is that correct?` : `${p.house}. How much was paid?`);
    $('#vNo').onclick = () => { box.innerHTML = ''; $('#vTxt').value = ''; audioUrl = ''; };
    const y = $('#vYes'); if (y) y.onclick = () => { const v = { id: uid(), ts: Date.now(), date: TODAY(), house: p.house, kind: p.kind || 'pay', amount: p.amount, text: $('#vTxt').value.trim(), by: ME.id, status: 'pending', audio: audioUrl };
      S.voice.push(v); notify(`${ME.name} reported by voice: ${p.house} ${p.kind === 'repair' ? 'repair' : 'paid ' + money(p.amount)} ("${v.text}"). Approve it in Voice reports.`, 'rem'); save('more', 'misc');
      speak('Saved. Thank you.'); toast('Saved. The office will approve it.'); audioUrl = ''; rerender(); };
  };
  $('#vRead').onclick = readCard;
}
function approveVoice(v) {
  if (v.kind === 'repair') { S.feedback.push({ id: uid(), date: v.date, house: v.house, name: userName(v.by), type: 'Repair request', rating: 3, scores: { water: 0, security: 0, clean: 0, repairs: 0 }, msg: v.text, status: 'new', via: 'Caretaker voice' }); v.status = 'approved'; v.okBy = ME.id; save('more', 'misc'); rerender(); toast('Added to Feedback as a repair.'); return; }
  const t = houseTenant(v.house); if (!t) { toast(v.house + ' has no tenant.'); return; }
  modal(`<div class="hd"><h2>Approve ${esc(v.house)} · ${money(v.amount)}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div><p>"${esc(v.text)}" — ${esc(userName(v.by))}</p>
  <div class="g2"><div class="fld"><label class="lbl" for="vaA">Amount</label><input id="vaA" inputmode="numeric" value="${v.amount}"></div><div class="fld"><label class="lbl" for="vaM">Paid by</label><select id="vaM">${TILLM.map((m) => `<option value="${m}">${METH[m].n}</option>`).join('')}</select></div></div>
  <div class="g2"><div class="fld"><label class="lbl" for="vaD">Date</label><input type="date" id="vaD" value="${v.date}"></div><div class="fld"><label class="lbl" for="vaR">Reference (mobile money / bank)</label><input id="vaR"></div></div><button class="btn p w" id="vaGo">${ic('rcpt')}Approve and make the receipt</button>`);
  $('#vaGo').onclick = () => { const amt = +$('#vaA').value.replace(/\D/g, '') || 0; if (!(amt > 0)) return; const m = $('#vaM').value; S.seq.rcpt++; const p = { id: uid(), no: S.seq.rcpt, tenant: t.id, house: t.house, date: $('#vaD').value || TODAY(), amount: amt, method: m, ref: m === 'cash' ? '' : $('#vaR').value.trim(), note: 'Caretaker voice report', by: v.by, okBy: ME.id, ts: Date.now() };
    S.payments.push(p); v.status = 'approved'; v.okBy = ME.id; v.payId = p.id; notify(`${ME.name} approved the caretaker's report: ${t.house} paid ${money(amt)} (receipt ${p.no}).`, 'pay'); save('core', 'pay', 'more', 'misc'); closeModal(); rerender(); showReceipt(p.id); };
}

/* ================= photos as evidence (time + GPS) ================= */
function getGPS(ms = 9000) {
  return new Promise((res) => { if (!navigator.geolocation) return res(null); let done = false; const fin = (v) => { if (!done) { done = true; res(v); } }; setTimeout(() => fin(null), ms);
    navigator.geolocation.getCurrentPosition((p) => fin({ lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6), acc: Math.round(p.coords.accuracy) }), () => fin(null), { enableHighAccuracy: true, timeout: ms, maximumAge: 60000 }); });
}
async function stampPhoto(file, lines) {
  const url = URL.createObjectURL(file); const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Not a picture')); i.src = url; });
  const k = Math.min(1, 1400 / Math.max(img.width, img.height)); const w = Math.round(img.width * k), h = Math.round(img.height * k); const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h); URL.revokeObjectURL(url);
  const fs = Math.max(15, Math.round(w / 40)), lh = fs * 1.35, bh = lines.length * lh + fs * .9; x.fillStyle = 'rgba(6,43,46,.8)'; x.fillRect(0, h - bh, w, bh); x.fillStyle = '#84cc16'; x.fillRect(0, h - bh, w, Math.max(3, fs / 5));
  x.fillStyle = '#fff'; x.font = `600 ${fs}px Poppins, Arial, sans-serif`; lines.forEach((l, i) => x.fillText(l, fs * .7, h - bh + fs * 1.3 + i * lh));
  return new Promise((res) => c.toBlob((b) => res(b), 'image/jpeg', .82));
}
const stampLines = (house, what, g) => [`${S.settings.name} · House ${house || '?'} · ${what}`, new Date().toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }), g ? `GPS ${g.lat.toFixed(5)}, ${g.lng.toFixed(5)} (±${g.acc} m)` : 'GPS not available on this phone'];
function evidenceModal(ev, title) {
  modal(`<div class="hd"><h2>${esc(title || 'Photo evidence')}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div><img src="${esc(ev.url)}" alt="Evidence photo" style="width:100%;border-radius:14px;display:block">
  <div class="tinfo" style="margin-top:12px">${ev.server ? `<div class="ln"><span>Received by the system</span><b>${esc(ev.server.replace('T', ' '))}</b></div>` : ''}${ev.device ? `<div class="ln"><span>Phone time</span><b>${esc(String(ev.device).replace('T', ' ').slice(0, 19))}</b></div>` : ''}<div class="ln"><span>Location</span><b>${ev.gps && ev.gps.lat != null ? `<a href="https://maps.google.com/?q=${ev.gps.lat},${ev.gps.lng}" target="_blank" rel="noopener">${ev.gps.lat}, ${ev.gps.lng}</a> ±${ev.gps.acc} m` : 'not given'}</b></div>${ev.sha256 ? `<div class="ln"><span>Photo fingerprint (SHA-256)</span><b class="num" style="font-size:11px">${esc(ev.sha256.slice(0, 24))}…</b></div>` : ''}</div>
  <p class="mut" style="font-size:12.5px">The time, place and fingerprint were recorded when the photo arrived, so neither side can change the picture later.</p><a class="btn" href="${esc(ev.url)}" target="_blank" rel="noopener" download>${ic('dl')}Open the full photo</a>`, 'wide');
}
function photosForm(t) {
  const list = S.photos.filter((p) => p.tenant === t.id);
  modal(`<div class="hd"><h2>Condition photos · ${esc(t.house)}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  <p class="mut" style="font-size:13.5px">Take photos at move-in and move-out (walls, floors, taps, doors, meters). Each one is stamped with the house, time and GPS, so nobody can say "you broke it".</p>
  <div class="seg" id="phKind"><button class="on" data-k="Move-in">Move-in</button><button data-k="Move-out">Move-out</button><button data-k="Repair">Repair</button></div>
  <label class="drop" style="display:block;margin-top:12px;cursor:pointer">${ic('cam')}<br><b>Take or choose photos</b><input type="file" accept="image/*" capture="environment" multiple id="phIn" hidden></label><p id="phMsg" class="mut"></p>
  <div class="thumbs">${list.map((p) => `<button class="thumb" data-ev="${p.id}" style="background-image:url('${esc(p.url)}')"><span>${esc(p.kind)} · ${fdShort(p.date)}</span></button>`).join('') || '<p class="mut">No photos yet.</p>'}</div>`, 'wide');
  let kind = 'Move-in'; $$('#phKind button').forEach((b) => (b.onclick = () => { kind = b.dataset.k; $$('#phKind button').forEach((x) => x.classList.toggle('on', x === b)); }));
  $$('[data-ev]').forEach((b) => (b.onclick = () => { const p = S.photos.find((x) => x.id === b.dataset.ev); evidenceModal(Object.assign({ url: p.url }, p.meta || {}, { gps: p.gps }), p.kind + ' · ' + t.house); }));
  $('#phIn').onchange = async (e) => { const fs = [...e.target.files]; if (!fs.length) return; $('#phMsg').textContent = 'Getting the location…'; const g = await getGPS();
    for (let i = 0; i < fs.length; i++) { $('#phMsg').textContent = `Saving photo ${i + 1} of ${fs.length}…`; try { const b = await stampPhoto(fs[i], stampLines(t.house, kind + ' condition', g)); const f = await putFile(b, 'photo', `${t.house}-${kind}-${TODAY()}-${i + 1}.jpg`, { house: t.house, kind, gps: g, device: new Date().toISOString() }); S.photos.push({ id: uid(), tenant: t.id, house: t.house, kind, date: TODAY(), url: f.url, gps: g, meta: f.meta, by: ME.id }); } catch (er) { toast('Photo not saved: ' + er.message); } }
    save('more'); photosForm(t); toast('Photos saved with time and location.'); };
}

/* ================= tenant corner (public, no login) ================= */
let corner = 'repair';
function renderPublicForm() {
  const L = MODE === 'server' && INFO && INFO.listings ? INFO.listings : listingsLocal(); const tabs = [['repair', 'Report a repair', 'cam'], ['feedback', 'Feedback', 'fb'], ['homes', 'Homes free', 'home'], ['split', 'Split my rent', 'split'], ['notice', 'Moving out', 'out']];
  document.body.innerHTML = `<div class="corner"><div class="tbanner" style="border-radius:0;margin:0;padding:24px max(5vw,16px)"><div class="bgp" style="background-image:url(${PHOTOS[0]})"></div><div class="row">${logo(56)}<div><h1 style="color:#fff">${esc(S.settings.name)}</h1><p>Tenant corner · ${esc(S.settings.company)}</p></div></div></div>
  <div style="max-width:680px;margin:0 auto;padding:18px 14px 60px"><div class="ctabs">${tabs.map(([k, n, i]) => `<button data-ct="${k}" class="${corner === k ? 'on' : ''}">${ic(i)}<span>${n}</span></button>`).join('')}</div><div class="card" id="pubBox"></div>
  <p class="mut" style="font-size:13px;text-align:center">Prefer WhatsApp? <a href="${esc(waLink(S.settings.office, fbWaText('')))}" target="_blank" rel="noopener">Message the office</a> (${esc(S.settings.office)}). ${ME ? '<a href="#dashboard">Back to the system</a>' : '<a href="#dashboard">Staff log in</a>'}</p></div></div>`;
  $$('[data-ct]').forEach((b) => (b.onclick = () => { corner = b.dataset.ct; renderPublicForm(); }));
  const box = $('#pubBox'); const houseSel = (id, lbl) => `<div class="fld"><label class="lbl" for="${id}">${lbl}</label><select id="${id}">${S.houses.map((h) => `<option>${h.id}</option>`).join('')}</select></div>`;
  const who = `<div class="g2"><div class="fld"><label class="lbl" for="cN">Your name</label><input id="cN" required></div><div class="fld"><label class="lbl" for="cP">Your WhatsApp number</label><input id="cP" inputmode="tel" required></div></div>`;
  const done = (t) => { box.innerHTML = `<div class="empty"><h2 style="color:var(--teal)">Thank you!</h2><p>${t}</p><button class="btn" id="cAgain">Send another</button></div>`; $('#cAgain').onclick = () => renderPublicForm(); };
  const send = async (body, okText) => { if (MODE === 'server') { try { await api('/api/tenant', body); done(okText); } catch (e) { toast(e.message); } return; } localTenantCorner(body); done(okText); };
  if (corner === 'feedback') { box.innerHTML = fbForm(true); bindFb(true, (f) => { box.innerHTML = `<div class="empty"><h2 style="color:var(--teal)">Thank you${f.name ? ', ' + esc(f.name.split(' ')[0]) : ''}!</h2><p>Your ${esc(f.type.toLowerCase())} has been sent to the directors and the management office.</p></div>`; }); return; }
  if (corner === 'repair') {
    box.innerHTML = `<h2>Report a repair</h2><p class="mut" style="margin-top:4px">Take a photo of the leak, broken bulb or damage. It is stamped with the time and your location, so the record is clear for you and for the landlord.</p><form id="cf">${houseSel('cH', 'Your house')}<div class="fld"><label class="lbl" for="cN">Your name</label><input id="cN"></div>
    <label class="drop" style="display:block;cursor:pointer;margin-bottom:12px" id="cDrop">${ic('cam')}<br><b>Take a photo</b><br><span class="mut">Time and GPS are added</span><input type="file" accept="image/*" capture="environment" id="cPh" hidden></label><img id="cPrev" alt="" hidden style="width:100%;border-radius:14px;margin-bottom:12px">
    <div class="fld"><label class="lbl" for="cM">What is wrong?</label><textarea id="cM" rows="3" placeholder="e.g. The kitchen tap is leaking"></textarea></div><button class="btn p w" type="submit" id="cGo">${ic('wrench')}Send to the office</button></form>`;
    let photo = null, gps = null, devTime = '';
    $('#cPh').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; $('#cDrop').querySelector('b').textContent = 'Adding time and location…'; gps = await getGPS(); devTime = new Date().toISOString(); try { photo = await stampPhoto(f, stampLines($('#cH').value, 'Repair photo', gps)); $('#cPrev').src = URL.createObjectURL(photo); $('#cPrev').hidden = false; $('#cDrop').querySelector('b').textContent = gps ? 'Photo ready ✓ (with GPS)' : 'Photo ready ✓ (no GPS)'; } catch (er) { toast(er.message); } };
    $('#cf').onsubmit = async (e) => { e.preventDefault(); $('#cGo').disabled = true; const body = { kind: 'repair', house: $('#cH').value, name: $('#cN').value.trim(), msg: $('#cM').value.trim(), gps, devTime }; if (photo) { body.photo = await toB64(photo); body.mime = 'image/jpeg'; } await send(body, 'Your repair request is with the office. The photo is kept with its time and place.'); };
    return;
  }
  if (corner === 'homes') {
    box.innerHTML = `<h2>Homes free now or soon</h2><p class="mut" style="margin-top:4px">For tenants who want to move within ${esc(S.settings.name)}. <b>No broker fee.</b></p><div class="listings" style="margin-top:12px">${L.map((l) => `<div class="lcard"><div class="lhead" style="background:${bcol(l.block)}"><b>${l.house}</b><span>${esc(l.type)}</span>${ic('home', 'roof')}</div><div class="lbody"><div class="num" style="font-size:19px;font-weight:800">${money(l.rent)}<small class="mut" style="font-size:12px;font-weight:500"> / month</small></div><span class="chip ${l.now ? 'c-good' : 'c-warn'}">${l.now ? 'Free now' : 'From ' + fd(l.from)}</span><button class="btn sm p w" style="margin-top:10px" data-want="${l.house}">I'm interested</button></div></div>`).join('') || '<p class="mut">Every house is taken right now. Check again soon.</p>'}</div><div id="cWant"></div>`;
    $$('[data-want]').forEach((b) => (b.onclick = () => { const h = b.dataset.want; $('#cWant').innerHTML = `<form id="cf" style="margin-top:16px"><h3>Move to ${h}</h3>${who}${houseSel('cH', 'Where you live now')}<div class="fld"><label class="lbl" for="cM">Message (optional)</label><input id="cM"></div><button class="btn p w" type="submit">Send my interest</button></form>`; $('#cf').scrollIntoView({ behavior: 'smooth' });
      $('#cf').onsubmit = (e) => { e.preventDefault(); send({ kind: 'interest', want: h, house: $('#cH').value, name: $('#cN').value.trim(), phone: $('#cP').value.trim(), msg: $('#cM').value.trim() }, `The office will contact you about ${h}. No broker fee.`); }; }));
    return;
  }
  if (corner === 'split') {
    box.innerHTML = `<h2>Rent now, pay small</h2><p class="mut" style="margin-top:4px">Pay this month's rent in 2 parts (about 2 weeks apart). The landlord still gets the full rent on time${+S.settings.splitFee ? '; a small fee of ' + S.settings.splitFee + '% applies' : ''}.</p><form id="cf">${houseSel('cH', 'Your house')}${who}<div class="fld"><label class="lbl" for="cM">When can you pay each part?</label><input id="cM" placeholder="e.g. Half on the 1st, half on the 15th"></div><button class="btn p w" type="submit">${ic('split')}Ask to split my rent</button></form>`;
    $('#cf').onsubmit = (e) => { e.preventDefault(); send({ kind: 'split', house: $('#cH').value, name: $('#cN').value.trim(), phone: $('#cP').value.trim(), msg: $('#cM').value.trim() }, 'Your request was sent. The office will confirm the plan on WhatsApp.'); };
    return;
  }
  box.innerHTML = `<h2>Give notice to move out</h2><p class="mut" style="margin-top:4px">Your agreement asks for ${plural(+S.settings.noticeMonths || 1, 'month')}' notice. Your house may be offered to other tenants who want to move, with no broker fee.</p><form id="cf">${houseSel('cH', 'Your house')}${who}<div class="fld"><label class="lbl" for="cD">Moving out on</label><input type="date" id="cD" value="${addMonths(TODAY(), +S.settings.noticeMonths || 1)}"></div><div class="fld"><label class="lbl" for="cM">Reason (optional)</label><input id="cM"></div><button class="btn p w" type="submit">${ic('out')}Send my notice</button></form>`;
  $('#cf').onsubmit = (e) => { e.preventDefault(); send({ kind: 'notice', house: $('#cH').value, name: $('#cN').value.trim(), phone: $('#cP').value.trim(), msg: $('#cM').value.trim(), moveOut: $('#cD').value }, 'Your notice was sent. The office will confirm it on WhatsApp.'); };
}
function localTenantCorner(b) {
  const id = uid();
  if (b.kind === 'repair') { const ev = b.photo ? { url: 'data:image/jpeg;base64,' + b.photo, gps: b.gps, device: b.devTime, server: new Date().toISOString().slice(0, 19) } : null; S.feedback.push({ id, date: TODAY(), house: b.house, name: b.name, type: 'Repair request', rating: 3, scores: { water: 0, security: 0, clean: 0, repairs: 0 }, msg: b.msg || '(photo only)', status: 'new', via: 'Tenant corner' + (ev ? ' · photo' : ''), ev }); notify(`Repair reported for ${b.house}: ${b.msg}`, 'fb'); save('misc'); return; }
  const r = { id, kind: b.kind, date: TODAY(), ts: Date.now(), house: b.house, want: b.want || '', name: b.name, phone: b.phone, msg: b.msg, moveOut: b.moveOut || '', status: 'new' };
  if (b.kind === 'interest') S.interest.push(r); else S.requests.push(r); notify(`${b.kind === 'interest' ? b.name + ' is interested in ' + b.want : b.kind === 'split' ? b.house + ' asks to split rent' : b.house + ' gives notice'}.`, 'ten'); save('more', 'misc');
}

/* ================= dashboard infographics ================= */
function ring(frac, color, big, label, sub) {
  const R = 46, C = 2 * Math.PI * R, f = Math.max(0, Math.min(1, frac || 0));
  return `<div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${R}" fill="none" stroke="currentColor" stroke-opacity=".12" stroke-width="12"/><circle cx="60" cy="60" r="${R}" fill="none" stroke="${color}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(C * f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)"/><text x="60" y="66" text-anchor="middle" font-size="22" font-weight="800" fill="currentColor">${esc(big)}</text></svg><div><b>${esc(label)}</b><small>${esc(sub)}</small></div></div>`;
}
function glance(act) {
  const T = TODAY(), M = ym(T); const parts = payParts(); const roll = sum(act.filter((a) => !a.t.pending), (a) => a.t.rent) || 1;
  const got = sum(S.payments.filter((p) => !p.void && ym(p.date) === M), (p) => (parts[p.id] || { rent: p.amount }).rent);
  const last = act.filter((a) => !a.t.pending).map((a) => payRecord(a.t).filter((r) => r.st !== 'due').slice(-1)[0]).filter(Boolean); const on = last.filter((r) => r.st === 'ontime').length;
  const sat = S.feedback.length ? sum(S.feedback, (f) => f.rating) / S.feedback.length : 0;
  return `<div class="card glance"><div class="hd"><h3>This month at a glance</h3><span class="sp"></span><span class="mut" style="font-size:13px">${MON[+M.slice(5) - 1]} ${M.slice(0, 4)}</span></div><div class="rings">
  ${ring(got / roll, '#0f766e', Math.round(got / roll * 100) + '%', 'Rent collected', short(got) + ' of ' + short(roll) + ' rent roll')}
  ${ring(act.length / S.houses.length, '#f2701d', act.length + '/' + S.houses.length, 'Houses let', (S.houses.length - act.length) + ' vacant · ' + listingsLocal().filter((l) => !l.now).length + ' on notice')}
  ${ring(last.length ? on / last.length : 0, '#16a34a', last.length ? Math.round(on / last.length * 100) + '%' : '—', 'Paid on time', on + ' of ' + last.length + ' tenants, last due date')}
  ${ring(sat / 5, '#eab308', sat ? sat.toFixed(1) : '—', 'Tenant happiness', S.feedback.length + ' ratings out of 5')}</div></div>`;
}
function heatmap() {
  const T = TODAY(); const keys = []; for (let i = 11; i >= 0; i--) keys.push(ym(addMonths(T.slice(0, 8) + '01', -i)));
  const rows = S.houses.map((h) => { const ts = S.tenants.filter((t) => t.house === h.id && !t.pending); const recs = ts.map((t) => payRecord(t, T)).flat();
    return `<div class="hm-row"><b>${h.id}</b>${keys.map((k) => { const r = recs.find((x) => ym(x.due) === k); const st = r ? r.st : 'vac'; return `<i class="d-${st}" title="${h.id} · ${ymLabel(k)}: ${{ ontime: 'paid on time', late: 'paid late' + (r && r.late ? ' (' + r.late + ' days)' : ''), part: 'part paid', unpaid: 'unpaid', due: 'not due yet', vac: 'vacant / no rent' }[st]}"></i>`; }).join('')}</div>`; }).join('');
  return `<div class="hm">${rows}<div class="hm-row hm-ax"><b></b>${keys.map((k) => `<span>${MON[+k.slice(5) - 1].charAt(0)}</span>`).join('')}</div></div><div class="legend" style="color:var(--mut);margin-top:10px"><span><i class="d-ontime"></i>On time</span><span><i class="d-late"></i>Late</span><span><i class="d-part"></i>Part paid</span><span><i class="d-unpaid"></i>Unpaid</span><span><i class="d-due"></i>Not due yet</span><span><i class="d-vac"></i>Vacant</span></div>`;
}
function dueStrip(act) {
  const T = TODAY(); const items = act.filter((a) => !a.t.pending && a.dd <= 30).sort((x, y) => x.dd - y.dd); const W = 30;
  const pos = (dd) => Math.max(0, Math.min(100, (Math.max(-3, dd) + 3) / (W + 3) * 100));
  return `<div class="duestrip"><div class="track">${[0, 7, 14, 21, 28].map((d) => `<span class="tick" style="left:${pos(d)}%"><small>${d ? '+' + d + 'd' : 'Today'}</small></span>`).join('')}${items.map((a, i) => `<button class="pin2 st-${a.st}" style="left:${pos(a.dd)}%;top:${8 + (i % 3) * 30}px" data-stmt="${a.t.id}" title="${esc(a.t.name)} · ${a.lbl}">${esc(a.t.house)}</button>`).join('')}</div>
  <div class="mut" style="font-size:12.5px;margin-top:6px">${items.length ? items.filter((a) => a.dd < 0).length + ' overdue (left) · ' + items.filter((a) => a.dd >= 0).length + ' due in the next 30 days' : 'No rent due in the next 30 days.'}</div></div>`;
}
function attention() {
  const it = [];
  S.tenants.filter((t) => t.status === 'active' && t.pending).forEach((t) => it.push(['pend', `${t.house} ${t.name}: confirm rent and move-in date`, `data-edit="${t.id}"`, 'Confirm']));
  S.voice.filter((v) => v.status === 'pending').forEach((v) => it.push(['mic', `Caretaker: ${v.house} ${v.kind === 'repair' ? 'repair' : 'paid ' + money(v.amount)}`, 'data-go="voice"', 'Approve']));
  S.requests.filter((r) => r.status === 'new').forEach((r) => it.push([r.kind === 'split' ? 'split' : 'out', `${r.house} ${r.name}: ${r.kind === 'split' ? 'asks to split rent' : 'gives notice'}`, 'data-go="moves"', 'Answer']));
  S.interest.filter((r) => r.status === 'new').forEach((r) => it.push(['users', `${r.name} wants to move to ${r.want}`, 'data-go="moves"', 'See']));
  S.agreements.filter((a) => a.status === 'draft').forEach((a) => it.push(['doc', `Agreement ${a.no} (${a.house}) not sent yet`, `data-agpdf="${a.id}"`, 'Send']));
  S.plans.filter((p) => p.status === 'active').forEach((p) => p.inst.forEach((i, k) => { if (i.paid < i.amount && i.date <= addDays(TODAY(), 2)) it.push(['split', `${p.house} split rent part ${k + 1}: ${money(i.amount - (i.paid || 0))} due ${fdShort(i.date)}`, 'data-go="plans"', 'See']); }));
  if (!it.length) return '';
  return `<div class="card s12 attn"><div class="hd"><h3>Needs your attention · ${it.length}</h3></div><div class="attn-list">${it.slice(0, 12).map(([i, t, a, b]) => `<div class="ait">${ic(i)}<span>${esc(t)}</span><button class="btn sm" ${a}>${b}</button></div>`).join('')}</div></div>`;
}

/* ================= sign-out after idle time, phone notifications ================= */
let lastAct = Date.now(), idleOn = false;
try { const l = +sessionStorage.getItem('sn-last'); if (l) lastAct = l; } catch (e) {}
['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach((ev) => addEventListener(ev, () => { lastAct = Date.now(); if (idleOn) { idleOn = false; const b = $('#idleBar'); if (b) b.remove(); } }, { passive: true, capture: true }));
setInterval(() => { try { sessionStorage.setItem('sn-last', String(lastAct)); } catch (e) {} checkIdle(); }, 5000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkIdle(); });
const idleLimit = () => Math.max(2, +((S && S.settings.idleMin) || 10)) * 60000;
function checkIdle() {
  if (!ME || !S) return; const left = idleLimit() - (Date.now() - lastAct);
  if (left <= 0) return signOut(`Signed out after ${S.settings.idleMin || 10} minutes without use. Log in again with your PIN.`);
  if (left <= 60000) { let b = $('#idleBar'); if (!b) { idleOn = true; b = document.createElement('div'); b.id = 'idleBar'; b.className = 'idlebar'; b.innerHTML = `${ic('clock')}<span>No activity: signing out in <b id="idleS"></b> s</span><button class="btn sm l">Stay signed in</button>`; document.body.appendChild(b); } $('#idleS').textContent = Math.ceil(left / 1000); }
}
function signOut(msg) {
  npReset(); ME = null; try { sessionStorage.removeItem('lacade-me'); sessionStorage.removeItem('lacade-token'); sessionStorage.removeItem('sn-last'); } catch (e) {}
  if (MODE === 'server') { api('/api/logout', {}).catch(() => {}); TOKEN = null; } const b = $('#idleBar'); if (b) b.remove(); closeModal(); lastRoute = null; renderLogin(); if (msg) { const e = $('#lerr'); if (e) e.textContent = msg; }
}
let seenNotes = null, swReg = null;
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').then((r) => (swReg = r)).catch(() => {});
function deviceNotify() {
  if (!S || !ME) return; const un = S.notes.filter((n) => !n.read).length; document.title = (un ? '(' + un + ') ' : '') + S.settings.name;
  if (seenNotes && 'Notification' in window && Notification.permission === 'granted' && S.settings.devNotify !== false && !isCare()) {
    S.notes.filter((n) => !seenNotes.has(n.id) && !n.read && n.by !== ME.id).slice(0, 3).forEach((n) => { const o = { body: n.text, icon: 'img/icon-192.png', badge: 'img/icon-192.png', tag: n.id }; try { if (swReg && swReg.showNotification) swReg.showNotification(S.settings.name, o); else new Notification(S.settings.name, o); } catch (e) {} });
  }
  seenNotes = new Set(S.notes.map((n) => n.id));
}

/* ================= charts ================= */
const ROS = [];
function fig(id, draw) { const el = $('#' + id); if (!el) return; const ro = new ResizeObserver(() => draw(el)); ro.observe(el); ROS.push(ro); }
function drawCharts() {
  ROS.splice(0).forEach((r) => r.disconnect());
  fig('chMonths', (el) => { const d = monthSeries(); const W = el.clientWidth, H = el.clientHeight, pl = 46, pb = 28, pt = 12; const mx = Math.max(1, ...d.map((x) => Math.max(x.rent + x.ret, x.exp))) * 1.1; const n = d.length, gw = (W - pl - 8) / n, bw = Math.min(28, gw / 3.2); const y = (v) => pt + (H - pt - pb) * (1 - v / mx);
    let s = ''; for (let i = 0; i <= 4; i++) { const v = mx / 4 * i; s += `<line x1="${pl}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" opacity=".1"/><text x="${pl - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".6">${short(v)}</text>`; }
    let line = ''; d.forEach((x, i) => { const cx = pl + gw * i + gw / 2; s += `<rect x="${cx - bw - 2}" y="${y(x.rent)}" width="${bw}" height="${H - pb - y(x.rent)}" rx="5" fill="#0f766e"><title>${ymLabel(x.k)} rent ${money(x.rent)}</title></rect><rect x="${cx - bw - 2}" y="${y(x.rent + x.ret)}" width="${bw}" height="${y(x.rent) - y(x.rent + x.ret)}" rx="4" fill="#84cc16"><title>Retainers ${money(x.ret)}</title></rect><rect x="${cx + 2}" y="${y(x.exp)}" width="${bw}" height="${H - pb - y(x.exp)}" rx="5" fill="#f2701d"><title>Expenses ${money(x.exp)}</title></rect><text x="${cx}" y="${H - 8}" text-anchor="middle" font-size="12" fill="currentColor" opacity=".75">${W < 520 ? MON[+x.k.slice(5) - 1].charAt(0) : ymLabel(x.k)}</text>`; line += (i ? 'L' : 'M') + cx + ' ' + y(Math.max(0, x.rent - x.exp)); });
    s += `<path d="${line}" fill="none" stroke="#2563eb" stroke-width="3" stroke-linejoin="round"/>` + d.map((x, i) => `<circle cx="${pl + gw * i + gw / 2}" cy="${y(Math.max(0, x.rent - x.exp))}" r="4" fill="#2563eb"/>`).join('');
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Monthly rent and expenses">${s}</svg>`; });
  fig('chDonut', (el) => { const from = addMonths(TODAY(), -6); const by = {}; S.expenses.filter((e) => !e.void && e.date > from).forEach((e) => (by[e.cat] = (by[e.cat] || 0) + e.amount)); const ent = Object.entries(by).sort((a, b) => b[1] - a[1]); const tot = sum(ent, (e) => e[1]) || 1;
    const W = el.clientWidth, H = el.clientHeight; const R = Math.min(H / 2 - 6, W / 2 - 10), cx = W / 2, cy = H / 2; let a0 = -Math.PI / 2, s = '';
    const lg = $('#dLeg'); if (lg) lg.innerHTML = ent.map(([k, v]) => `<span><i style="background:${catOf(k).c}"></i>${esc(k)} <b>${Math.round(v / tot * 100)}%</b></span>`).join('');
    ent.forEach(([k, v]) => { const a1 = a0 + v / tot * Math.PI * 2; const big = a1 - a0 > Math.PI ? 1 : 0; const p = (a, r) => (cx + r * Math.cos(a)) + ' ' + (cy + r * Math.sin(a)); s += `<path d="M${p(a0, R)}A${R} ${R} 0 ${big} 1 ${p(a1 - .004, R)}L${p(a1 - .004, R * .6)}A${R * .6} ${R * .6} 0 ${big} 0 ${p(a0, R * .6)}z" fill="${catOf(k).c}"><title>${esc(k)} ${money(v)}</title></path>`; a0 = a1; });
    s += `<text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="18" font-weight="800" fill="currentColor">${short(tot)}</text><text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".65">6 months</text>`;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Expenses by kind">${s}</svg>`; });
  fig('chBlocks', (el) => { const d = monthSeries(7); const W = el.clientWidth, H = el.clientHeight, pl = 46, pb = 28, pt = 10; const BL = blocksL(); const mx = Math.max(1, ...d.map((x) => Math.max(...BL.map((b) => x.bl[b.id] || 0)))) * 1.1; const gw = (W - pl) / d.length, bw = Math.min(26, (gw - 10) / BL.length - 3); const y = (v) => pt + (H - pt - pb) * (1 - v / mx); let s = '';
    for (let i = 0; i <= 4; i++) s += `<line x1="${pl}" x2="${W}" y1="${y(mx / 4 * i)}" y2="${y(mx / 4 * i)}" stroke="currentColor" opacity=".1"/><text x="${pl - 6}" y="${y(mx / 4 * i) + 4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".6">${short(mx / 4 * i)}</text>`;
    d.forEach((x, i) => { const cx = pl + gw * i + gw / 2, x0 = cx - (BL.length * (bw + 4)) / 2; BL.forEach((b, j) => { const v = x.bl[b.id] || 0; s += `<rect x="${x0 + j * (bw + 4)}" y="${y(v)}" width="${bw}" height="${H - pb - y(v)}" rx="5" fill="${b.color}"><title>${esc(b.name)} ${money(v)}</title></rect>`; }); s += `<text x="${cx}" y="${H - 8}" text-anchor="middle" font-size="12" fill="currentColor" opacity=".75">${W < 520 ? MON[+x.k.slice(5) - 1].charAt(0) : ymLabel(x.k)}</text>`; });
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Expenses per block by month">${s}</svg>`; });
}

/* ================= v2.2: edit entries (rent, expenses, banking) ================= */
let recTab = 'pay', recQ = '', recM = 'all', recVoid = false;
const payType = (p, parts) => (p.kind === 'ret' ? 'Retainer' : p.kind === 'rent' ? 'Rent' : (parts[p.id] || {}).ret > 0 ? 'Retainer + rent' : 'Rent');
const edChip = (x) => (x.edits && x.edits.length ? `<span class="chip c-warn" title="${esc(x.edits.map((h) => new Date(h.ts).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' ' + userName(h.by) + ': ' + h.what).join('\n'))}">edited ${x.edits.length}×</span>` : '');
function vRecords() {
  const q = recQ.trim().toLowerCase(); const inM = (d) => recM === 'all' || ym(d) === recM; const vis = (x) => recVoid || !x.void; const has = (arr) => !q || arr.join(' ').toLowerCase().includes(q);
  const months = [...new Set([].concat(S.payments.map((p) => ym(p.date)), S.expenses.map((x) => ym(x.date)), S.transfers.map((x) => ym(x.date))))].sort().reverse();
  const parts = payParts();
  const P = S.payments.filter((p) => inM(p.date) && vis(p) && has([p.no, p.house, (tenantById(p.tenant) || {}).name, p.ref, p.note, METH[p.method] ? METH[p.method].n : '', forLabel(p.forFrom, p.forTo), payType(p, parts)])).sort((a, b) => b.date.localeCompare(a.date) || b.no - a.no);
  const E = S.expenses.filter((x) => inM(x.date) && vis(x) && has([x.cat, x.desc, bname(x.block), x.ref, ACC[x.from]])).sort((a, b) => b.date.localeCompare(a.date) || (b.ts || 0) - (a.ts || 0));
  const X = S.transfers.filter((x) => inM(x.date) && vis(x) && has([x.slip, ACC[x.from], x.to])).sort((a, b) => b.date.localeCompare(a.date));
  const live = (a) => a.filter((x) => !x.void);
  const tabs = [['pay', 'Rent payments', P], ['exp', 'Expenses', E], ['bank', 'Banking & payouts', X]];
  const vd = (x) => (x.void ? ' class="voided"' : '');
  const acts = (x, k) => `<div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn sm p" data-${k}="${x.id}">${ic('edit')}Edit</button>${k === 'editpay' ? `<button class="btn sm" data-rcpt="${x.id}" title="Receipt">${ic('rcpt')}</button>` : ''}${isDir() && x.void ? `<button class="btn sm" data-restore="${k}:${x.id}">Restore</button>` : ''}</div>`;
  let table = '';
  if (recTab === 'pay') table = `<table class="stack"><thead><tr><th>Receipt</th><th>Date paid</th><th>House · tenant</th><th>Rent for</th><th>Type</th><th>Paid by</th><th class="r">Amount</th><th></th></tr></thead><tbody>${P.map((p) => { const t = tenantById(p.tenant) || {}; const ty = payType(p, parts); return `<tr${vd(p)}><td><b>${p.no}</b>${p.void ? '<div><span class="chip c-bad">Cancelled</span></div>' : ''}</td><td>${fd(p.date)}</td><td><b>${esc(p.house)}</b> · ${esc(t.name || '?')}${t.status === 'left' ? ' <span class="mut">(left)</span>' : ''}</td><td>${p.kind === 'ret' ? '<span class="mut">—</span>' : p.forFrom ? esc(forLabel(p.forFrom, p.forTo)) : '<span class="mut">not set</span>'}</td><td><span class="chip ${ty === 'Rent' ? 'c-teal' : ty === 'Retainer' ? 'c-pink' : 'c-good'}">${ty}</span> ${edChip(p)}</td><td>${esc(METH[p.method] ? METH[p.method].n : p.method)}${p.ref ? `<div class="mut" style="font-size:12px">${esc(p.ref)}</div>` : ''}</td><td class="r num" style="font-weight:700">${nf(p.amount)}</td><td>${acts(p, 'editpay')}</td></tr>`; }).join('') || '<tr><td colspan="8" class="mut">No rent payments match.</td></tr>'}</tbody></table>`;
  if (recTab === 'exp') table = `<table class="stack"><thead><tr><th>Date</th><th>Block</th><th>Expense</th><th>Paid from</th><th>Receipt no.</th><th class="r">Amount</th><th></th></tr></thead><tbody>${E.map((x) => `<tr${vd(x)}><td>${fd(x.date)}${x.void ? '<div><span class="chip c-bad">Cancelled</span></div>' : ''}</td><td><span class="chip" style="background:${bcol(x.block)};color:#fff">${esc(bshort(x.block))}</span></td><td><span class="dot sm" style="background:${catOf(x.cat).c}">${ic(catOf(x.cat).ic)}</span> <b>${esc(x.cat)}</b> ${edChip(x)}<div class="mut" style="font-size:12.5px">${esc(x.desc || '')}</div></td><td>${esc(ACC[x.from] || x.from)}</td><td>${esc(x.ref || '')}</td><td class="r num" style="font-weight:700">${nf(x.amount)}</td><td>${acts(x, 'editexp')}</td></tr>`).join('') || '<tr><td colspan="7" class="mut">No expenses match.</td></tr>'}</tbody></table>`;
  if (recTab === 'bank') table = `<table class="stack"><thead><tr><th>Date</th><th>From</th><th>To</th><th>Slip / note</th><th class="r">Amount</th><th></th></tr></thead><tbody>${X.map((x) => `<tr${vd(x)}><td>${fd(x.date)}${x.void ? '<div><span class="chip c-bad">Cancelled</span></div>' : ''}</td><td>${esc(ACC[x.from] || x.from)}</td><td>${x.to === 'owners' ? 'Paid out to the owners' : esc(ACC[x.to] || x.to)} ${edChip(x)}</td><td>${esc(x.slip || '')}</td><td class="r num" style="font-weight:700">${nf(x.amount)}</td><td>${acts(x, 'edittr')}</td></tr>`).join('') || '<tr><td colspan="6" class="mut">No banking matches.</td></tr>'}</tbody></table>`;
  return `<div class="tbanner"><div class="bgp" style="background-image:url(${PHOTOS[1]})"></div><h1 style="color:#fff">Edit entries</h1><p>Typed the wrong amount, month, house or date? Find the entry and tap <b>Edit</b>. Accounts, receipts, block books and cash balances update at once, and every change is kept with who made it and when.</p></div>
  <div class="kpis">${kpi('k1', 'Rent payments', String(live(P).length), money(sum(live(P), (p) => p.amount)), 'rcpt')}${kpi('k6', 'Expenses', String(live(E).length), money(sum(live(E), (x) => x.amount)), 'exp')}${kpi('k4', 'Banking & payouts', String(live(X).length), money(sum(live(X), (x) => x.amount)), 'bank')}${kpi('k2', 'Edited entries', String([].concat(S.payments, S.expenses, S.transfers).filter((x) => x.edits && x.edits.length).length), 'with a full change history', 'edit')}</div>
  <div class="card"><div class="hd" style="flex-wrap:wrap;gap:10px"><div class="tabs" style="margin:0">${tabs.map(([k, n, a]) => `<button data-rt="${k}" class="${recTab === k ? 'on' : ''}">${n} <span class="mut">(${a.length})</span></button>`).join('')}</div><span class="sp"></span>
  <input id="recQ" placeholder="Search house, name, receipt, reference…" value="${esc(recQ)}" style="width:240px"><select id="recM" style="width:auto"><option value="all">All months</option>${months.map((k) => `<option value="${k}" ${recM === k ? 'selected' : ''}>${ymLong(k)}</option>`).join('')}</select>
  <label class="row" style="gap:6px;font-size:13px;font-weight:600"><input type="checkbox" id="recV" style="width:18px;min-height:18px" ${recVoid ? 'checked' : ''}>Show cancelled</label></div>
  <div class="scroll">${table}</div></div>`;
}
function bindRecords() {
  $$('[data-rt]').forEach((b) => (b.onclick = () => { recTab = b.dataset.rt; rerender(); }));
  let tq; $('#recQ').oninput = (ev) => { recQ = ev.target.value; clearTimeout(tq); tq = setTimeout(() => { rerender(); const i = $('#recQ'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 350); };
  $('#recM').onchange = (ev) => { recM = ev.target.value; rerender(); }; $('#recV').onchange = (ev) => { recVoid = ev.target.checked; rerender(); };
  $$('[data-restore]').forEach((b) => (b.onclick = () => { const [k, id] = b.dataset.restore.split(':'); const arr = k === 'editpay' ? S.payments : k === 'editexp' ? S.expenses : S.transfers; const x = arr.find((y) => y.id === id); if (!x) return; delete x.void; x.edits = (x.edits || []).concat({ by: ME.id, ts: Date.now(), what: 'restored (was cancelled)' }); notify(`${ME.name} restored a cancelled entry (${money(x.amount)}).`, 'warn'); save(k === 'editpay' ? 'pay' : 'exp', 'misc'); rerender(); }));
}
const fldI = (id, l, v, ty = 'text', x = '') => `<div class="fld"><label class="lbl" for="${id}">${l}</label><input id="${id}" type="${ty}" value="${esc(v == null ? '' : v)}" ${x}></div>`;
const histHTML = (x) => (x.edits && x.edits.length ? `<details style="margin-top:12px"><summary>Change history (${x.edits.length})</summary><div class="list" style="margin-top:8px">${x.edits.slice().reverse().map((h) => `<div class="it" style="font-size:13px"><span class="dot sm" style="background:var(--warn)">${ic('edit')}</span><div style="flex:1"><b>${esc(userName(h.by))}</b> · ${new Date(h.ts).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}<div class="mut">${esc(h.what)}</div></div></div>`).join('')}</div></details>` : '');
function diffs(was, now, lab, fmt) { const out = []; for (const k in lab) { const a = was[k] == null ? '' : was[k], b = now[k] == null ? '' : now[k]; if (String(a) !== String(b)) out.push(lab[k] + ' ' + (fmt[k] ? fmt[k](a) : a || '—') + ' → ' + (fmt[k] ? fmt[k](b) : b || '—')); } return out; }
function payEditForm(p) {
  if (!p) return; if (isCare()) return;
  const tens = S.tenants.slice().sort((a, b) => (a.house + (a.status === 'active' ? 0 : 1) + a.name).localeCompare(b.house + (b.status === 'active' ? 0 : 1) + b.name)); let k = p.kind || 'auto';
  modal(`<div class="hd"><h2>Edit receipt ${p.no}</h2>${p.void ? '<span class="chip c-bad">Cancelled</span>' : ''}<span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  <p class="mut" style="margin-top:-4px;font-size:13.5px">Correct any mistake. The tenant's account, the receipt, the block books and the cash balance update straight away. The change is kept in the history.</p>
  <form id="pef"><div class="g2"><div class="fld"><label class="lbl" for="peT">House · tenant</label><select id="peT">${tens.map((t) => `<option value="${t.id}" ${t.id === p.tenant ? 'selected' : ''}>${esc(t.house)} · ${esc(t.name)}${t.status === 'left' ? ' (moved out)' : ''}</option>`).join('')}</select></div>${fldI('peD', 'Date paid', p.date, 'date')}</div>
  <div class="g2">${fldI('peA', 'Amount (' + cur() + ')', p.amount, 'text', 'inputmode="numeric"')}<div class="fld"><label class="lbl" for="peM">Paid by</label><select id="peM">${Object.keys(METH).map((m) => `<option value="${m}" ${p.method === m ? 'selected' : ''}>${METH[m].n}</option>`).join('')}</select></div></div>
  <label class="lbl">What was this money for?</label><div class="paykind sm" id="peK">${Object.keys(KIND).map((x) => `<button type="button" data-pk="${x}" class="pk-${x}${k === x ? ' on' : ''}">${ic(x === 'ret' ? 'shield' : x === 'rent' ? 'home' : 'split')}<b>${KIND[x]}</b></button>`).join('')}</div>
  <div class="g2" id="peFor" ${k === 'ret' ? 'hidden' : ''}>${fldI('peF', 'Month paid for: from', p.forFrom || '', 'month')}${fldI('peTo', 'to', p.forTo || p.forFrom || '', 'month')}</div>
  <div class="g2">${fldI('peR', 'Reference / slip / transaction ID', p.ref || '')}${fldI('peN', 'Note', p.note || '')}</div>
  <div class="row" style="margin-top:6px"><button class="btn p" type="submit">${ic('check')}Save changes</button><button type="button" class="btn" data-rcpt="${p.id}">${ic('rcpt')}Receipt</button><span class="sp" style="flex:1"></span>${isDir() ? (p.void ? `<button type="button" class="btn" id="peRes">Restore receipt</button>` : `<button type="button" class="btn d" id="peVoid">Cancel receipt</button>`) : ''}</div></form>${histHTML(p)}`, 'wide');
  $$('#peK button').forEach((b) => (b.onclick = () => { k = b.dataset.pk; $$('#peK button').forEach((x) => x.classList.toggle('on', x === b)); $('#peFor').hidden = k === 'ret'; }));
  $('#pef').onsubmit = (ev) => { ev.preventDefault();
    const t = tenantById($('#peT').value), amt = +$('#peA').value.replace(/\D/g, ''), d = $('#peD').value; if (!t || !(amt > 0) || !d) return toast('Choose the tenant and type the date and the amount.');
    const now = { tenant: t.id, date: d, amount: amt, method: $('#peM').value, kind: k === 'auto' ? '' : k, forFrom: k === 'ret' ? '' : $('#peF').value, forTo: k === 'ret' ? '' : ($('#peTo').value || $('#peF').value), ref: $('#peR').value.trim(), note: $('#peN').value.trim() };
    if (now.forFrom && now.forTo < now.forFrom) return toast('"to" month is before the "from" month.');
    const was = { tenant: p.tenant, date: p.date, amount: p.amount, method: p.method, kind: p.kind || '', forFrom: p.forFrom || '', forTo: p.forTo || '', ref: p.ref || '', note: p.note || '' };
    const ch = diffs(was, now, { tenant: 'tenant', date: 'date paid', amount: 'amount', method: 'paid by', kind: 'type', forFrom: 'for from', forTo: 'for to', ref: 'ref', note: 'note' }, { tenant: (v) => { const x = tenantById(v); return x ? x.house + ' ' + x.name : '—'; }, date: fd, amount: nf, method: (v) => (METH[v] || {}).n || v, kind: (v) => KIND[v || 'auto'], forFrom: (v) => ymLong(v) || '—', forTo: (v) => ymLong(v) || '—' });
    if (!ch.length) { closeModal(); return; }
    Object.assign(p, now, { house: t.house }); ['kind', 'forFrom', 'forTo'].forEach((f) => { if (!p[f]) delete p[f]; });
    p.edits = (p.edits || []).concat({ by: ME.id, ts: Date.now(), what: ch.join('; ') });
    notify(`${ME.name} edited receipt ${p.no} (${t.house}): ${ch.join('; ')}.`, 'warn'); save('pay', 'misc'); closeModal(); rerender(); toast('Receipt ' + p.no + ' updated.'); };
  const v = $('#peVoid'); if (v) v.onclick = () => ask(`Cancel receipt ${p.no} (${money(p.amount)})? It stays in the history marked cancelled, and you can restore it.`, 'Cancel receipt', () => { p.void = true; p.voidBy = ME.id; p.edits = (p.edits || []).concat({ by: ME.id, ts: Date.now(), what: 'cancelled' }); notify(`${ME.name} cancelled receipt ${p.no} (${money(p.amount)}, ${p.house}).`, 'warn'); save('pay', 'misc'); closeModal(); rerender(); });
  const rs = $('#peRes'); if (rs) rs.onclick = () => { delete p.void; p.edits = (p.edits || []).concat({ by: ME.id, ts: Date.now(), what: 'restored (was cancelled)' }); save('pay', 'misc'); closeModal(); rerender(); };
}
function expEditForm(x) {
  if (!x || isCare()) return;
  modal(`<div class="hd"><h2>Edit expense</h2>${x.void ? '<span class="chip c-bad">Cancelled</span>' : ''}<span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  <form id="xef"><div class="g2">${fldI('xeD', 'Date', x.date, 'date')}<div class="fld"><label class="lbl" for="xeB">Block</label><select id="xeB">${blockIds().concat('S').map((b) => `<option value="${esc(b)}" ${x.block === b ? 'selected' : ''}>${esc(bname(b))}</option>`).join('')}</select></div></div>
  <div class="g2"><div class="fld"><label class="lbl" for="xeC">Kind of expense</label><select id="xeC">${CATS.map((c) => `<option ${x.cat === c.k ? 'selected' : ''}>${esc(c.k)}</option>`).join('')}</select></div>${fldI('xeA', 'Amount (' + cur() + ')', x.amount, 'text', 'inputmode="numeric"')}</div>
  ${fldI('xeS', 'What was it for?', x.desc || '')}<div class="g2"><div class="fld"><label class="lbl" for="xeF">Paid from</label><select id="xeF">${Object.keys(ACC).map((m) => `<option value="${m}" ${x.from === m ? 'selected' : ''}>${ACC[m]}</option>`).join('')}</select></div>${fldI('xeR', 'Receipt / invoice no.', x.ref || '')}</div>
  <div class="row"><button class="btn p" type="submit">${ic('check')}Save changes</button><span class="sp" style="flex:1"></span>${isDir() ? (x.void ? '<button type="button" class="btn" id="xeRes">Restore expense</button>' : '<button type="button" class="btn d" id="xeVoid">Cancel expense</button>') : ''}</div></form>${histHTML(x)}`, 'wide');
  $('#xef').onsubmit = (ev) => { ev.preventDefault(); const amt = +$('#xeA').value.replace(/\D/g, ''); if (!(amt > 0) || !$('#xeD').value) return toast('Type the date and the amount.');
    const now = { date: $('#xeD').value, block: $('#xeB').value, cat: $('#xeC').value, amount: amt, desc: $('#xeS').value.trim(), from: $('#xeF').value, ref: $('#xeR').value.trim() };
    const ch = diffs(x, now, { date: 'date', block: 'block', cat: 'kind', amount: 'amount', desc: 'for', from: 'paid from', ref: 'receipt no.' }, { date: fd, block: bname, amount: nf, from: (v) => ACC[v] || v });
    if (!ch.length) { closeModal(); return; } Object.assign(x, now); x.edits = (x.edits || []).concat({ by: ME.id, ts: Date.now(), what: ch.join('; ') });
    notify(`${ME.name} edited an expense (${x.cat}): ${ch.join('; ')}.`, 'warn'); save('exp', 'misc'); closeModal(); rerender(); toast('Expense updated.'); };
  const v = $('#xeVoid'); if (v) v.onclick = () => ask(`Cancel the expense "${x.cat} ${money(x.amount)}"? You can restore it later.`, 'Cancel expense', () => { x.void = true; x.edits = (x.edits || []).concat({ by: ME.id, ts: Date.now(), what: 'cancelled' }); notify(`${ME.name} cancelled an expense: ${x.cat} ${money(x.amount)}.`, 'warn'); save('exp', 'misc'); closeModal(); rerender(); });
  const rs = $('#xeRes'); if (rs) rs.onclick = () => { delete x.void; x.edits = (x.edits || []).concat({ by: ME.id, ts: Date.now(), what: 'restored (was cancelled)' }); save('exp', 'misc'); closeModal(); rerender(); };
}
function trEditForm(x) {
  if (!x || isCare()) return;
  modal(`<div class="hd"><h2>Edit ${x.to === 'owners' ? 'payout to the owners' : 'banking'}</h2>${x.void ? '<span class="chip c-bad">Cancelled</span>' : ''}<span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  <form id="tef"><div class="g2">${fldI('teD', 'Date', x.date, 'date')}${fldI('teA', 'Amount (' + cur() + ')', x.amount, 'text', 'inputmode="numeric"')}</div>
  <div class="g2"><div class="fld"><label class="lbl" for="teF">From</label><select id="teF">${Object.keys(ACC).map((m) => `<option value="${m}" ${x.from === m ? 'selected' : ''}>${ACC[m]}</option>`).join('')}</select></div><div class="fld"><label class="lbl" for="teT">To</label><select id="teT"><option value="bank" ${x.to === 'bank' ? 'selected' : ''}>Cash at bank</option><option value="owners" ${x.to === 'owners' ? 'selected' : ''}>Paid out to the owners</option></select></div></div>
  ${fldI('teS', 'Deposit slip / note', x.slip || '')}<div class="row"><button class="btn p" type="submit">${ic('check')}Save changes</button><span class="sp" style="flex:1"></span>${isDir() ? (x.void ? '<button type="button" class="btn" id="teRes">Restore</button>' : '<button type="button" class="btn d" id="teVoid">Cancel this entry</button>') : ''}</div></form>${histHTML(x)}`, 'wide');
  $('#tef').onsubmit = (ev) => { ev.preventDefault(); const amt = +$('#teA').value.replace(/\D/g, ''); if (!(amt > 0) || !$('#teD').value) return toast('Type the date and the amount.'); if ($('#teF').value === $('#teT').value) return toast('"From" and "To" are the same.');
    const now = { date: $('#teD').value, amount: amt, from: $('#teF').value, to: $('#teT').value, slip: $('#teS').value.trim() };
    const ch = diffs(x, now, { date: 'date', amount: 'amount', from: 'from', to: 'to', slip: 'slip' }, { date: fd, amount: nf, from: (v) => ACC[v] || v, to: (v) => (v === 'owners' ? 'owners' : ACC[v] || v) });
    if (!ch.length) { closeModal(); return; } Object.assign(x, now); x.edits = (x.edits || []).concat({ by: ME.id, ts: Date.now(), what: ch.join('; ') });
    notify(`${ME.name} edited a banking entry: ${ch.join('; ')}.`, 'warn'); save('exp', 'misc'); closeModal(); rerender(); toast('Banking entry updated.'); };
  const v = $('#teVoid'); if (v) v.onclick = () => ask(`Cancel this entry (${money(x.amount)})? You can restore it later.`, 'Cancel entry', () => { x.void = true; x.edits = (x.edits || []).concat({ by: ME.id, ts: Date.now(), what: 'cancelled' }); save('exp', 'misc'); closeModal(); rerender(); });
  const rs = $('#teRes'); if (rs) rs.onclick = () => { delete x.void; x.edits = (x.edits || []).concat({ by: ME.id, ts: Date.now(), what: 'restored (was cancelled)' }); save('exp', 'misc'); closeModal(); rerender(); };
}

/* ================= v2.2: blocks and houses ================= */
const unRemove = (k, ids) => { const st = S.settings; if (st[k]) st[k] = st[k].filter((x) => !ids.includes(x)); };
const houseUsed = (id) => S.tenants.some((t) => t.house === id) || S.payments.some((p) => p.house === id);
function nextHouseId(b) { let n = 0; S.houses.forEach((h) => { if (h.block === b) { const m = h.id.slice(b.length).match(/^(\d+)/); if (m) n = Math.max(n, +m[1]); } }); return b + (n + 1); }
function blockForm(b) {
  if (isCare()) return; const isNew = !b; const used = blockIds(); let col = b ? b.color : BCOLS.find((c) => !blocksL().some((x) => x.color === c)) || BCOLS[0];
  const sug = isNew ? 'ABCDEFGHIJKLMNOPQRTUVWXYZ'.split('').find((l) => !used.includes(l)) || '' : b.id;
  modal(`<div class="hd"><h2>${isNew ? 'Add a block' : 'Block details · ' + esc(b.name)}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  <form id="blf"><div class="g2">${fldI('blI', 'Block letter or code (house numbers start with it)', sug, 'text', (isNew ? '' : 'disabled ') + 'maxlength="3" style="text-transform:uppercase"')}${fldI('blN', 'Block name', b ? b.name : 'Block ' + sug)}</div>
  <label class="lbl">Colour (used on the dashboard, till and books)</label><div class="swatches" id="blC">${BCOLS.map((c) => `<button type="button" data-c="${c}" style="background:${c}" class="${c === col ? 'on' : ''}" aria-label="${c}"></button>`).join('')}</div>
  ${isNew ? `<div class="tinfo" style="margin:14px 0"><b>Houses in this block</b> (you can add more later)<div class="g2" style="margin-top:8px">${fldI('blH', 'How many houses to add now', 5, 'number', 'min="0" max="60"')}${fldI('blR', 'Monthly rent for each (' + cur() + ')', 500000, 'text', 'inputmode="numeric"')}</div>${fldI('blT', 'House type', '1 bedroom')}<p class="mut" style="font-size:12.5px;margin:4px 0 0" id="blP"></p></div>` : ''}
  <div class="row" style="margin-top:12px"><button class="btn p" type="submit">${ic('check')}${isNew ? 'Add the block' : 'Save'}</button>${!isNew && !S.houses.some((h) => h.block === b.id) ? '<button type="button" class="btn d" id="blDel">Remove this empty block</button>' : ''}</div></form>`);
  $$('#blC button').forEach((x) => (x.onclick = () => { col = x.dataset.c; $$('#blC button').forEach((y) => y.classList.toggle('on', y === x)); }));
  const prev = () => { const p = $('#blP'); if (!p) return; const id = $('#blI').value.trim().toUpperCase(), n = Math.max(0, Math.min(60, +$('#blH').value || 0)); p.textContent = n && id ? 'Houses: ' + Array.from({ length: Math.min(n, 8) }, (_, i) => id + (i + 1)).join(', ') + (n > 8 ? ' … ' + id + n : '') : ''; };
  if (isNew) { $('#blI').oninput = () => { $('#blN').value = 'Block ' + $('#blI').value.trim().toUpperCase(); prev(); }; $('#blH').oninput = prev; prev(); }
  $('#blf').onsubmit = (ev) => { ev.preventDefault(); const name = $('#blN').value.trim();
    if (!isNew) { b.name = name || b.name; b.color = col; S.blocks = blocksL().map((x) => x); save('core'); closeModal(); $('#shell') && $('#shell').remove(); rerender(); toast('Block saved.'); return; }
    const id = $('#blI').value.trim().toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!id) return toast('Type a letter or code for the block, e.g. C.'); if (id === 'S') return toast('"S" is kept for shared expenses: choose another letter.'); if (used.includes(id)) return toast('There is already a block ' + id + '.');
    const n = Math.max(0, Math.min(60, +$('#blH').value || 0)), rent = +$('#blR').value.replace(/\D/g, '') || 0, type = $('#blT').value.trim() || 'House';
    const adds = []; for (let i = 1; i <= n; i++) { const hid = id + i; if (!S.houses.some((h) => h.id === hid)) adds.push({ id: hid, block: id, type, rent }); }
    S.blocks = blocksL().concat({ id, name: name || 'Block ' + id, color: col }); S.houses.push(...adds); unRemove('removedBlocks', [id]); unRemove('removedHouses', adds.map((x) => x.id));
    notify(`${ME.name} added ${name || 'Block ' + id} with ${plural(adds.length, 'house')}.`, 'ten'); save('core', 'misc'); closeModal(); $('#shell') && $('#shell').remove(); rerender(); toast((name || 'Block ' + id) + ' added.'); };
  const d = $('#blDel'); if (d) d.onclick = () => { S.blocks = blocksL().filter((x) => x.id !== b.id); const st = S.settings; st.removedBlocks = [...new Set((st.removedBlocks || []).concat(b.id))]; save('core'); closeModal(); $('#shell') && $('#shell').remove(); rerender(); };
}
function houseForm(h, blockId) {
  if (isCare()) return; const isNew = !h; const b = h ? h.block : blockId || blockIds()[0];
  modal(`<div class="hd"><h2>${isNew ? 'Add a house to ' + esc(bname(b)) : 'House ' + esc(h.id)}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>
  <form id="hsf"><div class="g2">${fldI('hsI', 'House number', isNew ? nextHouseId(b) : h.id, 'text', (isNew ? '' : 'disabled ') + 'maxlength="8" style="text-transform:uppercase"')}<div class="fld"><label class="lbl" for="hsB">Block</label><select id="hsB">${blocksL().map((x) => `<option value="${esc(x.id)}" ${x.id === b ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div></div>
  <div class="g2">${fldI('hsT', 'Type', h ? h.type : '1 bedroom')}${fldI('hsR', 'Monthly rent for new tenants (' + cur() + ')', h ? h.rent : (S.houses.filter((x) => x.block === b).slice(-1)[0] || { rent: 500000 }).rent, 'text', 'inputmode="numeric"')}</div>
  ${!isNew && houseTenant(h.id) ? `<p class="mut" style="font-size:12.5px">The current tenant keeps the rent in their own details (Houses &amp; tenants → More → Edit details). This rent is for the next tenant.</p>` : ''}
  <div class="row"><button class="btn p" type="submit">${ic('check')}${isNew ? 'Add the house' : 'Save'}</button>${!isNew && !houseUsed(h.id) ? '<button type="button" class="btn d" id="hsDel">Remove this house</button>' : ''}</div></form>`);
  if (isNew) $('#hsB').onchange = () => { $('#hsI').value = nextHouseId($('#hsB').value); };
  $('#hsf').onsubmit = (ev) => { ev.preventDefault(); const rent = +$('#hsR').value.replace(/\D/g, '') || 0, type = $('#hsT').value.trim() || 'House', blk = $('#hsB').value;
    if (isNew) { const id = $('#hsI').value.trim().toUpperCase().replace(/[^A-Z0-9-]/g, ''); if (!id) return toast('Type the house number.'); if (S.houses.some((x) => x.id === id)) return toast('There is already a house ' + id + '.');
      S.houses.push({ id, block: blk, type, rent }); unRemove('removedHouses', [id]); notify(`${ME.name} added house ${id} to ${bname(blk)}.`, 'ten'); save('core', 'misc'); closeModal(); rerender(); toast('House ' + id + ' added. Add its tenant when someone moves in.'); return; }
    Object.assign(h, { type, rent, block: blk }); save('core'); closeModal(); rerender(); toast('House ' + h.id + ' saved.'); };
  const d = $('#hsDel'); if (d) d.onclick = () => ask(`Remove house ${h.id}? It has no tenants or payments.`, 'Remove house', () => { S.houses = S.houses.filter((x) => x.id !== h.id); const st = S.settings; st.removedHouses = [...new Set((st.removedHouses || []).concat(h.id))]; save('core'); closeModal(); rerender(); });
}

/* ================= v2.2: backups ================= */
async function srvDownload(path, name) {
  const r = await fetch(path, { headers: TOKEN ? { 'X-Token': TOKEN } : {}, cache: 'no-store' });
  if (!r.ok) { let m = 'The backup could not be downloaded.'; try { m = (await r.json()).error || m; } catch (e) {} throw new Error(m); }
  const m = (r.headers.get('Content-Disposition') || '').match(/filename="([^"]+)"/); await download(m ? m[1] : name, await r.blob());
}
function backupJSON() { const data = {}; Object.keys(GROUPS).forEach((g) => GROUPS[g].forEach((k) => (data[k] = S[k]))); return JSON.stringify({ app: 'snrentals', kind: 'backup', version: (INFO && INFO.version) || '2.2.0', at: new Date().toISOString(), by: ME ? ME.name : '', data }); }
function backupCard() {
  const srv = MODE === 'server';
  return `<div class="card s12 bkcard"><div class="hd"><h3>${ic('save')} 3 · Backups</h3><span class="sp"></span><span class="chip c-good">${srv ? 'The server also keeps a backup every day (newest 60)' : 'Keep a copy on your computer'}</span></div>
  ${isDir() ? `<div class="bkgrid"><div class="bkopt"><span class="bkic" style="background:#0f766e">${ic('dl')}</span><b>Full backup now</b><p class="mut">${srv ? 'The whole database (.db): tenants, payments, expenses, agreements, photos, PDFs, users and PINs.' : 'Everything in the system as one file (.json).'}</p><button class="btn p w" id="bkNow">${ic('dl')}Download full backup</button></div>
  <div class="bkopt"><span class="bkic" style="background:#2563eb">${ic('doc')}</span><b>Data backup (.json)</b><p class="mut">All records in one small file. It can be put back with <b>Restore</b> below, on this or another computer.</p><button class="btn w" id="bkJson">${ic('dl')}Download data (.json)</button></div>
  <div class="bkopt"><span class="bkic" style="background:#16a34a">${ic('imp')}</span><b>Excel copy</b><p class="mut">Everything in the Excel template (Blocks &amp; houses, Tenants, Payments, Expenses, Banking), easy to read and check.</p><button class="btn w" id="bkXl">${ic('dl')}Download Excel copy</button></div>
  <div class="bkopt"><span class="bkic" style="background:#dc2626">${ic('back')}</span><b>Restore</b><p class="mut">Put back a .json data backup. Everything now in the system is replaced${srv ? ' (the server keeps a copy of it first)' : ''}.</p><label class="btn d w" for="bkFile" style="cursor:pointer">${ic('up')}Choose a .json backup</label><input type="file" id="bkFile" accept=".json,application/json" hidden></div></div>
  ${srv ? `<h4 style="margin:16px 0 8px">Backups kept on the server</h4><div id="bkList" class="list"><p class="mut">Loading…</p></div>` : ''}
  <p class="mut" style="font-size:12.5px;margin-bottom:0">Backups hold tenants' names, phone numbers and PINs. Keep them private: never put them on GitHub.</p>` : `<p class="mut">Only a director can download or restore backups, because they hold PINs. Ask a director.</p>`}</div>`;
}
async function loadBackupList() {
  const box = $('#bkList'); if (!box) return;
  try { const r = await api('/api/backups'); box.innerHTML = r.files.length ? r.files.slice(0, 30).map((f) => `<div class="it"><span class="dot sm" style="background:${/manual/.test(f.name) ? 'var(--teal)' : /before/.test(f.name) ? 'var(--org)' : 'var(--blue)'}">${ic('save')}</span><div style="flex:1"><b>${esc(f.label)}</b><div class="mut" style="font-size:12.5px">${esc(f.name)} · ${(f.size / 1024).toFixed(0)} KB</div></div><button class="btn sm" data-bkget="${esc(f.name)}">${ic('dl')}Download</button></div>`).join('') : '<p class="mut">No backups yet. The first one is made today when something is saved.</p>';
    $$('[data-bkget]', box).forEach((b) => (b.onclick = async () => { try { await srvDownload('/api/backup?name=' + encodeURIComponent(b.dataset.bkget), b.dataset.bkget); } catch (e) { toast(e.message); } }));
  } catch (e) { box.innerHTML = `<p class="err">${esc(e.message)}</p>`; }
}
function bindBackups() {
  const n = $('#bkNow'); if (!n) return;
  n.onclick = async () => { if (MODE === 'server') { n.disabled = true; try { await srvDownload('/api/backup', 'sn-rentals-backup.db'); loadBackupList(); } catch (e) { toast(e.message); } n.disabled = false; } else download('sn-rentals-backup-' + TODAY() + '.json', new Blob([backupJSON()], { type: 'application/json' })); };
  $('#bkJson').onclick = () => download('sn-rentals-data-backup-' + TODAY() + '.json', new Blob([backupJSON()], { type: 'application/json' }));
  $('#bkXl').onclick = () => makeTemplate(true);
  $('#bkFile').onchange = async (ev) => { const f = ev.target.files[0]; if (!f) return; let j; try { j = JSON.parse(await f.text()); } catch (e) { toast('That file is not a backup (.json).'); return; }
    const d = j && j.data ? j.data : j; if (!d || !d.settings || !Array.isArray(d.houses) || !Array.isArray(d.tenants)) { toast('That file is not an S & N Rentals backup.'); return; }
    ask(`Replace everything in the system with the backup from ${j.at ? new Date(j.at).toLocaleString('en-GB') : 'this file'} (${(d.tenants || []).length} tenants, ${(d.payments || []).length} payments)?`, 'Restore backup', () => { const me = ME.id; S = Object.assign(blankState(), d); shapeDone = null; fixState(); REPLACE = true; save(); closeModal(); ME = S.users.find((u) => u.id === me) || null; notify('Restored from a backup by ' + (ME ? ME.name : 'a director') + '.', 'warn'); toast('Backup restored.'); if (!ME) { signOut('Restored. Log in again.'); return; } $('#shell') && $('#shell').remove(); go('dashboard'); }); };
  loadBackupList();
}

/* ================= modal, toast, notes ================= */
function modal(html, cls = '') { closeModal(); const m = document.createElement('div'); m.className = 'modal'; m.id = 'modal'; m.innerHTML = `<div class="mbox ${cls}" role="dialog" aria-modal="true">${html}</div>`; document.body.appendChild(m); m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-close]')) closeModal(); }); bindCommon(m); const f = m.querySelector('input,button.btn'); if (f) f.focus(); }
function closeModal() { const m = $('#modal'); if (m) m.remove(); }
function ask(q, yes, fn) { modal(`<h2 style="margin-bottom:10px">Are you sure?</h2><p>${esc(q)}</p><div class="row"><button class="btn d" id="askY">${esc(yes)}</button><button class="btn" data-close>Keep it</button></div>`); $('#askY').onclick = fn; }
let tt; function toast(t) { let el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; document.body.appendChild(el); } el.textContent = t; el.hidden = false; clearTimeout(tt); tt = setTimeout(() => (el.hidden = true), 3200); }
function showNotes() {
  const N = S.notes; const k = { fb: ['fb', 'var(--pink)'], pay: ['cash', 'var(--teal)'], exp: ['exp', 'var(--org)'], rem: ['wa', '#25d366'], warn: ['alert', 'var(--bad)'], ten: ['ten', 'var(--violet)'], imp: ['imp', 'var(--blue)'], info: ['bell', 'var(--mut)'] };
  modal(`<div class="hd"><h2>Notifications</h2><span class="sp"></span>${'Notification' in window && Notification.permission !== 'granted' ? `<button class="btn sm p" id="pushOn">${ic('bell')}Notify this phone</button>` : ''}<button class="x" data-close>${ic('x')}</button></div>${N.length ? N.slice(0, 60).map((n) => `<div class="notif${n.read ? '' : ' new'}"><span class="dot" style="background:${(k[n.kind] || k.info)[1]};width:34px;height:34px">${ic((k[n.kind] || k.info)[0])}</span><div style="flex:1">${esc(n.text)}<div class="mut" style="font-size:12px;font-weight:400">${new Date(n.ts).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</div></div></div>`).join('') : '<div class="empty">Nothing new.</div>'}`);
  const po = $('#pushOn'); if (po) po.onclick = async () => { try { const r = await Notification.requestPermission(); toast(r === 'granted' ? 'This phone will show new notifications while the app is open or in the background.' : 'Notifications were not allowed (phone settings).'); closeModal(); } catch (e) { toast('This browser cannot show notifications.'); } };
  if (ME.role === 'director' && N.some((n) => !n.read)) { N.forEach((n) => (n.read = true)); save('misc'); }
}

/* ================= binding ================= */
function bindCommon(root) {
  const on = (sel, fn) => $$(sel, root).forEach((b) => (b.onclick = (e) => { e.preventDefault(); fn(b, e); }));
  on('[data-stmt]', (b) => statement(tenantById(b.dataset.stmt)));
  on('[data-rcpt]', (b) => showReceipt(b.dataset.rcpt));
  on('[data-pay]', (b) => { tillSel = b.dataset.pay; tillAmt = ''; closeModal(); go('rent-till'); });
  on('[data-promise]', (b) => promiseForm(tenantById(b.dataset.promise)));
  $$('[data-rem]', root).forEach((b) => b.addEventListener('click', () => markReminded(b.dataset.rem, b.dataset.kind || (acct(tenantById(b.dataset.rem)).dd < 0 ? 'over' : 'today'))));
  on('[data-edit]', (b) => tenantForm(tenantById(b.dataset.edit)));
  on('[data-editpay]', (b) => payEditForm(S.payments.find((x) => x.id === b.dataset.editpay)));
  on('[data-editexp]', (b) => expEditForm(S.expenses.find((x) => x.id === b.dataset.editexp)));
  on('[data-edittr]', (b) => trEditForm(S.transfers.find((x) => x.id === b.dataset.edittr)));
  on('[data-addblock]', () => blockForm(null));
  on('[data-editblock]', (b) => blockForm(blocksL().find((x) => x.id === b.dataset.editblock)));
  on('[data-addhouse]', (b) => houseForm(null, b.dataset.addhouse));
  on('[data-edithouse]', (b) => houseForm(S.houses.find((x) => x.id === b.dataset.edithouse)));
  $$('[data-rectab]', root).forEach((b) => b.addEventListener('click', () => { recTab = b.dataset.rectab; }));
  on('[data-agfor]', (b) => { const ag = S.agreements.find((x) => x.tenant === b.dataset.agfor); if (ag) agreementSend(ag); else agreementForm(null, { tenant: b.dataset.agfor }); });
  on('[data-agnew]', (b) => agreementForm(null, { house: b.dataset.agnew }));
  on('[data-agpdf]', (b) => agreementSend(S.agreements.find((x) => x.id === b.dataset.agpdf)));
  on('[data-agedit]', (b) => agreementForm(S.agreements.find((x) => x.id === b.dataset.agedit)));
  on('[data-agsign]', (b) => { const a = S.agreements.find((x) => x.id === b.dataset.agsign); a.status = 'signed'; a.signedOn = TODAY(); notify(`${ME.name} marked agreement ${a.no} (${a.house}, ${a.name}) as signed.`, 'ten'); save('more', 'misc'); rerender(); });
  on('[data-cv]', (b) => trustForm(tenantById(b.dataset.cv)));
  on('[data-photos]', (b) => photosForm(tenantById(b.dataset.photos)));
  on('[data-notice]', (b) => noticeForm(tenantById(b.dataset.notice)));
  on('[data-planfor]', (b) => planForm({ tenant: b.dataset.planfor }));
  on('[data-fbev]', (b) => { const f = S.feedback.find((x) => x.id === b.dataset.fbev); evidenceModal(f.ev, 'Repair · ' + f.house + ' · ' + fd(f.date)); });
  $$('details.mnu', root).forEach((d) => d.addEventListener('toggle', () => { if (d.open) $$('details.mnu[open]').forEach((o) => o !== d && (o.open = false)); }));
}
function keypad() {
  $$('[data-k]').forEach((b) => (b.onclick = () => { const k = b.dataset.k; if (k === '⌫') tillAmt = tillAmt.slice(0, -1); else if ((tillAmt + k).length <= 11) tillAmt = (tillAmt + k).replace(/^0+/, ''); rerender(); }));
  $$('[data-q]').forEach((b) => (b.onclick = () => { tillAmt = b.dataset.q; rerender(); }));
}
function bindPage() {
  const P = $('#page'); bindCommon(P); npBind(route);
  $$('.u', P).forEach((g) => g.addEventListener('click', () => { const t = houseTenant(g.dataset.h); if (t) statement(t); else { tillSel = null; tenantForm(null, g.dataset.h); } }));
  if (route === 'rent-till') {
    $$('[data-house]').forEach((b) => (b.onclick = () => { const h = b.dataset.house; if (!houseTenant(h)) { tenantForm(null, h); return; } if (houseTenant(h).pending) { toast('Confirm the rent and move-in date first.'); tenantForm(houseTenant(h)); return; } if (tillSel !== h) { tillAmt = ''; tillKind = null; tillFor = null; } tillSel = h; rerender(); if (innerWidth < 1100) $('.pad').scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
    keypad(); $$('[data-m]').forEach((b) => (b.onclick = () => { tillMeth = b.dataset.m; rerender(); })); const s = $('#tSave'); if (s) s.onclick = savePayment;
    $$('[data-kind]').forEach((b) => (b.onclick = () => { tillKind = b.dataset.kind; tillFor = null; rerender(); }));
    $('#tDate').oninput = (ev) => { tillDate = ev.target.value; }; $('#tRef').oninput = (ev) => { tillRef = ev.target.value; };
    const tf = $('#tFrom'), tt2 = $('#tTo'); if (tf) { tf.onchange = () => { tillFor = { from: tf.value, to: tt2.value < tf.value ? tf.value : tt2.value }; rerender(); }; tt2.onchange = () => { tillFor = { from: tf.value, to: tt2.value }; rerender(); }; }
    const fa = $('#tForAuto'); if (fa) fa.onclick = () => { tillFor = null; rerender(); };
    $('#dayRep').onclick = () => dayReport(); $('#phoneBtn').onclick = phoneSetup;
  }
  if (route === 'expense-till') {
    keypad(); $$('[data-b]').forEach((b) => (b.onclick = () => { expSel.block = b.dataset.b; rerender(); })); $$('[data-cat]').forEach((b) => (b.onclick = () => { expSel.cat = b.dataset.cat; rerender(); if (innerWidth < 1100) $('.pad').scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
    $$('[data-from]').forEach((b) => (b.onclick = () => { expSel.from = b.dataset.from; rerender(); })); const s = $('#eSave'); if (s) s.onclick = saveExpense;
    $$('[data-voidexp]').forEach((b) => (b.onclick = () => { const e = S.expenses.find((x) => x.id === b.dataset.voidexp); ask(`Cancel the expense "${e.cat} ${money(e.amount)}"?`, 'Cancel expense', () => { e.void = true; notify(`${ME.name} cancelled an expense: ${e.cat} ${money(e.amount)}.`, 'warn'); save('exp', 'misc'); closeModal(); rerender(); }); }));
  }
  if (route === 'tenants') {
    $$('[data-new]').forEach((b) => (b.onclick = () => tenantForm(null, b.dataset.new)));
    $$('[data-out]').forEach((b) => (b.onclick = () => moveOut(tenantById(b.dataset.out)))); $('#bulkBtn').onclick = bulkNotice;
  }
  if (route === 'reminders') { const b = $('#sendAll'); if (b) b.onclick = sendAll; const ma = $('#mailAll'); if (ma) ma.onclick = async () => { const q = queue().filter((x) => x.t.email); let n = 0; for (const x of q) { try { await api('/api/email', { to: [x.t.email], subject: S.settings.name + ' rent reminder · House ' + x.t.house, text: remindText(x.a, x.kind).replace(/\*/g, '') }); n++; } catch (e) { toast(e.message); break; } } toast(n + ' email reminder' + (n === 1 ? '' : 's') + ' sent.'); }; $$('[data-preview]').forEach((x) => (x.onclick = () => { const a = acct(tenantById(x.dataset.preview)); modal(`<div class="hd"><h2>${esc(a.t.house)} · ${esc(a.t.name)}</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div><div class="wapre">${esc(remindText(a, x.dataset.kind))}</div><div class="row" style="margin-top:12px"><a class="btn wa" target="_blank" rel="noopener" href="${esc(waLink(a.t.phone, remindText(a, x.dataset.kind)))}" data-rem="${a.t.id}" data-kind="${x.dataset.kind}">${ic('wa')}Send</a></div>`); })); }
  if (route === 'cash') {
    $('#bGo').onclick = () => { const a = +$('#ba').value.replace(/\D/g, ''), fr = $('#bf').value; if (!(a > 0)) return toast('Type the amount banked.'); if (a > accBal(fr)) return toast('That is more than the ' + ACC[fr].toLowerCase() + '.'); S.transfers.push({ id: uid(), date: $('#bd').value || TODAY(), from: fr, to: 'bank', amount: a, slip: $('#bs').value.trim(), by: ME.id }); notify(`${ME.name} banked ${money(a)} from ${ACC[fr].toLowerCase()}${$('#bs').value ? ' (slip ' + $('#bs').value.trim() + ')' : ''}.`, 'pay'); save('exp', 'misc'); toast('Banking recorded.'); rerender(); };
    const og = $('#oGo'); if (og) og.onclick = () => { const a = +$('#oa').value.replace(/\D/g, ''); if (!(a > 0)) return toast('Type the amount.'); if (a > accBal('bank')) return toast('That is more than the cash at bank.'); S.transfers.push({ id: uid(), date: TODAY(), from: 'bank', to: 'owners', amount: a, slip: $('#on').value.trim() || 'Owners payout', by: ME.id }); notify(`${ME.name} paid out ${money(a)} to the owners from the bank.`, 'pay'); save('exp', 'misc'); toast('Payout recorded.'); rerender(); };
    $$('#accTabs button').forEach((b) => (b.onclick = () => { $$('#accTabs button').forEach((x) => x.classList.toggle('on', x === b)); $$('#mvb tr').forEach((r) => (r.hidden = b.dataset.acc !== 'all' && r.dataset.a !== b.dataset.acc)); }));
    const o = $('#opSave'); if (o) o.onclick = () => { Object.keys(ACC).forEach((k) => (S.opening[k] = +$('#op' + k).value.replace(/[^\d]/g, '') || 0)); save('core'); toast('Starting balances saved.'); rerender(); };
  }
  if (route === 'records') bindRecords();
  if (route === 'blocks') $('#bmSel').onchange = (e) => { bookMonth = e.target.value; rerender(); };
  if (route === 'feedback') { $('#fbAdd').onclick = () => { modal(`<div class="hd"><h2>Log feedback</h2><span class="sp"></span><button class="x" data-close>${ic('x')}</button></div>${fbForm(false)}`); bindFb(false, () => { closeModal(); toast('Saved. Directors notified.'); rerender(); }); };
    $$('[data-fbst]').forEach((b) => (b.onclick = () => { const f = S.feedback.find((x) => x.id === b.dataset.fbst); f.status = b.dataset.to; f.by = ME.id; notify(`${ME.name} marked the ${f.type.toLowerCase()} from ${f.house} as ${f.status === 'resolved' ? 'resolved' : 'being worked on'}.`, 'fb'); save('misc'); rerender(); }));
    $('#qrDl').onclick = qrSheet; }
  if (route === 'import') { $('#xEmpty').onclick = () => makeTemplate(false); $('#xFull').onclick = () => makeTemplate(true); $('#xFile').onchange = (e) => { if (e.target.files[0]) readImport(e.target.files[0]); e.target.value = ''; }; $$('input[name=im]').forEach((r) => (r.onchange = () => { impMode = r.value; $$('.impmode label').forEach((l) => l.classList.toggle('on', l.contains(r))); $('#xPrev').innerHTML = ''; PLAN = null; })); bindBackups(); }
  if (route === 'agreements') { $('#agNew').onclick = () => agreementForm(null); }
  if (route === 'trust') { $('#cvCheck').onclick = () => { const c = $('#cvCode').value.trim().toUpperCase(); if (!c) return; if (MODE === 'server') window.open('/v/' + encodeURIComponent(c), '_blank'); else { const cv = S.cvs.find((x) => x.code === c); toast(cv ? 'Valid: issued ' + fd(cv.issued) + ' for ' + (tenantById(cv.tenant) || {}).name : 'No record with this code.'); } }; }
  if (route === 'voice') bindVoice();
  $$('[data-vok]', P).forEach((b) => (b.onclick = () => approveVoice(S.voice.find((v) => v.id === b.dataset.vok))));
  $$('[data-vno]', P).forEach((b) => (b.onclick = () => { const v = S.voice.find((x) => x.id === b.dataset.vno); v.status = 'rejected'; v.okBy = ME.id; save('more'); rerender(); }));
  if (route === 'plans') { $('#plNew').onclick = () => planForm();
    $$('[data-instpay]').forEach((b) => (b.onclick = () => { const [pid, k] = b.dataset.instpay.split(':'); const pl = S.plans.find((x) => x.id === pid), i = pl.inst[+k]; i.paid = i.amount; i.paidOn = TODAY(); i.by = ME.id; if (pl.inst.every((x) => x.paid >= x.amount)) pl.status = 'done'; notify(`${ME.name} recorded split-rent part ${+k + 1} for ${pl.house}: ${money(i.amount)} (for ${pl.funder}).`, 'pay'); save('more', 'misc'); rerender(); }));
    $$('[data-plcancel]').forEach((b) => (b.onclick = () => ask('Cancel this plan? The landlord receipt stays; cancel it in the receipt if the funder did not pay.', 'Cancel plan', () => { S.plans.find((x) => x.id === b.dataset.plcancel).status = 'cancelled'; save('more'); closeModal(); rerender(); }))); }
  if (route === 'moves') {
    $$('[data-reqok]').forEach((b) => (b.onclick = () => { const r = S.requests.find((x) => x.id === b.dataset.reqok); const t = houseTenant(r.house); if (!t) { toast('No tenant in ' + r.house + '.'); return; } t.notice = { given: r.date, moveOut: r.moveOut || addMonths(r.date, +S.settings.noticeMonths || 1), by: ME.id, via: 'Tenant corner' }; r.status = 'done'; save('core', 'more'); noticeForm(t); }));
    $$('[data-reqplan]').forEach((b) => (b.onclick = () => { const r = S.requests.find((x) => x.id === b.dataset.reqplan); const t = houseTenant(r.house); planForm({ tenant: t && t.id, req: r.id }); }));
    $$('[data-reqno]').forEach((b) => (b.onclick = () => { S.requests.find((x) => x.id === b.dataset.reqno).status = 'closed'; save('more'); rerender(); }));
    $$('[data-shareall]').forEach((b) => (b.onclick = () => shareListing(b.dataset.shareall)));
    $$('[data-unnotice]').forEach((b) => (b.onclick = () => { delete tenantById(b.dataset.unnotice).notice; save('core'); rerender(); }));
    $$('[data-movein]').forEach((b) => (b.onclick = () => { const x = S.interest.find((i) => i.id === b.dataset.movein); x.status = 'closed'; save('more'); agreementForm(null, { house: x.want, name: x.name, phone: x.phone }); }));
  }
  if (route === 'setup') { $('#setSave').onclick = saveSetup; const oa = $('#outAll'); if (oa) oa.onclick = () => ask('Sign out every phone and computer now? Everyone logs in again with their PIN.', 'Sign out all', async () => { try { const r = await api('/api/logout-all', {}); toast(r.signedOut + ' devices signed out.'); } catch (e) { toast(e.message); } signOut('All devices were signed out.'); }); $('#phoneBtn2').onclick = phoneSetup; $('#setDemo').onclick = () => ask('Replace everything with the demo data?', 'Reload demo', () => { S = demoState(); REPLACE = true; save(); closeModal(); ME = S.users[0]; $('#shell').remove(); go('dashboard'); });
    $('#setEmpty').onclick = () => ask('Delete all tenants, payments, expenses and feedback and start empty? Settings and PINs go back to the defaults.', 'Delete everything', () => { S = blankState(); REPLACE = true; save(); closeModal(); ME = null; renderLogin(); }); }
}

/* ================= start ================= */
window.addEventListener('hashchange', () => { if (S) rerender(); });
document.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); go(g.dataset.go); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
/* read-only bridge for the director's notepad (notepad.js) */
window.SNAPP = Object.freeze({ get S() { return S; }, get ME() { return ME; }, get MODE() { return MODE; }, get DB() { return DB; }, get swReg() { return swReg; }, api, toast, houseTenant, statement, renderNavCounts });
(async () => {
if (/^https?:$/.test(location.protocol)) { try { const r = await fetch('/api/info', { cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (j && (j.app === 'snrentals' || j.app === 'lacade')) { INFO = j; MODE = 'server'; } } } catch (e) {} }
if (MODE === 'server') return bootServer();
S = loadLocal();
if (S) { try { const id = sessionStorage.getItem('lacade-me'); ME = S.users.find((u) => u.id === id) || null; } catch (e) {} if (ME) dailyCheck(); rerender(); }
else document.body.innerHTML = `<div style="min-height:100vh;display:grid;place-items:center;color:var(--mut)"><div style="text-align:center">${logo(72)}<p>Opening S &amp; N Rentals…</p></div></div>`;
connectDB().then(() => { if (!S && !DB) showStart(); });
})();
}
