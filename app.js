/* ENORPA Servis-Saha Kılavuzu – mobil PWA */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const norm = s => String(s ?? '').toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const I = {
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
  fit: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  pen: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>',
  list: '<svg viewBox="0 0 24 24"><path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>',
  qr: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3M21 14v7h-4M14 18v3"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
};
const app = $('#app'), sheet = $('#sheet'), modal = $('#modal'), scrim = $('#scrim');
const narrow = () => innerWidth < 760;
let PROJECTS = [];
let cleanups = [];
const state = { page: {}, mark: null, hideHs: false, cbl: {} };

/* ---------- çok dillilik ----------
   Arayüz metinleri Türkçe yazılır ve anahtar olarak kullanılır: T('Ara').
   i18n/en.json ve i18n/ru.json bu anahtarları çevirir; çeviri yoksa Türkçe gösterilir.
   İçerik alanları için isteğe bağlı çeviri alanları: name_en, fn_ru, title_en … (L(obj, 'name')). */
const LANGS = [['tr', 'Türkçe'], ['en', 'English'], ['ru', 'Русский']];
let LANG = 'tr', DICT = {};
try { LANG = localStorage.getItem('lang') || 'tr'; } catch (e) { }
if (!LANGS.some(l => l[0] === LANG)) LANG = 'tr';
const T = (k, v) => { let r = DICT[k] || k; if (v) r = r.replace(/\{(\w+)\}/g, (m, x) => v[x] ?? m); return r; };
const L = (o, f) => !o ? '' : (LANG !== 'tr' && o[f + '_' + LANG]) || o[f] || '';
const causesOf = f => (LANG !== 'tr' && f['causes_' + LANG]) || f.causes || [];
async function loadLang(l) {
  let d = {};
  if (l !== 'tr') { try { d = await (await fetch(`i18n/${l}.json`)).json(); } catch (e) { console.warn('Dil dosyası yüklenemedi', l, e); } }
  LANG = l; DICT = d; document.documentElement.lang = l;
  $$('[data-i18n]').forEach(e => e.textContent = T(e.dataset.i18n));
  $$('[data-i18n-label]').forEach(e => e.setAttribute('aria-label', T(e.dataset.i18nLabel)));
  const lb = $('#lang'); if (lb) lb.textContent = l.toUpperCase();
}
function langMenu() {
  const b = showModal(`<h2 style="margin-top:0">${esc(T('Dil'))}</h2><div class="list">${LANGS.map(([k, n]) => `<button class="li" data-l="${k}"><span class="k">${k.toUpperCase()}</span><span><b>${esc(n)}</b>${k === LANG ? `<small>${esc(T('Seçili'))}</small>` : ''}</span></button>`).join('')}</div>`);
  b.addEventListener('click', async e => {
    const x = e.target.closest('[data-l]'); if (!x) return;
    closeModal(); try { localStorage.setItem('lang', x.dataset.l); } catch (e2) { }
    await loadLang(x.dataset.l); route();
  });
}

/* ---------- IndexedDB ---------- */
const DB = (() => {
  let p;
  const open = () => p || (p = new Promise((res, rej) => {
    const r = indexedDB.open('enorpa-pano', 1);
    r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('projects', { keyPath: 'id' }); d.createObjectStore('blobs'); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = (st, mode, fn) => open().then(d => new Promise((res, rej) => {
    const t = d.transaction(st, mode), q = fn(t.objectStore(st));
    t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error);
  }));
  return {
    get: (st, k) => tx(st, 'readonly', s => s.get(k)),
    put: (st, v, k) => tx(st, 'readwrite', s => k === undefined ? s.put(v) : s.put(v, k)),
    del: (st, k) => tx(st, 'readwrite', s => s.delete(k)),
    all: st => tx(st, 'readonly', s => s.getAll()),
    keys: st => tx(st, 'readonly', s => s.getAllKeys())
  };
})();

/* ---------- görsel adresleri ---------- */
const urls = new Map();
async function resolve(p, ref) {
  if (!ref) return '';
  if (!ref.startsWith('idb:')) return (p.base || '') + ref;
  if (urls.has(ref)) return urls.get(ref);
  const b = await DB.get('blobs', ref.slice(4));
  if (!b) return '';
  const u = URL.createObjectURL(b); urls.set(ref, u); return u;
}
const src = (p, ref) => !ref ? '' : ref.startsWith('idb:') ? (urls.get(ref) || '') : (p.base || '') + ref;
function refsOf(p) {
  const r = [];
  (p.views || []).forEach(v => r.push(v.img));
  (p.pages || []).forEach(g => r.push(g.img));
  (p.parts || []).forEach(t => { if (t.img) r.push(t.img); if (t.dsFile) r.push(t.dsFile); if (t.manual && t.manual.file) r.push(t.manual.file); });
  return r.filter(Boolean);
}
const preload = p => Promise.all(refsOf(p).filter(r => r.startsWith('idb:')).map(r => resolve(p, r)));

/* yerleşik projeler: projects/index.json → projects/<id>/project.json (bir kez yüklenir, SW önbelleğinden de gelir) */
let BUILTIN = null;
async function loadBuiltin() {
  if (BUILTIN) return BUILTIN;
  const out = [];
  try {
    const idx = await (await fetch('projects/index.json')).json();
    for (const id of idx.projects || []) {
      try {
        const p = await (await fetch(`projects/${id}/project.json`)).json();
        out.push(Object.assign(p, { id, builtin: true, base: `projects/${id}/` }));
      } catch (e) { console.warn('Yerleşik proje yüklenemedi:', id, e); }
    }
  } catch (e) { console.warn('projects/index.json yüklenemedi', e); }
  return (BUILTIN = out);
}
async function loadProjects() {
  const builtin = await loadBuiltin();
  let users = [];
  try { users = (await DB.all('projects')) || []; } catch (e) { console.warn(e); }
  users.sort((a, b) => (b.updated || 0) - (a.updated || 0));
  PROJECTS = [...builtin, ...users];
}
const getP = id => PROJECTS.find(p => p.id === id);
const LEAVES = [];
(window.CATALOG || []).forEach(f => f.groups.forEach(g => g.models.forEach(m => m.leaves.forEach(l => LEAVES.push({ id: l.id, fuel: f.fuel, fuelTitle: f.title, type: g.type, model: m.name, variant: l.name || '', spec: m.spec, url: m.url })))));
const leafOf = id => LEAVES.find(l => l.id === id);
const leafName = l => l.model + (l.variant ? ' · ' + T(l.variant) : '');
const inCat = id => PROJECTS.filter(p => p.cat === id);
const catOptions = sel => (window.CATALOG || []).map(f => `<optgroup label="${esc(f.title)}">${LEAVES.filter(l => l.fuel === f.fuel).map(l => `<option value="${esc(l.id)}" ${l.id === sel ? 'selected' : ''}>${esc(leafName(l))} – ${esc(l.type.replace(/ kazanları.*$/, ''))}</option>`).join('')}</optgroup>`).join('') + `<option value="" ${!sel ? 'selected' : ''}>Kategorisiz</option>`;
async function saveProject(p) { p.updated = Date.now(); await DB.put('projects', JSON.parse(JSON.stringify(p))); await loadProjects(); askPersist(); }
/* kalıcı depolama: tarayıcı yer darlığında IndexedDB'yi silmesin */
let persistAsked = false;
async function askPersist() {
  if (persistAsked) return; persistAsked = true;
  try { if (navigator.storage && navigator.storage.persist && !(await navigator.storage.persisted())) await navigator.storage.persist(); } catch (e) { }
}
const mb = n => n >= 1073741824 ? (n / 1073741824).toFixed(1) + ' GB' : (n / 1048576).toFixed(n < 10485760 ? 1 : 0) + ' MB';
async function storageInfo() {
  try {
    if (!navigator.storage || !navigator.storage.estimate) return '';
    const { usage = 0, quota = 0 } = await navigator.storage.estimate();
    const kept = navigator.storage.persisted ? await navigator.storage.persisted() : false;
    return T('Depolama: {u} kullanılıyor', { u: mb(usage) }) + (quota ? ' · ' + T('{f} boş', { f: mb(Math.max(quota - usage, 0)) }) : '') + (kept ? ' · ' + T('kalıcı') : '');
  } catch (e) { return ''; }
}

/* ---------- yardımcı arayüz ---------- */
let toastT;
function toast(msg, act, sticky) {
  const t = $('#toast'); clearTimeout(toastT);
  t.innerHTML = esc(T(msg)) + (act ? ` <button class="btn sm pri" style="margin-left:8px">${esc(T(act[0]))}</button>` : '');
  t.classList.toggle('act', !!act); t.classList.add('on');
  if (act) $('button', t).onclick = act[1];
  if (act) $('button', t).addEventListener('click', () => t.classList.remove('on'));
  if (!sticky) toastT = setTimeout(() => t.classList.remove('on'), act ? 12000 : 2600);
}
function showModal(html) { modal.innerHTML = `<div class="box">${html}</div>`; modal.hidden = false; return $('.box', modal); }
function closeModal() { modal.hidden = true; modal.innerHTML = ''; }
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
function ask(msg, ok = 'Tamam', cancel = 'Vazgeç', danger) {
  return new Promise(res => {
    const b = showModal(`<p>${esc(T(msg))}</p><div class="row" style="justify-content:flex-end"><button class="btn" data-a="0">${esc(T(cancel))}</button><button class="btn ${danger ? 'dan' : 'pri'}" data-a="1">${esc(T(ok))}</button></div>`);
    b.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (a) { closeModal(); res(a.dataset.a === '1'); } });
  });
}
function openSheet(html, withScrim) {
  sheet.innerHTML = `<div class="grab"><i></i><button class="ib" aria-label="${esc(T('Kapat'))}">×</button></div>` + html;
  sheet.scrollTop = 0; sheet.classList.add('open'); sheet.setAttribute('aria-hidden', 'false');
  scrim.hidden = !withScrim;
  $('.grab', sheet).onclick = closeSheet;
  return sheet;
}
function closeSheet() {
  sheet.classList.remove('open'); sheet.setAttribute('aria-hidden', 'true'); scrim.hidden = true;
  $$('.hs.sel').forEach(h => h.classList.remove('sel'));
}
scrim.addEventListener('click', closeSheet);
function setTop(title, sub, back, menu) {
  title = T(title); sub = T(sub || '');
  $('#title').textContent = title; $('#subtitle').textContent = sub;
  const b = $('#back'); b.hidden = !back; b.onclick = () => { if (typeof back === 'function') back(); else location.hash = back; };
  const m = $('#menu'); m.hidden = !menu; m.onclick = menu || null;
  document.title = title + ' – ' + T('ENORPA Servis-Saha Kılavuzu');
}
function loadScript(s) {
  return new Promise((res, rej) => { if ($(`script[src="${s}"]`)) return res(); const e = document.createElement('script'); e.src = s; e.onload = res; e.onerror = rej; document.head.appendChild(e); });
}
const boxOf = t => t.c ? [t.c[0] - t.c[2], t.c[1] - t.c[2], t.c[0] + t.c[2], t.c[1] + t.c[2]] : t.box;
const viewOf = (p, t) => (p.views || []).find(v => v.key === t.v);

