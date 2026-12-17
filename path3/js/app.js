// سير نشاط «آلة فكّ الخلطة»: العاصفة، وشارع السوق، والدكاكين الخمسة، والآلة الكبرى، والبراءة، ورسائل الحمام الزاجل، وخلطة من بيتي، ولوحة المعلم
'use strict';
(function () {
  const P3 = window.P3, D = P3.D, A = P3.A, Art = P3.Art, SC = P3.Scenes, MAT = P3.MAT;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const n2a = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const TEST = /[?&]test\b/.test(location.search);
  const PREVIEW = !!window.P3_PREVIEW;
  const FULL_URL = 'https://ayman2004aa12-cpu.github.io/diagnostic-test-mixtures/path3/';
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* التخزين غير متاح */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* */ } },
  };
  const PKEY = 'p3-progress', RKEY = 'p3-records';
  const SHOP = (id) => D.SHOPS.find((s) => s.id === id);
  const TN = (t) => D.TOOLS[t].name;
  const MN = (k) => D.MATS[k].name;
  const HOWTO = {
    hand: 'اضغط على كل قطعة تريد إخراجها، فيلتقطها الملقط ويضعها في الطاسة. وإن أخطأت فاضغطها في الطاسة لتعود.',
    sieve: 'اسحب الغربال يمينًا ويسارًا بسرعة لتهزّه، أو اضغط «ساعدني». راقب: ما الذي يمرّ من الثقوب، وما الذي يبقى فوقها؟',
    magnet: 'اسحب المغناطيس فوق الخلطة ببطء، ثم انقله فوق الجرّة ليُفلت ما علق به.',
    filter: 'اسحب إصبعك نحو القمع لتميل الجرّة، واسكب ببطء حتى لا يفيض القمع.',
    evap: 'اسحب الشمس في السماء من الشرق إلى الغرب، فيمرّ يوم كامل. كم يومًا يحتاج الماء ليتبخّر؟',
  };
  const PAIR = { grain: 'الحصى الصغيرة عن العدس', potter: 'الحصى عن الرمل', smith: 'برادة الحديد عن الرمل', water: 'الرمل والطين عن الماء', salt: 'الملح عن ماء البحر' };
  const AUTO_LABEL = { sieve: 'ساعدني: هزّ الغربال', filter: 'ساعدني: اسكب ببطء', evap: 'ساعدني: حرّك الشمس' };

  // ———— الحالة ————
  let S = null;
  function fresh(name) {
    return { name, t0: Date.now(), lit: {}, shops: {}, machine: { runs: 0, ok: false, slots: [null, null, null, null], name: '' }, letters: [], home: null, stormSeen: false, squareSeen: false, phase: 'souq' };
  }
  function save() { if (S) store.set(PKEY, S); }
  const shopRec = (id) => S.shops[id] || (S.shops[id] = { tools: [], preds: [], reasonTries: 0, reasonFirst: null, done: false });

  // ———— الحمامة النحاسية «زاجل» ————
  function pigeonSVG() {
    return `<svg class="pg" viewBox="0 0 110 100"><g class="pgBody">
      <ellipse cx="56" cy="94" rx="30" ry="4" fill="rgba(0,0,0,.25)"/>
      <path d="M78 58l26-10-6 14 8 6-26 2z" fill="url(#gBrass2)" stroke="#6b4310" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="54" cy="58" rx="30" ry="24" fill="url(#gBrass)" stroke="#6b4310" stroke-width="2.4"/>
      <path d="M44 80l-3 10M60 80l2 10M38 90h8M58 90h8" stroke="#a35a1c" stroke-width="3" stroke-linecap="round"/>
      <g class="key"><path d="M80 40h10M90 34v12M94 34v12" stroke="#8a5a16" stroke-width="3.4" stroke-linecap="round"/></g>
      <circle cx="36" cy="34" r="17" fill="url(#gBrass)" stroke="#6b4310" stroke-width="2.4"/>
      <path d="M22 30l-12 5 12 3z" fill="#f08a2a" stroke="#8a3d0c" stroke-width="1.6" stroke-linejoin="round"/>
      <path class="beakT" d="M24 36l-12 0 12 4z" fill="#d9741a" stroke="#8a3d0c" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="34" cy="30" r="6" fill="#fff" stroke="#6b4310" stroke-width="1.6"/><circle cx="33" cy="30" r="3" fill="#1b1424"/><circle cx="32" cy="29" r="1" fill="#fff"/>
      <rect class="lid" x="27" y="23" width="14" height="14" rx="7" fill="#d9a640"/>
      <circle cx="44" cy="44" r="3" fill="#ff7aa2" opacity=".6"/>
      <g class="wing"><path d="M44 50c10-10 34-10 40 4-8 14-30 16-40-4z" fill="#e8c06a" stroke="#6b4310" stroke-width="2.2"/>
      <g class="gear"><circle cx="56" cy="50" r="7" fill="#b07a24" stroke="#6b4310" stroke-width="1.6"/>${[0, 1, 2, 3, 4, 5].map((k) => `<rect x="54.5" y="40" width="3" height="5" fill="#6b4310" transform="rotate(${k * 60} 56 50)"/>`).join('')}<circle cx="56" cy="50" r="2.4" fill="#ffe7a1"/></g>
      <path d="M66 56c6 0 10 2 14 4M64 62c6 0 10 1 13 2" stroke="#6b4310" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>
    </g></svg>`;
  }
  function mood(cls, ms = 1400) { const el = $('#pigeon'); el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); }

  // ———— فقاعة الحديث (كتابة متتابعة + نطق) ————
  let typeT = 0, avT = 0, sayTok = 0, lastSay = '';
  function say(html, o = {}) {
    const b = $('#bubble'); clearInterval(typeT); clearInterval(avT);
    b.classList.toggle('matTalk', !!o.mat);
    const who = o.who ? `<span class="spk">${esc(o.who)}</span>` : '';
    b.innerHTML = who + html; lastSay = b.textContent;
    const pg = $('#pigeon'), av = $('#merchAv'); pg.hidden = !!o.char; av.hidden = !o.char;
    const tok = ++sayTok;
    if (o.char) {
      let k = 0, talk = !TEST; const t0 = performance.now();
      const fr = () => P3.Chars.avatar(av, o.char, o.cmood || 'hope', (performance.now() - t0) / 1000, 84, talk ? 1 + (k++ % 2) * (k % 3 ? 1 : 0) : 0);
      fr(); if (talk) { avT = setInterval(fr, 130); setTimeout(() => { if (tok !== sayTok) return; clearInterval(avT); talk = false; fr(); }, Math.min(9000, 500 + lastSay.length * 24)); }
    }
    if (!o.mat && !o.who) pg.classList.add('talk');
    const nodes = []; const walk = (n) => { for (const ch of n.childNodes) { if (ch.nodeType === 3) { nodes.push([ch, ch.textContent]); ch.textContent = ''; } else walk(ch); } };
    if (!TEST && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      walk(b); let ni = 0, ci = 0;
      const step = () => { for (let k = 0; k < 3 && ni < nodes.length; k++) { const [n, t] = nodes[ni]; ci++; n.textContent = t.slice(0, ci); if (ci >= t.length) { ni++; ci = 0; } } if (ni >= nodes.length) { clearInterval(typeT); pg.classList.remove('talk'); } };
      typeT = setInterval(step, 22);
      b.onclick = () => { clearInterval(typeT); nodes.forEach(([n, t]) => (n.textContent = t)); pg.classList.remove('talk'); };
    } else pg.classList.remove('talk');
    $('#speakBtn').hidden = !A.canSpeak();
    if (o.speak !== false) A.speak(lastSay);
  }
  $('#speakBtn').onclick = () => { A.prefs.voice = true; A.speak(lastSay); };

  // ———— أدوات صغيرة ————
  function task(html) { const t = $('#task'); t.innerHTML = html; t.scrollTop = 0; $('#panel').scrollTop = 0; return t; }
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2600); }
  function confetti(n = 70) {
    if (TEST) return; const cols = ['#ffe14d', '#5ce1ff', '#ff5fa2', '#7cff6b', '#ffa43a', '#b28cff', '#ffb547'];
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i'); d.className = 'cf'; const x = Math.random() * 100;
      d.style.cssText = `left:${x}vw;background:${cols[i % cols.length]};animation-duration:${1.6 + Math.random() * 1.6}s;animation-delay:${Math.random() * 0.4}s;--dx:${(Math.random() - 0.5) * 200}px;--r:${Math.random() * 900}deg;width:${6 + Math.random() * 8}px;height:${8 + Math.random() * 10}px`;
      document.body.appendChild(d); setTimeout(() => d.remove(), 3800);
    }
  }
  function lanterns(pop) {
    $('#lanterns').innerHTML = D.SHOPS.map((s) => `<svg class="lan ${S && S.lit[s.id] ? 'lit' : ''} ${pop === s.id ? 'pop' : ''}" viewBox="0 0 40 60" aria-label="${esc(s.name)}${S && S.lit[s.id] ? ' (مضاء)' : ''}"><use href="#i-lantern"/></svg>`).join('');
  }
  function show(id) { $$('.scr').forEach((s) => s.classList.toggle('on', s.id === id)); $('#homeBtn').hidden = !(S && S.stormSeen && id !== 'scrTitle' && id !== 'scrTeacher'); }
  function modal(html) {
    return new Promise((res) => {
      const m = $('#modal'); $('#mBox').innerHTML = html; m.hidden = false;
      const prev = document.activeElement; const first = $('#mBox input') || $('#mBox button'); first && first.focus();
      const close = (v) => { m.hidden = true; document.removeEventListener('keydown', key); prev && prev.focus && prev.focus(); res(v); };
      const key = (e) => { if (e.key === 'Escape') close('n'); if (e.key === 'Enter' && $('#mBox input')) close('y'); };
      document.addEventListener('keydown', key);
      $$('#mBox [data-m]').forEach((b) => (b.onclick = () => close(b.dataset.m)));
    });
  }
  const toolBtn = (t, extra = '') => `<button class="tool ${extra}" type="button" data-t="${t}"><svg aria-hidden="true"><use href="#t-${t}"/></svg><b>${TN(t)}</b><small>يفصل حسب ${D.TOOLS[t].uses}</small></button>`;

  // ———— المسرح ————
  const stage = new P3.Stage($('#stage'));
  let progT = 0, motionOn = null;
  function hud(html) { $('#hud').innerHTML = html || ''; }
  function cap(text) { const c = $('#cap'); if (!text) { c.classList.remove('on'); return; } c.textContent = text; c.classList.add('on'); }
  function stopStation() { clearInterval(progT); hud(''); A.sfx.hum(false); if (motionOn) { window.removeEventListener('devicemotion', motionOn); motionOn = null; } }
  function play(cine) { show('scrPlay'); $('#scrPlay').classList.toggle('cine', !!cine); }

  // ════════ ١) العاصفة ════════
  function storm() {
    play(true); stopStation(); A.music(true);
    hud(`<span></span><button class="btn ghost" id="skip" type="button">تخطَّ<svg><use href="#i-next"/></svg></button>`);
    const end = () => { if (end.done) return; end.done = true; cap(''); hud(''); A.sfx.wind(0); S.stormSeen = true; save(); souq(true); };
    $('#skip').onclick = end;
    stage.set(SC.storm(stage, { name: S.name, caption: cap, done: end }));
  }

  // ════════ ٢) شارع السوق ════════
  let souqSc = null;
  function souq(first) {
    play(false); stopStation(); A.music(true); S.phase = 'souq'; save(); lanterns();
    const lit = Object.keys(S.lit).length, open = lit >= 5;
    const next = D.SHOPS.find((s) => !S.lit[s.id]);
    souqSc = SC.souq(stage, { lit: S.lit, squareOpen: open, machineDone: S.machine.ok, pulse: open ? (S.machine.ok ? null : 'square') : null, onPick: pickDoor });
    if (lit === 0) souqSc.hand = 'grain';
    stage.set(souqSc);
    if (first) say(`أهلًا يا ${esc(S.name)}! أنا «زاجل»، حمامتك النحاسية، صنعتَني في ورشتك. أطفأت العاصفة فوانيس الدكاكين الخمسة. كلما فككتَ خلطة دكّان أضاء فانوسه من جديد. اختر دكّانًا وابدأ!`);
    else if (open && !S.machine.ok) { say('أُضيئت الفوانيس الخمسة! التجّار ينتظرونك في <b>ساحة السوق</b>: هناك برميل الخلطة الكبرى، ولا تفكّه إلا آلة تصمّمها أنت.'); mood('hop'); }
    else if (S.machine.ok) say('السوق كلّه مضاء بفضلك! تستطيع أن تزور أي دكّان مرة أخرى، أو تكمل رحلتك.');
    else say(`أُضيء ${n2a(lit)} من ٥ فوانيس. اختر دكّانًا آخر${next ? '، مثل «' + next.name + '»' : ''}.`);
    task(`<h3>شارع السوق</h3><p class="hint">اضغط باب أي دكّان في الصورة، أو اختر من هنا:</p>
      <div class="stack">${D.SHOPS.map((s) => `<button class="btn ${S.lit[s.id] ? 'ghost' : 'gold'} wide shopBtn" type="button" data-s="${s.id}">${S.lit[s.id] ? '<svg><use href="#i-check"/></svg>' : ''}${esc(s.name)} <small>· ${esc(s.who)}</small></button>`).join('')}
      <button class="btn ${open ? 'teal' : 'ghost'} wide" type="button" id="toSquare" ${open ? '' : 'disabled'}><svg><use href="#i-lever"/></svg>ساحة السوق: الخلطة الكبرى</button>
      ${S.machine.ok ? `<button class="btn gold wide" type="button" id="toNext">${S.letters.length >= 5 ? 'نتيجتي' : 'أكمل: رسائل الحمام الزاجل'}</button>` : ''}</div>`);
    $$('.shopBtn').forEach((b) => (b.onclick = () => pickDoor(b.dataset.s)));
    $('#toSquare').onclick = () => pickDoor('square');
    if ($('#toNext')) $('#toNext').onclick = () => (S.letters.length >= 5 ? results() : letters());
  }
  function pickDoor(id) {
    A.ac(); A.sfx.tap();
    if (id === 'square') { if (Object.keys(S.lit).length >= 5) square(); else { say('بوابة الساحة مقفلة بسلسلة. أضئ الفوانيس الخمسة أولًا!'); mood('sad'); A.sfx.no(); } return; }
    openShop(id);
  }
  let resizeT = 0;
  window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { if (stage.scene === souqSc && souqSc && SC.souqMode(stage) !== souqSc.mode) souq(false); }, 250); });

  // ════════ ٣) الدكّان ════════
  function openShop(id) {
    const shop = SHOP(id); const rec = shopRec(id); stopStation(); S.phase = 'shop:' + id; save();
    stage.set(SC.showcase(stage, shop, { mood: rec.done ? 'happy' : 'sad' }));
    say(esc(shop.story), { who: shop.who, char: shop.id, cmood: rec.done ? 'happy' : 'sad' });
    task(`<h3>${esc(shop.name)}</h3><p>${rec.done ? 'فككتَ هذه الخلطة من قبل. تستطيع أن تجرّب أدوات أخرى لترى ماذا يحدث.' : 'في الجرّة خلطة العاصفة. قبل أن تختار الأداة، افحص كل مكوّن في المختبر.'}</p>
      <button class="btn gold big wide" type="button" id="toCards">افحص المكوّنات في المختبر</button>
      <button class="btn ghost wide" type="button" id="toStreet"><svg><use href="#i-back"/></svg>عُد إلى الشارع</button>`);
    $('#toCards').onclick = () => { A.sfx.tap(); lab(shop); };
    $('#toStreet').onclick = () => { A.sfx.tap(); souq(false); };
  }
  const mixKeys = (shop) => shop.mix.map((m) => m[0]).concat(shop.brine ? ['salt'] : []);
  function propsHTML(k) {
    const m = D.MATS[k];
    return `<div class="props"><span><i>الحجم</i><em>${esc(m.size)}</em></span><span><i>المغناطيس</i><em class="${m.mag ? 'yes' : ''}">${m.mag ? 'ينجذب' : 'لا ينجذب'}</em></span><span><i>في الماء</i><em class="${m.sol === 'يذوب' ? 'yes' : ''}">${k === 'water' ? 'سائل' : esc(m.sol)}</em></span></div>`;
  }
  // مختبر الفحص: يكتشف الطفل بنفسه خصائص كل مكوّن، والخاصية التي تختلف فيها المكوّنات
  function lab(shop) {
    const keys = mixKeys(shop); const rec = shopRec(shop.id); rec.lab = rec.lab || {}; stopStation();
    const T = P3.Lab.TESTS; let busy = false;
    const sc = P3.Lab.create(stage, keys, { used: rec.lab, onTap: (k) => say(esc(D.MATS[k].say), { mat: true, who: MN(k) }) }); stage.set(sc);
    const doneN = () => T.filter((x) => rec.lab[x.id] != null).length;
    if (!doneN()) say(`أعطاك ${esc(P3.Chars.NAMES[shop.id])} عيّنة نقية من كل مكوّن. افحصها بأدوات المختبر الأربع، وابحث: <b>في أي خاصية تختلف المكوّنات؟</b>`);
    else say('هذه نتائج فحوصك. تستطيع أن تعيد أي فحص، أو تذهب إلى جدار الأدوات.');
    function render() {
      const d = doneN();
      task(`<h3>مختبر الفحص</h3><p class="hint">اضغط فحصًا ليجرّبه المختبر على العيّنات كلها. واضغط أي كأس لتسمع المادة تتحدّث.</p>
        <div class="labBtns">${T.map((x) => `<button class="labBtn ${rec.lab[x.id] != null ? 'done' : ''}" type="button" data-x="${x.id}"><svg aria-hidden="true"><use href="#l-${x.id}"/></svg><b>${x.name}</b>${rec.lab[x.id] != null ? '<i><svg><use href="#i-check"/></svg></i>' : ''}</button>`).join('')}</div>
        <div class="labTblW"><table class="labTbl"><thead><tr><th scope="col">الفحص</th>${keys.map((k) => `<th scope="col">${esc(MN(k))}</th>`).join('')}</tr></thead>
        <tbody>${T.map((x) => `<tr class="${rec.lab[x.id] ? 'diff' : rec.lab[x.id] === false ? 'same' : ''}"><th scope="row">${x.row}${rec.lab[x.id] ? '<em>تختلف هنا</em>' : ''}</th>${keys.map((k) => `<td>${rec.lab[x.id] != null ? esc(P3.Lab.result(x.id, k).txt) : '<span class="q">؟</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
        <button class="btn gold big wide" type="button" id="toTools" ${d < T.length ? 'disabled' : ''}>إلى جدار الأدوات</button>
        <p class="hint" id="labHint">${d < T.length ? `جرّب الفحوص كلها: ${n2a(d)} من ${n2a(T.length)}.` : 'الصفّ المضيء يدلّك على الخاصية التي تختلف فيها المكوّنات.'}</p>`);
      $$('.labBtn').forEach((b) => (b.onclick = async () => {
        if (busy) return; busy = true; A.ac(); A.sfx.tap(); $$('.labBtn').forEach((x) => (x.disabled = true));
        const x = T.find((q) => q.id === b.dataset.x); say(`فحص ${x.name}: ${x.ask}`, { speak: false });
        const r = await sc.run(x.id); rec.lab[x.id] = r.diff; save(); busy = false;
        const list = keys.map((k, i) => `${esc(MN(k))}: ${esc(r.rows[i].txt)}`).join('، ');
        if (r.diff) { A.sfx.ok(); mood('hop'); say(`<b>وجدتَ اختلافًا في «${x.row}»!</b> ${list}. الخاصية التي تختلف فيها المكوّنات تساعدنا على فصلها.`); }
        else { mood('sad', 900); say(`لا اختلاف في «${x.row}»: ${list}. هذه الخاصية وحدها لن تفصل هذه الخلطة.`); }
        if (doneN() === T.length && !rec.labDone) { rec.labDone = true; save(); const rows = T.filter((q) => rec.lab[q.id]).map((q) => '«' + q.row + '»').join(' و'); setTimeout(() => { if (stage.scene === sc) { say(`اكتملت الفحوص! تختلف المكوّنات في ${rows}. والآن إلى جدار الأدوات: اختر الأداة التي تفصل حسب الخاصية المناسبة.`); confetti(30); } }, 2600); }
        render(); if (doneN() === T.length) reveal('#toTools');
      }));
      $('#toTools').onclick = () => { A.sfx.tap(); tools(shop); };
    }
    render();
  }
  function tools(shop) {
    const rec = shopRec(shop.id); stage.set(SC.showcase(stage, shop, { mood: rec.done ? 'happy' : 'hope' }));
    say('أيّ أداة تفكّ هذه الخلطة؟ فكّر: ما الخاصية التي تختلف فيها المكوّنات؟ الحجم؟ الانجذاب للمغناطيس؟ الذوبان في الماء؟');
    const chips = mixKeys(shop).map((k) => `<span class="chip">${esc(MN(k))}</span>`).join(' ');
    task(`<h3>جدار الأدوات</h3><div class="row">${chips}</div><div class="tools">${D.TOOL_ORDER.map((t) => toolBtn(t, rec.tools.includes(t) && !rec.done ? 'tried' : '')).join('')}</div>
      <button class="btn ghost wide" type="button" id="backCards"><svg><use href="#i-back"/></svg>ارجع إلى المختبر</button>`);
    $$('.tool').forEach((b) => (b.onclick = () => { A.sfx.tap(); predict(shop, b.dataset.t); }));
    $('#backCards').onclick = () => lab(shop);
  }
  function predict(shop, tool) {
    say(`توقّع قبل أن تجرّب: هل سيفكّ <b>${TN(tool)}</b> خلطة «${esc(shop.name)}»؟`);
    task(`<h3>توقّع أولًا</h3><div class="row center"><svg style="font-size:84px" aria-hidden="true"><use href="#t-${tool}"/></svg></div>
      <div class="stack"><button class="btn gold big wide" type="button" data-p="1">نعم، سيفكّها</button><button class="btn ghost big wide" type="button" data-p="0">لا، لن يفكّها</button></div>`);
    $$('[data-p]').forEach((b) => (b.onclick = () => { A.sfx.tap(); station(shop, tool, b.dataset.p === '1'); }));
  }
  function station(shop, tool, pred) {
    const rec = shopRec(shop.id); if (!rec.done) { rec.tools.push(tool); rec.preds.push(pred); save(); }
    stopStation();
    const ui = {
      say: (t, o) => say(esc(t), o && o.who === 'shop' ? { who: shop.who, char: shop.id, cmood: 'worry' } : {}),
      nudge: () => { say(HOWTO[tool]); mood('hop'); },
      finish: (res) => stationDone(shop, tool, pred, res),
    };
    const sc = P3.Station[tool](stage, shop, ui); stage.set(sc); P3.__sc = sc;
    say(HOWTO[tool]);
    const auto = !!sc.setAuto; let autoOn = false;
    task(`<h3>${TN(tool)}</h3><p>${esc(D.TOOLS[tool].tip)}</p>
      ${auto ? `<button class="btn teal wide" type="button" id="autoBtn" aria-pressed="false"><svg><use href="#i-auto"/></svg>${AUTO_LABEL[tool]}</button>` : ''}
      ${sc.motion && 'DeviceMotionEvent' in window ? '<button class="btn ghost wide" type="button" id="shakeBtn"><svg><use href="#i-phone"/></svg>هزّ الجهاز نفسه</button>' : ''}
      <button class="btn ghost wide" type="button" id="chgTool"><svg><use href="#i-back"/></svg>غيّر الأداة</button>`);
    if (auto) $('#autoBtn').onclick = () => { autoOn = !autoOn; sc.setAuto(autoOn); $('#autoBtn').setAttribute('aria-pressed', autoOn); $('#autoBtn').classList.toggle('gold', autoOn); $('#autoBtn').classList.toggle('teal', !autoOn); };
    if ($('#shakeBtn')) $('#shakeBtn').onclick = async () => {
      try { if (typeof DeviceMotionEvent.requestPermission === 'function') { const p = await DeviceMotionEvent.requestPermission(); if (p !== 'granted') return; } } catch (e) { return; }
      motionOn = (e) => { const a = e.acceleration || e.accelerationIncludingGravity; if (!a) return; sc.motion(Math.hypot(a.x || 0, a.y || 0, a.z || 0) - (e.acceleration ? 0 : 9.8) + 13 * 0); };
      window.addEventListener('devicemotion', motionOn); toast('هزّ الجهاز يمينًا ويسارًا!');
    };
    $('#chgTool').onclick = () => { A.sfx.tap(); stopStation(); tools(shop); };
    hud(`<div class="prog" role="progressbar" aria-label="التقدّم" aria-valuemin="0" aria-valuemax="100"><b></b></div><span class="chip"><canvas class="hudAv" aria-hidden="true"></canvas>${esc(shop.name)}</span>`);
    const t0 = performance.now();
    progT = setInterval(() => {
      const p = Math.max(0, Math.min(1, sc.progress || 0)), v = Math.round(p * 100); const b = $('#hud .prog b'); if (b) { b.style.width = v + '%'; b.parentElement.setAttribute('aria-valuenow', v); }
      const av = $('#hud .hudAv'); if (av) P3.Chars.avatar(av, shop.id, p < 0.2 ? 'worry' : p < 0.75 ? 'hope' : 'happy', (performance.now() - t0) / 1000, 40);
    }, 250);
  }
  function stationDone(shop, tool, pred, res) {
    stopStation();
    const pr = pred === res.ok ? '<b>توقّعك كان صحيحًا!</b> ' : (res.ok ? 'توقّعتَ أنها لن تنجح… لكنها نجحت! لهذا نجرّب. ' : 'توقّعتَ أنها ستنجح… لكن التجربة قالت غير ذلك. ');
    if (res.ok) { A.sfx.ok(); mood('hop'); confetti(40); justify(shop, tool, pr); return; }
    A.sfx.no(); mood('sad');
    if (res.retry) {
      say(esc(res.why));
      task(`<h3>كادت تنجح!</h3><p>الأداة مناسبة، لكن انتبه إلى طريقة استعمالها.</p><button class="btn gold big wide" type="button" id="again"><svg><use href="#i-again"/></svg>أعد المحاولة</button><button class="btn ghost wide" type="button" id="other">اختر أداة أخرى</button>`);
      $('#again').onclick = () => station(shop, tool, pred); $('#other').onclick = () => tools(shop); return;
    }
    say(esc(res.why), { mat: true, who: MN(shop.id === 'salt' ? 'salt' : shop.out) });
    task(`<h3>لم تنفكّ الخلطة</h3><p class="hint">${pr}</p><p>كل أداة تفصل حسب خاصية واحدة. ${esc(TN(tool))} يفصل حسب <b>${esc(D.TOOLS[tool].uses)}</b>. هل تختلف مكوّنات هذه الخلطة في هذه الخاصية؟</p>
      <button class="btn gold big wide" type="button" id="other">اختر أداة أخرى</button><button class="btn ghost wide" type="button" id="cardsAgain">انظر إلى نتائج المختبر</button>`);
    $('#other').onclick = () => { A.sfx.tap(); tools(shop); }; $('#cardsAgain').onclick = () => lab(shop);
  }
  function justify(shop, tool, pr) {
    const rec = shopRec(shop.id); let tries = 0;
    say(`${pr}نجحت! والآن أكمل جملة المخترع: لماذا نجح <b>${TN(tool)}</b>؟`);
    const opts = shuffle(shop.reasons);
    task(`<h3>جملة المخترع</h3><p class="because">اخترتُ ${esc(TN(tool))} لأنّ…</p><div class="reasons">${opts.map((r, i) => `<button class="reason" type="button" data-i="${i}">${esc(r[0])}</button>`).join('')}</div>`);
    $$('.reason').forEach((b) => (b.onclick = () => {
      const ok = opts[+b.dataset.i][1]; tries++;
      if (!ok) {
        A.sfx.no(); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); mood('sad');
        if (tries === 1) say(`فكّر: ${TN(tool)} يفصل حسب <b>${esc(D.TOOLS[tool].uses)}</b>. أي جملة تتحدّث عن هذه الخاصية؟`);
        else { say('انظر إلى الجملة المضيئة: إنها تذكر خاصية المكوّن التي استعملتها الأداة.'); const right = $$('.reason').find((x) => opts[+x.dataset.i][1]); right && right.classList.add('yes'); }
        return;
      }
      b.classList.add('yes'); A.sfx.ok();
      if (!rec.done) { rec.reasonTries = tries; rec.reasonFirst = tries === 1; rec.firstTool = rec.tools[0] === shop.tool; rec.done = true; }
      save(); setTimeout(() => thanks(shop, tool), 700);
    }));
  }
  function thanks(shop, tool) {
    const first = !S.lit[shop.id]; S.lit[shop.id] = true; save(); lanterns(first ? shop.id : null);
    A.sfx.lantern(); setTimeout(() => A.sing(shop.keep, true), 400); confetti(80); mood('hop');
    const pure = { grain: [['lentil', 150]], potter: [['sand', 560]], smith: [['iron', 420]], water: [['water', 420]], salt: [['salt', 300]] }[shop.id];
    const sc = SC.showcase(stage, { ...shop, mix: pure, brine: 0 }, { mood: 'cheer' });
    sc.label = { grain: 'عدس نظيف', potter: 'رمل ناعم بلا حصى', smith: 'برادة الحديد عادت', water: 'ماء صافٍ للنخل', salt: 'بلّورات الملح عادت' }[shop.id]; stage.set(sc);
    say(esc(shop.thanks), { who: shop.who, char: shop.id, cmood: 'cheer' });
    const n = Object.keys(S.lit).length;
    task(`<h3>أضاء فانوس «${esc(shop.name)}»</h3>
      <div class="vd ok"><span class="sw"><svg><use href="#i-check"/></svg></span><div>فصلنا <b>${esc(PAIR[shop.id])}</b> ${esc(D.TOOLS[tool].verb)}، لأنّ ${esc(shop.reasons.find((r) => r[1])[0])}</div></div>
      <p class="hint">${n2a(n)} من ٥ فوانيس مضاءة.</p>
      <button class="btn gold big wide" type="button" id="toStreet">${n >= 5 ? 'إلى ساحة السوق!' : 'عُد إلى الشارع'}</button>`);
    $('#toStreet').onclick = () => { A.sfx.tap(); souq(false); };
  }

  // ════════ ٤) الآلة الكبرى ════════
  let M = null;
  // في الشاشات الصغيرة تكون اللوحة تحت المشهد وتُمرَّر، فنُظهر ما يحتاجه الطفل الآن
  const COMPACT = matchMedia('(max-aspect-ratio: 1/1), (max-width: 760px)');
  function reveal(sel) { if (!COMPACT.matches) return; const el = $(sel); if (el) el.scrollIntoView({ block: 'nearest', behavior: TEST ? 'auto' : 'smooth' }); }
  function machineView(o) {
    // o: { mix, brine, sweet, wants, label, slots, onOk, onRun, intro, back }
    stopStation(); let sel = o.slots.findIndex((s) => !s); if (sel < 0) sel = 0;
    M = P3.Machine.create(stage, { slots: o.slots, mix: o.mix, brine: o.brine, sweet: o.sweet, wants: o.wants, label: o.label, onResult: (r) => machineResult(o, r), onSlot: (k) => { sel = k; M.pick = k; A.sfx.tap(); draw(); reveal('#task .tools'); } });
    M.pick = sel; stage.set(M); P3.__M = M;
    say(o.intro);
    function draw() {
      const placed = M.slots.filter(Boolean).length;
      task(`<h3>${esc(o.title)}</h3><p class="hint">١) اضغط طابقًا في المخطّط · ٢) اختر له أداة · ٣) اسحب الذراع.</p>
        <p>الطابق المختار: <b>${P3.Machine.ORD[sel]}</b></p>
        <div class="tools mini">${D.TOOL_ORDER.map((t) => toolBtn(t, M.slots[sel] === t ? 'sel' : '')).join('')}<button class="tool" type="button" data-t=""><svg aria-hidden="true"><use href="#t-none"/></svg><b>فارغ</b></button></div>
        <button class="btn gold big wide" type="button" id="lever" ${placed ? '' : 'disabled'}><svg><use href="#i-lever"/></svg>اسحب الذراع!</button>
        <p class="hint">${o.runsText ? o.runsText() : ''}</p>
        ${o.back ? '<button class="btn ghost wide" type="button" id="mBack"><svg><use href="#i-back"/></svg>رجوع</button>' : ''}`);
      $$('#task .tool').forEach((b) => (b.onclick = () => {
        const t = b.dataset.t || null; M.place(sel, t); A.sfx[t ? 'clunk' : 'tap']();
        const nx = M.slots.findIndex((s, k) => k > sel && !s); if (t && nx >= 0) sel = nx; M.pick = sel; draw();
        reveal(M.slots.every(Boolean) ? '#lever' : '#task .tools');
      }));
      $('#lever').onclick = () => run();
      if ($('#mBack')) $('#mBack').onclick = o.back;
    }
    function run() {
      M.pick = -1; o.onRun && o.onRun(M.slots.slice()); save(); M.run(); mood('hop');
      say('الآلة تعمل! راقب كل طابق: أين تذهب كل مادة؟');
      task(`<h3>الآلة تعمل…</h3><p>كل أداة تعمل بخاصية واحدة فقط. هل ترى برادة الحديد تلتصق بالأسطوانة؟ والحصى يتدحرج فوق الغربال؟</p>
        <button class="btn ghost wide speedBtn" type="button" id="spd" aria-pressed="false"><svg><use href="#i-fast"/></svg>سرّع الآلة ×٢</button>`);
      $('#spd').onclick = () => { M.speed = M.speed > 1 ? 1 : 2; $('#spd').classList.toggle('on', M.speed > 1); $('#spd').setAttribute('aria-pressed', M.speed > 1); };
    }
    machineView.redraw = draw; machineView.sel = () => sel;
    draw();
  }
  function machineResult(o, r) {
    const items = r.items.map((it) => {
      if (it.ok) return `<div class="vd ok"><span class="sw"><svg><use href="#i-check"/></svg></span><div><b>${esc(MN(it.key))}</b> نقيّ في «${esc(it.out.name)}».</div></div>`;
      return `<div class="vd bad"><span class="sw"><svg><use href="#i-x"/></svg></span><div>${esc(it.why.text)}</div></div>`;
    }).join('');
    if (r.ok) { A.sfx.fanfare(); confetti(120); mood('hop', 2000); say(o.okSay || 'نجحت الآلة! كل مكوّن خرج نقيًّا في وعاء وحده.'); }
    else { A.sfx.no(); mood('sad'); say('الآلة لم تفكّ الخلطة كلها. اسمع ما تقوله المواد نفسها، ثم حسّن آلتك!'); }
    task(`<h3>${r.ok ? 'نجحت الآلة!' : 'ماذا تقول المواد؟'}</h3><div class="verdicts">${items}</div>
      ${r.lost ? `<p class="hint">سقطت ${n2a(r.lost)} حبيبة على الأرض.</p>` : ''}
      ${M && M.clog ? `<p class="hint">انسدّ أحد الطوابق فامتلأ، فبقيت ${n2a(M.clog)} حبيبة في البرميل لم تنزل.</p>` : ''}
      ${r.ok ? `<button class="btn gold big wide" type="button" id="mOk">${esc(o.okBtn || 'التالي')}</button><button class="btn ghost wide" type="button" id="mAgain"><svg><use href="#i-again"/></svg>جرّب ترتيبًا آخر</button>` : `<button class="btn gold big wide" type="button" id="mAgain"><svg><use href="#i-again"/></svg>حسّن آلتي</button>`}`);
    $('#mAgain').onclick = () => { A.sfx.tap(); M.reset(); M.pick = machineView.sel(); machineView.redraw(); say('عدّل الطوابق، ثم اسحب الذراع من جديد.'); };
    if ($('#mOk')) $('#mOk').onclick = () => o.onOk(r);
    o.onResult && o.onResult(r);
  }
  function square() {
    S.phase = 'square'; save(); const B = D.BIG;
    machineView({
      title: 'آلة الخلطة الكبرى', mix: B.mix, brine: B.brine, wants: B.wants, slots: S.machine.slots.slice(),
      intro: S.squareSeen ? 'صمّم آلتك: ضع أداة في كل طابق، ثم اسحب الذراع.' : esc(B.story),
      runsText: () => (S.machine.runs ? `جرّبت الآلة ${n2a(S.machine.runs)} ${S.machine.runs === 1 ? 'مرة' : 'مرات'}.` : 'في البرميل: برادة حديد، وحصى، ورمل، وماء ذاب فيه ملح.'),
      onRun: (slots) => { S.machine.runs++; S.machine.slots = slots; S.squareSeen = true; },
      onResult: (r) => { if (r.ok && !S.machine.ok) { S.machine.ok = true; S.machine.okRuns = S.machine.runs; } save(); },
      okSay: 'مذهل! خرجت برادة الحديد والحصى والرمل والملح كلٌّ في وعاء وحده. التجّار يصفّقون لك!',
      okBtn: 'إلى احتفال السوق!',
      onOk: () => festival(),
      back: () => souq(false),
    });
  }
  // ════════ احتفال السوق بعد نجاح الآلة ════════
  const MER_THANKS = {
    grain: 'بارك الله فيك! سأحكي عن آلتك لكل زبائني.', potter: 'سأصنع جرّة كبيرة وأكتب عليها اسمك!', smith: 'سأصنع من البرادة التي أعدتها مسامير لآلتك!',
    water: 'ماء صافٍ لنخل البستان كله… شكرًا يا مخترع!', salt: 'عاد ملح البحر بلّورات تلمع. أنت فخر السوق!',
  };
  function festival() {
    stopStation(); S.phase = 'square'; save(); A.sfx.fanfare(); confetti(90);
    stage.set(SC.festival(stage, { name: S.name, onMer: (id) => say(esc(MER_THANKS[id]), { who: SHOP(id).who, char: id, cmood: 'cheer' }) }));
    say(`السوق كلّه يحتفل بك يا ${esc(S.name)}! عادت البضائع إلى الدكاكين الخمسة، وصارت الخلطة الكبرى أربعة مكوّنات نقية. اضغط أي تاجر ليشكرك، أو اضغط السماء لتطلق ألعابًا نارية!`);
    task(`<h3>احتفال السوق!</h3><p>آلتك فصلت كل مكوّن بخاصيته: <b>الانجذاب للمغناطيس</b>، ثم <b>الحجم</b>، ثم <b>عدم الذوبان</b>، ثم <b>التبخّر</b>.</p>
      <button class="btn gold big wide" type="button" id="toName"><svg><use href="#i-scroll"/></svg>سمِّ آلتك واحصل على براءة الاختراع</button>
      <button class="btn ghost wide" type="button" id="festBack"><svg><use href="#i-back"/></svg>شارع السوق</button>`);
    $('#festBack').onclick = () => souq(false);
    $('#toName').onclick = async () => {
      {
        const v = await modal(`<h2 id="mTitle">سمِّ آلتك!</h2><p>كل اختراع عظيم له اسم. ماذا تسمّي آلتك؟</p><input id="mName" maxlength="28" value="${esc(S.machine.name || 'آلة ' + S.name + ' العجيبة')}"><div class="mbtns"><button class="btn gold" data-m="y">أصدر البراءة</button></div>`);
        const nm = ($('#mName') && $('#mName').value.trim()) || 'آلة ' + S.name; S.machine.name = nm.slice(0, 28); S.machine.slots = M.slots.slice(); save(); void v; cert();
      }
    };
  }

  // ════════ ٥) براءة الاختراع ════════
  function cert() {
    stopStation(); show('scrCert'); A.sfx.stamp();
    const cv = $('#certCv'); drawCert(cv);
    $('#certBtns').innerHTML = `${PREVIEW ? '' : '<button class="btn ghost" type="button" id="cDown"><svg><use href="#i-down"/></svg>نزّل البراءة صورة</button>'}
      <button class="btn gold big" type="button" id="cNext">${S.letters.length >= 5 ? 'إلى نتيجتي' : 'أكمل: رسائل الحمام الزاجل'}</button>`;
    if ($('#cDown')) $('#cDown').onclick = () => { const a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = `براءة-اختراع-${S.name}.png`; document.body.appendChild(a); a.click(); a.remove(); };
    $('#cNext').onclick = () => (S.letters.length >= 5 ? results() : letters());
  }
  function drawCert(cv) {
    const W = 1400, H = 990; cv.width = W; cv.height = H; const c = cv.getContext('2d');
    c.fillStyle = Art.lg(c, 0, 0, W, H, [[0, '#fbf3df'], [0.5, '#f3e4c2'], [1, '#e9d3a6']]); c.fillRect(0, 0, W, H);
    const R = Art.seeded(7); for (let k = 0; k < 900; k++) { c.fillStyle = `rgba(120,80,30,${R() * 0.06})`; c.fillRect(R() * W, R() * H, 2 + R() * 3, 2 + R() * 3); }
    c.strokeStyle = '#8a5a16'; c.lineWidth = 6; c.strokeRect(28, 28, W - 56, H - 56); c.lineWidth = 2; c.strokeRect(44, 44, W - 88, H - 88);
    const star = (x, y, r) => { c.save(); c.translate(x, y); c.fillStyle = '#c9a24a'; c.strokeStyle = '#8a5a16'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k < 16; k++) { const rr = k % 2 ? r * 0.45 : r, a = (k / 16) * Math.PI * 2; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#8a3d12'; c.beginPath(); c.arc(0, 0, r * 0.22, 0, 7); c.fill(); c.restore(); };
    [[70, 70], [W - 70, 70], [70, H - 70], [W - 70, H - 70]].forEach(([x, y]) => star(x, y, 30));
    for (let x = 130; x < W - 120; x += 56) { star(x, 44, 8); star(x, H - 44, 8); }
    c.textAlign = 'center'; c.fillStyle = '#6b3d0c'; c.font = '400 104px Lalezar, sans-serif'; c.fillText('براءة اختراع', W / 2 + 160, 190);
    c.font = '700 28px Amiri, serif'; c.fillStyle = '#8a5a16'; c.fillText('ساحة سوق المنامة القديم · بعد ليلة ريح الشمال', W / 2 + 160, 262);
    // المخطط الأزرق
    const bx = 90, by = 110, bw = 400, bh = 700;
    c.fillStyle = '#0f3567'; Art.rr(c, bx, by, bw, bh, 18); c.fill();
    c.strokeStyle = 'rgba(150,210,255,.18)'; c.lineWidth = 1; c.beginPath(); for (let x = bx; x < bx + bw; x += 20) { c.moveTo(x, by); c.lineTo(x, by + bh); } for (let y = by; y < by + bh; y += 20) { c.moveTo(bx, y); c.lineTo(bx + bw, y); } c.stroke();
    const BP = 'rgba(200,235,255,.95)'; c.strokeStyle = BP; c.lineWidth = 2.5; const mx = bx + bw / 2;
    Art.rr(c, mx - 80, by + 30, 160, 70, 14); c.stroke(); c.fillStyle = BP; c.font = '700 20px "Readex Pro", sans-serif'; c.fillText('برميل الخلطة', mx, by + 72);
    const slots = S.machine.slots; slots.forEach((t, k) => {
      const y = by + 130 + k * 130; c.setLineDash([8, 6]); Art.rr(c, bx + 30, y, bw - 60, 112, 12); c.stroke(); c.setLineDash([]);
      c.fillStyle = BP; c.font = '600 17px "Readex Pro", sans-serif'; c.textAlign = 'right'; c.fillText(`الطابق ${P3.Machine.ORD[k]}`, bx + bw - 44, y + 28);
      if (t) { P3.Machine.icon(c, t, bx + 85, y + 66, 1.4, BP); c.textAlign = 'right'; c.font = '700 23px "Readex Pro", sans-serif'; c.fillText(P3.Machine.TOOLN[t], bx + bw - 50, y + 78); } else { c.textAlign = 'center'; c.font = '600 20px "Readex Pro", sans-serif'; c.fillText('ممرّ فارغ', mx, y + 70); } c.textAlign = 'center';
    });
    c.font = '600 18px "Readex Pro", sans-serif'; c.fillText('مخطّط الآلة', mx, by + bh - 20);
    // النص
    const tx = W / 2 + 200, tw = 760; c.fillStyle = '#3a2410'; c.textAlign = 'center';
    c.font = '400 36px Amiri, serif'; c.fillText('تُمنح هذه البراءة تكريمًا إلى', tx, 330);
    c.font = '400 86px Lalezar, sans-serif'; c.fillStyle = '#8a3d12'; c.fillText(S.name, tx, 430);
    c.strokeStyle = '#c9a24a'; c.lineWidth = 3; c.beginPath(); c.moveTo(tx - 260, 455); c.lineTo(tx + 260, 455); c.stroke();
    c.fillStyle = '#3a2410'; c.font = '400 34px Amiri, serif';
    const lines = wrap(c, `لتصميم آلة «${S.machine.name}» التي فكّت الخلطة الكبرى إلى أربعة مكوّنات نقيّة: برادة الحديد بالمغناطيس، والحصى بالغربال، والرمل بورق الترشيح، والملح بالتبخير؛ لأنّ كل مكوّن احتفظ بخصائصه وهو في الخلطة.`, tw);
    lines.forEach((l, i) => c.fillText(l, tx, 520 + i * 54));
    c.font = '400 26px Amiri, serif'; c.fillStyle = '#6b4a2a'; c.fillText(`نجحت الآلة بعد ${n2a(S.machine.okRuns || S.machine.runs)} ${(S.machine.okRuns || S.machine.runs) === 1 ? 'تجربة' : 'تجارب'} · ${n2a(new Date().toLocaleDateString('ar-BH-u-nu-latn'))}`, tx, 520 + lines.length * 54 + 30);
    // الختم والتوقيع
    const sx = tx + 250, sy = 830; c.fillStyle = Art.rg(c, sx - 10, sy - 10, 10, 90, [[0, '#d64a3a'], [1, '#8a1f16']]); c.beginPath(); for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, rr = 78 + (k % 2) * 6; c.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } c.fill();
    c.strokeStyle = 'rgba(255,220,200,.6)'; c.lineWidth = 2; c.beginPath(); c.arc(sx, sy, 58, 0, 7); c.stroke(); Art.lantern(c, sx, sy - 4, 0.7, true); c.fillStyle = '#ffe9d6'; c.font = '700 16px "Readex Pro", sans-serif'; c.fillText('ختم السوق', sx, sy + 46);
    c.fillStyle = '#3a2410'; c.font = '400 28px Amiri, serif'; c.fillText('شيخ السوق', tx - 160, 860); c.fillText('«زاجل» شاهدًا', tx + 40, 860);
    c.strokeStyle = '#8a5a16'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(tx - 250, 820); c.lineTo(tx - 70, 820); c.moveTo(tx - 40, 820); c.lineTo(tx + 120, 820); c.stroke();
    c.font = 'italic 400 34px Amiri, serif'; c.fillStyle = '#5a3a6a'; c.fillText('~ هـ ~', tx - 160, 812); c.fillText('~ ز ~', tx + 40, 812);
  }
  function wrap(c, text, w) { const words = text.split(' '); const out = []; let line = ''; for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (c.measureText(t).width > w && line) { out.push(line); line = wd; } else line = t; } if (line) out.push(line); return out; }

  // ════════ ٦) رسائل الحمام الزاجل (التقييم) ════════
  function letters() {
    show('scrLetters'); stopStation(); stage.set(null); A.music(true); S.phase = 'letters'; save();
    $('#lPigeon').innerHTML = pigeonSVG();
    bmap = bmap || P3.Bahrain.create($('#lMap')); const pins = {}; S.letters.forEach((r, k) => { if (r) pins[D.LETTERS[k].from] = r.ok ? 'ok' : 'no'; }); bmap.setPins(pins);
    letter(S.letters.length);
  }
  let bmap = null;
  function seals(i) { $('#seals').innerHTML = D.LETTERS.map((L, k) => { const r = S.letters[k]; return `<span class="seal ${r ? (r.ok ? 'ok' : 'no') : k === i ? 'now' : ''}" aria-label="الرسالة ${n2a(k + 1)}">${r ? (r.ok ? '✓' : '✗') : n2a(k + 1)}</span>`; }).join(''); }
  function letter(i) {
    if (i >= D.LETTERS.length) { results(); return; }
    const L = D.LETTERS[i]; seals(i); if (bmap && !S.letters[i]) bmap.arrive(L.from); if (i) { const sl = $('#scrLetters'); if (sl) sl.scrollTo({ top: 0, behavior: TEST ? 'auto' : 'smooth' }); } const lp = $('#lPigeon'); lp.classList.remove('arrive'); void lp.offsetWidth; lp.classList.add('arrive'); $('.pg', lp) && $('.pg', lp).parentElement.classList.add('fly'); A.sfx.flutter(); setTimeout(() => { lp.classList.remove('fly'); A.sfx.paper(); }, 1100);
    const el = $('#letter'); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    el.innerHTML = `<div class="from">من ${esc(L.from)} إلى المخترع ${esc(S.name)}</div><div class="body"><div class="txt">${esc(L.text)}</div><canvas aria-label="صورة الخلطة"></canvas></div>
      <h4>١) أيّ أداة تفكّ هذه الخلطة؟</h4><div class="tools">${D.TOOL_ORDER.map((t) => toolBtn(t)).join('')}</div><div id="lStep2"></div>`;
    const opt = { flour: L.flour, beans: L.beans, sweet: L.tool === 'evap' && L.mats.includes('sugar') ? 0.5 : 0 };
    const mats = L.mats.filter((k) => !(opt.sweet && k === 'sugar'));
    SC.portrait($('canvas', el), mats, opt);
    let tool = null;
    $$('#letter .tool').forEach((b) => (b.onclick = () => {
      if (tool) return; tool = b.dataset.t; b.classList.add('sel'); A.sfx.tap();
      const opts = shuffle(L.reasons);
      $('#lStep2').innerHTML = `<h4>٢) لماذا؟</h4><p class="because" style="color:#6b3d0c">اخترتُ ${esc(TN(tool))} لأنّ…</p><div class="reasons">${opts.map((r, k) => `<button class="reason" type="button" data-k="${k}">${esc(r[0])}</button>`).join('')}</div>`;
      $('#lStep2').scrollIntoView({ behavior: TEST ? 'auto' : 'smooth', block: 'nearest' });
      $$('#lStep2 .reason').forEach((rb) => (rb.onclick = () => {
        if (S.letters[i]) return; const rOk = opts[+rb.dataset.k][1]; const tOk = tool === L.tool; const ok = tOk && rOk;
        S.letters[i] = { tool, toolOk: tOk, reasonOk: rOk, ok, want: L.tool }; save();
        rb.classList.add(rOk ? 'yes' : 'no'); if (!rOk) $$('#lStep2 .reason').forEach((x) => { if (opts[+x.dataset.k][1]) x.classList.add('yes'); });
        $$('#letter .tool').forEach((x) => { if (x.dataset.t === L.tool) x.classList.add('sel'); });
        A.sfx[ok ? 'ok' : 'no'](); A.sfx.stamp(); if (ok) confetti(40); if (bmap) setTimeout(() => bmap.reply(L.from, ok), 500);
        const right = L.reasons.find((r) => r[1])[0];
        const fb = ok ? `<b>أُرسل الردّ!</b> ${esc(TN(L.tool))} هي الأداة المناسبة، لأنّ ${esc(right)}` : `${tOk ? 'الأداة صحيحة' : `الأداة المناسبة هي <b>${esc(TN(L.tool))}</b>`}${rOk ? '، وسببك صحيح.' : '.'} ${rOk ? '' : 'السبب: ' + esc(right)}`;
        const st = document.createElement('div'); st.className = 'stamp ' + (ok ? 'ok' : 'no'); st.textContent = ok ? 'أُرسل' : 'راجِع'; el.appendChild(st);
        $('#lStep2').insertAdjacentHTML('beforeend', `<div class="fb ${ok ? 'ok' : 'no'}">${fb}</div><div class="row center" style="margin-top:12px"><button class="btn gold big" type="button" id="lNext">${i < 4 ? 'الرسالة التالية' : 'نتيجتي'}</button></div>`);
        seals(i); $('#lNext').onclick = () => { A.sfx.tap(); letter(i + 1); }; $('#lNext').focus({ preventScroll: true }); $('#lStep2 .fb').scrollIntoView({ behavior: TEST ? 'auto' : 'smooth', block: 'center' });
      }));
    }));
  }

  // ════════ ٧) النتيجة ════════
  function tierOf(score) { return D.TIERS.find((t) => score >= t.min); }
  function scoreOf() { return S.letters.filter((l) => l && l.ok).length; }
  function per() {
    const L = S.letters.filter(Boolean);
    const shops = D.SHOPS.map((s) => S.shops[s.id]).filter((r) => r && r.done);
    return {
      tool: { c: L.filter((l) => l.toolOk).length, t: L.length }, reason: { c: L.filter((l) => l.reasonOk).length, t: L.length },
      firstTool: { c: shops.filter((r) => r.firstTool).length, t: shops.length }, reasonFirst: { c: shops.filter((r) => r.reasonFirst).length, t: shops.length },
      byTool: D.TOOL_ORDER.reduce((o, t) => { const k = S.letters.findIndex((l, i) => l && D.LETTERS[i].tool === t); o[t] = k >= 0 ? (S.letters[k].ok ? 1 : 0) : null; return o; }, {}),
    };
  }
  function medalSVG(id) {
    const c = { gold: ['#ffe58a', '#e2a83e', '#8a5a16'], silver: ['#f4f6fa', '#b9c2cf', '#5d6878'], trainee: ['#ffc9a0', '#c8763e', '#6b3a16'] }[id];
    return `<svg class="medal" viewBox="0 0 200 200" aria-hidden="true"><path d="M70 10h24l-10 70H60zM130 10h-24l10 70h24z" fill="#c8463a"/><path d="M94 10h12l-4 70h-4z" fill="#ffe14d"/>
      <circle cx="100" cy="125" r="62" fill="${c[1]}" stroke="${c[2]}" stroke-width="6"/><circle cx="100" cy="125" r="48" fill="${c[0]}" stroke="${c[2]}" stroke-width="3"/>
      <g transform="translate(100 125)">${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => `<rect x="-5" y="-40" width="10" height="14" rx="2" fill="${c[2]}" transform="rotate(${k * 45})"/>`).join('')}<circle r="28" fill="${c[1]}" stroke="${c[2]}" stroke-width="3"/><circle r="10" fill="${c[2]}"/></g></svg>`;
  }
  function saveRecord() {
    const recs = store.get(RKEY) || []; const p = per(); const score = scoreOf();
    const rec = { t0: S.t0, name: S.name, date: new Date().toISOString(), score, tier: tierOf(score).id, mins: Math.max(1, Math.round((Date.now() - S.t0) / 60000)), per: p, lit: Object.keys(S.lit).length, runs: S.machine.runs, okRuns: S.machine.okRuns || 0, machine: S.machine.name, home: S.home ? { mats: S.home.mats, ok: !!S.home.ok, runs: S.home.runs || 0 } : null };
    const i = recs.findIndex((r) => r.t0 === S.t0); if (i >= 0) recs[i] = rec; else recs.push(rec); store.set(RKEY, recs);
  }
  function results() {
    show('scrResults'); stopStation(); stage.set(null); S.phase = 'results'; save(); saveRecord();
    const score = scoreOf(), tier = tierOf(score), p = per(); A.sfx.fanfare(); if (tier.id === 'gold') confetti(160);
    const pct = (o) => (o.t ? Math.round((o.c / o.t) * 100) : 0);
    const bar = (lab, o) => `<div class="bar"><span>${lab}</span><span class="tr"><b class="${pct(o) < 60 ? 'low' : ''}" style="width:${pct(o)}%"></b></span><span>${n2a(o.c)}/${n2a(o.t)}</span></div>`;
    $('#resWrap').innerHTML = `${medalSVG(tier.id)}<h2>${esc(tier.name)}</h2><p class="score">${esc(S.name)}: ${n2a(score)} من ٥ رسائل صحيحة (الأداة والسبب معًا)</p><p>${esc(tier.msg)}</p>
      <div class="bars">${bar('اختيار الأداة المناسبة', p.tool)}${bar('التبرير بخاصية المكوّن', p.reason)}${bar('الأداة الصحيحة من أول تجربة في الدكاكين', p.firstTool)}${bar('جملة المخترع من أول محاولة', p.reasonFirst)}</div>
      <div class="resCards"><div class="rc">الفوانيس المضاءة<b>${n2a(Object.keys(S.lit).length)} / ٥</b></div><div class="rc">تجارب الآلة الكبرى<b>${n2a(S.machine.runs)}</b></div><div class="rc">آلتك<b style="font-size:19px">${esc(S.machine.name || '—')}</b></div></div>
      <div class="vd ok" style="text-align:right;max-width:640px;margin:10px auto"><span class="sw"><svg><use href="#i-scroll"/></svg></span><div><b>ماذا اكتشفنا؟</b> المكوّنات في الخلطة لا تتغيّر، بل تحتفظ بخصائصها. ولهذا نفصلها: بالحجم (الغربال)، أو بالانجذاب للمغناطيس (المغناطيس)، أو بأنّ بعضها لا يذوب في الماء (الترشيح)، أو بأنّ الماء يتبخّر ويبقى ما ذاب فيه (التبخير)، أو بالشكل واللون للقطع الكبيرة (الالتقاط باليد).</div></div>
      <div class="row center" style="margin-top:14px"><button class="btn gold big" type="button" id="toHome"><svg><use href="#i-home"/></svg>خلطة من بيتي</button><button class="btn ghost" type="button" id="toCert"><svg><use href="#i-scroll"/></svg>براءة الاختراع</button><button class="btn ghost" type="button" id="reLetters"><svg><use href="#i-again"/></svg>أعد الرسائل</button><button class="btn ghost" type="button" id="toSouq">شارع السوق</button><button class="btn red" type="button" id="rNew">مخترع جديد</button></div>`;
    $('#toHome').onclick = () => homeLab(); $('#toCert').onclick = () => cert(); $('#toSouq').onclick = () => souq(false);
    $('#reLetters').onclick = () => { S.letters = []; save(); letters(); };
    $('#rNew').onclick = async () => { const v = await modal('<h2 id="mTitle">ابدأ مخترعًا جديدًا؟</h2><p>نتيجتك محفوظة في لوحة المعلم. ستبدأ رحلة جديدة من أولها.</p><div class="mbtns"><button class="btn gold" data-m="y">نعم</button><button class="btn ghost" data-m="n">إلغاء</button></div>'); if (v === 'y') { store.del(PKEY); location.hash = ''; location.reload(); } };
  }

  // ════════ ٨) خلطة من بيتي ════════
  const HOME_N = { rice: 70, lentil: 55, clip: 14, sand: 140, gravel: 22, iron: 80, water: 200, salt: 0, sugar: 0 };
  function homeLab() {
    play(false); stopStation(); S.phase = 'home'; save();
    const picked = new Set(S.home && S.home.mats ? S.home.mats : []);
    const jarMix = () => [...picked].filter((k) => HOME_N[k] || k === 'salt' || k === 'sugar').map((k) => [k === 'salt' || k === 'sugar' ? k : k, Math.round((HOME_N[k] || 60) * (k === 'water' ? 0.8 : 0.7))]);
    const showJar = () => stage.set(SC.showcase(stage, { id: 'grain', name: 'خلطة من بيتي', mix: jarMix(), zoom: 1 }));
    showJar();
    say('الآن أنت المخترع في بيتك! اختر من مطبخك أو غرفتك مكوّنين أو ثلاثة واخلطها، ثم صمّم آلة تفكّها. هل تنجح طريقتك؟');
    function draw() {
      const has = (k) => picked.has(k); const solids = [...picked].filter((k) => k !== 'water');
      task(`<h3>خلطة من بيتي</h3><p class="hint">اختر من ٢ إلى ٣ مكوّنات (والماء إن شئت).</p><div class="cards">${D.HOME.map((k) => {
        const dis = !has(k) && ((k === 'salt' && has('sugar')) || (k === 'sugar' && has('salt')) || (k !== 'water' && solids.length >= 3));
        return `<button class="mcard ${has(k) ? 'seen' : ''}" type="button" data-k="${k}" ${dis ? 'disabled style="opacity:.4"' : ''}><canvas aria-hidden="true"></canvas><b>${esc(MN(k))}</b>${propsHTML(k)}</button>`;
      }).join('')}</div>
        <p class="hint">${has('salt') || has('sugar') ? 'الملح والسكر يذوبان في الماء، فسنضيف الماء إلى خلطتك.' : ''}</p>
        <button class="btn gold big wide" type="button" id="mkMix" ${solids.length >= 2 || (solids.length >= 1 && has('water')) ? '' : 'disabled'}>اصنع خلطتي وصمّم آلتها</button>
        <button class="btn ghost wide" type="button" id="hBack"><svg><use href="#i-back"/></svg>رجوع إلى النتيجة</button>`);
      $$('#task .mcard').forEach((b) => { SC.swatch($('canvas', b), b.dataset.k); b.onclick = () => { const k = b.dataset.k; if (picked.has(k)) picked.delete(k); else picked.add(k); A.sing(k, true); say(esc(D.MATS[k].say), { mat: true, who: MN(k) }); showJar(); draw(); }; });
      $('#mkMix').onclick = () => homeMachine([...picked]);
      $('#hBack').onclick = () => (S.letters.length >= 5 ? results() : souq(false));
    }
    draw();
  }
  function homeMachine(mats) {
    if ((mats.includes('salt') || mats.includes('sugar')) && !mats.includes('water')) mats = mats.concat(['water']);
    const mix = mats.filter((k) => HOME_N[k]).map((k) => [k, HOME_N[k]]);
    const wants = mats.filter((k) => k !== 'water');
    const label = 'خلطتي';
    S.home = { mats, slots: (S.home && S.home.slots) || [null, null, null, null], ok: S.home && S.home.ok, runs: (S.home && S.home.runs) || 0 }; save();
    machineView({
      title: 'آلة خلطتي', mix, brine: mats.includes('salt') ? 0.3 : 0, sweet: mats.includes('sugar') ? 0.3 : 0, wants, label, slots: S.home.slots.slice(),
      intro: `خلطتك: ${mats.map((k) => '<b>' + esc(MN(k)) + '</b>').join(' و')}. ما الخاصية التي تختلف فيها؟ ضع الأدوات المناسبة في الطوابق، بالترتيب الذي تراه، ثم اسحب الذراع.`,
      runsText: () => (S.home.runs ? `جرّبت آلة خلطتك ${n2a(S.home.runs)} ${S.home.runs === 1 ? 'مرة' : 'مرات'}.` : ''),
      onRun: (slots) => { S.home.runs++; S.home.slots = slots; },
      onResult: (r) => { if (r.ok) S.home.ok = true; save(); if (S.letters.length >= 5) saveRecord(); },
      okSay: 'طريقتك نجحت! اقترحتَ طريقة لفصل خلطة من بيتك وجرّبتها بنفسك.',
      okBtn: 'خطّتي لفصل خلطتي',
      onOk: () => homePlan(mats),
      back: homeLab,
    });
  }
  function homePlan(mats) {
    const used = M.slots.filter(Boolean);
    const why = { hand: 'القطع كبيرة نميّزها بأعيننا من لونها وشكلها', sieve: 'الحبيبات الصغيرة تمرّ من ثقوب الغربال والكبيرة تبقى فوقه', magnet: 'الحديد ينجذب للمغناطيس وغيره لا ينجذب', filter: 'ما لا يذوب يبقى على ورق الترشيح ويمرّ الماء وما ذاب فيه', evap: 'الماء يتبخّر بالحرارة ويبقى ما كان ذائبًا فيه' };
    say('هذه خطّتك مكتوبة. يمكنك أن تجرّبها في البيت مع أحد والديك!'); mood('hop');
    task(`<h3>خطّتي لفصل خلطتي</h3><div class="vd ok"><span class="sw"><svg><use href="#i-home"/></svg></span><div><b>خلطتي:</b> ${mats.map((k) => esc(MN(k))).join(' + ')}<br>${used.map((t, i) => `${n2a(i + 1)}) ${esc(TN(t))}: لأنّ ${esc(why[t])}.`).join('<br>')}</div></div>
      <p class="hint">تنبيه للبيت: لا تتذوّق المواد، واطلب مساعدة الكبار عند التسخين.</p>
      <button class="btn gold wide" type="button" id="hAgain">خلطة أخرى</button><button class="btn ghost wide" type="button" id="hRes">${S.letters.length >= 5 ? 'إلى نتيجتي' : 'رجوع'}</button>`);
    $('#hAgain').onclick = () => { S.home = { mats: [], slots: [null, null, null, null], ok: S.home.ok, runs: S.home.runs }; save(); homeLab(); };
    $('#hRes').onclick = () => (S.letters.length >= 5 ? results() : souq(false));
  }

  // ════════ لوحة المعلم ════════
  function qrSVG(text) { try { const q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { return ''; } }
  function teacher() {
    show('scrTeacher'); stopStation(); stage.set(null); A.hush(); A.music(false);
    const recs = store.get(RKEY) || []; const N = recs.length;
    const avg = N ? recs.reduce((a, r) => a + r.score, 0) / N : 0; const cnt = (id) => recs.filter((r) => r.tier === id).length;
    const agg = (f) => { let c = 0, t = 0; recs.forEach((r) => { const o = f(r); if (o) { c += o.c; t += o.t; } }); return t ? Math.round((c / t) * 100) : 0; };
    const byTool = D.TOOL_ORDER.map((t) => { let c = 0, n = 0; recs.forEach((r) => { const v = r.per && r.per.byTool ? r.per.byTool[t] : null; if (v != null) { n++; c += v; } }); return [t, n ? Math.round((c / n) * 100) : 0]; });
    const tierName = (id) => ({ gold: 'ذهبي', silver: 'فضي', trainee: 'متدرّب' }[id] || id);
    $('#teachWrap').innerHTML = `<h2>لوحة المعلم</h2><p>نتائج تلاميذ المسار الثالث (الإثراء) على هذا الجهاز. التقييم: خمس رسائل، لكل رسالة خلطة جديدة يختار لها التلميذ الأداة ثم السبب. تُحسب الرسالة صحيحة إذا كانت الأداة والسبب صحيحين معًا. ذهبي ٥، فضي ٣–٤، متدرّب أقل من ٣.</p>
      <div class="tcards"><div class="rc">عدد التلاميذ<b>${n2a(N)}</b></div><div class="rc">متوسط الدرجة<b>${n2a(avg.toFixed(1))} / ٥</b></div><div class="rc">ذهبي (٥)<b>${n2a(cnt('gold'))}</b></div><div class="rc">فضي (٣–٤)<b>${n2a(cnt('silver'))}</b></div><div class="rc">متدرّب (أقل من ٣)<b>${n2a(cnt('trainee'))}</b></div><div class="rc">اقترحوا خلطة من البيت ونجحت<b>${n2a(recs.filter((r) => r.home && r.home.ok).length)}</b></div></div>
      <div class="bars" style="max-width:none">${[['اختيار الأداة المناسبة', agg((r) => r.per && r.per.tool)], ['التبرير بخاصية المكوّن', agg((r) => r.per && r.per.reason)], ['الأداة الصحيحة من أول تجربة (الدكاكين)', agg((r) => r.per && r.per.firstTool)]].concat(byTool.map(([t, v]) => ['رسالة ' + TN(t), v])).map(([l, v]) => `<div class="bar"><span>${l}</span><span class="tr"><b class="${v < 60 ? 'low' : ''}" style="width:${v}%"></b></span><span>${n2a(v)}٪</span></div>`).join('')}</div>
      <div style="overflow-x:auto;max-height:50vh"><table class="tbl"><thead><tr><th>التلميذ</th><th>التاريخ</th><th>الدرجة</th><th>الوسام</th><th>الأداة</th><th>السبب</th><th>الأداة من أول تجربة</th><th>الفوانيس</th><th>تجارب الآلة</th><th>نجحت بعد</th><th>اسم الآلة</th><th>خلطة من بيتي</th><th>الدقائق</th></tr></thead><tbody>
      ${recs.map((r) => `<tr><td>${esc(r.name)}</td><td>${n2a(new Date(r.date).toLocaleDateString('ar-BH'))}</td><td>${n2a(r.score)} / ٥</td><td>${tierName(r.tier)}</td><td>${n2a(r.per.tool.c)}/${n2a(r.per.tool.t)}</td><td>${n2a(r.per.reason.c)}/${n2a(r.per.reason.t)}</td><td>${n2a(r.per.firstTool.c)}/${n2a(r.per.firstTool.t)}</td><td>${n2a(r.lit)}</td><td>${n2a(r.runs)}</td><td>${r.okRuns ? n2a(r.okRuns) : '–'}</td><td>${esc(r.machine || '–')}</td><td>${r.home ? esc(r.home.mats.map(MN).join(' + ')) + (r.home.ok ? ' ✓' : ' (لم تنجح بعد)') : '–'}</td><td>${n2a(r.mins)}</td></tr>`).join('') || '<tr><td colspan="13">لا توجد نتائج بعد.</td></tr>'}</tbody></table></div>
      <div class="qrBox"><div class="qr">${qrSVG(FULL_URL)}</div><div><b>رابط النشاط للتلاميذ</b><p dir="ltr" style="margin:4px 0;word-break:break-all">${FULL_URL}</p><p class="hint" style="margin:0">النتائج تُحفظ على كل جهاز وحده. صدّرها من كل جهاز ثم اجمعها.</p></div></div>
      <div class="row">${PREVIEW ? '' : '<button class="btn gold" id="tCsv" type="button"><svg><use href="#i-down"/></svg>تصدير النتائج (CSV)</button>'}<button class="btn ghost" id="tBack" type="button">رجوع إلى النشاط</button><button class="btn red" id="tClear" type="button">حذف كل النتائج</button></div>`;
    $('#tBack').onclick = () => { location.hash = ''; };
    if ($('#tCsv')) $('#tCsv').onclick = () => {
      const head = ['الاسم', 'التاريخ', 'الدرجة من 5', 'الوسام', 'الأداة الصحيحة', 'السبب الصحيح', 'الأداة من أول تجربة', 'الفوانيس', 'تجارب الآلة', 'نجحت بعد', 'اسم الآلة', 'خلطة من بيتي', 'نجحت', 'الدقائق'];
      const rows = recs.map((r) => [r.name, new Date(r.date).toLocaleString('en-GB'), r.score, r.tier, r.per.tool.c, r.per.reason.c, r.per.firstTool.c, r.lit, r.runs, r.okRuns || '', r.machine || '', r.home ? r.home.mats.map(MN).join(' + ') : '', r.home && r.home.ok ? 'نعم' : '', r.mins]);
      const csv = '﻿' + [head, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
      const u = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); const a = document.createElement('a'); a.href = u; a.download = 'نتائج-المسار-الثالث.csv'; document.body.appendChild(a); a.click(); a.remove();
    };
    $('#tClear').onclick = async () => { const v = await modal(`<h2 id="mTitle">حذف كل النتائج؟</h2><p>ستُحذف نتائج ${n2a(N)} تلميذ من هذا الجهاز، ولا يمكن استرجاعها.</p><div class="mbtns"><button class="btn red" data-m="y">احذف</button><button class="btn ghost" data-m="n">إلغاء</button></div>`); if (v === 'y') { store.set(RKEY, []); teacher(); } };
  }

  // ════════ البداية والتوجيه ════════
  let posterAnim = null;
  function initTitle() {
    $('#pigeon').innerHTML = pigeonSVG(); lanterns();
    if (!posterAnim) posterAnim = SC.poster($('#posterCv'));
    const p = store.get(PKEY);
    if (p && p.name && p.stormSeen) {
      const box = $('#resumeBox'); box.hidden = false;
      box.innerHTML = `أهلًا ${esc(p.name)}! <button class="link" id="resume" type="button">أكمل رحلتك (${n2a(Object.keys(p.lit || {}).length)} من ٥ فوانيس)</button>`;
      $('#nameIn').value = p.name;
      $('#resume').onclick = () => { A.ac(); S = Object.assign(fresh(p.name), p); resume(); };
    }
  }
  function resume() {
    lanterns(); A.music(true);
    if (S.phase === 'letters' && S.machine.ok) letters();
    else if (S.phase === 'results' || (S.letters.length >= 5)) results();
    else if (S.phase === 'square') square();
    else souq(false);
  }
  $('#nameForm').addEventListener('submit', (e) => {
    e.preventDefault(); const name = $('#nameIn').value.trim().replace(/\s+/g, ' ').slice(0, 24);
    if (!name) { $('#nameIn').focus(); return; }
    A.ac(); A.sfx.ok(); S = fresh(name); save(); storm();
  });
  $('#tTeach').onclick = () => { A.sfx.tap(); location.hash = 'teacher'; };
  $('#homeBtn').onclick = () => { A.sfx.tap(); if (S) souq(false); };
  const setSnd = (on) => { A.prefs.sound = on; A.prefs.voice = on; if (!on) { A.hush(); A.sfx.hum(false); A.sfx.wind(0); } $('#sndBtn use').setAttribute('href', on ? '#i-sound' : '#i-mute'); $('#sndBtn').setAttribute('aria-label', on ? 'إيقاف الأصوات' : 'تشغيل الأصوات'); };
  const setMus = (on) => { A.prefs.music = on; A.music(on); $('#musicBtn use').setAttribute('href', on ? '#i-music' : '#i-nomusic'); $('#musicBtn').setAttribute('aria-label', on ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى'); };
  $('#sndBtn').onclick = () => setSnd(!A.prefs.sound);
  $('#musicBtn').onclick = () => setMus(!A.prefs.music);
  function route() {
    if (location.hash === '#teacher') { teacher(); return; }
    if ($('#scrTeacher').classList.contains('on')) { if (S) resume(); else show('scrTitle'); return; }
    if (!S) show('scrTitle');
  }
  window.addEventListener('hashchange', route);
  if (TEST) { A.prefs.sound = false; A.prefs.music = false; A.prefs.voice = false; }
  initTitle(); route();

  // ———— للاختبار الآلي ————
  window.__p3 = {
    get S() { return S; }, set S(v) { S = v; }, stage, get M() { return M; },
    start(name = 'تجربة') { S = fresh(name); S.stormSeen = true; save(); },
    storm, souq, openShop: (id) => openShop(id), cards: (id) => lab(SHOP(id)), lab: (id) => lab(SHOP(id)), tools: (id) => tools(SHOP(id)), station: (id, t) => station(SHOP(id), t, true), justify: (id, t) => justify(SHOP(id), t, ''), thanks: (id, t) => thanks(SHOP(id), t),
    square, cert, letters, letter, results, homeLab, homeMachine, teacher, festival,
    litAll() { D.SHOPS.forEach((s) => { S.lit[s.id] = true; const r = shopRec(s.id); r.done = true; r.tools = [s.tool]; r.firstTool = true; r.reasonFirst = true; }); save(); lanterns(); },
  };
})();
