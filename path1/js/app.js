// سير الرحلة: الإقلاع، الخريطة، العوالم الخمسة، المهمات الخاصة، العودة الكبرى، اختبار الرخصة، لوحة المعلم
import * as D from './data.js';
import { sfx, say, stopSay, prefs, unlock, hasVoice, setTalkHandler, vibrate } from './audio.js';

const $ = s => document.querySelector(s);
const AR = '٠١٢٣٤٥٦٧٨٩';
const n2a = n => String(n).replace(/\d/g, d => AR[d]).replace(/([٠-٩])\.([٠-٩])/g, '$1٫$2');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (id, cls = 'pic') => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><use href="#${id}"/></svg>`;
const ui = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const LET = ['أ', 'ب', 'ج', 'د'];
const inFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
const ORD = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'];

// ---------- الروبوت رَصَد (SVG) ----------
function rasadSVG() {
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><g class="bob">
  <path d="M60 24V10" stroke="#cfe3ea" stroke-width="4" stroke-linecap="round"/><circle class="ant" cx="60" cy="9" r="6.5" fill="#ff6a45"/>
  <rect x="8" y="42" width="14" height="30" rx="7" fill="#13a3a6" stroke="#0b3b4a" stroke-width="3"/><rect x="98" y="42" width="14" height="30" rx="7" fill="#13a3a6" stroke="#0b3b4a" stroke-width="3"/>
  <rect x="17" y="22" width="86" height="74" rx="26" fill="#f5f9fb" stroke="#0b3b4a" stroke-width="4"/>
  <path d="M28 30q8-6 18-6" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>
  <rect class="scr" x="27" y="34" width="66" height="46" rx="17" fill="#0b2a36"/>
  <g class="eyes"><g class="eo"><ellipse class="eye" cx="46" cy="54" rx="7.5" ry="9.5" fill="#5ff2ff"/><ellipse class="eye" cx="74" cy="54" rx="7.5" ry="9.5" fill="#5ff2ff"/><circle cx="48.5" cy="50" r="2.4" fill="#fff"/><circle cx="76.5" cy="50" r="2.4" fill="#fff"/></g>
  <g class="eh"><path d="M38 58q8-12 16 0M66 58q8-12 16 0" stroke="#5ff2ff" stroke-width="5" fill="none" stroke-linecap="round"/></g></g>
  <g class="mouth"><rect x="49" y="67" width="5" height="7" rx="2.5" fill="#5ff2ff"/><rect x="57.5" y="66" width="5" height="9" rx="2.5" fill="#5ff2ff"/><rect x="66" y="67" width="5" height="7" rx="2.5" fill="#5ff2ff"/></g>
  <rect x="42" y="96" width="36" height="12" rx="6" fill="#13a3a6" stroke="#0b3b4a" stroke-width="3"/>
  </g></svg>`;
}

// ---------- الحفظ ----------
const KEY = 'micro.v1', RKEY = 'micro.records', PKEY = 'micro.prefs';
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* التخزين غير متاح */ } },
};
const fresh = name => ({ v: 1, name, done: [false, false, false, false, false], missions: {}, cards: {}, log: [], quiz: [], t0: Date.now(), finale: false, story: false });
let S = store.get(KEY);
if (S && (!Array.isArray(S.done) || S.v !== 1)) S = null;
const save = () => S && store.set(KEY, S);
const firstUndone = () => (S ? S.done.findIndex(d => !d) : 0);
const doneCount = () => (S ? S.done.filter(Boolean).length : 0);

// ---------- المحرّك ثلاثي الأبعاد ----------
try { await Promise.race([Promise.all([document.fonts.load('800 40px "Baloo Bhaijaan 2"'), document.fonts.load('40px "Lalezar"')]), new Promise(r => setTimeout(r, 2500))]); } catch (e) { /* الخط الاحتياطي */ }
let E;
try { const m = await import('./world.js'); E = new m.Engine($('#stage')); m.setSfxHook(n => sfx[n] && sfx[n]()); }
catch (e) { console.warn(e); E = null; }
if (!E || !E.ok) {
  $('#stage').hidden = true; $('#fallback').hidden = false;
  const noop = () => Promise.resolve({ ok: true });
  E = new Proxy({ ok: false }, { get: (t, k) => (k === 'ok' ? false : noop) });
}
const fb = id => { if (!E.ok) $('#fbPic').innerHTML = id ? ico(id, '') : ico('i-ship', ''); };
fb(null);

// ---------- عناصر القمرة ----------
const P = { panel: $('#panel'), badge: $('#pBadge'), kick: $('#pKick'), title: $('#pTitle'), dots: $('#pDots'), say: $('#pSay'), ask: $('#pAsk'), dock: $('#pDock'), feed: $('#pFeed'), card: $('#pCard'), hint: $('#pHint'), next: $('#pNext'), rasad: $('#pRasad') };
P.rasad.innerHTML = rasadSVG(); $('#tRasad').innerHTML = rasadSVG();
let line = '';
setTalkHandler(on => document.querySelectorAll('.rasad').forEach(r => r.classList.toggle('talk', on)));
function speak(text) { line = text; P.say.textContent = text; return say(text); }
$('#pReplay').onclick = () => { unlock(); say(line, { force: true }); };
function mood(m = '') {
  document.querySelectorAll('.rasad').forEach(r => { r.classList.remove('happy', 'alarm'); if (m) r.classList.add(m); });
  if (E.ok && E.ship) E.ship.userData.setMood(m === 'happy' ? 'happy' : m === 'alarm' ? 'alarm' : 'ok');
}
function feed(text = '', cls = '') { P.feed.className = 'feed ' + cls; P.feed.textContent = text; }
let toastT;
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 3600); }

// انتظار ضغطة يمكن إلغاؤها عند مغادرة العالم
let waiters = [];
function waitFor(setup) { return new Promise(res => { const w = { res }; waiters.push(w); setup(v => { waiters = waiters.filter(x => x !== w); res(v); }); }); }
function cancelWaits() { const ws = waiters; waiters = []; ws.forEach(w => w.res(null)); }
function waitNext(label = 'التالي') {
  P.next.hidden = false; P.next.innerHTML = `${esc(label)} ${ui('i-next')}`; P.next.focus({ preventScroll: true });
  return waitFor(done => { P.next.onclick = () => { unlock(); sfx.tap(); P.next.hidden = true; P.next.onclick = null; done(true); }; });
}
let run = null;
function newRun() { leaveRun(); run = { x: false }; return run; }
function leaveRun() { if (run) run.x = true; cancelWaits(); stopSay(); P.next.hidden = true; P.hint.hidden = true; }