/* ---------- zoom'lu görüntüleyici ---------- */
function makeViewer(host, imgSrc, W, H, o = {}) {
  host.insertAdjacentHTML('beforeend', `<div class="viewer${state.hideHs ? ' hide-hs' : ''}"><div class="canvas"><img alt="${esc(o.alt || '')}" src="${esc(imgSrc)}"></div>${o.hint ? `<div class="hint">${esc(T(o.hint))}</div>` : ''}</div>`);
  const el = host.lastElementChild, cv = $('.canvas', el);
  if (o.height) el.style.height = o.height;
  let z = 1;
  const V = {
    el, cv, W, H,
    get z() { return z; },
    setZoom(nz, fx, fy) {
      nz = clamp(nz, 1, o.max || 10);
      if (fx == null) { fx = el.clientWidth / 2; fy = el.clientHeight / 2; }
      const cw = cv.offsetWidth, ch = cv.offsetHeight;
      const ox = cv.offsetLeft, oy = cv.offsetTop;
      const cx = (el.scrollLeft + fx - ox) / cw, cy = (el.scrollTop + fy - oy) / ch;
      z = nz; cv.style.width = (z * 100) + '%';
      el.scrollLeft = cx * cv.offsetWidth + cv.offsetLeft - fx; el.scrollTop = cy * cv.offsetHeight + cv.offsetTop - fy;
    },
    pct: (x, y) => ({ x: x / W * 100 + '%', y: y / H * 100 + '%' }),
    place(node, b) { node.style.left = b[0] / W * 100 + '%'; node.style.top = b[1] / H * 100 + '%'; node.style.width = (b[2] - b[0]) / W * 100 + '%'; node.style.height = (b[3] - b[1]) / H * 100 + '%'; },
    focus(b, topFrac = 0.3, smooth = true) {
      const cw = cv.offsetWidth, ch = cv.offsetHeight;
      const cx = (b[0] + b[2]) / 2 / W * cw + cv.offsetLeft, cy = (b[1] + b[3]) / 2 / H * ch + cv.offsetTop;
      el.scrollTo({ left: cx - el.clientWidth / 2, top: cy - el.clientHeight * topFrac, behavior: smooth ? 'smooth' : 'auto' });
    },
    toImg(ev) { const r = cv.getBoundingClientRect(); return [clamp((ev.clientX - r.left) / r.width * W, 0, W), clamp((ev.clientY - r.top) / r.height * H, 0, H)]; }
  };
  // pinch
  let pinch = null;
  const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  el.addEventListener('touchstart', e => {
    if (e.touches.length === 2) { const r = el.getBoundingClientRect(); pinch = { d: dist(e.touches), z, mx: (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left, my: (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top }; }
  }, { passive: true });
  el.addEventListener('touchmove', e => {
    if (pinch && e.touches.length === 2) { e.preventDefault(); V.setZoom(pinch.z * dist(e.touches) / pinch.d, pinch.mx, pinch.my); }
  }, { passive: false });
  el.addEventListener('touchend', e => { if (e.touches.length < 2) pinch = null; });
  el.addEventListener('wheel', e => { if (e.ctrlKey) { e.preventDefault(); const r = el.getBoundingClientRect(); V.setZoom(z * (e.deltaY < 0 ? 1.15 : 0.87), e.clientX - r.left, e.clientY - r.top); } }, { passive: false });
  // çift dokunuş
  let last = 0;
  el.addEventListener('click', e => {
    if (e.target.closest('.hs,.cb-hit') || el.classList.contains('draw')) return;
    const now = Date.now();
    if (now - last < 320) { const r = el.getBoundingClientRect(); V.setZoom(z > 1.4 ? 1 : 2.6, e.clientX - r.left, e.clientY - r.top); last = 0; }
    else last = now;
  });
  const hint = $('.hint', el); if (hint) { setTimeout(() => hint.style.opacity = 0, 3500); }
  return V;
}
function zoomControls(host, V, extra = '') {
  host.insertAdjacentHTML('beforeend', `<div class="zc">${extra}<button data-z="in" aria-label="${esc(T('Yakınlaştır'))}" data-l="${esc(T('Yakın'))}">${I.plus}</button><button data-z="out" aria-label="${esc(T('Uzaklaştır'))}" data-l="${esc(T('Uzak'))}">${I.minus}</button><button data-z="fit" aria-label="${esc(T('Sığdır'))}" data-l="${esc(T('Sığdır'))}">${I.fit}</button></div>`);
  const zc = host.lastElementChild;
  zc.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.z === 'in') V.setZoom(V.z * 1.5); else if (b.dataset.z === 'out') V.setZoom(V.z / 1.5); else if (b.dataset.z === 'fit') V.setZoom(1);
  });
  return zc;
}
function enableDraw(V, onRect) {
  let st = null, r = null;
  const down = e => {
    if (!V.el.classList.contains('draw') || e.button > 0) return;
    e.preventDefault(); st = V.toImg(e); r = document.createElement('div'); r.className = 'rect'; V.cv.appendChild(r);
    V.place(r, [st[0], st[1], st[0], st[1]]); V.cv.setPointerCapture(e.pointerId);
  };
  const move = e => { if (!st) return; const p = V.toImg(e); V.place(r, [Math.min(st[0], p[0]), Math.min(st[1], p[1]), Math.max(st[0], p[0]), Math.max(st[1], p[1])]); };
  const up = e => {
    if (!st) return; const p = V.toImg(e); const b = [Math.min(st[0], p[0]), Math.min(st[1], p[1]), Math.max(st[0], p[0]), Math.max(st[1], p[1])].map(Math.round);
    r.remove(); st = null;
    if (b[2] - b[0] > V.W * 0.006 && b[3] - b[1] > V.H * 0.006) onRect(b); else toast('Kutu çok küçük – parmağını sürükleyerek çiz');
  };
  V.cv.addEventListener('pointerdown', down); V.cv.addEventListener('pointermove', move); V.cv.addEventListener('pointerup', up); V.cv.addEventListener('pointercancel', () => { if (r) r.remove(); st = null; });
}

/* ---------- ROUTER ---------- */
async function route() {
  cleanups.forEach(f => { try { f(); } catch (e) { } }); cleanups = [];
  closeSheet(); closeModal(); document.body.classList.remove('immersive', 'home');
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  const seg = h.split('--');
  const navKey = /^(p|e|c)-/.test(h) || seg[0] === 'yeni' ? 'home' : seg[0];
  $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.n === navKey));
  window.scrollTo(0, 0);
  try {
    if (seg[0] === 'home') return renderHome();
    if (seg[0] === 'ara') return renderSearch(seg[1] || '');
    if (seg[0] === 'ariza') return renderFaultHome();
    if (seg[0] === 'qr') return renderQR();
    if (seg[0] === 'yeni') return renderNew(seg[1] || '');
    if (seg[0].startsWith('c-')) return renderCat(seg[0].slice(2));
    if (seg[0].startsWith('p-')) { const p = getP(seg[0].slice(2)); if (!p) return notFound(seg[0].slice(2)); await preload(p); await loadManuals(p); return renderProject(p, seg[1], seg[2]); }
    if (seg[0].startsWith('e-')) { const p = getP(seg[0].slice(2)); if (!p || p.builtin) return notFound(seg[0].slice(2)); await preload(p); return seg[1] ? renderPartEditor(p, seg[1]) : renderEditor(p); }
    renderHome();
  } catch (e) { console.error(e); app.innerHTML = `<div class="pad"><h2>${esc(T('Bir hata oluştu'))}</h2><p class="mute">${esc(e.message)}</p><a class="btn" href="#home">${esc(T('Ana sayfa'))}</a></div>`; }
}
function notFound(id) {
  setTop('Proje bulunamadı', '', '#home');
  app.innerHTML = `<div class="pad"><h2>${esc(T('Bu proje bu cihazda yok'))}</h2><p>${esc(T('“{id}” kodlu proje bu telefonda kayıtlı değil. Proje dosyasını (.enorpa.json) ekipten isteyip İçe aktar ile ekleyebilirsin.', { id }))}</p><div class="row"><button class="btn pri" id="imp">${esc(T('İçe aktar'))}</button><a class="btn" href="#home">${esc(T('Projeler'))}</a></div></div>`;
  $('#imp').onclick = importFlow;
}

/* ---------- ANA SAYFA ---------- */
let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if ((location.hash || '#home') === '#home') renderHome(); });
function renderHome() {
  setTop('ENORPA Servis-Saha Kılavuzu', 'Kazan · kondenser · pano');
  document.body.classList.add('home');
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !matchMedia('(display-mode: standalone)').matches;
  let fuel = 'sg'; try { fuel = localStorage.getItem('fuel') || 'sg'; } catch (e) { }
  const F = (window.CATALOG || []).find(f => f.fuel === fuel) || window.CATALOG[0];
  const cnt = id => inCat(id).length;
  const loose = PROJECTS.filter(p => !p.cat || !leafOf(p.cat));
  app.innerHTML = `
  <div class="hero2"><span class="eyebrow">ENORPA</span><h1>${T('Servis-Saha<br>Kılavuzu')}</h1>
  <form class="pill-search" id="hs"><span class="ps-i">${I.search}</span><input type="search" placeholder="${esc(T('Kazan, parça, lamba ara…'))}" aria-label="${esc(T('Ara'))}"><button class="ps-go" aria-label="${esc(T('Ara'))}">${I.arrow}</button></form></div>
  ${(() => { const fp = PROJECTS.find(x => (x.views || []).length); if (!fp) return ''; const l = leafOf(fp.cat); return `<div class="pad" style="padding-bottom:0"><a class="feat" href="#p-${esc(fp.id)}" data-th="${esc(fp.id)}"><span class="feat-top"><span class="gl-chip">${esc(l ? leafName(l) : T('Proje'))}</span></span><span class="feat-cap"><b>${esc(L(fp, 'name'))}</b><small>${esc(L(fp, 'sub'))}</small><span class="row" style="gap:6px;margin-top:8px"><span class="gl-chip">${esc(T('{n} parça', { n: (fp.parts || []).length }))}</span><span class="gl-chip">${esc(T('{n} arıza', { n: (fp.faults || []).length }))}</span></span></span><span class="feat-go">${I.arrow}</span></a></div>`; })()}
  <div class="pad">
   ${installEvt ? `<div class="warn row" style="justify-content:space-between"><span>${esc(T('Uygulamayı telefona yükle, ana ekrandan aç.'))}</span><button class="btn sm pri" id="inst">${esc(T('Yükle'))}</button></div>` : ''}
   ${ios ? `<p class="note">${esc(T("iPhone'da yüklemek için: Paylaş ⬆︎ → Ana Ekrana Ekle."))}</p>` : ''}
   <div class="quick"><a href="#qr"><span class="qi">${I.qr}</span>${esc(T('QR okut'))}</a><a href="#yeni"><span class="qi">${I.plus}</span>${esc(T('Yeni proje'))}</a><button id="imp"><span class="qi"><svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg></span>${esc(T('İçe aktar'))}</button><a href="#ariza"><span class="qi"><svg viewBox="0 0 24 24"><path d="M12 3l9.5 17h-19L12 3z"/><path d="M12 10v4M12 17v.5"/></svg></span>${esc(T('Arıza'))}</a></div>
   <h2>${esc(T('Kazanlar'))}</h2>
   <div class="seg" role="tablist">${window.CATALOG.map(f => `<button role="tab" data-f="${f.fuel}" class="${f.fuel === F.fuel ? 'on' : ''}">${esc(T(L(f, 'title')))}</button>`).join('')}</div>
   ${F.groups.map(g => `<h3 class="gt">${esc(T(L(g, 'type')))}</h3><div class="models">${g.models.map(m => {
     const single = m.leaves.length === 1 && !m.leaves[0].name;
     if (single) { const n = cnt(m.leaves[0].id); return `<a class="model card" href="#c-${esc(m.leaves[0].id)}"><span class="mh"><b>${esc(m.name)}</b><small>${esc(L(m, 'spec'))}</small></span><span class="cnt ${n ? 'has' : ''}">${n || esc(T('Boş'))}</span><span class="chev">›</span></a>`; }
     return `<div class="model card multi"><span class="mh"><b>${esc(m.name)}</b><small>${esc(L(m, 'spec'))}</small></span>${m.leaves.map(l => { const n = cnt(l.id); return `<a class="leaf" href="#c-${esc(l.id)}"><span>${esc(T(l.name))}</span><span class="cnt ${n ? 'has' : ''}">${n || esc(T('Boş'))}</span><span class="chev">›</span></a>`; }).join('')}</div>`;
   }).join('')}</div>`).join('')}
   ${loose.length ? `<h2>${esc(T('Kategorisiz projeler'))}</h2><div class="list">${loose.map(p => `<a class="li" href="#p-${esc(p.id)}"><span class="k">${(p.parts || []).length}</span><span><b>${esc(L(p, 'name'))}</b><small>${esc(L(p, 'sub'))}</small></span></a>`).join('')}</div>` : ''}
   ${pendingSW ? `<div class="warn row" style="justify-content:space-between;margin-top:18px"><span>${esc(T('Yeni sürüm hazır.'))}</span><button class="btn sm pri" id="upd">${esc(T('Yenile'))}</button></div>` : ''}
   <p class="note" style="margin-top:22px">${esc(T(navigator.onLine ? 'Çevrimiçi' : 'Çevrimdışı'))} · ${esc(T('Sürüm {v}', { v: '1.4.1' }))} · ${esc(T('Kendi eklediğin içerik yalnızca bu cihazda saklanır; ekiple paylaşmak için projeyi dışa aktar.'))}</p>
   <p class="note" id="stg"></p>
  </div>`;
  $('#hs').onsubmit = e => { e.preventDefault(); location.hash = 'ara--' + encodeURIComponent($('input', e.target).value); };
  $('#imp').onclick = importFlow;
  if ($('#upd')) $('#upd').onclick = () => applyUpdate();
  storageInfo().then(t => { const e = $('#stg'); if (e && t) e.textContent = t; else if (e) e.remove(); });
  PROJECTS.forEach(async p => { const v = (p.views || [])[0]; if (!v) return; const u = await resolve(p, v.img); $$(`[data-th="${CSS.escape(p.id)}"]`).forEach(th => { if (u) th.style.backgroundImage = `url("${u}")`; }); });
  $$('.seg button').forEach(b => b.onclick = () => { try { localStorage.setItem('fuel', b.dataset.f); } catch (e) { } renderHome(); });
  if ($('#inst')) $('#inst').onclick = async () => { installEvt.prompt(); await installEvt.userChoice; installEvt = null; renderHome(); };
}
function renderCat(id) {
  const l = leafOf(id); if (!l) return renderHome();
  try { localStorage.setItem('fuel', l.fuel); } catch (e) { }
  setTop(leafName(l), T(l.fuelTitle) + ' · ' + T(l.type), '#home');
  const ps = inCat(id);
  app.innerHTML = `<div class="hero" style="padding-bottom:18px"><span class="chip" style="background:rgba(255,255,255,.12);color:#fff">${esc(T(l.fuelTitle))} · ${esc(T(l.type))}</span><h1 style="margin-top:8px">${esc(l.model)}${l.variant ? ` <span style="color:var(--acc)">${esc(T(l.variant))}</span>` : ''}</h1><p>${esc(l.spec)}</p></div>
  <div class="pad">
   ${ps.length ? `<h2>${esc(T('İçerik'))}</h2><div class="plist">${ps.map(p => `<a class="card pcard" href="#p-${esc(p.id)}"><div class="th" data-th="${esc(p.id)}"></div><div class="bd"><b>${esc(L(p, 'name'))}</b><small>${esc(L(p, 'sub'))}</small><div class="row" style="margin-top:8px;gap:6px"><span class="chip">${esc(T(p.builtin ? 'Yerleşik' : 'Bu cihazda'))}</span><span class="chip">${esc(T('{n} parça', { n: (p.parts || []).length }))}</span>${(p.faults || []).length ? `<span class="chip">${esc(T('{n} arıza', { n: p.faults.length }))}</span>` : ''}</div></div></a>`).join('')}</div>`
     : `<div class="empty card"><div class="ei">▢</div><b>${esc(T('Henüz içerik yok'))}</b><p class="mute">${esc(T('Bu kazan için sistem şeması, pano fotoğrafları, elektrik projesi ve arıza rehberi zamanla eklenecek.'))}</p></div>`}
   <div class="row" style="margin-top:16px"><a class="btn pri" href="#yeni--${esc(id)}">＋ ${esc(T('İçerik ekle'))}</a>${l.url ? `<a class="btn" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(T("enorpa.com'da gör"))} ↗</a>` : ''}</div>
  </div>`;
  ps.forEach(async p => { const v = (p.views || [])[0]; if (!v) return; const u = await resolve(p, v.img); const th = $(`[data-th="${CSS.escape(p.id)}"]`); if (th && u) th.style.backgroundImage = `url("${u}")`; });
}

