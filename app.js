'use strict';
/* Kharcha: personal envelope budgeting. All data lives in localStorage on this device. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KEY = 'kharcha.v1', TKEY = 'kharcha.theme';

const PALETTE = ['#C8643B', '#7A9A6E', '#CFA144', '#5D7A99', '#9A6A8E', '#4E918C', '#C47A7A', '#8C8A4A'];
// v1 colours → new palette (keeps existing data looking right)
const OLD = ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6', '#ef4444', '#84cc16'];
const OLD_MAP = ['#5D7A99', '#7A9A6E', '#CFA144', '#C47A7A', '#9A6A8E', '#4E918C', '#C8643B', '#8C8A4A'];

/* ---------- icons (Lucide-style, 24px grid) ---------- */
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01" stroke-width="2.6"/>',
  chart: '<path d="M3 21h18"/><path d="M6 17v-5M11 17V6M16 17v-8M20.5 17v-3"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  chevL: '<path d="m15 18-6-6 6-6"/>',
  chevR: '<path d="m9 18 6-6-6-6"/>',
  back: '<path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1Z"/><path d="m17.5 9.5-5 5M12.5 9.5l5 5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6"/><path d="m6 7 1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13M9 7V4h6v3"/>',
  download: '<path d="M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5"/><path d="M4 17v3h16v-3"/>',
  upload: '<path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5"/><path d="M4 17v3h16v-3"/>',
  arrowIn: '<path d="M17 7 7 17M7 8.5V17h8.5"/>',
  move: '<path d="M4 8h15m0 0-3.5-3.5M19 8l-3.5 3.5M20 16H5m0 0 3.5-3.5M5 16l3.5 3.5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  handshake: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3M3 4h8"/>',
  repay: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  pencil: '<path d="M16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1 1-4Z"/>',
  reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9Z"/>',
  wallet: '<path d="M19 7V5.5A1.5 1.5 0 0 0 17.5 4h-12A2.5 2.5 0 0 0 3 6.5v11A2.5 2.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V9a1.5 1.5 0 0 0-1.5-1.5H5.5A2.5 2.5 0 0 1 3 5"/><path d="M16 14h.01" stroke-width="2.6"/>',
  // categories
  utensils: '<path d="M3 2v7a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V2M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6a2 2 0 0 0 2 2h3Zm0 0v7"/>',
  cart: '<circle cx="8" cy="20.5" r="1.2"/><circle cx="18" cy="20.5" r="1.2"/><path d="M2 3h2.5l2.4 11.4a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 1.9-1.5L21 7H5.3"/>',
  car: '<path d="M19 17h2a1 1 0 0 0 1-1v-3a2 2 0 0 0-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3A2.5 2.5 0 0 0 12 7H5a1.6 1.6 0 0 0-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4a1 1 0 0 0 1 1h2"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/><path d="M9.5 17h5"/>',
  receipt: '<path d="M5 2.5v19l2.3-1.4 2.3 1.4 2.4-1.4 2.4 1.4 2.3-1.4 2.3 1.4v-19l-2.3 1.4-2.3-1.4-2.4 1.4-2.4-1.4-2.3 1.4Z"/><path d="M9 8.5h6M9 12h6M9 15.5h4"/>',
  bag: '<path d="M6 3 3.5 6.5V20a1.5 1.5 0 0 0 1.5 1.5h14a1.5 1.5 0 0 0 1.5-1.5V6.5L18 3Z"/><path d="M3.5 6.5h17M16 10a4 4 0 0 1-8 0"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>',
  ticket: '<path d="M2 9a3 3 0 0 0 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2M13 11v2M13 17v2"/>',
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2a1 1 0 0 0-1.1.5l-.3.5a1 1 0 0 0 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3a1 1 0 0 0 1.3.3l.5-.2a1 1 0 0 0 .5-1.2Z"/>',
  house: '<path d="M3 9.5 12 3l9 6.5V20a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 20Z"/><path d="M9.5 21.5V14h5v7.5"/>',
  briefcase: '<rect x="2.5" y="7" width="19" height="13.5" rx="2"/><path d="M16 20.5V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v15.5"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>',
};
function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}
function hydrateIcons(root = document) {
  $$('[data-icon]', root).forEach(el => { el.outerHTML = icon(el.dataset.icon, +(el.dataset.size || 22)); });
}

const CATS = [
  {id: 'food', n: 'Food', i: 'utensils'},
  {id: 'groceries', n: 'Groceries', i: 'cart'},
  {id: 'transport', n: 'Transport', i: 'car'},
  {id: 'bills', n: 'Bills', i: 'receipt'},
  {id: 'shopping', n: 'Shopping', i: 'bag'},
  {id: 'subs', n: 'Subscriptions', s: 'Subs', i: 'repeat'},
  {id: 'health', n: 'Health', i: 'heart'},
  {id: 'fun', n: 'Fun', i: 'ticket'},
  {id: 'travel', n: 'Travel', i: 'plane'},
  {id: 'home', n: 'Home', i: 'house'},
  {id: 'work', n: 'Work', i: 'briefcase'},
  {id: 'gifts', n: 'Gifts', i: 'gift'},
  {id: 'other', n: 'Other', i: 'dots'},
];
const catOf = id => CATS.find(c => c.id === id) || CATS[CATS.length - 1];

/* ---------- dates ---------- */
const iso = d => d.toLocaleDateString('en-CA');
const today = () => iso(new Date());
const thisYM = () => today().slice(0, 7);
function shiftYM(ym, n) { const [y, m] = ym.split('-').map(Number); return iso(new Date(y, m - 1 + n, 1)).slice(0, 7); }
function ymLabel(ym, short) { const [y, m] = ym.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString('en-IN', short ? {month: 'long'} : {month: 'long', year: 'numeric'}); }
function dim(ym) { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); }
function daysLeft() { return dim(thisYM()) - new Date().getDate() + 1; }
const dayWord = d => { const x = dayLabel(d); return x === 'Today' || x === 'Yesterday' ? x.toLowerCase() : x; };
function dayLabel(d) {
  const t = today();
  if (d === t) return 'Today';
  const y = new Date(); y.setDate(y.getDate() - 1);
  if (d === iso(y)) return 'Yesterday';
  const o = {weekday: 'short', day: 'numeric', month: 'short'};
  if (d.slice(0, 4) !== t.slice(0, 4)) o.year = 'numeric';
  return new Date(d + 'T00:00').toLocaleDateString('en-IN', o);
}

/* ---------- money (integer paise) ---------- */
const nf = new Intl.NumberFormat('en-IN');
function rupees(p) { const a = Math.abs(p), r = Math.floor(a / 100), ps = a % 100; return '₹' + nf.format(r) + (ps ? '.' + String(ps).padStart(2, '0') : ''); }
const money = (p, sign) => (p < 0 ? '−' : sign && p > 0 ? '+' : '') + rupees(p);
function moneyHTML(p) {
  const a = Math.abs(p), r = Math.floor(a / 100), ps = a % 100;
  return `${p < 0 ? '<span class="ms">−</span>' : ''}<span class="cur">₹</span>${nf.format(r)}${ps ? `<span class="dec">.${String(ps).padStart(2, '0')}</span>` : ''}`;
}
function short(p) {
  const r = Math.abs(p) / 100; let s;
  if (r >= 1e7) s = (r / 1e7).toFixed(r >= 1e8 ? 0 : 1) + 'Cr';
  else if (r >= 1e5) s = (r / 1e5).toFixed(r >= 1e6 ? 0 : 1) + 'L';
  else if (r >= 1e3) s = (r / 1e3).toFixed(r >= 1e4 ? 0 : 1) + 'k';
  else s = String(Math.round(r));
  return (p < 0 ? '−' : '') + '₹' + s.replace('.0', '');
}
// "1,200", "250.50", or quick sums like "120+80"
function parseAmt(str) {
  const s = String(str).replace(/[,₹\s]/g, '');
  if (!s) return 0;
  if (!/^[\d.+\-]+$/.test(s)) return NaN;
  const terms = s.match(/[+\-]?\d*\.?\d+/g);
  if (!terms || terms.join('') !== s) return NaN;
  return Math.round(terms.reduce((v, t) => v + parseFloat(t), 0) * 100);
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- state ---------- */
function migrate(s) {
  if (!s.v) {
    s.buckets.forEach(b => { const i = OLD.indexOf(String(b.c).toLowerCase()); b.c = i >= 0 ? OLD_MAP[i] : (b.c || PALETTE[0]); });
    s.v = 2;
  }
  s.dismiss = s.dismiss || {};
  s.del = s.del || {};
  s.resets = s.resets || {};
  s.reports = s.reports || {};
  return s;
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.buckets) && Array.isArray(s.txns)) return migrate(s); } catch (e) {}
  return null;
}
function writeLocal() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { toast('Couldn’t save. Storage is blocked in this browser.'); }
}
function save() {
  S.updatedAt = Date.now();
  writeLocal();
  if (sync.key) schedulePush();
}
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, String(v)); } catch (e) {} };