// ---------- الشاشات ----------
const HUD = $('#hud');
function show(which) {
  ['#sTitle', '#panel', '#sQuiz', '#sTeach'].forEach(s => ($(s).hidden = s !== which));
  HUD.hidden = which !== '#panel';
  requestAnimationFrame(updateSafe);
}
function updateSafe() {
  const W = innerWidth, H = innerHeight, s = { l: 0, t: HUD.hidden ? 0 : 64, r: 0, b: 0 };
  const box = !P.panel.hidden ? P.panel : !$('#sTitle').hidden ? $('.tcard') : null;
  if (box) {
    const r = box.getBoundingClientRect();
    if (r.width < W * 0.7 && r.left > W * 0.2) s.r = W - r.left + 6;
    else if (r.top > H * 0.15) s.b = H - r.top + 6;
  }
  E.setSafe(s);
}
addEventListener('resize', updateSafe);
new ResizeObserver(updateSafe).observe(P.panel);

function hudUpdate() {
  const nx = firstUndone();
  $('#hWorlds').innerHTML = D.WORLDS.map((w, i) => `<li style="--c:${w.color}" class="${S && S.done[i] ? 'done' : i === nx ? 'next' : ''}" title="العالم ${ORD[i]}">${S && S.done[i] ? ui('i-check') : n2a(i + 1)}</li>`).join('');
}
function syncToggles() { [['#hVoice', prefs.voice], ['#hSfx', prefs.sfx]].forEach(([id, on]) => $(id).setAttribute('aria-pressed', on)); }
$('#hVoice').onclick = () => { prefs.voice = !prefs.voice; if (!prefs.voice) stopSay(); syncToggles(); store.set(PKEY, prefs); if (prefs.voice && !hasVoice()) toast('لا يوجد صوت عربي في هذا الجهاز، فاقرأ كلام رَصَد في الفقاعة.'); };
$('#hSfx').onclick = () => { prefs.sfx = !prefs.sfx; syncToggles(); store.set(PKEY, prefs); };
Object.assign(prefs, store.get(PKEY) || {}); syncToggles();
$('#hMap').onclick = () => { sfx.tap(); mapScreen(); };
$('#hCards').onclick = () => { sfx.tap(); albumModal(); };

// ---------- النافذة المنبثقة ----------
let modalDone = null;
function modal(html, { onOpen, closable = true } = {}) {
  $('#mBody').innerHTML = html; $('#modal').hidden = false; $('#mClose').hidden = !closable;
  onOpen && onOpen($('#mBody'));
  const b = $('#mBody').querySelector('.btn'); b && b.focus({ preventScroll: true });
  return new Promise(res => { modalDone = v => { $('#modal').hidden = true; modalDone = null; res(v); }; });
}
$('#mClose').onclick = () => modalDone && modalDone(null);
$('#modal').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b && modalDone) { sfx.tap(); modalDone(b.dataset.m); } });
addEventListener('keydown', e => { if (e.key === 'Escape' && modalDone && !$('#mClose').hidden) modalDone(null); });

// ---------- رأس القمرة والبطاقة ----------
function header({ badge, color, kick, title }) {
  P.badge.style.setProperty('--c', color || 'var(--teal)');
  P.badge.innerHTML = badge; P.kick.textContent = kick || ''; P.title.textContent = title;
  P.ask.innerHTML = ''; feed(''); P.dock.hidden = true; P.card.hidden = true; P.dots.innerHTML = ''; P.hint.hidden = true; mood('');
}
function dots(n, cur) { P.dots.innerHTML = Array.from({ length: n }, (_, k) => `<li class="${k < cur ? 'done' : k === cur ? 'cur' : ''}"></li>`).join(''); }
function cardHTML(W, fresh = '') {
  const c = (S && S.cards[W.key]) || {};
  return `<h3>${ui('i-card')} بطاقة الاكتشاف: ${esc(c.name ? W.name : W.code)}</h3><div class="cells">${D.CARD_FIELDS.map(([k, l]) => `<div class="cell ${c[k] ? 'on' : 'q'} ${k === fresh ? 'new' : ''}"><span>${l}</span><b>${c[k] ? esc(c[k]) : '؟'}</b></div>`).join('')}</div>`;
}
function showCard(W, fresh) { P.card.hidden = false; P.card.style.setProperty('--c', W.color); P.card.innerHTML = cardHTML(W, fresh); }
function fillCard(W, pair) {
  if (!pair || !S) return;
  const [k, v] = pair; S.cards[W.key] = S.cards[W.key] || {}; S.cards[W.key][k] = v; save(); showCard(W, k); sfx.click();
}

// ---------- شاشة البداية ----------
function titleScreen() {
  leaveRun(); show('#sTitle'); E.toMacro('title', true); fb(null); mood('');
  $('#tNew').hidden = !!S; $('#tResume').hidden = !S;
  $('#tSay').textContent = S ? `أهلًا من جديد يا كابتن ${S.name}! اكتشفتَ ${n2a(doneCount())} من ٥ عوالم.` : 'مرحبًا يا كابتن! المركبة جاهزة للإقلاع.';
  if (!S) setTimeout(() => $('#tName').focus({ preventScroll: true }), 300);
}
$('#tGo').onclick = () => {
  unlock(); const name = $('#tName').value.trim().replace(/\s+/g, ' ');
  if (name.length < 2) { toast('اكتب اسمك أولًا (حرفان على الأقل).'); $('#tName').focus(); return; }
  sfx.tap(); S = fresh(name); save(); story();
};
$('#tName').addEventListener('keydown', e => { if (e.key === 'Enter') $('#tGo').click(); });
$('#tCont').onclick = () => { unlock(); sfx.tap(); if (!S.story) story(); else mapScreen(); };
$('#tNewKid').onclick = async () => {
  const v = await modal(`<h2 id="mTitle">طيار جديد؟</h2><p>ستبدأ رحلة جديدة باسم جديد. تبقى نتائج الاختبارات السابقة محفوظة في لوحة المعلم.</p><div class="mbtns"><button class="btn" data-m="y">نعم، طيار جديد</button><button class="btn ghost" data-m="n">إلغاء</button></div>`);
  if (v === 'y') { S = null; store.set(KEY, null); $('#tName').value = ''; titleScreen(); }
};
$('#tHelp').onclick = () => { sfx.tap(); helpModal(); };
$('#tQuiz').onclick = () => { sfx.tap(); if (!S) { toast('اكتب اسمك وابدأ الرحلة أولًا.'); $('#tName').focus(); return; } quizScreen(); };
$('#tAR').onclick = () => { unlock(); sfx.tap(); openAR(); };
$('#tTeach').onclick = () => { sfx.tap(); location.hash = 'teacher'; };
function helpModal() {
  return modal(`<h2 id="mTitle">كيف أطير؟</h2><ol class="steps">${D.HELP.map(([a, b]) => `<li><div><b>${a}</b>${b}</div></li>`).join('')}</ol><div class="mbtns"><button class="btn" data-m="ok">فهمت</button></div>`);
}