/* ---------- PROJE ---------- */
function projectTabs(p) {
  const t = (p.views || []).map(v => [v.key, L(v, 'title')]);
  if ((p.pages || []).length) t.push(['proje', T('Proje')]);
  t.push(['liste', T('Liste')]);
  if ((p.faults || []).length) t.push(['ariza', T('Arıza')]);
  return t;
}
function renderProject(p, tab, extra) {
  const tabs = projectTabs(p);
  if (!tab || !tabs.some(t => t[0] === tab)) tab = tabs[0] ? tabs[0][0] : 'liste';
  setTop(L(p, 'name'), L(p, 'sub'), p.cat && leafOf(p.cat) ? '#c-' + p.cat : '#home', () => projectMenu(p));
  app.innerHTML = `<div class="tabs" role="tablist">${tabs.map(([k, l]) => `<a href="#p-${esc(p.id)}--${k}" class="${k === tab ? 'on' : ''}">${esc(l)}</a>`).join('')}</div><div id="pv"></div>`;
  const on = $('.tabs a.on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
  const host = $('#pv');
  if (tab === 'proje') return renderPages(p, host);
  if (tab === 'liste') return renderList(p, host);
  if (tab === 'ariza') return renderFaults(p, host, extra);
  const v = p.views.find(x => x.key === tab);
  if (!v) { host.innerHTML = `<div class="pad"><p>${esc(T('Bu projede henüz görünüm yok.'))}</p>${p.builtin ? '' : `<a class="btn pri" href="#e-${esc(p.id)}">${esc(T('Düzenle'))}</a>`}</div>`; return; }
  document.body.classList.add('immersive');
  renderView(p, v, host, extra);
}
function renderView(p, v, host, partId) {
  const parts = (p.parts || []).filter(t => t.v === v.key);
  const V = makeViewer(host, src(p, v.img), v.w, v.h, { alt: L(v, 'title'), hint: parts.length ? 'Turuncu çerçeveli parçalara dokun · iki parmakla yakınlaştır' : 'Bu görünümde henüz parça yok' });
  parts.forEach(t => {
    const b = document.createElement('button');
    b.className = 'hs' + (t.c ? ' round' : '') + (t.manual ? ' man' : ''); b.dataset.id = t.id; b.setAttribute('aria-label', t.manual ? (L(t.manual, 'title') || L(t, 'name')) : L(t, 'name'));
    if (t.manual) b.innerHTML = `<span class="mb"><svg viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7"/></svg>${esc(L(t.manual, 'title') || T('Kılavuz'))}</span>`;
    V.place(b, boxOf(t)); V.cv.appendChild(b);
  });
  const cables = (p.cables || []).filter(c => c.v === v.key);
  const CB = cables.length ? cableLayer(p, v, V, cables) : null;
  V.cv.addEventListener('click', e => {
    const c = e.target.closest('.cb-hit'); if (c && CB) { e.stopPropagation(); return CB.open(c.dataset.cb); }
    const b = e.target.closest('.hs'); if (b) { e.stopPropagation(); tapPart(p, parts.find(t => t.id === b.dataset.id), V); }
  });
  const zc = zoomControls(host, V, (CB ? `<button data-cbl aria-label="${esc(T('Kablolar'))}" data-l="${esc(T('Kablolar'))}"><svg viewBox="0 0 24 24"><path d="M3 7h6a3 3 0 0 1 3 3v4a3 3 0 0 0 3 3h6"/><circle cx="3" cy="7" r="1.4"/><circle cx="21" cy="17" r="1.4"/></svg></button>` : '') + `<button data-h aria-label="${esc(T('Parça çerçevelerini gizle/göster'))}" data-l="${esc(T('Çerçeve'))}" class="${state.hideHs ? '' : 'on'}">${I.eye}</button><a href="#p-${esc(p.id)}--liste" class="zl" aria-label="${esc(T('Parça listesi'))}" data-l="${esc(T('{n} parça', { n: parts.length }))}">${I.list}</a>`);
  if (CB) { CB.btn = $('[data-cbl]', zc); CB.btn.onclick = () => CB.list(); CB.sync(); }
  $('[data-h]', zc).onclick = e => { state.hideHs = !state.hideHs; V.el.classList.toggle('hide-hs', state.hideHs); e.currentTarget.classList.toggle('on', !state.hideHs); };
  const img = $('img', V.cv);
  const init = () => {
    if (narrow() && v.zoom) { V.setZoom(v.zoom, 0, 0); V.el.scrollLeft = (V.cv.offsetWidth - V.el.clientWidth) * 0.3; V.el.scrollTop = (V.cv.offsetHeight - V.el.clientHeight) * 0.6; }
    if (partId) { const t = parts.find(x => x.id === partId); if (t) { if (narrow() && V.z < 2 && v.w > v.h * 1.3) V.setZoom(2.6); openPart(p, t, V); } }
  };
  img.complete ? init() : img.addEventListener('load', init, { once: true });
}
/* ---------- kablo katmanı (SVG, görünüm koordinatlarında) ----------
   p.cables[]: {id, v, name, color, from, to, pts:[[x,y]...], spec?, terms?, note?}
   v.bakedCables: görselde kablolar gömülü (eski sistem.jpg). Gömülü kablolar gizlenemediği için
   kablo seçimi yapılınca görsel karartılır, seçili kablolar üstte parlak çizilir. */
function cableLayer(p, v, V, cables) {
  const st = state.cbl[p.id] || (state.cbl[p.id] = { off: new Set(), solo: null });
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'cbl'); svg.setAttribute('viewBox', `0 0 ${V.W} ${V.H}`); svg.setAttribute('preserveAspectRatio', 'none');
  const pts = c => c.pts.map(q => q.join(',')).join(' ');
  svg.innerHTML = `<rect class="cb-dim" x="0" y="0" width="${V.W}" height="${V.H}"/>` + cables.map(c => `<g data-g="${esc(c.id)}"><polyline class="cb-o" points="${pts(c)}"/><polyline class="cb-l" points="${pts(c)}" style="stroke:${esc(c.color || '#e8501e')}"/><polyline class="cb-hit" data-cb="${esc(c.id)}" points="${pts(c)}"><title>${esc(L(c, 'name'))}</title></polyline></g>`).join('');
  $('img', V.cv).after(svg);
  const shown = c => st.solo ? st.solo === c.id : !st.off.has(c.id);
  const layer = {
    btn: null,
    sync() {
      cables.forEach(c => { const g = svg.querySelector(`[data-g="${CSS.escape(c.id)}"]`); g.classList.toggle('off', !shown(c)); g.classList.toggle('solo', st.solo === c.id); });
      svg.classList.toggle('dim', !!st.solo || (!!v.bakedCables && st.off.size > 0));
      if (layer.btn) layer.btn.classList.toggle('on', cables.some(shown));
    },
    open(id) {
      const c = cables.find(x => x.id === id); if (!c) return;
      st.solo = id; layer.sync();
      const xs = c.pts.map(q => q[0]), ys = c.pts.map(q => q[1]);
      V.focus([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], 0.3);
      const pl = id2 => { const t = (p.parts || []).find(x => x.id === id2); return t ? `<button class="pc" data-pt="${esc(t.id)}">${esc(t.code)} · ${esc(L(t, 'name'))}</button>` : ''; };
      const s = openSheet(`<span class="code" style="background:${esc(c.color)};color:#111">${esc(T('Kablo'))}</span><h2>${esc(L(c, 'name'))}</h2>
        ${c.spec ? `<p><b>${esc(T('Kesit:'))}</b> ${esc(L(c, 'spec'))}</p>` : ''}${c.terms ? `<p><b>${esc(T('Klemensler:'))}</b> ${esc(L(c, 'terms'))}</p>` : ''}
        ${c.from || c.to ? `<div class="field"><span>${esc(T('Başlangıç → bitiş'))}</span><div>${pl(c.from)} ${pl(c.to)}</div></div>` : ''}
        ${c.note ? `<p class="note">${esc(L(c, 'note'))}</p>` : ''}
        <div class="acts"><button class="btn" data-all>${esc(T('Tüm kabloları göster'))}</button><button class="btn" data-ls>${esc(T('Kablo listesi'))}</button></div>`);
      $$('[data-pt]', s).forEach(b => b.onclick = () => { st.solo = null; layer.sync(); openPart(p, (p.parts || []).find(x => x.id === b.dataset.pt), V); });
      $('[data-all]', s).onclick = () => { st.solo = null; st.off.clear(); layer.sync(); closeSheet(); };
      $('[data-ls]', s).onclick = () => layer.list();
    },
    list() {
      const s = openSheet(`<h2>${esc(T('Kablolar'))}</h2><p class="note">${esc(T('Göstermek istediğin kabloları seç. Kablonun adına dokunursan tek başına vurgulanır.'))}</p>
        <div class="row" style="margin-bottom:8px"><button class="btn sm" data-on>${esc(T('Hepsini aç'))}</button><button class="btn sm" data-offall>${esc(T('Hepsini kapat'))}</button></div>
        <div class="list">${cables.map(c => `<div class="li cb-row"><label class="cb-tg"><input type="checkbox" data-t="${esc(c.id)}" ${!st.off.has(c.id) ? 'checked' : ''} aria-label="${esc(L(c, 'name'))}"><i style="background:${esc(c.color)}"></i></label><button class="cb-nm" data-o="${esc(c.id)}"><b>${esc(L(c, 'name'))}</b><small>${esc(L(c, 'spec'))}</small></button></div>`).join('')}</div>`, false);
      const re = () => { st.solo = null; layer.sync(); };
      $$('[data-t]', s).forEach(i => i.onchange = () => { i.checked ? st.off.delete(i.dataset.t) : st.off.add(i.dataset.t); re(); });
      $('[data-on]', s).onclick = () => { st.off.clear(); $$('[data-t]', s).forEach(i => i.checked = true); re(); };
      $('[data-offall]', s).onclick = () => { cables.forEach(c => st.off.add(c.id)); $$('[data-t]', s).forEach(i => i.checked = false); re(); };
      $$('[data-o]', s).forEach(b => b.onclick = () => layer.open(b.dataset.o));
    }
  };
  return layer;
}
function faultsFor(p, id) { return (p.faults || []).filter(f => (f.parts || []).includes(id) || (f.causes || []).some(c => (c[2] || []).includes(id))); }
/* ---------- kılavuz (dokununca açılan) ----------
   Kullanıcı projeleri: kılavuz proje verisinde durur (part.manual.url ya da part.manual.file = idb:…),
   böylece dışa aktarma, kopyalama ve silme kılavuzu da kapsar.
   Yerleşik projeler: veri salt okunur; cihazda bağlanan kılavuz blobs deposunda man:<proje>:<parça> anahtarıyla
   saklanır ve yerleşik adresten (manual.url) önceliklidir. */