/* ---------- cloud sync (api/sync.js) ---------- */
const SKEY = 'kharcha.key', RKEY = 'kharcha.rev', DKEY = 'kharcha.dirty';
const sync = {key: lsGet(SKEY), rev: +lsGet(RKEY) || 0, state: 'off', at: 0, busy: false, again: false, ver: 0, timer: null};
const isDirty = () => lsGet(DKEY) === '1';
function markDirty() { sync.ver++; lsSet(DKEY, '1'); }
function schedulePush() { markDirty(); clearTimeout(sync.timer); sync.timer = setTimeout(syncNow, 600); }
async function api(method, body) {
  const r = await fetch('api/sync', {method, cache: 'no-store', headers: {'Content-Type': 'application/json', 'x-kharcha-key': sync.key}, body: body ? JSON.stringify(body) : undefined});
  let json = null; try { json = await r.json(); } catch (e) {}
  if (!json) throw new Error('unavailable');   // no sync server here (e.g. local preview)
  return {status: r.status, json};
}
// Combine two copies of the data: newest version of each entry wins, deletions stick.
function merge(a, b) {
  a = migrate(JSON.parse(JSON.stringify(a))); b = migrate(JSON.parse(JSON.stringify(b)));
  const cutoff = Date.now() - 180 * 864e5, del = {};
  for (const [id, t] of Object.entries({...a.del, ...b.del})) if (t > cutoff) del[id] = t;
  const byId = (xs, ys, ver) => {
    const m = new Map(xs.map(x => [x.id, x]));
    for (const y of ys) { const x = m.get(y.id); if (!x || ver(y) > ver(x)) m.set(y.id, y); }
    return [...m.values()].filter(x => !del[x.id]);
  };
  const newer = (b.updatedAt || 0) > (a.updatedAt || 0) ? b : a;
  const order = newer.buckets.map(x => x.id);
  const buckets = byId(a.buckets, b.buckets, x => x.u || 0)
    .sort((x, y) => { const i = order.indexOf(x.id), j = order.indexOf(y.id); return (i < 0 ? 1e9 : i) - (j < 0 ? 1e9 : j); });
  const ids = new Set(buckets.map(x => x.id));
  const txns = byId(a.txns, b.txns, x => x.u || x.t || 0).filter(t => (t.b === 'self' || ids.has(t.b)) && (!t.to || t.to === 'self' || ids.has(t.to)));
  return {v: 2, buckets, txns, last: newer.last, lastBackup: Math.max(a.lastBackup || 0, b.lastBackup || 0) || null,
    dismiss: {...a.dismiss, ...b.dismiss}, resets: {...a.resets, ...b.resets}, reports: {...a.reports, ...b.reports}, del, updatedAt: Math.max(a.updatedAt || 0, b.updatedAt || 0)};
}
async function syncNow() {
  if (!sync.key) return;
  if (sync.busy) { sync.again = true; return; }
  sync.busy = true; setSync('syncing');
  try {
    for (let i = 0; i < 3; i++) {
      const g = await api('GET');
      if (g.status === 401) return setSync('badkey');
      if (g.status === 503) return setSync('nostore');
      if (g.status !== 200 && g.status !== 404) throw new Error('server');
      const remote = g.status === 200 ? g.json : null;
      if (remote && remote.rev !== sync.rev) {
        S = S && isDirty() ? merge(S, remote.data) : migrate(remote.data);
        writeLocal(); sync.rev = remote.rev; lsSet(RKEY, sync.rev);
        onRemoteData();
      }
      if (!S || !isDirty()) break;
      const sent = sync.ver;
      const p = await api('PUT', {base: remote ? remote.rev : 0, data: S});
      if (p.status === 409) continue;             // another device saved first: merge and retry
      if (p.status === 401) return setSync('badkey');
      if (p.status !== 200) throw new Error('server');
      sync.rev = p.json.rev; lsSet(RKEY, sync.rev);
      if (sync.ver === sent) lsSet(DKEY, null);
      break;
    }
    sync.at = Date.now(); setSync('ok');
  } catch (e) {
    setSync(e.message === 'unavailable' ? 'nostore' : 'offline');
  } finally {
    sync.busy = false;
    if (sync.again) { sync.again = false; syncNow(); }
  }
}
function onRemoteData() {
  if (!S) return;
  if (!$('#setup').hidden) $('#setup').hidden = true;
  if (!stack.includes($('#sh-entry'))) renderAll();
}
function setSync(s) {
  sync.state = s;
  if (S && ui.tab === 'settings') renderSettings();
}
function syncLabel() {
  const ago = () => { const s = (Date.now() - sync.at) / 1000; return s < 60 ? 'just now' : s < 3600 ? `${Math.floor(s / 60)} min ago` : new Date(sync.at).toLocaleTimeString('en-IN', {hour: 'numeric', minute: '2-digit'}); };
  return {ok: `Synced ${ago()}`, syncing: 'Syncing…', offline: 'Offline. Syncs when you’re back online', badkey: 'Passcode doesn’t match. Tap to fix', nostore: 'Cloud storage isn’t connected yet', off: 'Off'}[sync.state];
}
function openSync() {
  $('#syncKey').value = '';
  syncMsg(sync.state === 'badkey' ? 'The saved passcode doesn’t match. Enter the right one.' : '');
  openSheet('#sh-sync');
}
function syncMsg(t, err) { const m = $('#syncMsg'); m.textContent = t; m.classList.toggle('err', !!err); }
async function syncGo() {
  const k = $('#syncKey').value.trim();
  if (k.length < 6) { syncMsg('Use at least 6 characters.', true); shake($('#syncKey').closest('.frow')); return; }
  const btn = $('#syncBtn'); btn.disabled = true; syncMsg('Connecting…');
  sync.key = k; sync.rev = 0;
  if (S) markDirty();
  await syncNow();
  btn.disabled = false;
  if (sync.state === 'ok' && S) {
    lsSet(SKEY, k); lsSet(RKEY, sync.rev);
    closeSheet(); $('#setup').hidden = true; renderAll(); toast('Sync is on. Your data is safe online.');
    return;
  }
  const st = sync.state;
  sync.key = null; sync.state = 'off'; lsSet(RKEY, null);
  syncMsg({ok: 'Nothing is saved with this passcode yet. Set up on your main phone first.', badkey: 'That passcode doesn’t match.', nostore: 'Cloud storage isn’t connected on Vercel yet.', offline: 'Couldn’t reach the server. Check your connection.'}[st] || 'Something went wrong. Try again.', true);
}
function syncOff() {
  if (!confirm('Turn off sync on this device? Your data stays here and online.')) return;
  sync.key = null; sync.state = 'off'; lsSet(SKEY, null); lsSet(RKEY, null); lsSet(DKEY, null);
  renderSettings(); toast('Sync is off on this device');
}

let S = load();
const ui = {tab: 'home', am: thisYM(), im: thisYM(), q: '', af: null, inf: null, e: null, env: null, newC: null, sugs: []};

const bucket = id => S.buckets.find(b => b.id === id);
const otherThan = id => (live().find(b => b.id !== id) || {}).id || null;
function bal(id, skip) {
  let v = 0;
  for (const t of S.txns) {
    if (t.id === skip) continue;
    if (t.b === id) v += t.k === 'in' || t.k === 'adj' ? t.a : -t.a;
    if (t.to === id && t.k !== 'in') v += t.a;   // move, loan, repayment into this envelope
  }
  return v;
}
const spentIn = (id, ym) => S.txns.reduce((v, t) => v + (t.k === 'out' && (!id || t.b === id) && t.d.startsWith(ym) ? t.a : 0), 0);
const addedIn = (id, ym) => S.txns.reduce((v, t) => v + (t.d.startsWith(ym) && ((t.k === 'in' && (!id || t.b === id)) || (id && t.k !== 'in' && t.k !== 'out' && t.to === id)) ? t.a : 0), 0);
const totalBal = () => live().reduce((v, b) => v + bal(b.id), 0);
const live = () => S.buckets.filter(b => !b.closed);
const SELF = {id: 'self', n: 'You', c: '#8A857A'};
const party = id => id === 'self' ? SELF : (bucket(id) || {id, n: '—', c: '#999'});
const repaidOf = id => S.txns.reduce((v, t) => v + (t.k === 'repay' && t.loan === id ? t.a : 0), 0);
const owing = l => l.a - repaidOf(l.id);
const openLoans = () => S.txns.filter(t => t.k === 'loan' && owing(t) > 0);
const hasOpenDebt = id => openLoans().some(l => l.b === id || l.to === id);
function owesText(l) {
  const lender = party(l.b).n, borrower = party(l.to).n;
  return l.to === 'self' ? `You owe ${lender}` : l.b === 'self' ? `${borrower} owes you` : `${borrower} owes ${lender}`;
}
function debtTotals(id) {
  let owes = 0, owed = 0;
  for (const l of openLoans()) { const o = owing(l); if (l.to === id) owes += o; if (l.b === id) owed += o; }
  return {owes, owed};
}
function nextColor() { const used = S ? S.buckets.map(b => b.c) : []; return PALETTE.find(c => !used.includes(c)) || PALETTE[used.length % PALETTE.length]; }

// What an envelope's subtitle and progress bar should say
function envInfo(b) {
  const v = bal(b.id), m = thisYM(), sp = spentIn(b.id, m);
  if (b.budget) {
    const left = Math.min(v, b.budget - sp), d = daysLeft();
    const pct = sp / b.budget;
    const sub = left <= 0
      ? (sp > b.budget ? `Over budget by ${rupees(sp - b.budget)}` : 'Budget used up this month')
      : `${rupees(Math.floor(left / d / 100) * 100)} a day for ${d} day${d > 1 ? 's' : ''}`;
    return {sub, pct, over: sp > b.budget, l: `${rupees(sp)} of ${rupees(b.budget)} spent`, r: `${Math.round(pct * 100)}%`};
  }
  if (b.goal) {
    const pct = Math.max(0, v) / b.goal;
    return {sub: pct >= 1 ? 'Goal reached' : `${Math.round(pct * 100)}% of ${short(b.goal)} goal`, pct, l: `${rupees(Math.max(0, v))} of ${rupees(b.goal)}`, r: pct >= 1 ? 'Done' : `${rupees(b.goal - Math.max(0, v))} to go`};
  }
  return {sub: sp ? `${rupees(sp)} spent this month` : 'Nothing spent this month', pct: null};
}

/* ---------- shared row builders ---------- */
function txRow(t, view) {
  const b = party(t.b), to = t.to ? party(t.to) : null;
  let ic, title, sub, sign = '', cls = '';
  const flow = () => { if (view && view === t.to) { sign = '+'; cls = 'pos'; } else if (view && view === t.b) sign = '−'; else cls = 'mut'; };
  if (t.k === 'out') {
    const c = catOf(t.cat); ic = c.i; sign = '−';
    title = t.n || (t.cat ? c.n : 'Expense');
    sub = t.cat && t.n ? `${c.n} · ${b.n}` : b.n;
  } else if (t.k === 'in') {
    ic = 'arrowIn'; title = t.n || 'Money added'; sub = b.n; sign = '+'; cls = 'pos';
  } else if (t.k === 'mv') {
    ic = 'move'; title = t.n || 'Moved'; sub = `${b.n} → ${to.n}`; flow();
  } else if (t.k === 'loan') {
    const o = owing(t);
    ic = 'handshake';
    title = t.n || (t.b === 'self' ? `You lent ${to.n}` : t.to === 'self' ? `You borrowed from ${b.n}` : `${b.n} lent ${to.n}`);
    sub = `Loan · ${o > 0 ? `${rupees(o)} still owed` : 'repaid'}`; flow();
  } else if (t.k === 'adj') {
    ic = 'reset'; title = t.n || 'Adjustment'; sub = `Reset · ${b.n}`; sign = t.a < 0 ? '−' : '+'; cls = 'mut';
  } else {
    ic = 'repay';
    title = t.n || (t.b === 'self' ? `You repaid ${to.n}` : t.to === 'self' ? `${b.n} repaid you` : `${b.n} repaid ${to.n}`);
    sub = `Repayment · ${b.n} → ${to.n}`; flow();
  }
  const c = t.b === 'self' && to ? to.c : b.c;
  return `<button class="row tx" data-act="edit" data-id="${t.id}" style="--c:${c}">
    <span class="tx-ic">${icon(ic, 19)}</span>
    <span class="tx-main"><span class="tx-t">${esc(title)}</span><span class="tx-s">${esc(sub)}</span></span>
    <span class="tx-a ${cls}">${sign}${rupees(t.a)}</span></button>`;
}
function debtRow(l) {
  const o = owing(l), rep = l.a - o, c = party(l.to === 'self' ? l.b : l.to).c;
  return `<button class="row tx" data-act="debt" data-id="${l.id}" style="--c:${c}">
    <span class="tx-ic">${icon('handshake', 19)}</span>
    <span class="tx-main"><span class="tx-t wrap">${esc(owesText(l))}</span><span class="tx-s">${esc([rep ? `${rupees(rep)} of ${rupees(l.a)} repaid` : `Since ${dayWord(l.d)}`, l.n].filter(Boolean).join(' · '))}</span></span>
    <span class="tx-a ${o ? '' : 'mut'}">${o ? rupees(o) : 'Repaid'}</span></button>`;
}
const sortTx = arr => arr.sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : b.t - a.t);
function grouped(arr, view) {
  let html = '', cur = null, buf = '', sum = 0;
  const flush = () => { if (cur) html += `<div class="day-h"><span>${dayLabel(cur)}</span>${sum ? `<b>−${rupees(sum)}</b>` : ''}</div><div class="group">${buf}</div>`; };
  for (const t of arr) {
    if (t.d !== cur) { flush(); cur = t.d; buf = ''; sum = 0; }
    buf += txRow(t, view);
    if (t.k === 'out') sum += t.a;
  }
  flush();
  return html;
}
function emptyBlock(title, text, ic = 'wallet') {
  return `<div class="empty"><div class="tx-ic">${icon(ic, 19)}</div><p>${title}</p><span>${text}</span></div>`;
}
const stat = (l, v) => `<div class="stat"><div class="stat-l">${l}</div><div class="stat-v">${moneyHTML(v)}</div></div>`;
function monthSwitch(which, ym) {
  const cur = thisYM();
  return `<button class="ibtn" data-act="msw" data-for="${which}" data-dir="-1" aria-label="Previous month">${icon('chevL', 18)}</button>
    <span class="msw-t">${ymLabel(ym)}</span>
    <button class="ibtn" data-act="msw" data-for="${which}" data-dir="1" aria-label="Next month" ${ym >= cur ? 'disabled' : ''}>${icon('chevR', 18)}</button>`;
}
function envChips(act, sel, allLabel) {
  return (allLabel ? `<button class="chip ${!sel ? 'on' : ''}" data-act="${act}" data-id="">${allLabel}</button>` : '') +
    live().map(b => `<button class="chip ${sel === b.id ? 'on' : ''}" data-act="${act}" data-id="${b.id}" style="--c:${b.c}"><span class="sw"></span>${esc(b.n)}</button>`).join('');
}