// ---------- قبل الإقلاع ----------
async function story() {
  const tok = newRun(); show('#panel'); hudUpdate();
  header({ badge: ui('i-ship'), color: 'var(--coral)', kick: 'قبل الإقلاع', title: 'مهمة الطيار المجهري' });
  if (E.ok) { E.toMacro('title'); }
  for (let k = 0; k < D.STORY.length; k++) {
    dots(D.STORY.length, k); speak(D.STORY[k].replace('يا كابتن', `يا كابتن ${S.name}`));
    if (k === 3) { dockHTML(); P.dock.hidden = false; P.dock.querySelectorAll('.tool').forEach(t => (t.disabled = true)); mood('alarm'); setTimeout(() => mood(''), 1200); }
    if (k === 4) { P.dock.hidden = true; showCard({ key: '_', code: 'العالم المجهول', color: 'var(--sun)' }); }
    if (!(await waitNext(k < D.STORY.length - 1 ? 'التالي' : 'إلى الخريطة')) || tok.x) return;
  }
  S.story = true; save();
  mapScreen();
}

// ---------- خريطة الطاولة ----------
async function mapScreen(msg) {
  const tok = newRun(); show('#panel'); hudUpdate(); fb(null);
  header({ badge: ui('i-map'), color: 'var(--deep2)', kick: 'خريطة طاولة المطبخ', title: 'اختر عالمًا' });
  const nx = firstUndone(), all = nx < 0;
  const states = {};
  D.WORLDS.forEach((w, i) => { states[w.item] = S.done[i] ? { state: 'name', text: w.name, color: w.color } : i === nx ? { state: 'next', text: n2a(i + 1), color: w.color } : { state: 'wait', text: n2a(i + 1), color: '#7d8f96' }; });
  ['flour', 'gravel'].forEach(k => (states[k] = S.missions.sizes ? { state: 'name', text: D.MATS[k], color: '#7b5cd6' } : { state: 'none' }));
  E.beacons(states);
  await E.toMacro('map');
  if (tok.x) return;
  const open = i => all || S.done[i] || i === nx;
  P.ask.innerHTML = `<div class="opts list">${D.WORLDS.map((w, i) => `<button class="opt" type="button" data-w="${i}" ${open(i) ? '' : 'disabled style="opacity:.45"'}>${S.done[i] ? ico(w.ic) : `<span class="let" style="background:${w.color};color:#fff">${n2a(i + 1)}</span>`}<span>${S.done[i] ? `${esc(w.name)} <small>${esc(w.code)}</small>` : open(i) ? `العالم ${ORD[i]}: ${esc(w.code)}` : `العالم ${ORD[i]} ${ui('i-lock').replace('<svg', '<svg style="width:18px;height:18px;display:inline-block;vertical-align:-3px"')}`}</span></button>`).join('')}</div>`;
  P.ask.querySelectorAll('[data-w]').forEach(b => (b.onclick = () => { unlock(); sfx.tap(); runWorld(+b.dataset.w); }));
  E.onPick(key => { const i = D.WORLDS.findIndex(w => w.item === key); if (i >= 0 && open(i)) { unlock(); sfx.tap(); runWorld(i); } else if (i >= 0) toast('زر العوالم بالترتيب: اتبع المنارة المضيئة.'); });
  if (all) {
    speak(msg || (S.finale ? 'زرتَ كل العوالم وعدتَ إلى حجمك. يمكنك زيارة أي عالم من جديد، أو خوض اختبار الرخصة.' : 'اكتشفتَ العوالم الخمسة! حان وقت العودة إلى الحجم الطبيعي.'));
    if (!S.finale) { if (!(await waitNext('العودة إلى الحجم الطبيعي')) || tok.x) return; finale(); }
    else { if (!(await waitNext('اختبار الرخصة')) || tok.x) return; quizScreen(); }
  } else speak(msg || `اضغط على المنارة المضيئة فوق الطاولة، أو اختر العالم ${ORD[nx]} من القائمة.`);
}

// ---------- التصغير والتكبير ----------
async function shrinkFx(label, to = 1000) {
  const o = $('#shrink'), x = $('#shrinkX'); o.querySelector('.sk').textContent = label; o.hidden = false;
  const steps = [1, 10, 100, 1000].filter(v => v <= to);
  for (const v of steps) { x.textContent = `×${n2a(v)}`; await new Promise(r => setTimeout(r, 420)); }
  x.textContent = label.startsWith('تصغير') ? 'أصغر ألف مرة!' : 'الحجم الطبيعي!';
  await new Promise(r => setTimeout(r, 650)); o.hidden = true;
}

// ---------- تشغيل العوالم ----------
const ACTS = {
  scan: () => E.scan(),
  light: () => { sfx.hum(); return E.lightTest(); },
  lightOff: () => E.lightOff(),
  look: () => { sfx.servo(); return E.lookDown(); },
  touch: () => { sfx.servo(); return E.touch(); },
  tanks: () => { sfx.pour(); return E.tanks(); },
  clear: () => E.clearExtras(),
  ant: () => E.ant(),
  'drop:water': () => { sfx.whoosh(); return E.drop('water'); },
  'drop:oil': () => { sfx.whoosh(); return E.drop('oil'); },
};
const act = a => (a && ACTS[a] ? ACTS[a]() : Promise.resolve());

async function runWorld(i) {
  const W = D.WORLDS[i], tok = newRun(); show('#panel'); hudUpdate(); fb(W.ic);
  const named = !!(S.cards[W.key] && S.cards[W.key].name && S.done[i]);
  header({ badge: n2a(i + 1), color: W.color, kick: `العالم ${ORD[i]} من خمسة`, title: named ? W.name : W.code });
  showCard(W);
  speak(`إلى العالم ${ORD[i]}: ${W.code}! استعد للتصغير.`);
  if (E.ok) { await E.toMacro('map'); if (tok.x) return; sfx.shrink(); await Promise.all([E.dive(W.item), shrinkFx('تصغير المركبة')]); }
  if (tok.x) return;
  E.enterWorld(W.key); sfx.thrust();
  speak(W.intro);
  if (!S.orbitTip) { S.orbitTip = true; save(); toast('اسحب على المشهد بإصبعك لتنظر حول المركبة.'); }
  if (!(await waitNext('لنستكشف')) || tok.x) return;
  for (let k = 0; k < W.steps.length; k++) {
    dots(W.steps.length, k);
    await runStep(W.steps[k], W, tok);
    if (tok.x) return;
  }
  dots(W.steps.length, W.steps.length);
  S.done[i] = true; save(); hudUpdate(); sfx.star(); mood('happy');
  await modal(`<div class="mcard">${ico(W.ic, 'big')}<h2 id="mTitle">اكتشفتَ ${esc(W.name)}!</h2><p>كان «${esc(W.code)}» هو ${esc(W.name)}. حُفظت بطاقة الاكتشاف في ألبومك.</p><div class="wcard" style="--c:${W.color}">${cardHTML(W)}</div><div class="mbtns"><button class="btn" data-m="ok">رائع! ${ui('i-next')}</button></div></div>`, { closable: false });
  if (tok.x) return;
  if (W.mission && !S.missions[W.mission]) { await runMission(W.mission); if (run && run.x) return; }
  if (S.done.every(Boolean) && !S.finale) finale(); else mapScreen();
}