const manuals = new Map();
const mkey = (p, t) => 'man:' + p.id + ':' + t.id;
async function loadManuals(p) {
  for (const t of (p.parts || []).filter(x => x.manual)) {
    let v = null;
    if (p.builtin) { try { v = await DB.get('blobs', mkey(p, t)); } catch (e) { } }
    let url = '', title = L(t.manual, 'title') || T('Kullanım kılavuzu'), kind = '';
    if (v instanceof Blob) { url = URL.createObjectURL(v); kind = 'pdf'; }
    else if (v && v.url) { url = v.url; kind = 'link'; }
    else if (t.manual.file) { url = await resolve(p, t.manual.file); kind = 'pdf'; }
    else if (t.manual.url) { url = t.manual.url; kind = 'link'; }
    manuals.set(mkey(p, t), url ? { url, title, kind, device: !!v } : null);
  }
}
async function setManual(p, t, file, url) {
  if (p.builtin) {
    if (file) await DB.put('blobs', file, mkey(p, t)); else if (url) await DB.put('blobs', { url }, mkey(p, t)); else await DB.del('blobs', mkey(p, t));
    return;
  }
  const old = t.manual.file;
  if (file) { t.manual.file = await putBlob(file); delete t.manual.url; }
  else if (url) { t.manual.url = url; delete t.manual.file; }
  else { delete t.manual.file; delete t.manual.url; }
  if (old && old !== t.manual.file && old.startsWith('idb:')) { await DB.del('blobs', old.slice(4)); urls.delete(old); }
  await saveProject(p); await preload(p);
}
/* eski man: kayıtlarını kullanıcı projelerinin içine taşı (bir kerelik) */
async function migrateManuals() {
  let keys = [];
  try { keys = (await DB.keys('blobs')).filter(k => typeof k === 'string' && k.startsWith('man:')); } catch (e) { return; }
  for (const k of keys) {
    const [, pid, tid] = k.split(':');
    const p = PROJECTS.find(x => x.id === pid);
    if (!p || p.builtin) { if (!p) await DB.del('blobs', k); continue; }
    const t = (p.parts || []).find(x => x.id === tid); const v = await DB.get('blobs', k);
    if (t && v) {
      t.manual = t.manual || { title: 'Kullanım kılavuzu' };
      if (v instanceof Blob) { t.manual.file = await putBlob(v); delete t.manual.url; }
      else if (v.url) { t.manual.url = v.url; delete t.manual.file; }
      await DB.put('projects', JSON.parse(JSON.stringify(p)));
    }
    await DB.del('blobs', k);
  }
  if (keys.length) await loadProjects();
}
function manualForm(p, t, V) {
  const cur = manuals.get(mkey(p, t));
  const s = openSheet(`<span class="code">${esc(t.code)}</span><h2>${esc(L(t.manual, 'title') || T('Kullanım kılavuzu'))}</h2>
   <p class="mute">${esc(T('Dokununca açılacak kılavuzu bağla. Yayınlanmış sayfanın adresini yapıştır ya da PDF dosyasını seç (PDF telefonda saklanır, internetsiz açılır).'))}</p>
   <p class="note">${esc(T(p.builtin ? 'Yerleşik projede bağlantı yalnızca bu cihazda saklanır.' : 'Kılavuz projeyle birlikte kaydedilir ve dışa aktarılan dosyaya eklenir.'))}</p>
   ${cur ? `<p class="warn">${esc(T('Şu an bağlı:'))} ${cur.kind === 'pdf' ? esc(T('PDF dosyası (cihazda)')) : esc(cur.url)}</p>` : ''}
   <label class="field"><span>${esc(T('Kılavuz adresi'))}</span><input id="mu" type="url" placeholder="https://…" value="${cur && cur.kind === 'link' ? esc(cur.url) : ''}"></label>
   <div class="field"><span>${esc(T('ya da PDF dosyası'))}</span><label class="btn sm">${esc(T('PDF seç'))}<input type="file" accept="application/pdf" id="mf" hidden></label> <span class="note" id="mfn"></span></div>
   <div class="acts"><button class="btn pri" id="ms">${esc(T('Kaydet'))}</button>${cur ? `<a class="btn" href="${esc(cur.url)}" target="_blank" rel="noopener">${esc(T('Kılavuzu aç'))} ↗</a>` : ''}${cur && (!p.builtin || cur.device) ? `<button class="btn dan" id="mx">${esc(T('Bağlantıyı kaldır'))}</button>` : ''}</div>
   <p class="note">${esc(T('Parça bilgileri için:'))} <button class="pc" id="mi">${esc(T('Parça kartını göster'))}</button></p>`, true);
  let file = null;
  $('#mf', s).onchange = e => { file = e.target.files[0] || null; $('#mfn', s).textContent = file ? file.name + ' ✓' : ''; };
  $('#ms', s).onclick = async () => {
    const u = $('#mu', s).value.trim();
    if (!file && !/^https?:\/\//.test(u)) return toast('Adres (https://…) yaz ya da PDF seç');
    await setManual(p, t, file, file ? '' : u);
    await loadManuals(p); closeSheet(); toast('Kılavuz bağlandı – dokununca açılacak');
  };
  if ($('#mx', s)) $('#mx', s).onclick = async () => { await setManual(p, t, null, ''); await loadManuals(p); closeSheet(); toast('Kılavuz bağlantısı kaldırıldı'); };
  $('#mi', s).onclick = () => openPart(p, t, V, true);
}
function tapPart(p, t, V) {
  if (t && t.manual) {
    const m = manuals.get(mkey(p, t));
    if (V) $$('.hs', V.cv).forEach(h => h.classList.toggle('sel', h.dataset.id === t.id));
    if (m) {
      let w = null; try { w = window.open(m.url, '_blank'); if (w) w.opener = null; } catch (e) { }
      if (!w) return openPart(p, t, V, true);
      toast(T('{x} açılıyor', { x: m.title }), ['Parça kartı', () => openPart(p, t, V, true)]);
      return;
    }
    return manualForm(p, t, V);
  }
  openPart(p, t, V);
}
function openPart(p, t, V) {
  if (!t) return;
  const v = viewOf(p, t); const b = boxOf(t);
  if (V) { $$('.hs', V.cv).forEach(h => h.classList.toggle('sel', h.dataset.id === t.id)); V.focus(b, 0.28); }
  const bw = b[2] - b[0], cx = (b[0] + b[2]) / 2 / v.w * 100, cy = (b[1] + b[3]) / 2 / v.h * 100;
  const s = clamp(v.w / Math.max(bw, 20) * (v.w > v.h * 1.3 ? 0.45 : 0.7), 1.6, 16);
  const ds = t.ds ? `<a class="btn pri" href="${esc(t.ds)}" target="_blank" rel="noopener">${esc(T("Datasheet'i aç"))} ↗</a>`
    : t.dsFile ? `<a class="btn pri" href="${esc(src(p, t.dsFile))}" target="_blank" rel="noopener">${esc(T('Datasheet (cihazda)'))} ↗</a>`
    : t.go ? '' : `<span class="btn off">${esc(L(t, 'nods') || T('Datasheet yok'))}</span>`;
  const man = t.manual ? (manuals.get(mkey(p, t)) ? `<a class="btn pri" href="${esc(manuals.get(mkey(p, t)).url)}" target="_blank" rel="noopener">${esc(L(t.manual, 'title') || T('Kullanım kılavuzu'))} ↗</a><button class="btn" data-mf>${esc(T('Kılavuzu değiştir'))}</button>` : `<button class="btn pri" data-mf>${esc(T('Kılavuz bağla'))}</button>`) : '';
  const go = (t.go || []).map(([k, l]) => `<a class="btn" href="#p-${esc(p.id)}--${esc(k)}">${esc(T(l))}</a>`).join('');
  const pj = (t.pj || []).filter(x => (p.pages || [])[x[0] - 1]).map(([n, bx], i) => `<button class="btn" data-pj="${i}">${esc(T('Projede · Sayfa {n}', { n }))}</button>`).join('');
  const fl = faultsFor(p, t.id).map(f => `<a class="flink" href="#p-${esc(p.id)}--ariza--${esc(f.id)}"><span class="lamp ${esc(f.lamp || 'none')}"></span><span>${esc(L(f, 'title'))}</span></a>`).join('');
  openSheet(`<div class="zoom" style="background-image:url('${esc(src(p, v.img))}');background-position:${cx}% ${cy}%;background-size:${s * 100}%;--from:100%;--to:${s * 100}%"></div>
   <span class="code">${esc(t.code)}</span><h2>${esc(L(t, 'name'))}</h2><p class="pmodel">${esc(L(t, 'model'))}</p><p>${esc(L(t, 'fn'))}</p>
   ${t.warn ? `<p class="warn">${esc(L(t, 'warn'))}</p>` : ''}
   <div class="acts">${man}${ds}${go}${pj}</div>${t.dsl ? `<p class="note">${esc(L(t, 'dsl'))}</p>` : ''}
   ${fl ? `<h3>${esc(T('İlgili arızalar'))}</h3>${fl}` : ''}
   ${t.img ? `<img class="extra" src="${esc(src(p, t.img))}" alt="${esc(L(t, 'name'))}">` : ''}`);
  $$('[data-mf]', sheet).forEach(b => b.onclick = () => manualForm(p, t, V));
  $$('[data-pj]', sheet).forEach(btn => btn.onclick = () => { const [n, bx] = t.pj[+btn.dataset.pj]; state.mark = { pid: p.id, page: n, box: bx, code: t.code }; state.page[p.id] = n; location.hash = `p-${p.id}--proje`; });
  if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) { }
}
function renderPages(p, host) {
  const pages = p.pages; let n = state.page[p.id] || 1; if (n > pages.length) n = 1;
  host.innerHTML = `<div class="pagebar">${pages.map((g, i) => `<button data-n="${i + 1}" class="${i + 1 === n ? 'on' : ''}" title="${esc(L(g, 'title'))}">${i + 1}</button>`).join('')}</div><p class="note" style="padding:0 12px 6px;margin:0" id="pt"></p>`;
  const g = pages[n - 1], W = g.w || p.pw, H = g.h || p.ph;
  const V = makeViewer(host, src(p, g.img), W, H, { alt: T('Proje sayfası {n}', { n }), height: 'calc(100dvh - var(--top) - var(--nav) - 57px - 78px - env(safe-area-inset-top) - env(safe-area-inset-bottom))', max: 8 });
  zoomControls(host, V);
  const mk = state.mark && state.mark.pid === p.id && state.mark.page === n ? state.mark : null;
  const onPage = (p.parts || []).filter(t => (t.pj || []).some(x => x[0] === n && x[1]));
  $('#pt').textContent = T('Sayfa {n}/{m}', { n, m: pages.length }) + ' · ' + L(g, 'title') + (onPage.length ? ' · ' + T('{n} parça işaretli', { n: onPage.length }) : '');
  host.insertAdjacentHTML('beforeend', onPage.length ? `<div class="pad" style="padding-top:10px"><h3>${esc(T('Bu sayfadaki parçalar'))}</h3><div>${onPage.map(t => `<button class="pc" data-m="${esc(t.id)}">${esc(t.code)} · ${esc(L(t, 'name'))}</button>`).join('')}</div></div>` : '');
  const showMark = (box, code) => {
    $$('.mark', V.cv).forEach(m => m.remove());
    const m = document.createElement('div'); m.className = 'mark'; m.innerHTML = `<span>${esc(code)}</span>`; V.place(m, box); V.cv.appendChild(m);
    if (narrow() && V.z < 2.2) V.setZoom(2.6);
    requestAnimationFrame(() => V.focus(box, 0.45));
  };
  $$('[data-n]', host).forEach(b => b.onclick = () => { state.page[p.id] = +b.dataset.n; state.mark = null; renderProject(p, 'proje'); });
  $$('[data-m]', host).forEach(b => b.onclick = () => { const t = p.parts.find(x => x.id === b.dataset.m); const e = t.pj.find(x => x[0] === n); window.scrollTo({ top: 0, behavior: 'smooth' }); showMark(e[1], t.code); });
  const img = $('img', V.cv);
  const init = () => { if (narrow()) V.setZoom(1.8, 0, 0); if (mk && mk.box) showMark(mk.box, mk.code); };
  img.complete ? init() : img.addEventListener('load', init, { once: true });
}
function renderList(p, host) {
  const groups = (p.views || []).map(v => [v, p.parts.filter(t => t.v === v.key)]).filter(g => g[1].length);
  host.innerHTML = `<div class="pad">${p.note ? `<p class="note">${esc(L(p, 'note'))}</p>` : ''}${groups.map(([v, ps]) => `<h2>${esc(L(v, 'title'))}</h2><div class="list">${ps.map(t => `<a class="li" href="#p-${esc(p.id)}--${esc(v.key)}--${esc(t.id)}"><span class="k">${esc(t.code)}</span><span><b>${esc(L(t, 'name'))}</b><small>${esc(L(t, 'model'))}</small></span></a>`).join('')}</div>`).join('') || `<p class="mute">${esc(T('Henüz parça yok.'))}</p>`}</div>`;
}
const SAFETY = () => `<div class="safety"><b>${esc(T('Güvenlik:'))}</b> ${esc(T('Pano içinde ve kazan üzerinde çalışmadan önce enerjiyi kes, kilitle ve etiketle. Kazan ve kondenser basınç altında olabilir; kondensat asidiktir (eldiven, gözlük).'))}</div>`;
function partLink(p, id) {
  const t = (p.parts || []).find(x => x.id === id); if (!t) return '';
  return `<a class="pc" href="#p-${esc(p.id)}--${esc(t.v)}--${esc(t.id)}">${esc(t.code)}</a>`;
}
function renderFaults(p, host, openId) {
  host.innerHTML = `<div class="pad">${SAFETY()}${p.note ? `<p class="note">${esc(L(p, 'note'))}</p>` : ''}
  ${(p.faults || []).map(f => `<details class="fault" id="f-${esc(f.id)}" ${f.id === openId ? 'open' : ''}><summary><span class="lamp ${esc(f.lamp || 'none')}"></span><span>${esc(L(f, 'title'))}</span></summary>
   <p style="margin:10px 14px 0" class="mute">${esc(L(f, 'sym'))}</p>
   <ol class="steps">${causesOf(f).map(c => `<li><b>${esc(c[0])}</b><div>${esc(c[1] || '')}</div><div>${(c[2] || []).map(id => partLink(p, id)).join('')}</div></li>`).join('')}</ol>
   ${(f.parts || []).length ? `<div style="padding:0 14px 14px"><span class="note">${esc(T('İlgili parçalar:'))}</span><br>${f.parts.map(id => partLink(p, id)).join('')}</div>` : ''}
  </details>`).join('')}</div>`;
  if (openId) { const d = $('#f-' + CSS.escape(openId)); if (d) setTimeout(() => d.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }
}
function projectMenu(p) {
  const b = showModal(`<h2 style="margin-top:0">${esc(L(p, 'name'))}</h2><div class="list">
    ${(p.parts || []).filter(t => t.manual).map(t => `<button class="li" data-man="${esc(t.id)}"><span class="k">K</span><span><b>${esc(L(t.manual, 'title') || T('Kullanım kılavuzu'))}</b><small>${esc(T(manuals.get(mkey(p, t)) ? 'Bağlı · değiştir' : 'Henüz bağlanmadı · bağla'))}</small></span></button>`).join('')}
    <button class="li" data-a="qr"><span class="k">QR</span><span><b>${esc(T('QR etiketi'))}</b><small>${esc(T('Panoya yapıştırılacak QR kodu'))}</small></span></button>
    ${p.builtin ? `<button class="li" data-a="clone"><span class="k">⧉</span><span><b>${esc(T('Kopyala ve düzenle'))}</b><small>${esc(T('Bu projeyi kendi projen olarak çoğalt'))}</small></span></button>`
      : `<button class="li" data-a="edit"><span class="k">✎</span><span><b>${esc(T('Düzenle'))}</b><small>${esc(T('Fotoğraf, parça, proje sayfası, arıza'))}</small></span></button>
         <button class="li" data-a="exp"><span class="k">⇪</span><span><b>${esc(T('Dışa aktar / paylaş'))}</b><small>${esc(T('Ekibe göndermek için .enorpa.json'))}</small></span></button>
         <button class="li" data-a="del"><span class="k" style="color:#d33">🗑</span><span><b>${esc(T('Sil'))}</b><small>${esc(T('Bu cihazdan kaldır'))}</small></span></button>`}
  </div><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="x">${esc(T('Kapat'))}</button></div>`);
  b.addEventListener('click', async e => {
    const mb = e.target.closest('[data-man]'); if (mb) { closeModal(); const t = p.parts.find(x => x.id === mb.dataset.man); return manualForm(p, t, null); }
    const a = e.target.closest('[data-a]'); if (!a) return;
    const k = a.dataset.a; if (k === 'x') return closeModal();
    if (k === 'qr') return qrLabel(p);
    if (k === 'edit') { closeModal(); location.hash = 'e-' + p.id; }
    if (k === 'clone') { closeModal(); cloneBuiltin(p); }
    if (k === 'exp') { closeModal(); exportProject(p); }
    if (k === 'del') { closeModal(); if (await ask(T('“{x}” bu cihazdan silinsin mi? Geri alınamaz.', { x: L(p, 'name') }), 'Sil', 'Vazgeç', true)) { for (const r of refsOf(p)) if (r.startsWith('idb:')) await DB.del('blobs', r.slice(4)); for (const t of p.parts || []) await DB.del('blobs', mkey(p, t)); await DB.del('projects', p.id); await loadProjects(); toast('Proje silindi'); location.hash = 'home'; } }
  });
}

/* ---------- ARAMA ---------- */
function renderSearch(q) {
  setTop('Ara', 'Kazan, parça ve arıza');
  app.innerHTML = `<div class="pad"><form class="search" id="sf"><input type="search" id="q" value="${esc(q)}" placeholder="${esc(T('ör. H3, KM1, termostat, X1 19, pompa'))}" aria-label="${esc(T('Ara'))}" autofocus></form><div id="res" style="margin-top:14px"></div></div>`;
  const run = () => {
    const words = norm($('#q').value).split(/\s+/).filter(Boolean);
    const out = $('#res');
    if (!words.length) { out.innerHTML = `<p class="mute">${esc(T('Kod (H3, KM1, X1 19), parça adı ya da model yaz.'))}</p>`; return; }
    const hit = s => words.every(w => norm(s).includes(w));
    let html = '', n = 0;
    const ls = LEAVES.filter(l => hit([l.model, l.variant, l.type, l.fuelTitle].join(' ')));
    if (ls.length) html += `<h3>${esc(T('Kazanlar'))}</h3><div class="list">${ls.map(l => `<a class="li" href="#c-${esc(l.id)}"><span class="k">${inCat(l.id).length || '–'}</span><span><b>${esc(leafName(l))}</b><small>${esc(T(l.fuelTitle))} · ${esc(T(l.type))}</small></span></a>`).join('')}</div>`;
    PROJECTS.forEach(p => {
      const ps = (p.parts || []).filter(t => hit([t.code, t.name, t.model, t.fn, L(t, 'name'), L(t, 'model'), L(t, 'fn')].join(' ')));
      const fs = (p.faults || []).filter(f => hit([f.title, f.sym, L(f, 'title'), L(f, 'sym'), ...causesOf(f).map(c => c[0] + ' ' + c[1])].join(' ')));
      if (!ps.length && !fs.length) return;
      n += ps.length + fs.length;
      html += `<h3>${esc(L(p, 'name'))}</h3><div class="list">` +
        fs.map(f => `<a class="li" href="#p-${esc(p.id)}--ariza--${esc(f.id)}"><span class="lamp ${esc(f.lamp || 'none')}"></span><span><b>${esc(L(f, 'title'))}</b><small>${esc(T('Arıza rehberi'))}</small></span></a>`).join('') +
        ps.map(t => { const v = viewOf(p, t); return `<a class="li" href="#p-${esc(p.id)}--${esc(t.v)}--${esc(t.id)}"><span class="k">${esc(t.code)}</span><span><b>${esc(L(t, 'name'))}</b><small>${esc(v ? L(v, 'title') : '')} · ${esc(L(t, 'model'))}</small></span></a>`; }).join('') + '</div>';
    });
    out.innerHTML = html || `<p class="mute">${esc(T('Sonuç yok.'))}</p>`;
    history.replaceState(null, '', '#ara--' + encodeURIComponent($('#q').value));
  };
  $('#q').addEventListener('input', run); $('#sf').onsubmit = e => { e.preventDefault(); $('#q').blur(); };
  run();
}

/* ---------- ARIZA ANA ---------- */
function renderFaultHome() {
  setTop('Arıza rehberi', 'Yanan lambaya göre');
  const ps = PROJECTS.filter(p => (p.faults || []).length);
  if (ps.length === 1) { location.replace('#p-' + ps[0].id + '--ariza'); return; }
  app.innerHTML = `<div class="pad">${SAFETY()}<div class="list">${ps.map(p => `<a class="li" href="#p-${esc(p.id)}--ariza"><span class="k">${p.faults.length}</span><span><b>${esc(L(p, 'name'))}</b><small>${esc(L(p, 'sub'))}</small></span></a>`).join('') || `<p class="mute">${esc(T('Arıza rehberi olan proje yok.'))}</p>`}</div></div>`;
}

/* ---------- QR ---------- */
function handleQR(text) {
  const t = String(text).trim();
  let h = '';
  try { const u = new URL(t, location.href); if (u.hash && /^#(p|e)-/.test(u.hash)) h = u.hash.slice(1); } catch (e) { }
  if (!h && /^p-[\w-]+/.test(t)) h = t;
  if (h) { toast('QR okundu'); location.hash = h; return true; }
  showModal(`<h2 style="margin-top:0">${esc(T('QR okundu'))}</h2><p style="word-break:break-all">${esc(t)}</p><p class="note">${esc(T('Bu QR, Servis-Saha Kılavuzu projelerinden birine ait değil.'))}</p><div class="row" style="justify-content:flex-end">${/^https?:/.test(t) ? `<a class="btn" href="${esc(t)}" target="_blank" rel="noopener">${esc(T('Bağlantıyı aç'))} ↗</a>` : ''}<button class="btn pri" onclick="document.getElementById('modal').hidden=true">${esc(T('Tamam'))}</button></div>`);
  return false;
}
async function decodeImageQR(img) {
  if ('BarcodeDetector' in window) { try { const d = new BarcodeDetector({ formats: ['qr_code'] }); const r = await d.detect(img); if (r[0]) return r[0].rawValue; } catch (e) { } }
  await loadScript('vendor/jsQR.js');
  const c = document.createElement('canvas'); const w = img.videoWidth || img.naturalWidth || img.width, h = img.videoHeight || img.naturalHeight || img.height;
  const s = Math.min(1, 900 / Math.max(w, h)); c.width = Math.round(w * s); c.height = Math.round(h * s);
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, c.width, c.height);
  const d = x.getImageData(0, 0, c.width, c.height); const r = window.jsQR(d.data, c.width, c.height); return r && r.data;
}
function renderQR() {
  setTop('QR okut', 'Panodaki QR etiketini kameraya göster');
  app.innerHTML = `<div class="pad"><div class="qrbox"><video playsinline muted></video><div class="frame"></div></div>
   <p class="mute" id="qs" style="text-align:center">${esc(T('Kamera açılıyor…'))}</p>
   <div class="row" style="justify-content:center"><button class="btn pri" id="qstart" hidden>${esc(T('Kamerayı aç'))}</button><label class="btn">${esc(T('Fotoğraftan oku'))}<input type="file" accept="image/*" id="qf" hidden></label></div></div>`;
  const video = $('video'), st = $('#qs');
  let stream = null, alive = true, busy = false;
  cleanups.push(() => { alive = false; if (stream) stream.getTracks().forEach(t => t.stop()); });
  const loop = async () => {
    if (!alive) return;
    if (!busy && video.readyState >= 2) { busy = true; try { const r = await decodeImageQR(video); if (r) { alive = false; stream.getTracks().forEach(t => t.stop()); handleQR(r); return; } } catch (e) { } busy = false; }
    setTimeout(loop, 220);
  };
  const start = async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      if (!alive) return stream.getTracks().forEach(t => t.stop());
      video.srcObject = stream; await video.play(); st.textContent = T('QR kodu çerçevenin içine getir'); $('#qstart').hidden = true; loop();
    } catch (e) { st.textContent = T('Kamera açılamadı. İzin verip tekrar dene ya da fotoğraftan oku.'); $('#qstart').hidden = false; }
  };
  $('#qstart').onclick = start;
  $('#qf').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image(); img.src = URL.createObjectURL(f); await img.decode();
    const r = await decodeImageQR(img); if (r) handleQR(r); else toast('Fotoğrafta QR bulunamadı');
  };
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) start(); else { st.textContent = T('Bu tarayıcı kamerayı desteklemiyor. Fotoğraftan oku.'); }
}
async function qrLabel(p) {
  await loadScript('vendor/qrcode.js');
  const url = location.origin + location.pathname + '#p-' + p.id;
  const q = window.qrcode(0, 'M'); q.addData(url); q.make();
  const data = q.createDataURL(10, 20);
  const local = /localhost|127\.0\.0\.1|claude\.ai|claudeusercontent/.test(location.host) || location.protocol === 'file:';
  const b = showModal(`<div class="qrlabel"><b style="font-size:18px">ENORPA</b><div style="font-size:13px">${esc(T('Servis-Saha Kılavuzu için okutun'))}</div><img src="${data}" alt="QR"><b>${esc(L(p, 'name'))}</b><div style="font-size:11px;word-break:break-all;color:#555">${esc(url)}</div></div>
   ${local ? `<p class="warn noprint">${esc(T("Bu adres geçici bir önizleme adresi. Kalıcı QR için uygulamayı GitHub Pages'te yayınlayıp QR'ı oradan üret."))}</p>` : ''}
   ${p.builtin ? '' : `<p class="note noprint">${esc(T("Bu proje yalnızca bu cihazda kayıtlı. QR'ı okutacak telefonda da projenin içe aktarılmış olması gerekir."))}</p>`}
   <div class="row noprint" style="justify-content:flex-end;margin-top:12px"><a class="btn" href="${data}" download="QR-${esc(p.id)}.png">${esc(T('PNG indir'))}</a><button class="btn" id="pr">${esc(T('Yazdır'))}</button><button class="btn pri" id="cl">${esc(T('Kapat'))}</button></div>`);
  $('#pr', b).onclick = () => { try { window.print(); } catch (e) { toast('Yazdırma desteklenmiyor'); } };
  $('#cl', b).onclick = closeModal;
}