/* ---------- home ---------- */
let shownTotal = null;
function renderHome() {
  const m = thisYM(), total = totalBal(), now = new Date(), env = live();
  const pos = env.map(b => ({b, v: Math.max(0, bal(b.id))})).filter(x => x.v > 0);
  const spentM = spentIn(null, m);
  const recent = sortTx(S.txns.slice()).slice(0, 6);
  const debts = openLoans().sort((a, b) => b.t - a.t);
  $('#v-home').innerHTML = `
    <div class="top"><span>${now.toLocaleDateString('en-IN', {weekday: 'long', day: 'numeric', month: 'long'})}</span></div>
    <section class="hero">
      <div class="hero-l">Total balance</div>
      <div class="display ${total < 0 ? 'neg' : ''}" id="total"></div>
      ${pos.length ? `<div class="compo">${pos.map(x => `<i style="--c:${x.b.c};flex:${x.v}"></i>`).join('')}</div>` : ''}
      <div class="hero-meta">${env.length} envelope${env.length === 1 ? '' : 's'} · ${spentM ? `${rupees(spentM)} spent in ${ymLabel(m, true)}` : `nothing spent yet in ${ymLabel(m, true)}`}</div>
    </section>
    ${banners()}
    <div class="sec-h"><h2>Envelopes</h2><button class="link" data-act="new-env">New</button></div>
    <div class="group">${env.map(envRow).join('')}</div>
    ${debts.length ? `<div class="sec-h"><h2>Debts</h2><button class="link" data-act="debts">All</button></div><div class="group">${debts.map(debtRow).join('')}</div>` : ''}
    <div class="sec-h"><h2>Recent</h2>${S.txns.length ? '<button class="link" data-act="tab" data-v="activity">See all</button>' : ''}</div>
    ${recent.length ? `<div class="group">${recent.map(t => txRow(t)).join('')}</div>` : emptyBlock('Nothing logged yet', 'Tap + below to add your first expense.')}`;
  animateTotal($('#total'), total);
}
function envRow(b) {
  const v = bal(b.id), info = envInfo(b);
  return `<button class="row env" data-act="env" data-id="${b.id}" style="--c:${b.c}">
    <span class="sw"></span>
    <span><span class="env-name">${esc(b.n)}</span><span class="env-sub">${esc(info.sub)}</span></span>
    <span class="env-bal ${v < 0 ? 'neg' : ''}">${moneyHTML(v)}</span>
    ${info.pct !== null ? `<span class="prog ${info.over ? 'over' : ''}"><i style="width:${Math.min(100, info.pct * 100).toFixed(1)}%"></i></span>` : ''}
  </button>`;
}
// A closed envelope should hold nothing; if one does (e.g. its closing move was deleted), say so.
function strayCards() {
  return S.buckets.filter(b => b.closed && bal(b.id) !== 0).map(b => {
    const v = bal(b.id);
    return `<div class="banner" style="--c:${b.c}">
      <span class="tx-ic">${icon('wallet', 19)}</span>
      <div><b>${esc(b.n)} is closed but ${v > 0 ? `still holds ${rupees(v)}` : `is ${rupees(-v)} short`}</b><p>It isn’t counted in your total. Move it into an envelope, or remove it.</p>
      <div class="banner-a"><button class="pill pri" data-act="fix-closed" data-id="${b.id}">${v > 0 ? 'Move it' : 'Cover it'}</button><button class="pill" data-act="drop-closed" data-id="${b.id}">Remove it</button></div></div>
    </div>`;
  }).join('');
}
function banners() {
  return strayCards() + monthCard();
}
function monthCard() {
  const m = thisYM(), prev = shiftYM(m, -1);
  if (S.dismiss[m + ':nm'] || !S.txns.some(t => t.d < m + '-01')) return '';
  const resetDone = (S.resets || {})[m], reported = (S.reports || {})[prev];
  if (resetDone && reported) return '';
  const text = [!resetDone && 'reset your envelopes for the new month', !reported && `download ${ymLabel(prev, true)}’s expenses`].filter(Boolean).join(', and ');
  return `<div class="banner" style="--c:#4E918C">
    <span class="tx-ic">${icon('calendar', 19)}</span>
    <div><b>${ymLabel(m, true)} has started</b><p>${text.charAt(0).toUpperCase() + text.slice(1)}.</p>
    <div class="banner-a">${!resetDone ? '<button class="pill pri" data-act="reset-open">Reset envelopes</button>' : ''}${!reported ? `<button class="pill ${resetDone ? 'pri' : ''}" data-act="report" data-m="${prev}">Download ${ymLabel(prev, true)}</button>` : ''}<button class="pill" data-act="dismiss-nm">Later</button></div></div>
  </div>`;
}
function animateTotal(el, to) {
  const from = shownTotal; shownTotal = to;
  if (from === null || from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.innerHTML = moneyHTML(to); return; }
  const t0 = performance.now(), D = 650;
  const step = now => {
    const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
    el.innerHTML = moneyHTML(k < 1 ? Math.round((from + (to - from) * e) / 100) * 100 : to);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- activity ---------- */
function renderActivity() {
  $('#actMsw').innerHTML = monthSwitch('act', ui.am);
  $('#actMsw').style.display = ui.q ? 'none' : '';
  $('#actChips').innerHTML = envChips('act-f', ui.af, 'All');
  renderActivityList();
}
function renderActivityList() {
  const q = ui.q.trim().toLowerCase(), f = ui.af;
  let arr = S.txns.filter(t => !f || t.b === f || t.to === f);
  if (q) {
    arr = arr.filter(t => {
      const hay = [t.n, t.cat && catOf(t.cat).n, (bucket(t.b) || {}).n, t.to && (bucket(t.to) || {}).n, String(t.a / 100)].join(' ').toLowerCase();
      return hay.includes(q);
    });
  } else arr = arr.filter(t => t.d.startsWith(ui.am));
  sortTx(arr);
  const spent = arr.reduce((v, t) => v + (t.k === 'out' ? t.a : 0), 0);
  const added = arr.reduce((v, t) => v + (t.k === 'in' || (f && t.k === 'mv' && t.to === f) ? t.a : 0), 0);
  $('#actStats').innerHTML = stat(q ? 'Spent (matches)' : 'Spent', spent) + stat(q ? 'Added (matches)' : 'Added', added);
  $('#actList').innerHTML = arr.length ? grouped(arr.slice(0, 300), f) + (arr.length > 300 ? `<p class="note">Showing the latest 300 of ${arr.length}</p>` : '')
    : `<div style="margin-top:24px">${q ? emptyBlock('No matches', `Nothing found for “${esc(ui.q.trim())}”.`, 'search') : emptyBlock('A quiet month', `No entries in ${ymLabel(ui.am)}${f ? ' for this envelope' : ''}.`, 'calendar')}</div>`;
}

/* ---------- insights ---------- */
function renderInsights() {
  const m = ui.im, f = ui.inf, cur = thisYM();
  $('#insMsw').innerHTML = monthSwitch('ins', m);
  $('#insChips').innerHTML = envChips('ins-f', f, 'All');
  const outs = S.txns.filter(t => t.k === 'out' && t.d.startsWith(m) && (!f || t.b === f));
  const total = outs.reduce((v, t) => v + t.a, 0);
  const prev = spentInFiltered(shiftYM(m, -1), f);
  const n = dim(m), isCur = m === cur, todayD = new Date().getDate();
  const days = Array(n).fill(0);
  outs.forEach(t => { days[+t.d.slice(8, 10) - 1] += t.a; });
  const max = Math.max(...days, 1);
  const elapsed = isCur ? todayD : n;
  const avg = total / elapsed;

  let delta = '';
  if (prev > 0) {
    const diff = total - prev, pct = Math.round(Math.abs(diff) / prev * 100);
    delta = diff === 0 ? `Same as ${ymLabel(shiftYM(m, -1), true)}`
      : `<b class="${diff < 0 ? 'pos' : ''}" style="${diff > 0 ? 'color:var(--neg)' : ''}">${diff < 0 ? '↓' : '↑'} ${rupees(Math.abs(diff))} (${pct}%)</b> vs ${ymLabel(shiftYM(m, -1), true)}${isCur ? ' so far' : ''}`;
  } else delta = total ? `First month with spending tracked` : '';

  const bars = days.map((v, i) => {
    const cls = isCur && i + 1 === todayD ? 'today' : isCur && i + 1 > todayD ? 'future' : v ? 'has' : '';
    return `<i class="${cls}" style="height:${v ? Math.max(4, v / max * 100) : 0}%" title="${i + 1}: ${rupees(v)}"></i>`;
  }).join('');

  const byCat = {};
  outs.forEach(t => { const k = t.cat || 'other'; byCat[k] = (byCat[k] || 0) + t.a; });
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const top = outs.slice().sort((a, b) => b.a - a.a).slice(0, 3);
  const accent = f ? bucket(f).c : 'var(--ink-2)';

  $('#insBody').innerHTML = `
    <div class="card">
      <div class="hero-l">Spent in ${ymLabel(m, true)}${f ? ` · ${esc(bucket(f).n)}` : ''}</div>
      <div class="display">${moneyHTML(total)}</div>
      ${delta ? `<div class="delta">${delta}</div>` : ''}
      <div class="bars">${bars}${total ? `<div class="avg" style="bottom:${Math.min(100, avg / max * 100)}%"><span>avg ${rupees(Math.round(avg / 100) * 100)}/day</span></div>` : ''}</div>
      <div class="bars-x"><span>1</span><span>${Math.ceil(n / 2)}</span><span>${n}</span></div>
    </div>
    ${m < cur ? `<button class="btn sec dl" data-act="report" data-m="${m}">${icon('download', 18)}Download ${ymLabel(m, true)} report</button>`
      : `<p class="note">${ymLabel(m, true)}’s report will be ready to download on 1 ${ymLabel(shiftYM(m, 1), true)}.</p>`}
    <div class="sec-h"><h2>By category</h2></div>
    ${cats.length ? `<div class="group">${cats.map(([k, v]) => {
      const c = catOf(k), pct = v / total;
      return `<div class="row cat-row" style="--c:${accent}"><span class="tx-ic">${icon(c.i, 19)}</span>
        <span class="n">${c.n}<small>${Math.round(pct * 100)}%</small></span><span class="v">${rupees(v)}</span>
        <span class="prog"><i style="width:${(pct * 100).toFixed(1)}%;background:var(--ink-2)"></i></span></div>`;
    }).join('')}</div>` : emptyBlock('No spending yet', `Expenses you log in ${ymLabel(m, true)} will be broken down here.`, 'chart')}
    ${top.length ? `<div class="sec-h"><h2>Largest</h2></div><div class="group">${top.map(t => txRow(t)).join('')}</div>` : ''}
    ${!f && S.buckets.length > 1 && total ? `<div class="sec-h"><h2>By envelope</h2></div><div class="group">${S.buckets.map(b => ({b, v: spentIn(b.id, m)})).filter(x => x.v).sort((a, b) => b.v - a.v).map(({b, v}) => `
      <div class="row cat-row" style="--c:${b.c}"><span class="tx-ic">${icon('wallet', 19)}</span><span class="n">${esc(b.n)}<small>${Math.round(v / total * 100)}%</small></span><span class="v">${rupees(v)}</span>
      <span class="prog"><i style="width:${(v / total * 100).toFixed(1)}%"></i></span></div>`).join('')}</div>` : ''}`;
}
function spentInFiltered(ym, f) { return spentIn(f || null, ym); }

/* ---------- settings ---------- */
function renderSettings() {
  const raw = localStorage.getItem(KEY) || '';
  const size = new Blob([raw]).size;
  const lb = S.lastBackup ? new Date(S.lastBackup).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'}) : 'never';
  const theme = document.documentElement.dataset.theme || 'auto';
  $('#v-settings').innerHTML = `
    <header class="page-h"><h1>Settings</h1></header>
    <div class="sec-h" style="margin-top:6px"><h2>Envelopes</h2></div>
    <div class="group">
      ${live().map(b => `<button class="row set-row" data-act="env" data-id="${b.id}" style="--c:${b.c}">
        <span class="ic"><span class="sw"></span></span>
        <span class="lab">${esc(b.n)}<small>${b.budget ? `Budget ${rupees(b.budget)} a month` : b.goal ? `Goal ${rupees(b.goal)}` : 'No budget or goal'}</small></span>
        <span class="val">${money(bal(b.id))}</span><span class="chev">${icon('chevR', 16)}</span></button>`).join('')}
      <button class="row set-row" data-act="new-env"><span class="ic">${icon('plus', 18)}</span><span class="lab">New envelope</span></button>
      <button class="row set-row" data-act="reset-open"><span class="ic">${icon('reset', 18)}</span><span class="lab">Reset envelopes<small>Start a month fresh</small></span><span class="chev">${icon('chevR', 16)}</span></button>
    </div>
    ${(() => {
      const closed = S.buckets.filter(b => b.closed), loans = S.txns.filter(t => t.k === 'loan'), open = openLoans();
      return (loans.length ? `<div class="sec-h"><h2>Debts</h2></div><div class="group"><button class="row set-row" data-act="debts"><span class="ic">${icon('handshake', 19)}</span><span class="lab">All debts<small>${open.length ? `${open.length} open · ${rupees(open.reduce((v, l) => v + owing(l), 0))} still owed` : 'All repaid'}</small></span><span class="chev">${icon('chevR', 16)}</span></button></div>` : '')
        + (closed.length ? `<div class="sec-h"><h2>Closed envelopes</h2></div><div class="group">${closed.map(b => `<button class="row set-row" data-act="env" data-id="${b.id}" style="--c:${b.c}"><span class="ic"><span class="sw"></span></span><span class="lab">${esc(b.n)}<small>Closed ${new Date(b.closed).toLocaleDateString('en-IN', {day: 'numeric', month: 'short'})} · history kept</small></span><span class="chev">${icon('chevR', 16)}</span></button>`).join('')}</div>` : '');
    })()}
    <div class="sec-h"><h2>Appearance</h2></div>
    <div class="seg full">${['auto', 'light', 'dark'].map(v => `<button class="${theme === v ? 'on' : ''}" data-act="theme" data-v="${v}">${v[0].toUpperCase() + v.slice(1)}</button>`).join('')}</div>
    <div class="sec-h"><h2>Sync</h2></div>
    <div class="group">${sync.key ? `
      <button class="row set-row" data-act="sync-now"><span class="ic">${icon('cloud', 19)}</span><span class="lab">Sync now<small>${syncLabel()}</small></span></button>
      <button class="row set-row" data-act="sync-off"><span class="ic">${icon('x', 18)}</span><span class="lab">Turn off on this device</span></button>` : `
      <button class="row set-row" data-act="sync-open"><span class="ic">${icon('cloud', 19)}</span><span class="lab">Turn on sync<small>Keeps your data safe online and on every phone or link</small></span><span class="chev">${icon('chevR', 16)}</span></button>`}
    </div>
    <div class="sec-h"><h2>Your data</h2></div>
    <div class="group">
      <button class="row set-row" data-act="reports"><span class="ic">${icon('chart', 19)}</span><span class="lab">Monthly reports<small>Download any finished month as a spreadsheet</small></span><span class="chev">${icon('chevR', 16)}</span></button>
      <button class="row set-row" data-act="export"><span class="ic">${icon('download', 19)}</span><span class="lab">Export backup<small>Last backup: ${lb}</small></span><span class="chev">${icon('chevR', 16)}</span></button>
      <button class="row set-row" data-act="import"><span class="ic">${icon('upload', 19)}</span><span class="lab">Restore from backup</span><span class="chev">${icon('chevR', 16)}</span></button>
      <button class="row set-row danger" data-act="erase"><span class="ic">${icon('trash', 19)}</span><span class="lab">Erase all data</span></button>
    </div>
    <p class="foot">Everything is stored only on this device (${(size / 1024).toFixed(1)} KB, ${S.txns.length} entr${S.txns.length === 1 ? 'y' : 'ies'}). Nothing is sent anywhere, so export a backup to Files or iCloud Drive now and then.</p>
    <div class="colophon"><img src="icon.svg" width="44" height="44" alt=""><span class="wm">kharcha<i></i></span>Give every rupee a job.</div>`;
}

function renderAll() {
  if (!S) return;
  renderHome(); renderActivity(); renderInsights(); renderSettings();
  if (stack.includes($('#sh-env')) && ui.env) renderEnv();
  if (stack.includes($('#sh-debt'))) renderDebt();
  if (stack.includes($('#sh-debts'))) renderDebts();
  if (stack.includes($('#sh-reset'))) renderReset();
}

/* ---------- sheets ---------- */
const stack = [];
function openSheet(sel) {
  const el = $(sel); if (stack.includes(el)) return;
  stack.push(el);
  el.style.zIndex = 50 + stack.length * 2;
  $('#scrim').style.zIndex = 49 + stack.length * 2;
  $('#scrim').classList.add('on');
  $('.sheet-body', el).scrollTop = 0;
  el.classList.add('on');
}
function closeSheet() {
  const el = stack.pop(); if (!el) return;
  if (el.contains(document.activeElement)) document.activeElement.blur();
  el.classList.remove('on');
  if (stack.length) $('#scrim').style.zIndex = 49 + stack.length * 2;
  else $('#scrim').classList.remove('on');
  if (el.id === 'sh-env') ui.env = null;
}
function closeAll() { while (stack.length) closeSheet(); }
// drag a sheet down by its handle/header to dismiss
$$('.sheet').forEach(el => {
  let y0 = null, dy = 0;
  el.addEventListener('touchstart', e => {
    if (!e.target.closest('.grab, .e-top') || e.target.closest('button, input, .seg')) return;
    y0 = e.touches[0].clientY; dy = 0; el.classList.add('drag');
  }, {passive: true});
  el.addEventListener('touchmove', e => {
    if (y0 === null) return;
    dy = Math.max(0, e.touches[0].clientY - y0);
    el.style.transform = `translateY(${dy}px)`;
  }, {passive: true});
  el.addEventListener('touchend', () => {
    if (y0 === null) return;
    y0 = null; el.classList.remove('drag'); el.style.transform = '';
    if (dy > 110) closeSheet();
  });
});

let toastT;
function toast(msg, action, label = 'Undo') {
  $('#toastMsg').textContent = msg;
  const b = $('#toastBtn');
  b.hidden = !action; b.textContent = label;
  b.onclick = action ? () => { action(); if (label === 'Undo') hideToast(); } : null;
  $('#toast').classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(hideToast, action ? 5000 : 3000);
}
function hideToast() { $('#toast').classList.remove('on'); }
function snapshot() {
  const snap = JSON.stringify(S);
  return () => { S = JSON.parse(snap); save(); renderAll(); };
}
function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

/* ---------- entry sheet ---------- */
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'];
$('#keypad').innerHTML = KEYS.map(k => `<button class="key" data-act="key" data-k="${k}" aria-label="${k === 'del' ? 'Delete' : k}">${k === 'del' ? icon('back', 24) : k}</button>`).join('');
$('#eCats').innerHTML = CATS.map(c => `<button class="cat" data-act="e-cat" data-id="${c.id}"><span class="ic">${icon(c.i, 21)}</span>${c.s || c.n}</button>`).join('');

function openEntry(t, preset = {}) {
  const usable = id => id && (id === 'self' || (bucket(id) && !bucket(id).closed));
  const from = t ? t.b : ([preset.from, ui.env, S.last].find(usable) || (live()[0] || S.buckets[0]).id);
  const k = t ? t.k : (preset.k || 'out');
  ui.e = {id: t ? t.id : null, k, from, to: t && t.to ? t.to : otherThan(from), cat: t ? t.cat || null : null,
    s: t ? String(t.a / 100) : '', loan: t ? t.loan || null : preset.loan || null};
  if (k === 'repay' && !t) {
    const l = S.txns.find(x => x.id === preset.loan);
    ui.e.from = l.to; ui.e.to = l.b; ui.e.s = String(owing(l) / 100);
  }
  $('#eNote').value = t ? t.n : '';
  $('#eDate').value = t ? t.d : today();
  $('#eDel').style.visibility = t ? 'visible' : 'hidden';
  renderEntry();
  openSheet('#sh-entry');
}
const eAmt = () => ui.e.s ? Math.round(parseFloat(ui.e.s) * 100) || 0 : 0;
function renderEntry() {
  const e = ui.e, repay = e.k === 'repay';
  $('#eSeg').hidden = repay; $('#eTitle').hidden = !repay;
  $$('#eSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === e.k));
  const keep = $$('#eEnv .chips').map(c => c.scrollLeft);
  const pool = S.buckets.filter(b => !b.closed || b.id === e.from || b.id === e.to);
  const selfChip = (act, sel) => `<button class="chip ${sel === 'self' ? 'on' : ''}" data-act="${act}" data-id="self" style="--c:${SELF.c}"><span class="sw"></span>You<small>own money</small></button>`;
  const chips = (act, sel, skip, withSelf) => `<div class="chips">${withSelf ? selfChip(act, sel) : ''}${pool.filter(b => b.id !== skip).map(b => `<button class="chip ${sel === b.id ? 'on' : ''}" data-act="${act}" data-id="${b.id}" style="--c:${b.c}"><span class="sw"></span>${esc(b.n)}<small>${short(bal(b.id, e.id))}</small></button>`).join('')}</div>`;
  if (repay) {
    const l = S.txns.find(x => x.id === e.loan), p = party(l.to), q = party(l.b);
    $('#eEnv').innerHTML = `<div class="route"><span class="sw" style="--c:${p.c}"></span>${esc(p.n)}<span class="mut">pays back</span>${esc(q.n)}<span class="sw" style="--c:${q.c}"></span></div>`;
  } else if (e.k === 'mv') {
    $('#eEnv').innerHTML = `<div class="e-lbl">From</div>${chips('e-from', e.from)}<div class="e-lbl">To</div>${chips('e-to', e.to, e.from)}`;
  } else if (e.k === 'loan') {
    $('#eEnv').innerHTML = `<div class="e-lbl">Lend from</div>${chips('e-from', e.from, null, true)}<div class="e-lbl">Lend to · they’ll owe it</div>${chips('e-to', e.to, e.from, e.from !== 'self')}`;
  } else {
    $('#eEnv').innerHTML = `<div class="e-lbl">${e.k === 'in' ? 'Add to' : 'Spend from'}</div>${chips('e-from', e.from)}`;
  }
  $$('#eEnv .chips').forEach((c, i) => {
    c.scrollLeft = keep[i] || 0;
    const on = $('.chip.on', c); if (!on) return;
    const cr = c.getBoundingClientRect(), r = on.getBoundingClientRect();
    if (r.left < cr.left + 20 || r.right > cr.right - 20) c.scrollLeft += r.left - cr.left - 20;
  });
  $('#eCats').hidden = e.k !== 'out';
  $$('#eCats .cat').forEach(c => c.classList.toggle('on', c.dataset.id === e.cat));
  renderAmt(); renderDate(); renderSugs();
}
function renderAmt() {
  const e = ui.e, s = e.s, [i, d] = s.split('.');
  const el = $('#eAmt');
  el.innerHTML = `<span class="cur">₹</span>${s ? nf.format(Number(i || 0)) : '<span class="ph">0</span>'}${d !== undefined ? `<span class="dec">.${d}</span>` : ''}<span class="caret"></span>`;
  el.className = 'display' + (s.length > 8 ? ' s2' : s.length > 6 ? ' s1' : '');
  const a = eAmt(), from = party(e.from), bf = e.from === 'self' ? 0 : bal(e.from, e.id);
  let prev = '';
  if (e.k === 'out') {
    const after = bf - a;
    prev = `${esc(from.n)} · ${money(bf)} → ${after < 0 ? `<span class="neg">${money(after)}</span>` : `<b>${rupees(after)}</b>`}`;
    if (from.budget && a) {
      const left = from.budget - spentIn(from.id, thisYM()) + (e.id ? (S.txns.find(t => t.id === e.id && t.k === 'out' && t.b === from.id && t.d.startsWith(thisYM())) || {a: 0}).a : 0) - a;
      if (left < 0) prev += ` · <span class="neg">over budget</span>`;
    }
  } else if (e.k === 'in') {
    prev = `${esc(from.n)} · ${money(bf)} → <b>${money(bf + a)}</b>`;
  } else if (e.k === 'loan') {
    const to = e.to && party(e.to);
    prev = to ? `${esc(to.id === 'self' ? 'You' : to.n)} will owe ${esc(from.id === 'self' ? 'you' : from.n)} <b>${rupees(a)}</b>` : 'Pick who gets the money';
  } else if (e.k === 'repay') {
    const l = S.txns.find(x => x.id === e.loan), old = e.id ? (S.txns.find(x => x.id === e.id) || {a: 0}).a : 0;
    const left = owing(l) + old;
    prev = a > left ? `<span class="neg">Only ${rupees(left)} is owed</span>` : `<b>${rupees(left - a)}</b> left to repay after this`;
  } else {
    const to = e.to && party(e.to);
    prev = to ? `${esc(from.n)} <b>${money(bf - a)}</b> · ${esc(to.n)} <b>${money(bal(to.id, e.id) + a)}</b>` : '';
    if (bf > 0 && a !== bf) prev += `<br><button class="sug inline" data-act="e-all">Move all ${rupees(bf)}</button>`;
  }
  $('#ePrev').innerHTML = prev;
  const btn = $('#eSave');
  btn.disabled = !a;
  btn.textContent = a ? `${e.id ? 'Update' : {out: 'Save', in: 'Add', mv: 'Move', loan: 'Lend', repay: 'Repay'}[e.k]} ${rupees(a)}` : 'Enter an amount';
}
function renderDate() {
  const d = $('#eDate').value || today();
  $('#eDateL').textContent = d === today() ? 'Today' : dayLabel(d).replace(/^\w+, /, '');
}
function renderSugs() {
  const e = ui.e, box = $('#eSugs');
  if (e.k !== 'out') { box.innerHTML = ''; return; }
  const q = $('#eNote').value.trim().toLowerCase();
  const map = new Map();
  for (const t of S.txns) {
    if (t.k !== 'out' || !t.n) continue;
    const k = t.n.trim().toLowerCase();
    const m = map.get(k) || {n: t.n.trim(), cat: t.cat, count: 0, t: 0, a: t.a};
    m.count++; if (t.t > m.t) { m.t = t.t; m.cat = t.cat; m.a = t.a; }
    map.set(k, m);
  }
  let list = [...map.entries()].filter(([k, m]) => k !== q && (!q ? (!e.cat || m.cat === e.cat) : k.startsWith(q) || k.includes(' ' + q)));
  list.sort((a, b) => b[1].count - a[1].count || b[1].t - a[1].t);
  ui.sugs = list.slice(0, 8).map(x => x[1]);
  box.innerHTML = ui.sugs.map((s, i) => `<button class="sug" data-act="sug" data-i="${i}"><span class="sw"></span>${esc(s.n)}</button>`).join('');
}
function pressKey(k) {
  let s = ui.e.s;
  if (k === 'del') s = s.slice(0, -1);
  else if (k === '.') { if (!s.includes('.')) s = (s || '0') + '.'; }
  else {
    const [i, d] = s.split('.');
    if (d !== undefined) { if (d.length >= 2) return; }
    else { if (i.length >= 9) return; if (s === '0') s = ''; }
    s += k;
  }
  ui.e.s = s; renderAmt();
}
function saveEntry() {
  const e = ui.e, a = eAmt();
  if (!(a > 0)) { shake($('#eAmt')); return; }
  if ((e.k === 'mv' || e.k === 'loan') && (!e.to || e.to === e.from)) { toast(e.k === 'loan' ? 'Pick who the money goes to' : 'Pick a different envelope to move to'); return; }
  const old = e.id && S.txns.find(t => t.id === e.id);
  let loan = null;
  if (e.k === 'repay') {
    loan = S.txns.find(t => t.id === e.loan);
    const left = owing(loan) + (old ? old.a : 0);
    if (a > left) { toast(`Only ${rupees(left)} is owed`); return; }
  }
  if (e.k === 'loan' && old) { const r = repaidOf(old.id); if (a < r) { toast(`${rupees(r)} is already repaid, so the loan can’t be less`); return; } }
  const undo = snapshot();
  const obj = {id: old ? old.id : uid(), k: e.k, b: e.from, a, n: $('#eNote').value.trim(), d: $('#eDate').value || today(), t: old ? old.t : Date.now()};
  if (e.k === 'mv' || e.k === 'loan') obj.to = e.to;
  if (e.k === 'repay') { obj.b = loan.to; obj.to = loan.b; obj.loan = loan.id; }
  if (e.k === 'out' && e.cat) obj.cat = e.cat;
  if (old) { obj.u = Date.now(); S.txns[S.txns.indexOf(old)] = obj; } else S.txns.push(obj);
  if (e.k === 'out') S.last = e.from;
  save(); closeSheet(); renderAll();
  let msg;
  if (old) msg = 'Entry updated';
  else if (e.k === 'out') { const b = bucket(e.from), left = bal(e.from); msg = left < 0 ? `${b.n} is overspent by ${rupees(-left)}` : `${rupees(left)} left in ${b.n}`; }
  else if (e.k === 'in') msg = `${bucket(e.from).n} is now ${rupees(bal(e.from))}`;
  else if (e.k === 'mv') msg = `Moved ${rupees(a)} to ${party(e.to).n}`;
  else if (e.k === 'loan') msg = `${owesText(obj)} ${rupees(a)}`;
  else { const o = owing(loan); msg = o ? `${rupees(o)} left to repay` : 'Debt fully repaid'; }
  // an envelope that just hit exactly ₹0 can be closed in one tap
  const empty = old ? null : [obj.b, obj.to].map(id => id && id !== 'self' && bucket(id))
    .find(b => b && !b.closed && !b.budget && bal(b.id) === 0 && !hasOpenDebt(b.id));
  if (empty) toast(`${empty.n} is now ₹0`, () => closeEnvNow(empty.id), 'Close it');
  else toast(msg, undo);
}
function deleteEntry() {
  const t = S.txns.find(x => x.id === ui.e.id);
  const reps = t && t.k === 'loan' ? S.txns.filter(x => x.k === 'repay' && x.loan === t.id) : [];
  if (reps.length && !confirm(`This loan has ${reps.length} repayment${reps.length > 1 ? 's' : ''}. Delete them too?`)) return;
  const undo = snapshot(), now = Date.now(), ids = new Set([ui.e.id, ...reps.map(r => r.id)]);
  S.txns = S.txns.filter(x => !ids.has(x.id));
  ids.forEach(id => { S.del[id] = now; });
  save(); closeSheet(); renderAll();
  toast(reps.length ? 'Loan and its repayments deleted' : 'Entry deleted', undo);
}

/* ---------- debts ---------- */
function openDebt(id) { ui.debt = id; renderDebt(); openSheet('#sh-debt'); }
function renderDebt() {
  const l = S.txns.find(t => t.id === ui.debt && t.k === 'loan');
  if (!l) { if (stack[stack.length - 1] === $('#sh-debt')) closeSheet(); return; }
  const o = owing(l), rp = l.a - o, c = party(l.to === 'self' ? l.b : l.to).c;
  const reps = sortTx(S.txns.filter(t => t.k === 'repay' && t.loan === l.id));
  $('#debtBody').innerHTML = `
    <div class="e-top"><button class="ibtn" data-act="close" aria-label="Close">${icon('x')}</button><span class="sheet-title">Debt</span><button class="ibtn" data-act="edit" data-id="${l.id}" aria-label="Edit loan">${icon('pencil', 18)}</button></div>
    <div class="env-hero" style="--c:${c}">
      <div class="env-hero-n"><span class="sw"></span>${esc(owesText(l))}</div>
      <div class="display">${moneyHTML(o)}</div>
      <div class="env-hero-s">${o ? 'still owed' : 'Fully repaid'}${l.n ? ` · ${esc(l.n)}` : ''}</div>
      <div class="prog"><i style="width:${(rp / l.a * 100).toFixed(1)}%"></i></div>
      <div class="prog-l"><span>${rupees(rp)} of ${rupees(l.a)} repaid</span><span>Lent ${dayWord(l.d)}</span></div>
    </div>
    ${o ? `<button class="btn pri" style="margin-top:22px" data-act="repay" data-id="${l.id}">Record a repayment</button>` : ''}
    <div class="sec-h"><h2>History</h2></div>
    <div class="group">${[...reps, l].map(t => txRow(t)).join('')}</div>`;
}
function openDebts() { renderDebts(); openSheet('#sh-debts'); }
function renderDebts() {
  const all = S.txns.filter(t => t.k === 'loan').sort((a, b) => b.t - a.t);
  const open = all.filter(l => owing(l) > 0), done = all.filter(l => owing(l) <= 0);
  const sum = open.reduce((v, l) => v + owing(l), 0);
  $('#debtsBody').innerHTML = `
    <div class="e-top"><button class="ibtn" data-act="close" aria-label="Close">${icon('x')}</button><span class="sheet-title">Debts</span><button class="ibtn" data-act="add-loan" aria-label="New loan">${icon('plus')}</button></div>
    <div class="env-hero"><div class="hero-l">Still owed</div><div class="display">${moneyHTML(sum)}</div><div class="env-hero-s">${open.length} open debt${open.length === 1 ? '' : 's'}</div></div>
    <div style="margin-top:18px">${open.length ? `<div class="group">${open.map(debtRow).join('')}</div>` : emptyBlock('No open debts', 'Tap + then Lend to lend between envelopes, or to put in your own money.', 'handshake')}</div>
    ${done.length ? `<div class="sec-h"><h2>Repaid</h2></div><div class="group">${done.map(debtRow).join('')}</div>` : ''}`;
}

/* ---------- closing an envelope ---------- */
function startClose(id) {
  const b = bucket(id);
  if (hasOpenDebt(id)) { toast(`Settle ${b.n}’s debts first`); return; }
  const v = bal(id);
  if (v === 0) { closeEnvNow(id); return; }
  const others = live().filter(x => x.id !== id);
  if (!others.length) { toast('Add another envelope to move the money into'); return; }
  ui.close = {id, to: others[0].id};
  renderClose(); openSheet('#sh-close');
}
function renderClose() {
  const {id, to} = ui.close, b = bucket(id), v = bal(id);
  $('#closeBody').innerHTML = `
    <div class="e-top"><button class="ibtn" data-act="close" aria-label="Close">${icon('x')}</button><span class="sheet-title">Close envelope</span><span style="width:40px"></span></div>
    <div class="sync-hero"><span class="tx-ic" style="--c:${b.c}">${icon('wallet', 22)}</span>
      <h3>${v > 0 ? `Move the last ${rupees(v)}<br><em>out of ${esc(b.n)}.</em>` : `${esc(b.n)} is short<br><em>by ${rupees(-v)}.</em>`}</h3>
      <p>${v > 0 ? 'Pick where it goes.' : 'Pick which envelope covers it.'} Then ${esc(b.n)} closes. Its history stays in Activity, and you can reopen it from Settings.</p></div>
    <div class="e-lbl">${v > 0 ? 'Move to' : 'Cover from'}</div>
    <div class="chips">${live().filter(x => x.id !== id).map(x => `<button class="chip ${x.id === to ? 'on' : ''}" data-act="close-to" data-id="${x.id}" style="--c:${x.c}"><span class="sw"></span>${esc(x.n)}<small>${short(bal(x.id))}</small></button>`).join('')}</div>
    <button class="btn pri" style="margin-top:24px" data-act="close-go">${v > 0 ? `Move ${rupees(v)} & close` : `Cover ${rupees(-v)} & close`}</button>`;
}
function closeGo() {
  const {id, to} = ui.close, b = bucket(id), v = bal(id), undo = snapshot();
  if (v > 0) S.txns.push({id: uid(), k: 'mv', b: id, to, a: v, n: `Closed ${b.n}`, d: today(), t: Date.now()});
  else if (v < 0) S.txns.push({id: uid(), k: 'mv', b: to, to: id, a: -v, n: `Covered ${b.n} before closing`, d: today(), t: Date.now()});
  b.closed = Date.now(); b.u = Date.now();
  afterClose(b, undo);
}
function closeEnvNow(id) { const b = bucket(id), undo = snapshot(); b.closed = Date.now(); b.u = Date.now(); afterClose(b, undo); }
function afterClose(b, undo) {
  if (S.last === b.id) S.last = null;
  if (ui.af === b.id) ui.af = null;
  if (ui.inf === b.id) ui.inf = null;
  save(); closeAll(); renderAll(); toast(`${b.n} closed. Its history is kept.`, undo);
}
function reopenEnv(id) { const b = bucket(id); delete b.closed; b.u = Date.now(); save(); renderAll(); toast(`${b.n} reopened`); }

/* ---------- envelope sheet ---------- */
function openEnv(id) {
  ui.env = id || null;
  ui.newC = id ? null : nextColor();
  renderEnv();
  openSheet('#sh-env');
}
const swatches = sel => `<div class="sws">${PALETTE.map(c => `<button class="swb ${c === sel ? 'on' : ''}" data-act="swatch" data-c="${c}" style="--c:${c}" aria-label="Colour"></button>`).join('')}</div>`;
function renderEnv() {
  const body = $('#envBody');
  if (!ui.env) {
    body.innerHTML = `
      <div class="e-top"><button class="ibtn" data-act="close" aria-label="Close">${icon('x')}</button><span class="sheet-title">New envelope</span><span style="width:40px"></span></div>
      <div class="group" style="margin-top:18px">
        <label class="row frow"><span>Name</span><input class="bare r" id="nName" placeholder="e.g. Emergency fund" maxlength="40"></label>
        <label class="row frow"><span>Starting amount</span><input class="bare r" id="nAmt" inputmode="decimal" placeholder="₹0"></label>
        <label class="row frow"><span>Monthly budget</span><input class="bare r" id="nBudget" inputmode="decimal" placeholder="None"></label>
        <label class="row frow"><span>Savings goal</span><input class="bare r" id="nGoal" inputmode="decimal" placeholder="None"></label>
        <div class="row frow col"><span>Colour</span>${swatches(ui.newC)}</div>
      </div>
      <p class="foot">A monthly budget shows how much you can spend per day. A goal tracks progress toward a target, like a bike.</p>
      <button class="btn pri" style="margin-top:22px" data-act="create-env">Create envelope</button>`;
    return;
  }
  const b = bucket(ui.env); if (!b) { closeSheet(); return; }
  const v = bal(b.id), m = thisYM(), info = b.closed ? {sub: `Closed ${new Date(b.closed).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'})} · history kept`, pct: null} : envInfo(b), dt = debtTotals(b.id);
  const txs = sortTx(S.txns.filter(t => t.b === b.id || t.to === b.id));
  body.innerHTML = `
    <div class="e-top"><button class="ibtn" data-act="close" aria-label="Close">${icon('x')}</button><span></span>${b.closed ? '<span style="width:40px"></span>' : `<button class="ibtn" data-act="add-to" data-id="${b.id}" aria-label="Add entry here">${icon('plus')}</button>`}</div>
    <div class="env-hero" style="--c:${b.c}">
      <div class="env-hero-n"><span class="sw"></span>${esc(b.n)}</div>
      <div class="display ${v < 0 ? 'neg' : ''}">${moneyHTML(v)}</div>
      <div class="env-hero-s">${esc(info.sub)}</div>
      ${info.pct !== null ? `<div class="prog ${info.over ? 'over' : ''}"><i style="width:${Math.min(100, info.pct * 100).toFixed(1)}%"></i></div><div class="prog-l"><span>${info.l}</span><span>${info.r}</span></div>` : ''}
    </div>
    ${(dt.owes || dt.owed) ? `<div class="debt-pills">${dt.owes ? `<button class="pill-s neg" data-act="debts">Owes ${rupees(dt.owes)}</button>` : ''}${dt.owed ? `<button class="pill-s pos" data-act="debts">Is owed ${rupees(dt.owed)}</button>` : ''}</div>` : ''}
    <div class="stats">${stat(`Spent in ${ymLabel(m, true)}`, spentIn(b.id, m))}${stat(`Added in ${ymLabel(m, true)}`, addedIn(b.id, m))}</div>
    ${b.closed ? `<button class="btn sec" style="margin-top:12px" data-act="reopen-env" data-id="${b.id}">Reopen envelope</button>`
      : `<div class="acts"><button class="btn sec" data-act="move-from" data-id="${b.id}">Move money</button><button class="btn sec" data-act="close-env" data-id="${b.id}">Close envelope</button></div>`}
    <div class="sec-h"><h2>Details</h2></div>
    <div class="group">
      <label class="row frow"><span>Name</span><input class="bare r" data-ef="n" value="${esc(b.n)}" maxlength="40"></label>
      <label class="row frow"><span>Monthly budget</span><input class="bare r" data-ef="budget" inputmode="decimal" placeholder="None" value="${b.budget ? rupees(b.budget) : ''}"></label>
      <label class="row frow"><span>Savings goal</span><input class="bare r" data-ef="goal" inputmode="decimal" placeholder="None" value="${b.goal ? rupees(b.goal) : ''}"></label>
      <div class="row frow col"><span>Colour</span>${swatches(b.c)}</div>
    </div>
    <div class="sec-h"><h2>History</h2></div>
    ${txs.length ? grouped(txs.slice(0, 60), b.id).replace(/^<div class="day-h">/, '<div class="day-h" style="margin-top:0">') : emptyBlock('No entries yet', 'Spend from this envelope or add money to it.')}
    <button class="btn txt danger" style="margin-top:20px" data-act="del-env" data-id="${b.id}">Delete envelope</button>`;
}
function createEnv() {
  const n = $('#nName').value.trim();
  if (!n) { shake($('#nName').closest('.frow')); $('#nName').focus(); return; }
  const a = parseAmt($('#nAmt').value), bu = parseAmt($('#nBudget').value), g = parseAmt($('#nGoal').value);
  if ([a, bu, g].some(x => isNaN(x) || x < 0)) { toast('Check the amounts'); return; }
  const id = uid(), b = {id, n, c: ui.newC, u: Date.now()};
  if (bu) b.budget = bu;
  if (g) b.goal = g;
  S.buckets.push(b);
  if (a) S.txns.push({id: uid(), k: 'in', b: id, a, n: 'Opening balance', d: today(), t: Date.now()});
  save(); closeSheet(); renderAll(); toast(`${n} created`);
}
function deleteEnv(id) {
  if (!bucket(id).closed && live().length === 1) { toast('Keep at least one envelope'); return; }
  const b = bucket(id), n = S.txns.filter(t => t.b === id || t.to === id).length;
  if (n && !confirm(`Delete “${b.n}” and its ${n} entr${n === 1 ? 'y' : 'ies'}?`)) return;
  const undo = snapshot();
  S.buckets = S.buckets.filter(x => x.id !== id);
  const now = Date.now();
  S.del[id] = now;
  S.txns.forEach(t => { if (t.b === id || t.to === id) S.del[t.id] = now; });
  S.txns = S.txns.filter(t => t.b !== id && t.to !== id);
  if (ui.af === id) ui.af = null;
  if (ui.inf === id) ui.inf = null;
  if (S.last === id) S.last = null;
  save(); closeSheet(); renderAll(); toast(`${b.n} deleted`, undo);
}

/* ---------- backup ---------- */
async function shareFile(file) {
  try {
    if (navigator.canShare && navigator.canShare({files: [file]})) { await navigator.share({files: [file], title: file.name}); return true; }
  } catch (e) { if (e.name === 'AbortError') return false; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = file.name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  return true;
}
async function exportData() {
  const name = `kharcha-backup-${today()}.json`;
  const file = new File([JSON.stringify({app: 'kharcha', exported: new Date().toISOString(), ...S})], name, {type: 'application/json'});
  if (await shareFile(file)) markBackup();
}

/* ---------- new month: reset envelopes ---------- */
function openReset() {
  const sel = {}, target = {};
  for (const b of live()) { sel[b.id] = !!b.budget; target[b.id] = b.budget || b.resetTo || 0; }
  const others = live().filter(b => !sel[b.id]);
  ui.reset = {sel, target, dest: (others.find(b => b.goal) || others[0] || {id: 'remove'}).id};
  renderReset(); openSheet('#sh-reset');
}
function renderReset() {
  const r = ui.reset, m = thisYM(), env = live();
  if (r.dest !== 'remove' && (r.sel[r.dest] || !bucket(r.dest))) r.dest = (env.find(b => !r.sel[b.id]) || {id: 'remove'}).id;
  const chosen = env.filter(b => r.sel[b.id]);
  const leftover = chosen.reduce((v, b) => v + Math.max(0, bal(b.id)), 0);
  $('#resetBody').innerHTML = `
    <div class="e-top"><button class="ibtn" data-act="close" aria-label="Close">${icon('x')}</button><span class="sheet-title">New month</span><span style="width:40px"></span></div>
    <div class="sync-hero"><span class="tx-ic" style="--c:#4E918C">${icon('reset', 22)}</span>
      <h3>Start ${ymLabel(m, true)}<br><em>fresh.</em></h3>
      <p>Each envelope you tick is set to the amount on the right. Past entries stay in history.</p></div>
    <div class="group">${env.map(b => { const on = r.sel[b.id]; return `
      <div class="row rrow ${on ? 'on' : ''}" style="--c:${b.c}">
        <button class="rtick" data-act="reset-tick" data-id="${b.id}" aria-label="Select ${esc(b.n)}">${on ? icon('check', 16) : ''}</button>
        <button class="rname" data-act="reset-tick" data-id="${b.id}"><b>${esc(b.n)}</b><small>Now ${money(bal(b.id))}</small></button>
        <input class="bare r" data-rt="${b.id}" inputmode="decimal" value="${r.target[b.id] ? rupees(r.target[b.id]) : ''}" placeholder="₹0" ${on ? '' : 'disabled'} aria-label="New amount for ${esc(b.n)}">
      </div>`; }).join('')}</div>
    ${leftover ? `<div class="e-lbl" style="margin-top:22px">Leftover ${rupees(leftover)} goes to</div>
    <div class="chips"><button class="chip ${r.dest === 'remove' ? 'on' : ''}" data-act="reset-dest" data-id="remove">Remove it</button>${env.filter(b => !r.sel[b.id]).map(b => `<button class="chip ${r.dest === b.id ? 'on' : ''}" data-act="reset-dest" data-id="${b.id}" style="--c:${b.c}"><span class="sw"></span>${esc(b.n)}</button>`).join('')}</div>` : ''}
    <p class="foot">An overspent envelope is cleared to zero before its new amount goes in.</p>
    <button class="btn pri" style="margin-top:20px" data-act="reset-go" ${chosen.length ? '' : 'disabled'}>${chosen.length ? `Reset ${chosen.length} envelope${chosen.length > 1 ? 's' : ''}` : 'Pick an envelope'}</button>`;
}
function resetGo() {
  const r = ui.reset, m = thisYM(), label = ymLabel(m, true), d = today(), undo = snapshot();
  let t = Date.now();
  const ids = live().filter(b => r.sel[b.id]).map(b => b.id);
  for (const id of ids) {
    const b = bucket(id), v = bal(id), T = r.target[id] || 0;
    if (v > 0) S.txns.push(r.dest === 'remove'
      ? {id: uid(), k: 'adj', b: id, a: -v, n: `Leftover removed (${label} reset)`, d, t: t++}
      : {id: uid(), k: 'mv', b: id, to: r.dest, a: v, n: `Leftover from ${b.n}`, d, t: t++});
    else if (v < 0) S.txns.push({id: uid(), k: 'adj', b: id, a: -v, n: `Overspend cleared (${label} reset)`, d, t: t++});
    if (T > 0) S.txns.push({id: uid(), k: 'in', b: id, a: T, n: `${label} reset`, d, t: t++});
    b.resetTo = T; b.u = Date.now();
  }
  S.resets = S.resets || {}; S.resets[m] = Date.now();
  save(); closeAll(); renderAll();
  toast(`${ids.length} envelope${ids.length > 1 ? 's' : ''} reset for ${label}`, undo);
}

/* ---------- monthly report (CSV) ---------- */
function monthCSV(m) {
  const start = m + '-01', next = shiftYM(m, 1) + '-01';
  const inM = S.txns.filter(t => t.d >= start && t.d < next).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.t - b.t);
  const q = v => { const x = String(v ?? ''); return /[",\n]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x; };
  const r = p => (p / 100).toFixed(2);
  const before = id => S.txns.reduce((v, t) => {
    if (t.d >= start) return v;
    if (t.b === id) v += t.k === 'in' || t.k === 'adj' ? t.a : -t.a;
    if (t.to === id && t.k !== 'in') v += t.a;
    return v;
  }, 0);
  const rows = [[`Kharcha report: ${ymLabel(m)}`], [`Downloaded ${new Date().toLocaleString('en-IN')}`], []];
  rows.push(['Envelope', 'Start of month', 'Added', 'Spent', 'Moved/lent in', 'Moved/lent out', 'Reset adjustments', 'End of month']);
  const tot = [0, 0, 0, 0, 0, 0, 0];
  for (const b of S.buckets) {
    const st = before(b.id);
    let add = 0, sp = 0, mi = 0, mo = 0, adj = 0;
    for (const t of inM) {
      if (t.k === 'in' && t.b === b.id) add += t.a;
      else if (t.k === 'out' && t.b === b.id) sp += t.a;
      else if (t.k === 'adj' && t.b === b.id) adj += t.a;
      else if (t.k !== 'in' && t.k !== 'out' && t.k !== 'adj') { if (t.b === b.id) mo += t.a; if (t.to === b.id) mi += t.a; }
    }
    if (!st && !add && !sp && !mi && !mo && !adj) continue;
    const end = st + add - sp + mi - mo + adj;
    [st, add, sp, mi, mo, adj, end].forEach((v, i) => { tot[i] += v; });
    rows.push([b.n + (b.closed ? ' (closed)' : ''), r(st), r(add), r(sp), r(mi), r(mo), r(adj), r(end)]);
  }
  rows.push(['Total', ...tot.map(r)], []);
  const byCat = {};
  inM.filter(t => t.k === 'out').forEach(t => { const k = catOf(t.cat).n; byCat[k] = (byCat[k] || 0) + t.a; });
  const spent = Object.values(byCat).reduce((a, b) => a + b, 0);
  rows.push(['Spending by category', 'Amount', 'Share']);
  Object.entries(byCat).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => rows.push([k, r(v), Math.round(v / spent * 100) + '%']));
  rows.push(['Total spent', r(spent)], []);
  const kind = {out: 'Spent', in: 'Added', mv: 'Moved', loan: 'Lent', repay: 'Repaid', adj: 'Reset adjustment'};
  rows.push(['Date', 'Type', 'From / envelope', 'To', 'Category', 'Note', 'Amount (₹)']);
  for (const t of inM) {
    const amt = t.k === 'out' ? -t.a : t.a;
    rows.push([t.d, kind[t.k] || t.k, party(t.b).n, t.to ? party(t.to).n : '', t.k === 'out' ? catOf(t.cat).n : '', t.n || '', r(amt)]);
  }
  return '﻿' + rows.map(row => row.map(q).join(',')).join('\r\n');
}
async function downloadReport(m) {
  if (m >= thisYM()) { toast(`${ymLabel(m, true)}’s report is ready on 1 ${ymLabel(shiftYM(m, 1), true)}`); return; }
  const file = new File([monthCSV(m)], `kharcha-${m}.csv`, {type: 'text/csv'});
  if (!(await shareFile(file))) return;
  S.reports = S.reports || {}; S.reports[m] = Date.now();
  save(); renderAll(); toast(`${ymLabel(m)} report downloaded`);
}
function markBackup() { S.lastBackup = Date.now(); save(); renderSettings(); toast('Backup exported'); }
$('#file').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (!Array.isArray(d.buckets) || !Array.isArray(d.txns)) throw 0;
    if (S && S.txns.length && !confirm(`Replace your current data (${S.txns.length} entries) with this backup (${d.txns.length} entries)?`)) return;
    S = migrate({v: d.v, buckets: d.buckets, txns: d.txns, last: d.last || null, lastBackup: d.lastBackup || null, dismiss: d.dismiss || {}});
    save(); $('#setup').hidden = true; closeAll(); renderAll();
    toast(`Restored ${d.txns.length} entries`);
  } catch (err) { toast('That file isn’t a Kharcha backup'); }
});

/* ---------- first run ---------- */
function setupRow(n = '', a = '', c = nextSetupColor(), budget = false) {
  const d = document.createElement('div');
  d.className = 'row srow'; d.style.setProperty('--c', c); d.dataset.c = c;
  if (budget) d.dataset.budget = '1';
  d.innerHTML = `<span class="sw"></span><input class="bare" placeholder="Envelope name" maxlength="40" value="${esc(n)}"><input class="bare r" inputmode="decimal" placeholder="₹0" value="${esc(a)}">`;
  $('#setupRows').appendChild(d);
  return d;
}
function nextSetupColor() { const used = $$('#setupRows .srow').map(r => r.dataset.c); return PALETTE.find(c => !used.includes(c)) || PALETTE[0]; }
function openSetup() {
  $('#setupRows').innerHTML = '';
  setupRow('Company expenses', '₹20,000', '#5D7A99');
  setupRow('Savings: bike/car', '₹20,000', '#7A9A6E');
  setupRow('Monthly personal', '₹10,000', '#C8643B', true);
  $('#setup').hidden = false;
}
function finishSetup() {
  const buckets = [], txns = [];
  for (const row of $$('#setupRows .srow')) {
    const [ni, ai] = $$('input', row);
    const n = ni.value.trim(); if (!n) continue;
    const a = parseAmt(ai.value);
    if (isNaN(a) || a < 0) { shake(row); return; }
    const b = {id: uid(), n, c: row.dataset.c, u: Date.now()};
    if (row.dataset.budget && a) b.budget = a;
    buckets.push(b);
    if (a) txns.push({id: uid(), k: 'in', b: b.id, a, n: 'Opening balance', d: today(), t: Date.now()});
  }
  if (!buckets.length) { toast('Add at least one envelope'); return; }
  S = {v: 2, buckets, txns, last: buckets[buckets.length - 1].id, lastBackup: null, dismiss: {}, del: {}};
  save(); $('#setup').hidden = true; shownTotal = null; renderAll();
}

/* ---------- theme ---------- */
function syncThemeColor() {
  const c = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  if (c) $('#themeColor').setAttribute('content', c);
}
function setTheme(v) {
  try { v === 'auto' ? localStorage.removeItem(TKEY) : localStorage.setItem(TKEY, v); } catch (e) {}
  if (v === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = v;
  syncThemeColor(); renderSettings();
}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', syncThemeColor);

/* ---------- navigation ---------- */
function setTab(v) {
  ui.tab = v;
  $$('.view').forEach(el => { el.hidden = el.id !== 'v-' + v; });
  $$('.tab').forEach(el => el.classList.toggle('on', el.dataset.v === v));
  window.scrollTo(0, 0);
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const id = el.dataset.id;
  switch (el.dataset.act) {
    case 'tab': setTab(el.dataset.v); break;
    case 'add': openEntry(); break;
    case 'edit': {
      const t = S.txns.find(x => x.id === id);
      if (t && t.k === 'adj') {
        if (confirm('This is a reset adjustment. Delete it?')) { const undo = snapshot(); S.txns = S.txns.filter(x => x.id !== t.id); S.del[t.id] = Date.now(); save(); renderAll(); toast('Adjustment deleted', undo); }
        break;
      }
      if (t) openEntry(t);
      break;
    }
    case 'env': openEnv(id); break;
    case 'new-env': openEnv(null); break;
    case 'add-to': openEntry(null, {from: id}); break;
    case 'close': closeSheet(); break;
    case 'e-mode':
      if (el.dataset.v === 'mv' && live().length < 2) { toast('Add another envelope to move money'); break; }
      ui.e.k = el.dataset.v;
      if (ui.e.k !== 'loan' && ui.e.from === 'self') ui.e.from = (live()[0] || {}).id;
      if (ui.e.k !== 'loan' && ui.e.to === 'self') ui.e.to = null;
      if (!ui.e.to || ui.e.to === ui.e.from) ui.e.to = otherThan(ui.e.from);
      renderEntry(); break;
    case 'e-from': ui.e.from = id; if (ui.e.to === id) ui.e.to = otherThan(id); renderEntry(); break;
    case 'e-all': ui.e.s = String(bal(ui.e.from, ui.e.id) / 100); renderAmt(); break;
    case 'debt': openDebt(id); break;
    case 'debts': openDebts(); break;
    case 'repay': openEntry(null, {k: 'repay', loan: id}); break;
    case 'add-loan': openEntry(null, {k: 'loan'}); break;
    case 'move-from': openEntry(null, {k: 'mv', from: id}); break;
    case 'close-env': startClose(id); break;
    case 'close-to': ui.close.to = id; renderClose(); break;
    case 'close-go': closeGo(); break;
    case 'reopen-env': reopenEnv(id); break;
    case 'e-to': ui.e.to = id; renderEntry(); break;
    case 'e-cat': ui.e.cat = ui.e.cat === id ? null : id; $$('#eCats .cat').forEach(c => c.classList.toggle('on', c.dataset.id === ui.e.cat)); renderSugs(); break;
    case 'key': pressKey(el.dataset.k); break;
    case 'sug': {
      const s = ui.sugs[+el.dataset.i]; if (!s) break;
      $('#eNote').value = s.n;
      if (s.cat) ui.e.cat = s.cat;
      if (!ui.e.s) ui.e.s = String(s.a / 100);
      $$('#eCats .cat').forEach(c => c.classList.toggle('on', c.dataset.id === ui.e.cat));
      renderAmt(); renderSugs(); break;
    }
    case 'save-entry': saveEntry(); break;
    case 'del-entry': deleteEntry(); break;
    case 'refill': {
      const b = bucket(id), undo = snapshot();
      S.txns.push({id: uid(), k: 'in', b: id, a: b.budget, n: `${ymLabel(thisYM(), true)} budget`, d: today(), t: Date.now()});
      save(); renderAll(); toast(`${b.n} is now ${rupees(bal(id))}`, undo); break;
    }
    case 'dismiss': S.dismiss[thisYM() + ':' + id] = 1; save(); renderHome(); break;
    case 'dismiss-nm': S.dismiss[thisYM() + ':nm'] = 1; save(); renderHome(); break;
    case 'reset-open': openReset(); break;
    case 'fix-closed': startClose(id); break;
    case 'drop-closed': {
      const b = bucket(id), v = bal(id);
      if (!confirm(`Remove ${money(v)} from ${b.n}? It won’t go into any envelope.`)) break;
      const undo = snapshot();
      S.txns.push({id: uid(), k: 'adj', b: id, a: -v, n: `Cleared closed ${b.n}`, d: today(), t: Date.now()});
      save(); renderAll(); toast(`${b.n} cleared`, undo); break;
    }
    case 'reset-tick': ui.reset.sel[id] = !ui.reset.sel[id]; renderReset(); break;
    case 'reset-dest': ui.reset.dest = id; renderReset(); break;
    case 'reset-go': resetGo(); break;
    case 'report': downloadReport(el.dataset.m); break;
    case 'reports': ui.im = shiftYM(thisYM(), -1); setTab('insights'); renderInsights(); break;
    case 'msw': {
      const k = el.dataset.for === 'act' ? 'am' : 'im';
      const next = shiftYM(ui[k], +el.dataset.dir);
      if (next > thisYM()) break;
      ui[k] = next;
      k === 'am' ? renderActivity() : renderInsights(); break;
    }
    case 'act-f': ui.af = id || null; renderActivity(); break;
    case 'ins-f': ui.inf = id || null; renderInsights(); break;
    case 'theme': setTheme(el.dataset.v); break;
    case 'export': exportData(); break;
    case 'import': $('#file').click(); break;
    case 'erase':
      if (!confirm(sync.key ? 'Erase all envelopes and entries from this device AND the online copy? Export a backup first if you might need them.' : 'Erase all envelopes and entries from this device? Export a backup first if you might need them.')) break;
      if (sync.key) { api('DELETE').catch(() => {}); sync.rev = 0; lsSet(RKEY, 0); lsSet(DKEY, null); }
      try { localStorage.removeItem(KEY); } catch (err) {}
      S = null; closeAll(); setTab('home'); openSetup(); break;
    case 'swatch':
      if (ui.env) { const b = bucket(ui.env); b.c = el.dataset.c; b.u = Date.now(); save(); renderAll(); }
      else { ui.newC = el.dataset.c; $$('#envBody .swb').forEach(s => s.classList.toggle('on', s.dataset.c === ui.newC)); }
      break;
    case 'create-env': createEnv(); break;
    case 'del-env': deleteEnv(id); break;
    case 'setup-row': $('input', setupRow()).focus(); break;
    case 'setup-go': finishSetup(); break;
    case 'sync-open': openSync(); break;
    case 'sync-go': syncGo(); break;
    case 'sync-now': sync.state === 'badkey' ? openSync() : syncNow(); break;
    case 'sync-off': syncOff(); break;
  }
});
$('#scrim').addEventListener('click', closeSheet);
$('#q').addEventListener('input', e => { ui.q = e.target.value; $('#actMsw').style.display = ui.q ? 'none' : ''; renderActivityList(); });
$('#eNote').addEventListener('input', renderSugs);
$('#eNote').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });
$('#eDate').addEventListener('change', () => { renderDate(); });
document.addEventListener('change', e => {
  const rt = e.target.dataset && e.target.dataset.rt;
  if (rt && ui.reset) {
    const v = parseAmt(e.target.value);
    if (isNaN(v) || v < 0) { shake(e.target.closest('.row')); return; }
    ui.reset.target[rt] = v; e.target.value = v ? rupees(v) : '';
    return;
  }
  const f = e.target.dataset && e.target.dataset.ef; if (!f || !ui.env) return;
  const b = bucket(ui.env);
  if (f === 'n') { const v = e.target.value.trim(); if (v) b.n = v; }
  else {
    const v = parseAmt(e.target.value);
    if (isNaN(v) || v < 0) { shake(e.target.closest('.frow')); return; }
    if (v) b[f] = v; else delete b[f];
  }
  b.u = Date.now();
  save(); renderAll();
});
// physical keyboard for the amount (handy on a laptop)
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && stack.length) { closeSheet(); return; }
  if (stack[stack.length - 1] !== $('#sh-entry') || e.target.matches('input')) return;
  if (/^[0-9]$/.test(e.key)) pressKey(e.key);
  else if (e.key === '.' || e.key === ',') pressKey('.');
  else if (e.key === 'Backspace') pressKey('del');
  else if (e.key === 'Enter') saveEntry();
  else return;
  e.preventDefault();
});
// long-press backspace clears the amount
(() => {
  let t;
  $('#keypad').addEventListener('pointerdown', e => { if (e.target.closest('[data-k="del"]')) t = setTimeout(() => { ui.e.s = ''; renderAmt(); }, 450); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => $('#keypad').addEventListener(ev, () => clearTimeout(t)));
})();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (S && !stack.length) renderAll();
  if (sync.key) syncNow();
});
window.addEventListener('online', () => { if (sync.key) syncNow(); });

/* ---------- boot ---------- */
hydrateIcons();
syncThemeColor();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
if (S) { writeLocal(); renderAll(); } else openSetup();
if (sync.key) syncNow();