async function runMission(key) {
  const M = D.MISSIONS[key], tok = newRun(); show('#panel');
  header({ badge: ui('i-ship'), color: M.color, kick: 'مهمة خاصة', title: M.title.replace('مهمة خاصة: ', '') });
  const N = M.steps.length + (M.stops ? M.stops.length : 0);
  if (key === 'sizes') {
    fb('m-gravel'); await E.enterWorld('sizes'); if (tok.x) return;
    speak(M.intro); if (!(await waitNext('انطلق إلى المحطة الأولى')) || tok.x) return;
    for (let s = 0; s < M.stops.length; s++) {
      dots(N, s); sfx.thrust(); await E.goStop(M.stops[s][0]); if (tok.x) return; sfx.land();
      speak(M.stops[s][1]);
      if (!(await waitNext(s < M.stops.length - 1 ? 'المحطة التالية' : 'إلى الأسئلة')) || tok.x) return;
    }
  } else {
    fb('i-ship'); await E.bay(M.pair[0], M.pair[1], M.pair.map(k => D.MATS[k])); if (tok.x) return;
    speak(M.intro); if (!(await waitNext('لنقارن')) || tok.x) return;
  }
  const off = M.stops ? M.stops.length : 0;
  for (let k = 0; k < M.steps.length; k++) { dots(N, off + k); await runStep(M.steps[k], null, tok); if (tok.x) return; }
  S.missions[key] = true; save(); sfx.star();
}

// ---------- أنواع المحطات ----------
async function runStep(st, W, tok) {
  P.ask.innerHTML = ''; feed(''); P.dock.hidden = true; mood('');
  if (st.t === 'event') { speak(st.say); await act(st.act); if (tok.x) return; return waitNext(); }
  if (st.say) speak(st.say);
  // نعيد الكاميرا خلف المركبة قبل المحطات التي لا تحتاج مشهدًا خاصًا
  if (W && E.ok && E.mode === 'micro' && (st.t === 'approach' || st.t === 'tool' || st.t === 'name' || (st.t === 'q' && !st.act))) E.view('chase', {}, 1000).then(() => E.orbit(true, 1.3));
  if (st.t === 'approach') return stApproach(st, W, tok);
  if (st.t === 'tool') return stTool(st, W, tok);
  if (st.t === 'predict') return stPredict(st, W, tok);
  if (st.t === 'order') return stOrder(st, tok);
  // سؤال عادي أو سؤال التسمية، وقد يسبقه حدث
  if (st.act) { await act(st.act); if (tok.x) return; }
  const els = renderOpts(st.q, st.opts);
  await attempt(st, els, st.ok, tok);
  if (tok.x) return;
  if (W) { fillCard(W, st.card); fillCard(W, st.card2); }
  if (st.t === 'name' && W) { P.title.textContent = W.name; sfx.fanfare(); mood('happy'); if (E.ok) E.ship.userData.setMood('happy'); }
  if (st.after) await act(st.after);
  if (tok.x) return;
  return waitNext();
}

function renderOpts(q, opts, { pred = false } = {}) {
  const cls = opts.every(o => !o.ic && !o.sw) || opts.some(o => (o.t + (o.s || '')).length > 26) ? 'list' : opts.length === 2 ? 'two' : '';
  P.ask.innerHTML = `<p class="q">${pred ? '<span class="pred">توقّع</span>' : ''}${esc(q)}</p><div class="opts ${cls}">${opts.map((o, j) => `<button class="opt" type="button">${o.sw ? `<span class="sw ${o.sw === 'none' ? 'none' : ''}" style="${o.sw === 'none' ? '' : `background:${o.sw}`}"></span>` : o.ic ? ico(o.ic) : `<span class="let">${LET[j]}</span>`}<span>${esc(o.t)}${o.s ? `<small>${esc(o.s)}</small>` : ''}</span></button>`).join('')}</div>`;
  return [...P.ask.querySelectorAll('.opt')];
}
function choose(els) {
  return waitFor(done => els.forEach((b, j) => (b.onclick = () => { unlock(); els.forEach(x => (x.onclick = null)); done(j); })));
}
function log(sub, first) { if (!sub || !S) return; S.log.push({ sub, first: !!first, t: Date.now() }); save(); }

// محاولتان: تلميح بعد الخطأ الأول، ثم إضاءة الإجابة ليضغط عليها التلميذ
async function attempt(st, els, ok, tok) {
  let first = true;
  for (let tries = 0; ; tries++) {
    const j = await choose(els);
    if (j === null || tok.x) return false;
    if (j === ok) {
      els[j].classList.remove('reveal'); els[j].classList.add('ok'); els.forEach((x, k) => k !== j && x.classList.add('dim'));
      sfx.ok(); vibrate(30); mood('happy'); log(st.sub, first);
      const txt = first ? `${pick(D.PRAISE)} ${st.good}` : st.good;
      feed(txt, 'good'); speak(st.good);
      return true;
    }
    first = false; els[j].classList.add('bad'); sfx.no(); vibrate([40, 40, 40]);
    setTimeout(() => { els[j].classList.remove('bad'); els[j].classList.add('dim'); }, 450);
    if (tries === 0) { feed(st.hint || 'حاول مرة أخرى.', 'bad'); speak(st.hint || 'حاول مرة أخرى.'); }
    else { els[ok].classList.add('reveal'); els.forEach((x, k) => k !== ok && x.classList.add('dim')); feed('الإجابة الصحيحة تضيء الآن. اضغط عليها.', 'info'); speak('انظر إلى الإجابة المضيئة، واضغط عليها.'); }
  }
}