/* ---------- DÜZENLEME ---------- */
async function compress(file, max = 2400, q = 0.84) {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', q));
  return { blob, w: c.width, h: c.height };
}
async function putBlob(blob) { const k = uid('b'); await DB.put('blobs', blob, k); return 'idb:' + k; }
function renderNew(cat) {
  setTop('Yeni proje', cat && leafOf(cat) ? leafName(leafOf(cat)) : '', cat ? '#c-' + cat : '#home');
  app.innerHTML = `<div class="pad"><h2>Yeni kazan / pano projesi</h2>
   <label class="field"><span>Proje adı</span><input id="nn" placeholder="ör. Akuamarin 2000 kW – Ankara"></label>
   <label class="field"><span>Kısa açıklama</span><input id="ns" placeholder="ör. Pano PR26-0102 · kondensersiz"></label>
   <label class="field"><span>Kazan kategorisi</span><select id="ncat">${catOptions(cat)}</select></label>
   <button class="btn pri" id="nc">Oluştur</button>
   <p class="note" style="margin-top:16px">Sonraki adımda fotoğraflar (sistem şeması, pano içi, kapak), elektrik projesi PDF'i ve parçaları eklersin.</p></div>`;
  $('#nc').onclick = async () => {
    const name = $('#nn').value.trim(); if (!name) return toast('Proje adını yaz');
    const p = { id: uid('u'), name, sub: $('#ns').value.trim(), cat: $('#ncat').value, views: [], pages: [], parts: [], faults: [], created: Date.now() };
    await saveProject(p); location.hash = 'e-' + p.id;
  };
}
function renderEditor(p) {
  setTop('Düzenle', p.name, '#p-' + p.id);
  app.innerHTML = `<div class="pad">
   <label class="field"><span>Proje adı</span><input id="en" value="${esc(p.name)}"></label>
   <label class="field"><span>Kısa açıklama</span><input id="es" value="${esc(p.sub || '')}"></label>
   <label class="field"><span>Kazan kategorisi</span><select id="ecat">${catOptions(p.cat)}</select></label>
   <h2>Görünümler</h2><p class="note">Sistem şeması, pano içi, pano kapağı gibi fotoğraflar. Parça eklemek için “Parçalar”a dokun.</p>
   <div class="thumbs">${p.views.map((v, i) => `<div class="thumb"><div class="im" style="background-image:url('${esc(src(p, v.img))}')"></div><div class="bd"><input data-vt="${i}" value="${esc(v.title)}" style="min-height:36px;border:1px solid var(--line);border-radius:8px;padding:4px 8px;background:var(--card)"><a class="btn sm pri" href="#e-${esc(p.id)}--${esc(v.key)}">Parçalar (${p.parts.filter(t => t.v === v.key).length})</a><button class="btn sm dan" data-vd="${i}">Sil</button></div></div>`).join('')}</div>
   <label class="btn" style="margin-top:10px">＋ Fotoğraf ekle<input type="file" accept="image/*" id="av" hidden></label>
   <h2>Elektrik projesi sayfaları</h2>
   <div class="thumbs">${p.pages.map((g, i) => `<div class="thumb"><div class="im" style="background-image:url('${esc(src(p, g.img))}')"></div><div class="bd"><span>Sayfa ${i + 1}</span><button class="btn sm dan" data-pd="${i}">Sil</button></div></div>`).join('')}</div>
   <div class="row" style="margin-top:10px"><label class="btn">＋ PDF yükle<input type="file" accept="application/pdf" id="ap" hidden></label><label class="btn">＋ Sayfa resmi<input type="file" accept="image/*" multiple id="ai" hidden></label></div>
   <div id="prog" hidden style="margin-top:10px"><p class="note" id="progt"></p><div class="progress"><i></i></div></div>
   <h2>Arıza rehberi</h2>
   <div class="list">${p.faults.map((f, i) => `<div class="li"><span class="lamp ${esc(f.lamp || 'none')}"></span><span style="flex:1"><b>${esc(f.title)}</b><small>${(f.causes || []).length} adım</small></span><button class="btn sm" data-fe="${i}">Düzenle</button></div>`).join('')}</div>
   <button class="btn" id="af" style="margin-top:10px">＋ Arıza ekle</button>
   <h2>Paylaşım</h2>
   <div class="row"><button class="btn" id="ex">⇪ Dışa aktar / paylaş</button><button class="btn" id="qq">▣ QR etiketi</button><a class="btn pri" href="#p-${esc(p.id)}">Bitti – projeyi aç</a></div>
  </div>`;
  const saveMeta = async () => { p.name = $('#en').value.trim() || p.name; p.sub = $('#es').value.trim(); await saveProject(p); setTop('Düzenle', p.name, '#p-' + p.id); };
  $('#en').onchange = saveMeta; $('#es').onchange = saveMeta; $('#ecat').onchange = async e => { p.cat = e.target.value; await saveProject(p); toast('Kategori değişti'); };
  $$('[data-vt]').forEach(inp => inp.onchange = async () => { p.views[+inp.dataset.vt].title = inp.value.trim() || 'Görünüm'; await saveProject(p); });
  $$('[data-vd]').forEach(b => b.onclick = async () => {
    const v = p.views[+b.dataset.vd]; const n = p.parts.filter(t => t.v === v.key).length;
    if (!(await ask(`“${v.title}” ve üzerindeki ${n} parça silinsin mi?`, 'Sil', 'Vazgeç', true))) return;
    p.parts = p.parts.filter(t => t.v !== v.key); p.views.splice(+b.dataset.vd, 1); await DB.del('blobs', v.img.slice(4)); await saveProject(p); renderEditor(p);
  });
  $$('[data-pd]').forEach(b => b.onclick = async () => {
    const i = +b.dataset.pd; if (!(await ask(`Sayfa ${i + 1} silinsin mi?`, 'Sil', 'Vazgeç', true))) return;
    const g = p.pages.splice(i, 1)[0]; await DB.del('blobs', g.img.slice(4));
    p.parts.forEach(t => { if (t.pj) t.pj = t.pj.filter(x => x[0] !== i + 1).map(x => [x[0] > i + 1 ? x[0] - 1 : x[0], x[1]]); });
    await saveProject(p); renderEditor(p);
  });
  $('#av').onchange = async e => {
    const f = e.target.files[0]; if (!f) return; toast('Fotoğraf işleniyor…');
    const { blob, w, h } = await compress(f); const img = await putBlob(blob);
    p.views.push({ key: uid('v'), title: f.name.replace(/\.[^.]+$/, '').slice(0, 30) || 'Görünüm', img, w, h, zoom: w > h * 1.3 ? 2.4 : 0 });
    await saveProject(p); await preload(p); renderEditor(p);
  };
  const prog = (t, f) => { $('#prog').hidden = !t; $('#progt').textContent = t || ''; $('#prog i').style.width = (f * 100) + '%'; };
  $('#ap').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      prog('PDF açılıyor…', 0);
      await loadScript('vendor/pdf.min.js'); window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';
      const doc = await window.pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise;
      for (let i = 1; i <= doc.numPages; i++) {
        prog(`Sayfa ${i}/${doc.numPages} işleniyor…`, (i - 1) / doc.numPages);
        const pg = await doc.getPage(i); const vp0 = pg.getViewport({ scale: 1 }); const vp = pg.getViewport({ scale: 2000 / Math.max(vp0.width, vp0.height) });
        const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
        await pg.render({ canvasContext: x, viewport: vp }).promise;
        const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.8));
        p.pages.push({ img: await putBlob(blob), title: `${f.name.replace(/\.pdf$/i, '')} s.${i}`, w: c.width, h: c.height });
      }
      await saveProject(p); await preload(p); prog('', 0); toast(`${doc.numPages} sayfa eklendi`); renderEditor(p);
    } catch (err) { console.error(err); prog('', 0); toast('PDF okunamadı'); }
  };
  $('#ai').onchange = async e => {
    for (const f of e.target.files) { const { blob, w, h } = await compress(f, 2400, 0.82); p.pages.push({ img: await putBlob(blob), title: f.name, w, h }); }
    await saveProject(p); await preload(p); renderEditor(p);
  };
  $('#af').onclick = () => faultForm(p, null);
  $$('[data-fe]').forEach(b => b.onclick = () => faultForm(p, +b.dataset.fe));
  $('#ex').onclick = () => exportProject(p);
  $('#qq').onclick = () => qrLabel(p);
}
function faultForm(p, idx) {
  const f = idx == null ? { id: uid('f'), title: '', sym: '', lamp: 'red', causes: [], parts: [] } : p.faults[idx];
  const lines = (f.causes || []).map(c => c[1] ? `${c[0]}: ${c[1]}` : c[0]).join('\n');
  const s = openSheet(`<h2>${idx == null ? 'Arıza ekle' : 'Arızayı düzenle'}</h2>
   <label class="field"><span>Başlık</span><input id="ft" value="${esc(f.title)}" placeholder="ör. H3 KAZAN SICAKLIĞI YÜKSEK yanıyor"></label>
   <label class="field"><span>Belirti</span><input id="fs" value="${esc(f.sym || '')}"></label>
   <label class="field"><span>Lamba</span><select id="fl"><option value="red">Kırmızı lamba yanıyor</option><option value="yellow-off">Sarı lamba sönük</option><option value="none">Lamba yok</option></select></label>
   <label class="field"><span>Kontrol adımları – her satır bir adım (“Neden: ne yapılır”)</span><textarea id="fc" rows="6">${esc(lines)}</textarea></label>
   <div class="field"><span>İlgili parçalar</span>${p.parts.map(t => `<label class="pc" style="gap:6px"><input type="checkbox" value="${esc(t.id)}" ${(f.parts || []).includes(t.id) ? 'checked' : ''}> ${esc(t.code)}</label>`).join('') || '<span class="note">Önce parça ekle.</span>'}</div>
   <div class="row"><button class="btn pri" id="fsave">Kaydet</button>${idx != null ? '<button class="btn dan" id="fdel">Sil</button>' : ''}</div>`, true);
  $('#fl', s).value = f.lamp || 'none';
  $('#fsave', s).onclick = async () => {
    f.title = $('#ft', s).value.trim(); if (!f.title) return toast('Başlık yaz');
    f.sym = $('#fs', s).value.trim(); f.lamp = $('#fl', s).value;
    f.causes = $('#fc', s).value.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const i = l.indexOf(':'); return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim(), []] : [l, '', []]; });
    f.parts = $$('input[type=checkbox]:checked', s).map(c => c.value);
    if (idx == null) p.faults.push(f);
    await saveProject(p); closeSheet(); renderEditor(p); toast('Arıza kaydedildi');
  };
  if ($('#fdel', s)) $('#fdel', s).onclick = async () => { p.faults.splice(idx, 1); await saveProject(p); closeSheet(); renderEditor(p); };
}
function renderPartEditor(p, key) {
  const v = p.views.find(x => x.key === key); if (!v) { location.hash = 'e-' + p.id; return; }
  setTop('Parçalar: ' + v.title, p.name, '#e-' + p.id);
  app.innerHTML = `<div class="tabs"><a class="on">${esc(v.title)}</a><a href="#p-${esc(p.id)}--${esc(v.key)}">Önizle</a></div><div id="pv"></div>`;
  const host = $('#pv');
  document.body.classList.add('immersive');
  const V = makeViewer(host, src(p, v.img), v.w, v.h, { hint: 'Çiz ile kutu çiz · parçaya dokunup sürükleyerek taşı, köşelerden boyutlandır' });
  // taşıma / boyutlandırma: kaydedilmemiş kutular drafts'ta, geri alma için hist yığını
  const drafts = new Map(), hist = []; let sel = null;
  const curBox = t => drafts.get(t.id) || boxOf(t);
  host.insertAdjacentHTML('beforeend', `<div class="boxbar" hidden><b class="eb-t"></b><button class="btn sm" data-eb="form">Bilgiler</button><button class="btn sm" data-eb="undo">Geri al</button><button class="btn sm pri" data-eb="save">Kaydet</button><button class="ib eb-x" data-eb="x" aria-label="Seçimi kaldır">×</button></div>`);
  const bar = host.lastElementChild;
  const syncBar = () => {
    bar.hidden = !sel && !drafts.size;
    const t = sel && p.parts.find(x => x.id === sel);
    $('.eb-t', bar).textContent = t ? t.code : `${drafts.size} değişiklik`;
    $('[data-eb=form]', bar).hidden = !t; $('[data-eb=x]', bar).hidden = !t;
    $('[data-eb=undo]', bar).disabled = !hist.length; $('[data-eb=save]', bar).disabled = !drafts.size;
  };
  const draw = () => {
    $$('.hs', V.cv).forEach(h => h.remove());
    p.parts.filter(t => t.v === key).forEach(t => {
      const b = document.createElement('button'); b.className = 'hs edit' + (t.c ? ' round' : '') + (t.id === sel ? ' act' : '') + (drafts.has(t.id) ? ' moved' : ''); b.dataset.id = t.id;
      b.innerHTML = `<span class="lb">${esc(t.code)}</span>` + (t.id === sel ? ['nw', 'ne', 'sw', 'se'].map(c => `<i class="hd ${c}" data-c="${c}"></i>`).join('') : '');
      V.place(b, curBox(t)); V.cv.appendChild(b);
    });
    syncBar();
  };
  draw();
  let drag = null, dragged = false;
  V.cv.addEventListener('pointerdown', e => {
    const b = e.target.closest('.hs.act'); if (!b || V.el.classList.contains('draw') || e.button > 0) return;
    const t = p.parts.find(x => x.id === b.dataset.id); let hd = e.target.closest('.hd');
    if (hd) { // küçük kutuda tutamak alanları ortayı kaplar: köşeye merkezden yakınsa boyutlandır, değilse taşı
      const r = b.getBoundingClientRect(), hr = hd.getBoundingClientRect();
      const dc = Math.hypot(e.clientX - (hr.left + hr.width / 2), e.clientY - (hr.top + hr.height / 2));
      const dm = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      if (dm < dc) hd = null;
    }
    e.preventDefault(); e.stopPropagation();
    drag = { t, b, corner: hd ? hd.dataset.c : null, start: V.toImg(e), box0: curBox(t).slice() }; dragged = false;
    b.setPointerCapture(e.pointerId);
  });
  V.cv.addEventListener('pointermove', e => {
    if (!drag) return;
    const [x, y] = V.toImg(e), dx = x - drag.start[0], dy = y - drag.start[1];
    if (!dragged && Math.hypot(dx, dy) < V.W * 0.003) return; dragged = true;
    let [x0, y0, x1, y1] = drag.box0; const minW = V.W * 0.006, minH = V.H * 0.006;
    if (!drag.corner) { const w = x1 - x0, h = y1 - y0; x0 = clamp(x0 + dx, 0, V.W - w); y0 = clamp(y0 + dy, 0, V.H - h); x1 = x0 + w; y1 = y0 + h; }
    else {
      if (drag.corner.includes('w')) x0 = clamp(x0 + dx, 0, x1 - minW); else x1 = clamp(x1 + dx, x0 + minW, V.W);
      if (drag.corner.includes('n')) y0 = clamp(y0 + dy, 0, y1 - minH); else y1 = clamp(y1 + dy, y0 + minH, V.H);
      if (drag.t.c) { const r = Math.max(x1 - x0, y1 - y0) / 2, cx = (drag.corner.includes('w') ? x1 : x0), cy = (drag.corner.includes('n') ? y1 : y0); // daire: kare kalır
        x0 = drag.corner.includes('w') ? cx - 2 * r : cx; x1 = x0 + 2 * r; y0 = drag.corner.includes('n') ? cy - 2 * r : cy; y1 = y0 + 2 * r; }
    }
    drag.now = [x0, y0, x1, y1].map(Math.round); V.place(drag.b, drag.now);
  });
  const end = () => {
    if (!drag) return; const d = drag; drag = null;
    if (!dragged || !d.now) return;
    hist.push([d.t.id, drafts.has(d.t.id) ? drafts.get(d.t.id) : null]); drafts.set(d.t.id, d.now); draw();
  };
  V.cv.addEventListener('pointerup', end); V.cv.addEventListener('pointercancel', end);
  V.cv.addEventListener('click', e => {
    if (V.el.classList.contains('draw')) return;
    const b = e.target.closest('.hs');
    if (dragged) { dragged = false; e.stopPropagation(); return; }
    if (b) { e.stopPropagation(); if (sel !== b.dataset.id) { sel = b.dataset.id; draw(); } }
    else if (sel) { sel = null; draw(); }
  });
  const savePos = async () => {
    for (const [id, bx] of drafts) {
      const t = p.parts.find(x => x.id === id); if (!t) continue;
      if (t.c) t.c = [Math.round((bx[0] + bx[2]) / 2), Math.round((bx[1] + bx[3]) / 2), Math.round((bx[2] - bx[0]) / 2)]; else t.box = bx;
    }
    drafts.clear(); hist.length = 0; await saveProject(p); draw(); toast('Konumlar kaydedildi');
  };
  bar.addEventListener('click', async e => {
    const a = e.target.closest('[data-eb]'); if (!a) return;
    const k = a.dataset.eb;
    if (k === 'x') { sel = null; draw(); }
    if (k === 'undo' && hist.length) { const [id, prev] = hist.pop(); if (prev) drafts.set(id, prev); else drafts.delete(id); draw(); }
    if (k === 'save') await savePos();
    if (k === 'form') { const t = p.parts.find(x => x.id === sel); if (t) partForm(p, t, false, () => { if (!p.parts.some(x => x.id === sel)) { drafts.delete(sel); sel = null; } draw(); }); }
  });
  cleanups.push(() => { if (drafts.size) toast('Kaydedilmemiş kutu değişiklikleri bırakıldı'); });
  const zc = zoomControls(host, V, `<button data-d aria-label="Kutu çiz" data-l="Çiz">${I.pen}</button>`);
  const db = $('[data-d]', zc);
  db.onclick = () => { const on = V.el.classList.toggle('draw'); db.classList.toggle('on', on); if (on && sel) { sel = null; draw(); } toast(on ? 'Parçanın etrafına parmağınla kutu çiz' : 'Çizim kapalı – kaydırabilirsin'); };
  enableDraw(V, box => { V.el.classList.remove('draw'); db.classList.remove('on'); partForm(p, { id: uid('t'), v: key, box, code: '', name: '' }, true, draw); });
}
function partForm(p, t, isNew, redraw) {
  const pjPage = t.pj && t.pj[0] ? t.pj[0][0] : 0;
  const s = openSheet(`<h2>${isNew ? 'Yeni parça' : 'Parçayı düzenle'}</h2>
   <div class="row" style="gap:8px"><label class="field" style="flex:1;min-width:110px"><span>Kod / etiket</span><input id="pk" value="${esc(t.code)}" placeholder="ör. -KM1, H3"></label><label class="field" style="flex:2;min-width:180px"><span>Parça adı</span><input id="pn" value="${esc(t.name)}" placeholder="ör. Pompa kontaktörü"></label></div>
   <label class="field"><span>Marka / model</span><input id="pm" value="${esc(t.model || '')}"></label>
   <label class="field"><span>Görevi / açıklama</span><textarea id="pf">${esc(t.fn || '')}</textarea></label>
   <label class="field"><span>Uyarı (isteğe bağlı)</span><input id="pw" value="${esc(t.warn || '')}"></label>
   <label class="field"><span>Dokununca kılavuz açılsın mı? (kılavuz adı yaz, ör. “Turkuaz kullanım kılavuzu”; boş bırakırsan normal parça)</span><input id="pmn" value="${esc(t.manual ? t.manual.title : '')}"></label>
   <label class="field"><span>Datasheet bağlantısı (https://…)</span><input id="pd" type="url" value="${esc(t.ds || '')}" placeholder="https://"></label>
   <div class="field"><span>Datasheet dosyası (çevrimdışı açılır)</span><div class="row"><label class="btn sm">PDF seç<input type="file" accept="application/pdf" id="pdf" hidden></label><span class="note" id="pdfn">${t.dsFile ? 'Dosya kayıtlı ✓' : 'Yok'}</span></div></div>
   ${p.pages.length ? `<div class="field"><span>Elektrik projesinde işaretle</span><div class="row"><select id="pp" style="max-width:150px"><option value="0">—</option>${p.pages.map((g, i) => `<option value="${i + 1}" ${pjPage === i + 1 ? 'selected' : ''}>Sayfa ${i + 1}</option>`).join('')}</select><button class="btn sm" id="ppd">Sayfada kutu çiz</button><span class="note" id="ppn">${t.pj && t.pj[0] && t.pj[0][1] ? 'İşaretli ✓' : ''}</span></div></div>` : ''}
   <div class="row" style="margin-top:8px"><button class="btn pri" id="ps">Kaydet</button>${isNew ? '' : '<button class="btn dan" id="px">Sil</button>'}</div>`, true);
  let dsFile = t.dsFile || null, pj = t.pj ? JSON.parse(JSON.stringify(t.pj)) : [];
  $('#pdf', s).onchange = async e => { const f = e.target.files[0]; if (!f) return; dsFile = await putBlob(f); await resolve(p, dsFile); $('#pdfn', s).textContent = f.name + ' ✓'; };
  if ($('#ppd', s)) $('#ppd', s).onclick = () => {
    const n = +$('#pp', s).value; if (!n) return toast('Önce sayfa seç');
    const g = p.pages[n - 1];
    const b = showModal(`<h3 style="margin-top:0">Sayfa ${n}: parçanın etrafına kutu çiz</h3><div id="pgv"></div><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="pgc">Vazgeç</button></div>`);
    b.style.width = 'min(1100px,100%)';
    const V2 = makeViewer($('#pgv', b), src(p, g.img), g.w || p.pw, g.h || p.ph, { height: '62dvh', max: 8 });
    V2.el.classList.add('draw');
    $('#pgc', b).onclick = closeModal;
    enableDraw(V2, box => { pj = [[n, box]]; closeModal(); $('#ppn', s).textContent = 'İşaretli ✓'; });
  };
  $('#ps', s).onclick = async () => {
    t.code = $('#pk', s).value.trim(); t.name = $('#pn', s).value.trim();
    if (!t.code && !t.name) return toast('Kod ya da ad yaz');
    if (!t.code) t.code = t.name.slice(0, 10); if (!t.name) t.name = t.code;
    t.model = $('#pm', s).value.trim(); t.fn = $('#pf', s).value.trim(); t.warn = $('#pw', s).value.trim();
    const ds = $('#pd', s).value.trim(); t.ds = /^https?:\/\//.test(ds) ? ds : '';
    t.dsFile = dsFile || '';
    const mn = $('#pmn', s).value.trim();
    if (!mn && t.manual && t.manual.file) await DB.del('blobs', t.manual.file.slice(4));
    t.manual = mn ? Object.assign({}, t.manual || {}, { title: mn }) : undefined;
    const sel = $('#pp', s) ? +$('#pp', s).value : 0;
    t.pj = sel ? (pj.length && pj[0][0] === sel ? pj : [[sel, null]]) : [];
    if (isNew) p.parts.push(t);
    await saveProject(p); closeSheet(); redraw(); toast('Parça kaydedildi');
  };
  if ($('#px', s)) $('#px', s).onclick = async () => {
    if (!(await ask(`“${t.code} ${t.name}” silinsin mi?`, 'Sil', 'Vazgeç', true))) return;
    p.parts = p.parts.filter(x => x.id !== t.id); p.faults.forEach(f => { f.parts = (f.parts || []).filter(x => x !== t.id); });
    await saveProject(p); closeSheet(); redraw();
  };
}