async function stApproach(st, W, tok) {
  const els = renderOpts(st.q, D.APPROACH);
  const j = await choose(els); if (j === null || tok.x) return;
  const ok = j === st.ok; log(st.sub, ok);
  els[j].classList.add(ok ? 'ok' : 'pick'); els.forEach((x, k) => k !== j && x.classList.add('dim'));
  feed(j === 0 ? 'إنزال الأرجل…' : 'نفخ العوّامات…', 'info'); sfx[j === 0 ? 'servo' : 'inflate']();
  await E.approach(j === 0 ? 'land' : 'float');
  if (tok.x) return;
  if (ok) { sfx[j === 0 ? 'land' : 'splash'](); mood('happy'); feed(`${pick(D.PRAISE)} ${st.good}`, 'good'); speak(st.good); }
  else { sfx.alarm(); mood('alarm'); els[j].classList.remove('pick'); els[j].classList.add('bad'); els[st.ok].classList.remove('dim'); els[st.ok].classList.add('ok'); feed(st.bad, 'bad'); speak(st.bad); setTimeout(() => mood(''), 1600); }
  fillCard(W, st.card);
  return waitNext();
}

function dockHTML(active = false) {
  P.dock.innerHTML = D.TOOLS.map(t => `<button class="tool ${t.sealed ? 'sealed' : ''}" type="button" data-t="${t.id}" aria-label="${t.name}${t.sealed ? '، مغلق' : ''}">${ico('t-' + t.id, '')}<span>${t.name}<small>${t.sense}</small></span></button>`).join('');
  return [...P.dock.querySelectorAll('.tool')];
}
function alarmFx() { const a = $('#alarm'); a.hidden = false; sfx.alarm(); vibrate([80, 60, 80]); mood('alarm'); setTimeout(() => { a.hidden = true; mood(''); }, 1100); }

async function stTool(st, W, tok) {
  P.ask.innerHTML = `<p class="q">${esc(st.q)}</p>`;
  const els = dockHTML(true); P.dock.hidden = false;
  const ids = els.map(e => e.dataset.t), okI = ids.indexOf(st.tool);
  let first = true;
  for (let tries = 0; ; tries++) {
    const j = await choose(els); if (j === null || tok.x) return;
    const id = ids[j];
    if (j === okI) {
      els[j].classList.remove('reveal'); els[j].classList.add('ok'); els.forEach((x, k) => k !== j && x.classList.add('dim'));
      log(st.sub, first); sfx.ok(); mood('happy');
      if (st.never) { feed(st.good, 'good'); speak(st.good); }
      else { feed(`${first ? pick(D.PRAISE) + ' ' : ''}${st.good}`, 'good'); speak(st.good); }
      return waitNext();
    }
    first = false;
    if (id === 'tongue' && !st.never) { alarmFx(); feed('توقّف! المِذواق مغلق. لا نتذوق أي مادة مجهولة أبدًا.', 'warn'); speak('توقّف! المِذواق مغلق. لا نتذوق أي مادة مجهولة أبدًا.'); }
    else { sfx.no(); const h = (st.hints && st.hints[id]) || D.TOOL_HINT[id] || 'هذه الأداة لا تناسب هذه المهمة.'; feed(h, 'bad'); speak(h); }
    els[j].classList.add('bad'); setTimeout(() => { els[j].classList.remove('bad'); els[j].classList.add('dim'); }, 450);
    if (tries >= 1) { els[okI].classList.add('reveal'); els.forEach((x, k) => k !== okI && x.classList.add('dim')); setTimeout(() => { feed('الأداة الصحيحة تضيء الآن. اضغط عليها.', 'info'); }, 1300); }
  }
}

async function stPredict(st, W, tok) {
  let els = renderOpts(st.pq, st.opts, { pred: true });
  const p = await choose(els); if (p === null || tok.x) return;
  els[p].classList.add('pick'); els.forEach((x, k) => k !== p && x.classList.add('dim')); sfx.tap();
  feed('سجّلتُ توقّعك. لنشاهد ما يحدث!', 'info');
  await act(st.act); if (tok.x) return;
  speak('ماذا رأيت؟');
  els = renderOpts(st.q, st.opts);
  await attempt(st, els, st.ok, tok); if (tok.x) return;
  const extra = p === st.ok ? ' وتوقّعك كان صحيحًا!' : ' توقّعك كان مختلفًا، وهذا جيد: العالِم يتوقّع ثم يتأكد بالتجربة.';
  P.feed.textContent += extra;
  if (W) fillCard(W, st.card);
  if (st.after) await act(st.after);
  if (tok.x) return;
  return waitNext();
}

async function stOrder(st, tok) {
  const items = shuffle(st.items);
  P.ask.innerHTML = `<p class="q">${esc(st.q)}</p><div class="opts">${items.map(k => `<button class="opt" type="button" data-k="${k}">${ico('m-' + k)}<span>${D.MATS[k]}</span></button>`).join('')}</div>`;
  const els = [...P.ask.querySelectorAll('.opt')];
  let first = true;
  for (let tries = 0; ; tries++) {
    const seq = [];
    els.forEach(b => { b.classList.remove('ok', 'bad', 'dim', 'reveal'); b.querySelector('.num')?.remove(); });
    await waitFor(done => els.forEach(b => (b.onclick = () => {
      unlock(); if (seq.includes(b.dataset.k)) return;
      seq.push(b.dataset.k); sfx.click(); b.insertAdjacentHTML('beforeend', `<span class="num">${n2a(seq.length)}</span>`); b.classList.add('pick');
      if (seq.length === els.length) { els.forEach(x => (x.onclick = null)); done(true); }
    })));
    if (tok.x) return;
    const ok = seq.every((k, i) => k === st.items[i]);
    if (ok) { els.forEach(b => { b.classList.remove('pick'); b.classList.add('ok'); }); log(st.sub, first); sfx.ok(); mood('happy'); feed(`${first ? pick(D.PRAISE) + ' ' : ''}${st.good}`, 'good'); speak(st.good); return waitNext(); }
    first = false; sfx.no(); els.forEach(b => b.classList.remove('pick'));
    if (tries === 0) { feed(st.hint, 'bad'); speak(st.hint); await new Promise(r => setTimeout(r, 900)); }
    else {
      log(st.sub, false);
      els.forEach(b => { b.querySelector('.num')?.remove(); b.insertAdjacentHTML('beforeend', `<span class="num">${n2a(st.items.indexOf(b.dataset.k) + 1)}</span>`); b.classList.add('ok'); });
      feed(`الترتيب الصحيح: ${st.items.map(k => D.MATS[k]).join('، ثم ')}.`, 'info'); speak(st.good); return waitNext();
    }
  }
}

// ---------- ألبوم البطاقات ----------
function albumModal() {
  return modal(`<h2 id="mTitle">ألبوم بطاقات الاكتشاف</h2><p class="note">تمتلئ كل بطاقة وأنت تستكشف العالم.</p><div class="album">${D.WORLDS.map((w, i) => `<div class="wcard ${S && (S.done[i] || S.cards[w.key]) ? '' : 'lockd'}" style="--c:${w.color}">${cardHTML(w)}</div>`).join('')}</div><div class="mbtns"><button class="btn" data-m="ok">إغلاق</button></div>`);
}

// ---------- العودة الكبرى ----------
async function finale() {
  const tok = newRun(); show('#panel'); hudUpdate(); fb('i-ship');
  header({ badge: ui('i-ship'), color: 'var(--sun)', kick: 'نهاية الرحلة', title: 'العودة إلى الحجم الطبيعي' });
  speak(D.FINALE[0]); sfx.grow();
  await Promise.all([E.grow('sugar'), shrinkFx('تكبير المركبة')]);
  if (tok.x) return;
  const states = {}; D.WORLDS.forEach(w => (states[w.item] = { state: 'name', text: w.name, color: w.color }));
  ['flour', 'gravel'].forEach(k => (states[k] = { state: 'name', text: D.MATS[k], color: '#7b5cd6' }));
  E.beacons(states);
  P.ask.innerHTML = `<div class="opts list">${D.WORLDS.map(w => `<div class="opt" style="cursor:default">${ico(w.ic)}<span>${esc(w.code)} ← <b style="color:${w.color}">${esc(w.name)}</b></span></div>`).join('')}</div>`;
  speak(D.FINALE[1]); sfx.fanfare(); mood('happy');
  if (!(await waitNext('التالي')) || tok.x) return;
  speak(D.FINALE[2]);
  if (!(await waitNext('استلم رخصتك')) || tok.x) return;
  S.finale = true; save();
  speak(D.FINALE[3]);
  const v = await modal(`<div class="mcard">${licenseSVG()}<h2 id="mTitle">رخصة الطيار المجهري</h2><p>${esc(D.FINALE[3])}</p><div class="mbtns"><button class="btn" data-m="quiz">ابدأ اختبار الرخصة</button><button class="btn ghost" data-m="ar">${ui('i-ar')} بلّورة على طاولتي</button></div></div>`, { closable: false });
  if (v === 'ar') await openAR();
  quizScreen();
}
function licenseSVG(score) {
  const id = S ? String(S.t0).slice(-5) : '00000';
  return `<svg class="license" viewBox="0 0 400 250" direction="rtl" role="img" aria-label="رخصة الطيار المجهري باسم ${esc(S ? S.name : '')}">
  <rect x="4" y="4" width="392" height="242" rx="24" fill="#0b3b4a" stroke="#5ff2ff" stroke-width="4"/>
  <rect x="4" y="4" width="392" height="58" rx="24" fill="#13a3a6"/><rect x="4" y="40" width="392" height="22" fill="#13a3a6"/>
  <text x="372" y="44" text-anchor="start" fill="#fff" font-family="Lalezar, sans-serif" font-size="30">رخصة طيار مجهري</text>
  <circle cx="44" cy="33" r="18" fill="#ffc531" stroke="#fff" stroke-width="3"/><path d="M36 33l6 6 10-12" stroke="#0b3b4a" stroke-width="4" fill="none" stroke-linecap="round"/>
  <g transform="translate(22 82) scale(.95)">${rasadSVG().replace('<svg viewBox="0 0 120 120" aria-hidden="true">', '<svg viewBox="0 0 120 120" width="120" height="120">')}</g>
  <text x="372" y="102" text-anchor="start" fill="#a9d3dc" font-family="Baloo Bhaijaan 2, sans-serif" font-weight="700" font-size="16">اسم الطيار</text>
  <text x="372" y="136" text-anchor="start" fill="#fff" font-family="Baloo Bhaijaan 2, sans-serif" font-weight="800" font-size="30">${esc(S ? S.name : '').slice(0, 20)}</text>
  <text x="372" y="166" text-anchor="start" fill="#a9d3dc" font-family="Baloo Bhaijaan 2, sans-serif" font-weight="700" font-size="16">رقم الرخصة: ${n2a(id)}${score != null ? ` · الاختبار ${n2a(score)} من ٨` : ''}</text>
  ${D.WORLDS.map((w, i) => `<g transform="translate(${336 - i * 46} 180)"><circle cx="18" cy="22" r="19" fill="${w.color}" stroke="#fff" stroke-width="3"/><text x="18" y="30" text-anchor="middle" fill="#fff" font-family="Lalezar, sans-serif" font-size="20">${n2a(i + 1)}</text></g>`).join('')}
  </svg>`;
}