/* ---------- dışa / içe aktarma ---------- */
const blobToData = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
const slug = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'proje';
async function exportProject(p) {
  toast('Paket hazırlanıyor…');
  const blobs = {};
  for (const r of refsOf(p)) if (r.startsWith('idb:')) { const b = await DB.get('blobs', r.slice(4)); if (b) blobs[r.slice(4)] = await blobToData(b); }
  const pack = { format: 'enorpa-pano', version: 1, exported: new Date().toISOString(), project: p, blobs };
  const file = new File([JSON.stringify(pack)], slug(p.name) + '.enorpa.json', { type: 'application/json' });
  const url = URL.createObjectURL(file);
  const canShare = navigator.canShare && navigator.canShare({ files: [file] });
  const b = showModal(`<h2 style="margin-top:0">${esc(T('Projeyi paylaş'))}</h2><p>${esc(file.name)} · ${(file.size / 1048576).toFixed(1)} MB</p><p class="note">${esc(T('Ekipteki kişi bu dosyayı uygulamada İçe aktar ile açar. Proje kodu aynı kaldığı için panodaki QR etiketi onun telefonunda da çalışır.'))}</p>
    <div class="row" style="justify-content:flex-end">${canShare ? `<button class="btn pri" id="sh">${esc(T('Paylaş (WhatsApp, e-posta…)'))}</button>` : ''}<a class="btn ${canShare ? '' : 'pri'}" href="${url}" download="${esc(file.name)}">${esc(T('Dosyayı indir'))}</a><button class="btn" id="cx">${esc(T('Kapat'))}</button></div>`);
  if ($('#sh', b)) $('#sh', b).onclick = async () => { try { await navigator.share({ files: [file], title: p.name }); } catch (e) { } };
  $('#cx', b).onclick = closeModal;
}
function importFlow() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    try {
      const pack = JSON.parse(await f.text());
      if (pack.format !== 'enorpa-pano' || !pack.project || !pack.project.id) throw new Error(T('Bu bir Servis-Saha Kılavuzu dosyası değil'));
      const p = pack.project; delete p.builtin; p.base = '';
      if (getP(p.id)) {
        if (getP(p.id).builtin) p.id = uid('u');
        else if (!(await ask(T('“{x}” bu cihazda zaten var. Gelen dosyayla değiştirilsin mi?', { x: getP(p.id).name }), 'Değiştir', 'Vazgeç'))) return;
      }
      toast('İçe aktarılıyor…');
      for (const [k, d] of Object.entries(pack.blobs || {})) { const b = await (await fetch(d)).blob(); await DB.put('blobs', b, k); }
      await saveProject(p); toast('Proje eklendi'); location.hash = 'p-' + p.id;
    } catch (e) { toast(T('İçe aktarılamadı:') + ' ' + e.message); }
  };
  inp.click();
}
async function cloneBuiltin(src0) {
  toast('Kopyalanıyor…');
  const p = JSON.parse(JSON.stringify(src0)); delete p.builtin;
  const map = {};
  for (const r of refsOf(src0)) { if (map[r]) continue; try { const b = await (await fetch(src0.base + r)).blob(); map[r] = await putBlob(b); } catch (e) { map[r] = ''; } }
  p.views.forEach(v => v.img = map[v.img]); p.pages.forEach(g => { g.img = map[g.img]; g.w = g.w || src0.pw; g.h = g.h || src0.ph; });
  for (const t of p.parts) {
    if (t.img) t.img = map[t.img]; if (t.dsFile) t.dsFile = map[t.dsFile]; if (t.manual && t.manual.file) t.manual.file = map[t.manual.file];
    if (t.manual) { // cihazda bağlanmış kılavuz kopyaya taşınır
      let v = null; try { v = await DB.get('blobs', mkey(src0, t)); } catch (e) { }
      if (v instanceof Blob) { t.manual.file = await putBlob(v); delete t.manual.url; } else if (v && v.url) { t.manual.url = v.url; delete t.manual.file; }
    }
  }
  p.id = uid('u'); p.name = src0.name + ' (kopya)'; p.base = ''; p.created = Date.now();
  await saveProject(p); toast('Kopya oluşturuldu – artık düzenleyebilirsin'); location.hash = 'e-' + p.id;
}