// ---------- اختبار الرخصة ----------
function quizScreen() {
  leaveRun(); show('#sQuiz'); E.toMacro('title'); fb(null);
  const Q = shuffle(D.QUIZ).map(q => { const order = shuffle((q.opts || q.mats).map((_, k) => k)); return { ...q, order, correct: order.indexOf(0) }; });
  const ans = []; const box = $('#sQuiz');
  const render = k => {
    const q = Q[k];
    box.innerHTML = `<div class="wrap"><div class="shead"><h1>اختبار رخصة الطيران</h1><button class="btn ghost sm" id="qBack" type="button">${ui('i-map')} الخريطة</button></div>
    <div class="qcard"><ol class="qprog">${Q.map((_, j) => `<li class="${j < k ? (ans[j] ? 'ok' : 'no') : j === k ? 'cur' : ''}"></li>`).join('')}</ol>
    <p class="qnum">السؤال ${n2a(k + 1)} من ${n2a(Q.length)}</p>
    <div class="talkq"><p class="qtext" style="flex:1">${esc(q.q)}</p><button class="ib sm" id="qSay" type="button" aria-label="اقرأ السؤال">${ui('i-replay')}</button></div>
    <div class="opts ${q.mats ? '' : 'list'}">${q.order.map((o, j) => q.mats ? `<button class="opt" type="button">${ico('m-' + q.mats[o])}<span>${D.MATS[q.mats[o]]}</span></button>` : `<button class="opt" type="button"><span class="let">${LET[j]}</span><span>${esc(q.opts[o])}</span></button>`).join('')}</div>
    <div class="feed" id="qFeed"></div><div class="pfoot"><span class="sp"></span><button class="btn" id="qNext" type="button" hidden>${k === Q.length - 1 ? 'اعرض نتيجتي' : 'السؤال التالي'} ${ui('i-next')}</button></div></div></div>`;
    box.scrollTop = 0;
    $('#qBack').onclick = () => { sfx.tap(); mapScreen(); };
    const read = () => say(`${q.q} ${q.order.map((o, j) => `${LET[j]}: ${q.mats ? D.MATS[q.mats[o]] : q.opts[o]}`).join('. ')}`, { force: true });
    $('#qSay').onclick = () => { unlock(); read(); };
    if (prefs.voice) read();
    const els = [...box.querySelectorAll('.opt')];
    els.forEach((b, j) => (b.onclick = () => {
      unlock(); if (ans.length > k) return;
      const ok = j === q.correct; ans.push(ok);
      b.classList.add(ok ? 'ok' : 'bad'); els.forEach(x => x !== b && x.classList.add('dim'));
      ok ? sfx.ok() : sfx.no();
      const f = $('#qFeed'); f.className = 'feed ' + (ok ? 'good' : 'bad'); f.textContent = ok ? `${pick(D.PRAISE)} إجابة صحيحة.` : 'إجابة غير صحيحة. ستعرف ما تراجعه في النهاية.';
      const n = $('#qNext'); n.hidden = false; n.focus({ preventScroll: true });
      n.onclick = () => { sfx.tap(); stopSay(); k + 1 < Q.length ? render(k + 1) : results(Q, ans); };
    }));
  };
  render(0);
}
function mastery() {
  const r = {}; for (let k = 1; k <= 8; k++) r[k] = { ok: 0, n: 0 };
  S.log.forEach(l => { if (r[l.sub]) { r[l.sub].n++; if (l.first) r[l.sub].ok++; } });
  const q = S.quiz[S.quiz.length - 1];
  if (q) q.items.forEach(([sub, ok]) => { r[sub].n++; if (ok) r[sub].ok++; });
  return r;
}
const barCol = p => (p >= 0.66 ? 'var(--green)' : p >= 0.34 ? '#d9820f' : 'var(--coral)');
function subsHTML(r) {
  return `<div class="subs">${Object.keys(D.SUBS).map(k => { const { ok, n } = r[k], p = n ? ok / n : 0; return `<div class="sub"><span>${D.SUBS[k]}</span><span class="bar"><i style="width:${n ? Math.max(6, p * 100) : 0}%;background:${barCol(p)}"></i></span><em>${n ? `${n2a(ok)} من ${n2a(n)}` : '—'}</em></div>`; }).join('')}</div>`;
}
function results(Q, ans) {
  const score = ans.filter(Boolean).length, tier = D.TIERS.find(t => score >= t.min);
  const wrongWorlds = [...new Set(Q.filter((q, j) => !ans[j]).map(q => q.world))];
  S.quiz.push({ at: Date.now(), score, items: Q.map((q, j) => [q.sub, ans[j]]) }); save();
  const r = mastery(); saveRecord(score, tier, r);
  sfx[score >= 7 ? 'fanfare' : score >= 4 ? 'star' : 'tap']();
  const box = $('#sQuiz');
  box.innerHTML = `<div class="wrap"><div class="shead"><h1>نتيجتك يا كابتن ${esc(S.name)}</h1></div>
  <div class="qcard"><div class="score"><div class="big">${n2a(score)} <small>من</small> ٨</div><div><p class="note">العوالم المكتشفة: ${n2a(doneCount())} من ٥</p></div></div>
  <div class="tier ${tier.tone}"><h2>${tier.title}</h2><p>${esc(tier.msg)}</p></div>
  <p><b>${esc(tier.next)}</b></p>
  ${tier.tone !== 'top' && wrongWorlds.length ? `<h3 style="margin:14px 0 4px;color:var(--deep)">عُد إلى هذه العوالم:</h3><div class="review">${wrongWorlds.map(i => `<button class="btn ghost" type="button" data-rw="${i}">${ico(D.WORLDS[i].ic, '')} عالم ${D.WORLDS[i].name}</button>`).join('')}</div>` : ''}
  <h3 style="margin:18px 0 4px;color:var(--deep)">مهاراتي (من الرحلة والاختبار)</h3>${subsHTML(r)}
  ${tier.tone === 'top' ? licenseSVG(score) : ''}
  <div class="mbtns">${tier.tone === 'low' ? `<button class="btn" id="rRestart" type="button">أعد الرحلة مع المعلم</button>` : ''}<button class="btn ${tier.tone === 'low' ? 'ghost' : ''}" id="rAgain" type="button">أعد الاختبار</button><button class="btn ghost" id="rMap" type="button">${ui('i-map')} الخريطة</button>${inFrame ? '' : `<button class="btn ghost" id="rCert" type="button">نزّل رخصتي</button>`}</div></div></div>`;
  box.scrollTop = 0;
  say(`${tier.title} ${tier.msg}`);
  box.querySelectorAll('[data-rw]').forEach(b => (b.onclick = () => { sfx.tap(); runWorld(+b.dataset.rw); }));
  $('#rAgain').onclick = () => { sfx.tap(); quizScreen(); };
  $('#rMap').onclick = () => { sfx.tap(); mapScreen(); };
  const rr = $('#rRestart'); if (rr) rr.onclick = () => { sfx.tap(); const keep = { log: S.log, quiz: S.quiz, t0: S.t0, story: true }; S = { ...fresh(S.name), ...keep }; save(); mapScreen('رحلة جديدة! ابدأ بالعالم الأول، وركّز على بطاقة الاكتشاف.'); };
  const rc = $('#rCert'); if (rc) rc.onclick = () => downloadLicense(score);
}
function saveRecord(score, tier, r) {
  const recs = store.get(RKEY) || [];
  const rec = { id: S.t0, name: S.name, at: Date.now(), worlds: doneCount(), score, tier: tier.tone, subs: r, mins: Math.max(1, Math.round((Date.now() - S.t0) / 60000)), tries: S.quiz.length };
  const k = recs.findIndex(x => x.id === rec.id); if (k >= 0) recs[k] = rec; else recs.push(rec);
  store.set(RKEY, recs);
}
function downloadLicense(score) {
  const svg = licenseSVG(score).replace('<svg class="license"', '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750"');
  const img = new Image(), c = document.createElement('canvas'); c.width = 1200; c.height = 750;
  img.onload = () => {
    c.getContext('2d').drawImage(img, 0, 0, 1200, 750);
    c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `رخصة-${S.name}.png`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

// ---------- لوحة المعلم ----------
function qrSVG(text) {
  try { const q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { return ''; }
}
function teacherScreen() {
  leaveRun(); show('#sTeach'); E.toMacro('title');
  const recs = (store.get(RKEY) || []).sort((a, b) => b.at - a.at);
  const N = recs.length, avg = N ? recs.reduce((s, r) => s + r.score, 0) / N : 0, ready = recs.filter(r => r.tier === 'top').length;
  const cls = {}; for (let k = 1; k <= 8; k++) { let ok = 0, n = 0; recs.forEach(r => { const s = r.subs && r.subs[k]; if (s && s.n) { n++; if (s.ok / s.n >= 0.66) ok++; } }); cls[k] = { ok, n }; }
  const tierName = { top: 'جاهز للمسار الثاني', mid: 'يراجع عوالم محددة', low: 'يعيد الرحلة مع المعلم' };
  $('#sTeach').innerHTML = `<div class="wrap wide"><div class="shead"><h1>لوحة المعلم: بحجم حبة رمل</h1><button class="btn ghost sm" id="tBack" type="button">رجوع</button></div>
  <p class="note">النتائج محفوظة في هذا الجهاز فقط. إذا استخدم التلاميذ أجهزة مختلفة، فافتح هذه اللوحة في كل جهاز، أو اطلب من كل تلميذ أن يُريك شاشة نتيجته.</p>
  <div class="kpi"><div><b>${n2a(N)}</b><span>تلميذ أنهى اختبار الرخصة</span></div><div><b>${N ? `${n2a(avg.toFixed(1))} <small>من ٨</small>` : '—'}</b><span>متوسط درجة الاختبار</span></div><div><b>${n2a(ready)}</b><span>جاهز للمسار الثاني <span style="white-space:nowrap">(٧–٨)</span></span></div><div><b>${n2a(N - ready)}</b><span>يحتاج مراجعة</span></div></div>
  <div class="tgrid"><div class="tbox"><h3>إتقان الصف لكل مهارة فرعية</h3><p class="note">عدد التلاميذ الذين أجابوا عن ثلثي أسئلة المهارة على الأقل صحيحًا من أول محاولة.</p>${subsHTML(cls)}</div>
  <div class="tbox"><h3>رابط الرحلة للتلاميذ</h3><p class="note">اعرض الرمز على السبورة ليمسحه التلاميذ بأجهزتهم اللوحية، فتفتح الرحلة ووضع الواقع المعزز.</p><div class="qr">${qrSVG(D.FULL_URL)}<code>${esc(D.FULL_URL)}</code></div>
  <h3 style="margin-top:14px">كيف تجري الحصة؟</h3><ul class="help"><li><b>الإقلاع (٣ دقائق):</b> اعرض المقدمة على السبورة، واقرأ قانون الطيار المجهري مع التلاميذ.</li><li><b>العوالم الخمسة (٢٠–٢٥ دقيقة):</b> يطير كل تلميذ بجهازه. في كل عالم يختار الأداة المناسبة، ويتوقّع ثم يشاهد، ويملأ بطاقة الاكتشاف.</li><li><b>المهمات الخاصة:</b> وادي الأحجام وحجرتا المقارنة تبني مهارات حجم الحبيبات والتشابه والاختلاف.</li><li><b>العودة واختبار الرخصة (٥ دقائق):</b> ثمانية أسئلة، سؤال لكل مهارة فرعية، ثم توجيه تلقائي.</li></ul>
  <p class="note">تُسجَّل الإجابة الأولى في كل محطة، والتلميح يأتي بعد الخطأ الأول، ثم تضيء الإجابة الصحيحة بعد الخطأ الثاني.</p></div></div>
  ${N ? `<div class="scroll"><table class="t"><thead><tr><th>التلميذ</th><th>التاريخ</th><th>العوالم</th><th>الاختبار</th><th>التوجيه</th><th>المهارات الفرعية</th><th>الدقائق</th></tr></thead><tbody>
  ${recs.map(r => `<tr><td><b>${esc(r.name)}</b></td><td class="nw">${new Date(r.at).toLocaleDateString('ar-BH')}</td><td class="nw">${n2a(r.worlds)} من ٥</td><td class="nw"><b>${n2a(r.score)}</b> من ٨<br><small>المحاولة ${n2a(r.tries)}</small></td><td>${tierName[r.tier] || ''}</td>
  <td><div class="chips">${Object.keys(D.SUB_SHORT).map(k => { const s = r.subs && r.subs[k]; const c = !s || !s.n ? 'na' : s.ok / s.n >= 0.66 ? '' : 'no'; return `<span class="chip ${c}" title="${D.SUBS[k]}">${D.SUB_SHORT[k]}</span>`; }).join('')}</div></td><td>${n2a(r.mins)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="tbox"><p>لا توجد نتائج بعد. تظهر نتيجة كل تلميذ هنا بعد أن ينهي اختبار الرخصة على هذا الجهاز.</p></div>`}
  <div class="mbtns" style="justify-content:flex-start">${N ? `<button class="btn teal" id="tCopy" type="button">انسخ النتائج</button>${inFrame ? '' : `<button class="btn ghost" id="tCsv" type="button">نزّل ملف CSV</button>`}<button class="btn ghost" id="tClear" type="button">احذف النتائج</button>` : ''}</div></div>`;
  $('#tBack').onclick = () => { sfx.tap(); history.replaceState(null, '', location.pathname + location.search); titleScreen(); };
  const csv = () => '﻿' + [['التلميذ', 'التاريخ', 'العوالم من 5', 'الاختبار من 8', 'التوجيه', ...Object.values(D.SUB_SHORT), 'الدقائق'].join(','),
    ...recs.map(r => [r.name, new Date(r.at).toLocaleDateString('en-GB'), r.worlds, r.score, tierName[r.tier], ...Object.keys(D.SUBS).map(k => { const s = r.subs[k]; return s && s.n ? `${s.ok}/${s.n}` : '-'; }), r.mins].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
  const c = $('#tCopy'); if (c) c.onclick = async () => { try { await navigator.clipboard.writeText(csv().slice(1).replace(/,/g, '\t')); toast('نُسخت النتائج. الصقها في Excel أو Word.'); } catch (e) { toast('تعذّر النسخ في هذا المتصفح.'); } };
  const d = $('#tCsv'); if (d) d.onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv()], { type: 'text/csv;charset=utf-8' })); a.download = 'نتائج-بحجم-حبة-رمل.csv'; document.body.appendChild(a); a.click(); a.remove(); };
  const x = $('#tClear'); if (x) x.onclick = async () => { const v = await modal(`<h2 id="mTitle">حذف كل النتائج؟</h2><p>ستُحذف نتائج ${n2a(N)} تلميذ من هذا الجهاز، ولا يمكن استرجاعها.</p><div class="mbtns"><button class="btn" data-m="y">احذف</button><button class="btn ghost" data-m="n">إلغاء</button></div>`); if (v === 'y') { store.set(RKEY, []); teacherScreen(); } };
}

// ---------- الواقع المعزز ----------
async function openAR() {
  const m = await import('./ar.js');
  return m.openAR({ inFrame, url: D.FULL_URL, qr: qrSVG(D.FULL_URL), modal, speak: t => say(t, { force: true }), ico });
}

// ---------- البدء ----------
function route() {
  const h = location.hash.replace('#', '');
  if (h === 'teacher') teacherScreen();
  else if (h === 'quiz' && S) quizScreen();
  else titleScreen();
}
addEventListener('hashchange', route);
route();
// أداة فحص للمطوّر (لا تؤثر في الرحلة)
window.__mc = { E, data: D, get S() { return S; }, lic: licenseSVG, dl: downloadLicense };