/* ---------- başlat ---------- */
addEventListener('hashchange', route);
addEventListener('online', () => toast('Çevrimiçi')); addEventListener('offline', () => toast('Çevrimdışı – kayıtlı içerik açılmaya devam eder'));
/* ---------- güncelleme akışı ---------- */
const formOpen = () => {
  const h = location.hash.slice(1);
  if (/^(e-|yeni)/.test(h)) return true;
  if (!modal.hidden && $('input,textarea,select', modal)) return true;
  return sheet.classList.contains('open') && !!$('input:not([type=file]),textarea,select', sheet);
};
let pendingSW = null, wantReload = false;
async function applyUpdate() {
  const w = pendingSW; if (!w) return;
  if (formOpen() && !(await ask('Açık bir form var. Kaydedilmemiş değişiklikler kaybolabilir. Yine de yenilensin mi?', 'Yenile', 'Vazgeç'))) return;
  wantReload = true; w.postMessage('skip');
}
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  const offer = w => { pendingSW = w; toast('Yeni sürüm hazır', ['Yenile', applyUpdate], true); if ($('body.home')) renderHome(); };
  navigator.serviceWorker.register('sw.js').then(reg => {
    if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing; if (!w) return;
      w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); });
    });
  }).catch(() => { });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (wantReload) { wantReload = false; location.reload(); } });
}
$('#lang').onclick = langMenu;
loadLang(LANG).then(loadProjects).then(migrateManuals).then(route);
})();
