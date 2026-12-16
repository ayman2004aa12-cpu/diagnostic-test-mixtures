// سير نشاط «الحياة السرّية داخل الكأس»: الشاشات والمشاهد والمهمات والتقييم ولوحة المعلم
'use strict';
(function () {
  const P2 = window.P2, D = P2.data, SIM = P2.sim, A = P2.audio, ART = P2.art, FILM = P2.film;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const n2a = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // نسخة المعاينة داخل Claude: لا تسمح بالميكروفون ولا بالتنزيل، فنخفي ما يعتمد عليهما
  const PREVIEW = !!window.P2_PREVIEW;
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* التخزين غير متاح */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* */ } },
  };
  const PKEY = 'p2-progress', RKEY = 'p2-records';

  // ———— الحالة ————
  let S = null;
  function fresh(name) {
    return { name, scene: 0, step: 0, boards: {}, captures: {}, captions: {}, edits: {}, score: { 5: [0, 0], 6: [0, 0], 7: [0, 0], 8: [0, 0] }, tried: {}, t0: Date.now(), rushes: {}, narr: {}, jury: null };
  }
  function save() {
    if (!S) return;
    const { rushes, narr, ...rest } = S; // اللقطات والأصوات لا تُحفظ في المتصفح
    store.set(PKEY, rest);
  }
  function attempt(key, sub, ok) {
    if (S.tried[key] !== undefined) return;
    S.tried[key] = ok ? 1 : 0; S.score[sub][1]++; if (ok) S.score[sub][0]++;
    save();
  }
  const rush = (mat) => S.rushes[mat] || (S.rushes[mat] = SIM.scriptedTake(mat, [[2.7, mat === 'sugar' ? 10.5 : 8.5]], 17, 3));

  // ———— الشاشات ————
  function show(id) { $$('.scr').forEach((s) => s.classList.toggle('on', s.id === id)); if (id === 'scrStudio' || id === 'scrEdit') requestAnimationFrame(resize); }

  // ———— «كلاكيت» ————
  let kkEl = null, kkTalkT = 0;
  function mountKK(scene = '') {
    $('#kkSpot').innerHTML = ART.klaket({ scene });
    kkEl = $('#kkSpot .kk');
  }
  function say(html, { speak = true } = {}) {
    const b = $('#bubble'); b.innerHTML = html;
    if (kkEl) { kkEl.classList.add('talk'); clearTimeout(kkTalkT); }
    const plain = html.replace(/<[^>]+>/g, ' ');
    const end = () => { kkEl && kkEl.classList.remove('talk'); };
    if (speak) A.speak(plain, end); else kkTalkT = setTimeout(end, Math.min(4000, 400 + plain.length * 45));
  }
  function kkMood(cls, ms = 700) { if (!kkEl) return; kkEl.classList.remove(cls); void kkEl.offsetWidth; kkEl.classList.add(cls); setTimeout(() => kkEl && kkEl.classList.remove(cls), ms); }

  // ———— المسرح (لوحة الرسم) ————
  const cv = $('#stage'), g = cv.getContext('2d');
  const st = { mode: 'idle', mat: 'salt', idle: null, sim: null, rec: null, t: 0, speed: 1, dir: 1, playing: false, zoom: false, focus: [0, 120], split: null, pourT: 0, pourPlay: false, ptr: null, onLiveTick: null, splitT: 0, stillT: 0 };
  let dpr = 1;
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = cv.getBoundingClientRect();
    cv.width = Math.max(10, Math.round(r.width * dpr)); cv.height = Math.max(10, Math.round(r.height * dpr));
    const e = $('#editCv'); if (e && e.offsetWidth) { const q = e.getBoundingClientRect(); e.width = Math.round(q.width * dpr); e.height = Math.round(q.height * dpr); }
  }
  window.addEventListener('resize', resize);
  function view() {
    const pl = $('#player');
    const res = !pl.hidden ? (pl.offsetHeight + 22) * dpr : 0;
    return { x: 0, y: 0, w: cv.width, h: Math.max(60, cv.height - res) };
  }
  function idleFrame(mat) { const s = new P2.Sim(mat, 3); const f = s.rec.frames[0]; f.tool = [0, 0, 0, 0, 0]; f.p = new Float32Array(f.p.length); return f; }
  function setIdle(mat) {
    st.mat = mat;
    if (mat === 'pour') { st.mode = 'pour'; st.pourT = 0; st.pourPlay = false; st.idle = null; return; }
    st.mode = 'idle'; st.idle = idleFrame(mat);
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if ($('#scrStudio').classList.contains('on')) drawStage(dt);
    if ($('#scrEdit').classList.contains('on')) drawEdit(dt);
    if (jury.clip) drawJuryClip(dt);
    if (posterLive.on) drawPosterArt(dt);
    requestAnimationFrame(loop);
  }
  function bgFull() { g.drawImage(SIM.studioBg(cv.width, cv.height, 'cool'), 0, 0); }
  function drawStage(dt) {
    const v = view();
    if (st.mode === 'pour') {
      if (st.pourPlay) { st.pourT += dt; if (st.pourT >= P2.pour.dur) { st.pourT = P2.pour.dur; st.pourPlay = false; st.onPourEnd && st.onPourEnd(); } }
      bgFull(); P2.pour.draw(g, st.pourT, v, { bg: 'none' }); tc(st.pourT); return;
    }
    if (st.mode === 'split' && st.split) {
      st.splitT += dt;
      const [ra, rb] = st.split, da = SIM.duration(ra), db = SIM.duration(rb), L = Math.max(da, db) + 1.2;
      const t = 0.8 + (st.splitT % L);
      bgFull();
      SIM.draw(g, SIM.frameAt(ra, Math.min(da, t)), { x: v.w / 2, y: 0, w: v.w / 2, h: v.h }, { splashes: ra.splashes, bg: 'none' });
      SIM.draw(g, SIM.frameAt(rb, Math.min(db, t)), { x: 0, y: 0, w: v.w / 2, h: v.h }, { splashes: rb.splashes, bg: 'none' });
      g.fillStyle = '#000'; g.fillRect(v.w / 2 - 3 * dpr, 0, 6 * dpr, cv.height);
      FILM.text(g, D.MAT_NAME[ra.mat] === 'السكر' && st.splitNames ? st.splitNames[0] : (st.splitNames || [])[0] || D.MAT_NAME[ra.mat], v.w * 0.75, 70 * dpr, { font: `800 ${22 * dpr}px "Baloo Bhaijaan 2"` });
      FILM.text(g, (st.splitNames || [])[1] || D.MAT_NAME[rb.mat], v.w * 0.25, 70 * dpr, { font: `800 ${22 * dpr}px "Baloo Bhaijaan 2"` });
      tc(t); return;
    }
    let fr = null, opts = { bg: 'none' };
    if (st.mode === 'live' && st.sim) {
      const sim = st.sim;
      // التحريك بالسحب
      if (st.ptr) sim.stirInput(SIM.screenToGlassX(st.ptr.x, v), dt); else if (!sim.autoStir) sim.releaseStir();
      let acc = dt; while (acc > 1e-4) { const h = Math.min(1 / 60, acc); sim.step(h); acc -= h; }
      fr = sim.live(); opts.splashes = sim.splashes;
      st.onLiveTick && st.onLiveTick(sim);
      tc(sim.t);
    } else if ((st.mode === 'play' || st.mode === 'still') && st.rec) {
      const dur = SIM.duration(st.rec);
      if (st.mode === 'play' && st.playing) {
        st.t += dt * st.speed * st.dir;
        if (st.t >= dur) { st.t = dur; st.playing = false; syncPlayBtn(); }
        if (st.t <= 0) { st.t = 0; st.playing = false; st.dir = 1; syncPlayBtn(); }
        syncScrub();
      }
      fr = SIM.frameAt(st.rec, st.t); opts.splashes = st.rec.splashes;
      tc(st.t);
    } else {
      fr = st.idle || idleFrame(st.mat || 'salt');
      tc(0);
    }
    if (st.zoom && fr) { const f = SIM.focusOf(fr, st.mat); st.focus[0] += (f[0] - st.focus[0]) * Math.min(1, dt * 4); st.focus[1] += (f[1] - st.focus[1]) * Math.min(1, dt * 4); opts.zoom = 2.6; opts.focus = st.focus; }
    bgFull();
    if (fr) SIM.draw(g, fr, v, opts);
  }
  let lastTc = '';
  function tc(t) {
    const s = Math.floor(t), f = Math.floor((t - s) * 24);
    const txt = `00:${String(s).padStart(2, '0')}:${String(f).padStart(2, '0')}`;
    if (txt !== lastTc) { $('#vfTc').textContent = txt; lastTc = txt; }
  }
  function vfMode(txt, rec = false) { $('#vfMode').textContent = txt; $('#vfRec').classList.toggle('on', rec); }

  // التفاعل باللمس على المسرح
  let stageTap = null;
  cv.addEventListener('pointerdown', (e) => {
    const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left) * dpr, y = (e.clientY - r.top) * dpr;
    if (st.mode === 'live') { st.ptr = { x, y }; try { cv.setPointerCapture(e.pointerId); } catch (er) { /* */ } }
    if (stageTap) stageTap(x, y, e);
  });
  cv.addEventListener('pointermove', (e) => { if (st.ptr) { const r = cv.getBoundingClientRect(); st.ptr = { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr }; } });
  const endPtr = () => { st.ptr = null; };
  cv.addEventListener('pointerup', endPtr); cv.addEventListener('pointercancel', endPtr); cv.addEventListener('lostpointercapture', endPtr);

  // ———— مشغّل اللقطات ————
  const scrub = $('#scrub');
  function syncScrub() { if (!st.rec) return; const d = SIM.duration(st.rec); const p = Math.round((st.t / d) * 1000); scrub.value = p; scrub.style.setProperty('--p', p / 10 + '%'); }
  function syncPlayBtn() { $('#pPlay use').setAttribute('href', st.playing && st.dir > 0 ? '#i-pause' : '#i-play'); $('#pPlay').setAttribute('aria-label', st.playing && st.dir > 0 ? 'إيقاف مؤقت' : 'تشغيل'); }
  function setSpeed(sp) { st.speed = sp; $$('.speeds button').forEach((b) => b.classList.toggle('on', +b.dataset.sp === sp)); const bd = $('#vfSpeed'); bd.hidden = sp === 1; bd.textContent = sp === 0.5 ? 'تصوير بطيء ×½' : 'تصوير بطيء جدًا ×⅕'; }
  function setZoom(z) { st.zoom = z; $('#pZoom').setAttribute('aria-pressed', z ? 'true' : 'false'); $('#vfZoom').hidden = !z; }
  function openPlayer(rec) {
    st.rec = rec; st.mode = 'play'; st.t = 0; st.dir = 1; st.playing = true; setSpeed(1); setZoom(false);
    $('#player').hidden = false; $('#marks').innerHTML = ''; syncScrub(); syncPlayBtn(); vfMode('مراجعة اللقطة');
  }
  function closePlayer() { $('#player').hidden = true; st.playing = false; }
  scrub.addEventListener('input', () => { if (!st.rec) return; st.t = (scrub.value / 1000) * SIM.duration(st.rec); st.playing = false; scrub.style.setProperty('--p', scrub.value / 10 + '%'); syncPlayBtn(); });
  $('#pPlay').onclick = () => { A.sfx.tap(); if (st.playing && st.dir > 0) st.playing = false; else { if (st.t >= SIM.duration(st.rec) - 0.01) st.t = 0; st.dir = 1; st.playing = true; } syncPlayBtn(); };
  $('#pRev').onclick = () => { A.sfx.rewind(); if (st.t <= 0.01) st.t = SIM.duration(st.rec); st.dir = -1; st.playing = true; syncPlayBtn(); };
  $('#pStart').onclick = () => { A.sfx.tap(); st.t = 0; st.playing = false; st.dir = 1; syncScrub(); syncPlayBtn(); };
  $('#pStepB').onclick = () => { A.sfx.tap(); st.playing = false; st.t = Math.max(0, st.t - 1 / SIM.FPS); syncScrub(); syncPlayBtn(); };
  $('#pStepF').onclick = () => { A.sfx.tap(); st.playing = false; st.t = Math.min(SIM.duration(st.rec), st.t + 1 / SIM.FPS); syncScrub(); syncPlayBtn(); };
  $$('.speeds button').forEach((b) => (b.onclick = () => { A.sfx.tap(); setSpeed(+b.dataset.sp); }));
  $('#pZoom').onclick = () => { A.sfx.tap(); setZoom(!st.zoom); };
  let onShot = null;
  $('#pShot').onclick = () => { if (!st.rec) return; A.sfx.shutter(); const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); onShot && onShot(st.t); };
  document.addEventListener('keydown', (e) => {
    if ($('#player').hidden || !$('#scrStudio').classList.contains('on') || e.target.tagName === 'INPUT') return;
    if (e.key === ' ') { e.preventDefault(); $('#pPlay').click(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); $('#pStepB').click(); }
    if (e.key === 'ArrowRight') { e.preventDefault(); $('#pStepF').click(); }
    if (e.key === 'Enter' && e.target === document.body) { e.preventDefault(); $('#pShot').click(); }
  });

  // ———— أدوات اللوحة الجانبية ————
  const task = $('#task');
  function setTask(html) { task.innerHTML = html; task.scrollTop = 0; }
  function nextBtn(label = 'التالي', cls = 'gold') { return `<div class="row end"><button class="btn ${cls}" data-next>${label} ←</button></div>`; }
  function onNext(fn) { const b = $('[data-next]', task); if (b) { b.onclick = () => { A.sfx.tap(); fn(); }; setTimeout(() => b.focus({ preventScroll: true }), 50); } }
  function sceneDots() {
    $('#sceneDots').innerHTML = D.SCENES.map((s, i) => `<i class="${i < S.scene ? 'done' : i === S.scene ? 'on' : ''}"></i>`).join('');
  }
  function optsHTML(opts, ok) {
    return `<div class="opts">${opts.map((o, i) => { const t = typeof o === 'string' ? { t: o } : o; return `<button class="opt" data-i="${i}">${t.ic ? `<svg class="oi"><use href="#${t.ic}"/></svg>` : ''}${t.sw ? `<span class="sw" style="background:${t.sw}"></span>` : ''}<span>${esc(t.t)}</span></button>`; }).join('')}</div><div id="fb"></div>`;
  }
  // سؤال اختيار مع إعادة المحاولة، والمحاولة الأولى وحدها تُحسب
  function choose({ q, opts, ok, key, sub, good, hint, onDone }) {
    setTask(`<h3>${esc(q)}</h3>${optsHTML(opts, ok)}`);
    $$('.opt', task).forEach((b) => (b.onclick = () => {
      const i = +b.dataset.i; const right = i === ok;
      if (sub) attempt(key, sub, right);
      if (right) {
        A.sfx.ok(); b.classList.add('ok'); $$('.opt', task).forEach((x) => { if (x !== b) { x.classList.add('dim'); x.disabled = true; } });
        b.disabled = true; kkMood('hop'); if (good) say(good);
        $('#fb').innerHTML = (good ? `<div class="feedback">${esc(good)}</div>` : '') + nextBtn();
        onNext(onDone);
      } else {
        A.sfx.no(); b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 450);
        if (hint) { say(hint); $('#fb').innerHTML = `<div class="feedback warn">${esc(hint)}</div>`; }
      }
    }));
  }

  // ———— محرّك المشاهد ————
  function scene() { return D.SCENES[S.scene]; }
  function startScene() {
    tok++; clearTimeout(benchTimer); st.onLiveTick = null; stageTap = null; onShot = null;
    const sc = scene();
    if (!sc) { premiere(); return; }
    save(); sceneDots();
    if (sc.edit) { editRoom(sc); return; }
    show('scrStudio');
    mountKK(`المشهد ${n2a(sc.n)}`);
    closePlayer(); $('#bench').hidden = true; setIdle(sc.mat);
    vfMode('استعداد');
    // بطاقة المشهد
    const fx = $('#slateFx'); $('#slateScene').textContent = `المشهد ${n2a(sc.n)}`; $('#slateTitle').textContent = `«${sc.title}»`; $('#slateDir').textContent = S.name;
    fx.classList.remove('clap'); fx.hidden = false; A.sfx.whoosh();
    setTask('');
    say(`المشهد ${n2a(sc.n)}: «${sc.title}»`, { speak: true });
    const my = tok;
    setTimeout(() => { if (my === tok) { fx.classList.add('clap'); A.sfx.clap(); } }, 900);
    setTimeout(() => { if (my === tok) { fx.hidden = true; runStep(); } }, 1700);
  }
  function nextStep() { S.step++; save(); runStep(); }
  function nextScene() { S.scene++; S.step = 0; save(); startScene(); }
  let tok = 0;
  function runStep() {
    tok++; clearTimeout(benchTimer);
    const sc = scene(); const stp = sc.steps[S.step];
    stageTap = null; onShot = null; st.onLiveTick = null; $('#stirHint').hidden = true;
    if (!stp) { nextScene(); return; }
    const fn = STEPS[stp.t]; fn(stp, sc);
  }

  const STEPS = {
    say(stp) {
      let i = 0;
      const show1 = () => {
        say(stp.lines[i]);
        setTask(nextBtn(i < stp.lines.length - 1 ? 'التالي' : 'هيا بنا'));
        onNext(() => { i++; if (i < stp.lines.length) show1(); else nextStep(); });
      };
      show1();
    },

    board(stp, sc) {
      const nm = sc.mat === 'sugar' ? 'المسحوق المجهول' : D.MAT_NAME[sc.mat];
      say(`لوحة القصة: ماذا تتوقع أن يحدث لـ<b>${nm}</b> عندما نضعه في الماء ونحرّكه؟ ارسم توقّعك باختيار لوحة.`);
      setIdle(sc.mat);
      setTask(`<h3>ارسم لوحة القصة: توقّعي</h3><div class="boards">${D.BOARD.map((b) => `<button class="boardOpt" data-b="${b.id}">${ART.board(b.id, sc.mat)}<span>${esc(b.t)}</span></button>`).join('')}</div><div class="row end"><button class="btn gold" id="pin" disabled>ثبّت لوحة القصة ←</button></div>`);
      let pick = null;
      $$('.boardOpt', task).forEach((b) => (b.onclick = () => { A.sfx.tap(); pick = b.dataset.b; $$('.boardOpt', task).forEach((x) => x.classList.toggle('sel', x === b)); $('#pin').disabled = false; }));
      $('#pin').onclick = () => { A.sfx.ok(); S.boards[sc.mat] = pick; save(); say('ثبّتنا لوحة القصة! الآن لنرَ ماذا سيحدث فعلًا أمام الكاميرا.'); setTimeout(nextStep, 900); };
    },

    shoot(stp, sc) {
      setIdle(sc.mat); vfMode('استعداد');
      say(stp.tip ? 'كل شيء جاهز: الكأس والماء والكاميرا. حين تضغط «أكشن!» سأبدأ التسجيل وأضع المادة في الماء.' : 'الكاميرا جاهزة. اضغط «أكشن!» لنبدأ التصوير.');
      setTask(`<h3>التصوير</h3><p>راقب جيدًا ماذا يحدث للمادة لحظة بلحظة.</p><button class="btn red bigAction clap pulse" id="action">🎬 أكشن!</button>`);
      $('#action').onclick = () => {
        A.unlock(); A.sfx.clap(); kkMood('hop');
        const sim = new P2.Sim(sc.mat, 5 + S.scene * 3 + Math.floor(Math.random() * 1000));
        st.sim = sim; st.mode = 'live'; vfMode('تصوير', true); A.sfx.rec();
        const isDis = sc.mat === 'salt' || sc.mat === 'sugar';
        let phase = 'drop', noStirT = 0, doneAt = 0, prompted = false;
        setTask(`<h3>نصوّر الآن…</h3><p id="liveTxt">انظر إلى المادة وهي تدخل الماء.</p><div class="meter" aria-hidden="true"><b id="stirM"></b></div><button class="btn ghost" id="autoStir" hidden>✋ اضغط مطولًا: حرّك عني</button>`);
        say(sc.mat === 'oil' ? 'نسكب الزيت الآن… راقب أين يذهب!' : 'أضع المادة في الماء… راقب!', { speak: false });
        const ab = $('#autoStir');
        const on = (e) => { e.preventDefault(); sim.setAutoStir(true); }, off = () => sim.setAutoStir(false);
        ab.addEventListener('pointerdown', on); ab.addEventListener('pointerup', off); ab.addEventListener('pointerleave', off); ab.addEventListener('pointercancel', off);
        ab.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); sim.setAutoStir(true); } });
        ab.addEventListener('keyup', off);
        let swishT = 0;
        st.onLiveTick = (s) => {
          const m = s.metrics();
          $('#stirM') && ($('#stirM').style.width = Math.min(100, (Math.abs(s.omega) / 7.5) * 130) + '%');
          if (Math.abs(s.omega) > 2 && performance.now() - swishT > 260) { swishT = performance.now(); A.sfx.swish(); }
          if (phase === 'drop' && s.t >= s.dipAt) {
            phase = 'stir'; $('#stirHint').hidden = false; ab.hidden = false;
            say('حرّك الماء بالملعقة: اسحب إصبعك يمينًا ويسارًا داخل الكأس بسرعة!');
            $('#liveTxt').textContent = isDis ? 'حرّك حتى ترى ماذا يحدث للمادة.' : 'حرّك الماء بقوة.';
          }
          if (phase === 'stir') {
            if (Math.abs(s.omega) < 0.5) noStirT += 1 / 60; else noStirT = 0;
            if (noStirT > 6 && !prompted) { prompted = true; say('اسحب داخل الكأس… أو اضغط مطولًا على زر «حرّك عني».'); }
            if (noStirT > 12) { s.setAutoStir(true); }
            if (Math.abs(s.omega) > 1) $('#stirHint').hidden = true;
            const enough = isDis ? m.final : (s.stirAcc >= stp.stirNeed && (sc.mat !== 'oil' || m.dispersed > 0.35));
            if (isDis && s.t - s.dipAt > 16) s.setAutoStir(true);
            if (!isDis && s.t - s.dipAt > 12 && !enough) s.setAutoStir(true);
            if (enough) {
              phase = 'wait'; s.setAutoStir(false); $('#stirHint').hidden = true; ab.hidden = true;
              say(isDis ? 'توقّف! انظر جيدًا… ماذا حدث؟' : 'توقّف عن التحريك الآن، وانتظر… لاحظ ماذا يحدث.');
              $('#liveTxt').textContent = 'توقّف وانتظر… الكاميرا ما زالت تصوّر.';
            }
          }
          if (phase === 'wait') {
            if (m.final && !doneAt) doneAt = s.t;
            if ((doneAt && s.t - doneAt > 1.6) || s.t > 45) { phase = 'cut'; finishShot(s); }
          }
        };
      };
      const finishShot = (s) => {
        st.onLiveTick = null; s.setAutoStir(false);
        S.rushes[sc.mat] = s.rec; st.rec = s.rec; st.mode = 'still'; st.t = SIM.duration(s.rec);
        vfMode('قطع!'); A.sfx.clap(); kkMood('hop');
        say('قطع! صوّرنا لقطة رائعة. لنشاهدها الآن في غرفة المراجعة.');
        setTask(nextBtn('راجع اللقطة'));
        onNext(nextStep);
      };
    },

    capture(stp, sc) {
      const rec = rush(sc.mat); openPlayer(rec);
      const caps = S.captures[sc.mat] = S.captures[sc.mat] || {};
      const slots = stp.slots; let sel = slots.find((s) => caps[s] == null) || slots[0];
      const intro = stp.tip
        ? 'هذه لقطتك! اسحب شريط الزمن، أو شغّلها «بطيء جدًا»، أو رجّع الزمن إلى الوراء. وحين تجد اللحظة المناسبة اضغط «التقط».'
        : `التقط ${slots.length > 1 ? `${n2a(slots.length)} لحظات دليل` : 'لحظة الدليل'} من لقطتك.`;
      say(intro);
      const render = () => {
        setTask(`<h3>لحظات الدليل</h3><p>اختر الخانة، ثم التقط لها لحظة من اللقطة.</p>
          <div class="strip">${slots.map((s) => `<button class="slot ${s === sel ? 'sel' : ''} ${caps[s] != null ? 'ok' : ''}" data-s="${s}"><span class="sl">${D.SLOT[s].t}</span><canvas width="160" height="120" data-c="${s}"></canvas><span class="cap">${caps[s] != null ? esc((D.SLOT_LABEL[sc.mat] || {})[s] || '') : esc(D.SLOT[s].d)}</span></button>`).join('')}</div>
          <div id="fb"></div>${slots.every((s) => caps[s] != null) ? nextBtn() : ''}`);
        slots.forEach((s) => { if (caps[s] != null) thumb($(`canvas[data-c="${s}"]`, task), rec, caps[s]); });
        $$('.slot', task).forEach((b) => (b.onclick = () => { A.sfx.tap(); sel = b.dataset.s; render(); }));
        $('#marks').innerHTML = slots.filter((s) => caps[s] != null).map((s) => `<i style="left:${(caps[s] / SIM.duration(rec)) * 100}%"></i>`).join('');
        if (slots.every((s) => caps[s] != null)) onNext(() => { closePlayer(); st.mode = 'still'; st.t = SIM.duration(rec); nextStep(); });
      };
      render();
      onShot = (t) => {
        const fr = SIM.frameAt(rec, t); const ph = fr.m.phase;
        const ok = ph === sel;
        attempt(`cap-${sc.mat}-${sel}`, 6, ok);
        if (ok) {
          caps[sel] = t; save(); A.sfx.ok(); kkMood('hop');
          const lbl = (D.SLOT_LABEL[sc.mat] || {})[sel] || '';
          say(`لحظة دليل ممتازة! «${D.SLOT[sel].t}»: ${lbl}.`);
          sel = slots.find((s) => caps[s] == null) || sel;
          render();
          if (slots.every((s) => caps[s] != null)) say(slots.length > 1 ? 'جمعتَ كل لحظات الدليل! انظر كيف تغيّرت المادة من لقطة إلى أخرى.' : 'هذا هو الدليل! المسحوق ذاب واختفى.');
        } else {
          A.sfx.no();
          const h = ((D.CAPTURE_HINT[sc.mat] || {})[sel] || {})[ph] || 'هذه اللحظة لا تناسب هذه الخانة. انظر جيدًا وجرّب لحظة أخرى.';
          say(h); $('#fb').innerHTML = `<div class="feedback warn">${esc(h)}</div>`;
        }
      };
    },

    where(stp, sc) {
      const rec = rush(sc.mat); closePlayer(); st.rec = rec; st.mode = 'still'; st.t = SIM.duration(rec); setZoom(false); vfMode('آخر لقطة');
      say(stp.q);
      setTask(`<h3>${esc(stp.q)}</h3><p>اضغط على الكأس في المكان الذي تراه فيه.</p><div class="row"><button class="btn ghost" id="noSee">🔍 لا أراه في أي مكان</button><button class="btn ghost" id="zt">عدسة مقرّبة</button></div><div id="fb"></div>`);
      $('#zt').onclick = () => { A.sfx.tap(); setZoom(!st.zoom); };
      const judge = (region, x, y) => {
        const ok = region === stp.ok;
        attempt(`where-${sc.mat}`, 6, ok);
        if (x != null) tapMark(x, y, ok);
        if (ok) {
          A.sfx.ok(); kkMood('hop'); say(stp.good); stageTap = null;
          $('#fb').innerHTML = `<div class="feedback">${esc(stp.good)}</div>` + nextBtn();
          onNext(() => { setZoom(false); nextStep(); });
        } else {
          A.sfx.no();
          const h = (stp.hint || {})[region] || (region === 'air' || region === 'out' ? 'اضغط داخل الماء في الكأس.' : 'انظر مرة أخرى بدقة.');
          say(h); $('#fb').innerHTML = `<div class="feedback warn">${esc(h)}</div>`;
        }
      };
      $('#noSee').onclick = () => judge('none');
      stageTap = (x, y) => {
        if (st.zoom) { setZoom(false); say('أغلقتُ العدسة المقرّبة. اضغط الآن على مكان المادة.'); return; }
        const r = SIM.regionAt(x, y, view());
        if (r === 'air' || r === 'out') { A.sfx.tap(); say('اضغط داخل الماء في الكأس.'); return; }
        judge(r, x, y);
      };
    },

    caption(stp, sc) {
      say('كل فيلم وثائقي يحتاج تعليقًا مكتوبًا. اختر الجملة التي تصف ما صوّرته بدقة.');
      choose({ q: stp.q, opts: stp.opts, ok: stp.ok, key: `cap-text-${sc.mat}`, sub: stp.sub, good: 'تعليق دقيق! سيظهر تحت مشهدك في الفيلم.', hint: stp.hint,
        onDone: () => { S.captions[sc.mat] = stp.opts[stp.ok]; save(); nextStep(); } });
    },

    narrate(stp, sc) {
      const cap = S.captions[sc.mat] || '';
      if (PREVIEW || !A.mic.supported()) { say(PREVIEW ? 'التسجيل الصوتي يعمل في الرابط الكامل للنشاط. هنا سنضع تعليقك المكتوب في الفيلم.' : 'لا يمكن تسجيل الصوت على هذا الجهاز، لذلك سنضع تعليقك المكتوب في الفيلم.'); setTask(nextBtn()); onNext(nextStep); return; }
      say('الآن صوتك! سجّل تعليقًا صوتيًا لمشهدك: اقرأ التعليق أو صِف ما رأيته بكلماتك.');
      let take = S.narr[sc.mat] || null, h = null, timer = 0;
      const render = (state) => {
        setTask(`<h3>التعليق الصوتي</h3><p>اقرأ بصوت واضح:</p><div class="feedback" style="background:#fbf6e9;color:#1f2433;border-color:#e8dcbc">«${esc(cap)}»</div>
          ${state === 'rec' ? `<p><span class="recDot"></span> أسجّل الآن… <b id="secs">٠</b> ثانية</p><div class="level"><b id="lvl"></b></div><button class="btn red bigAction" id="mStop"><svg><use href="#i-stop"/></svg>أوقف التسجيل</button>`
            : `<div class="row"><button class="btn red" id="mRec"><svg><use href="#i-mic"/></svg>${take ? 'أعد التسجيل' : 'ابدأ التسجيل'}</button>${take ? '<button class="btn ghost" id="mPlay"><svg><use href="#i-play"/></svg>اسمع صوتي</button>' : ''}</div>
            <div class="row end">${take ? '<button class="btn gold" id="mOk">اعتمد صوتي ←</button>' : ''}<button class="btn ghost" id="mSkip">تخطَّ</button></div>`}<div id="fb"></div>`);
        if (state === 'rec') { $('#mStop').onclick = stop; return; }
        $('#mRec').onclick = start;
        if (take) { $('#mPlay').onclick = () => { A.sfx.tap(); new Audio(take.url).play().catch(() => {}); }; $('#mOk').onclick = () => { A.sfx.ok(); S.narr[sc.mat] = take; say('صوت رائع! سيكون في فيلمك.'); setTimeout(nextStep, 700); }; }
        $('#mSkip').onclick = () => { A.sfx.tap(); nextStep(); };
      };
      const start = async () => {
        A.unlock(); A.hush();
        try {
          h = await A.mic.start((lv) => { const b = $('#lvl'); if (b) b.style.width = Math.min(100, lv * 220) + '%'; });
        } catch (e) {
          say('لم أستطع فتح الميكروفون. اسمح للمتصفح باستعماله، أو اضغط «تخطَّ» وسنستعمل تعليقك المكتوب.');
          $('#fb').innerHTML = '<div class="feedback warn">الميكروفون غير متاح. يمكنك المتابعة بالتعليق المكتوب.</div>'; return;
        }
        render('rec'); let s = 0;
        timer = setInterval(() => { s++; const el = $('#secs'); if (el) el.textContent = n2a(s); if (s >= 15) stop(); }, 1000);
      };
      const stop = async () => {
        clearInterval(timer); if (!h) return; const hh = h; h = null;
        const r = await hh.stop(); if (r && r.dur > 0.4) take = r;
        render('idle');
        if (!take) $('#fb').innerHTML = '<div class="feedback warn">لم يُسمع صوت واضح. جرّب مرة أخرى وتكلّم قرب الجهاز.</div>';
      };
      render('idle');
    },

    reflect(stp, sc) {
      const pred = S.boards[sc.mat], truth = D.TRUTH[sc.mat];
      const match = pred === truth;
      const caps = S.captures[sc.mat] || {}; const last = caps.after != null ? caps.after : SIM.duration(rush(sc.mat));
      say(match ? 'توقّعك في لوحة القصة طابق ما صوّرته! عين مخرج خبير.' : 'الحقيقة فاجأتنا! هكذا يتعلّم العلماء: نتوقّع، ثم نلاحظ، ثم نصحّح توقّعنا.');
      setTask(`<h3>لوحة القصة أمام الحقيقة</h3><div class="boards" style="grid-template-columns:1fr 1fr">
        <div class="boardOpt">${ART.board(pred || 'gone', sc.mat)}<span>توقّعي: ${esc((D.BOARD.find((b) => b.id === pred) || {}).t || '')}</span></div>
        <div class="boardOpt ${match ? 'sel' : ''}"><canvas width="240" height="260" id="realC" style="width:100%;border-radius:8px"></canvas><span>ما صوّرته: ${esc(D.BOARD.find((b) => b.id === truth).t)}</span></div></div>
        <div class="feedback ${match ? '' : 'warn'}">${match ? 'توقّع صحيح 🎯' : 'لا بأس! المخرج الذكي يغيّر توقّعه حين يرى الدليل.'}</div>${nextBtn()}`);
      thumb($('#realC'), rush(sc.mat), last);
      onNext(nextStep);
    },

    cut(stp, sc) {
      bench({ fill: '#d5aa6a', act: stp.act, cap: stp.say });
      say(stp.say);
      setTask('<h3>انتبه يا مخرج!</h3><p>إذا كان ما يفعله كلاكيت خطرًا فاضغط «أوقف التصوير!».</p>');
      benchDecide(9000, (cut) => {
        const ok = cut === true;
        attempt('cut-sand', 5, ok);
        benchStamp(ok ? 'cut' : 'miss');
        if (ok) { A.sfx.ok(); } else { A.sfx.alarm(); }
        say(ok ? stp.good : stp.miss);
        setTask(`<div class="feedback ${ok ? '' : 'warn'}">${esc(ok ? stp.good : stp.miss)}</div>${nextBtn()}`);
        onNext(() => { $('#bench').hidden = true; nextStep(); });
      });
    },

    referee(stp) {
      let i = 0, right = 0; const my = tok;
      setTask('<h3>أنت الحَكَم</h3><p>آمن؟ اضغط «استمر». خطر؟ اضغط «أوقف التصوير!».</p><div id="refProg"></div>');
      const one = () => {
        const it = stp.items[i];
        $('#refProg').innerHTML = `<p>الفحص ${n2a(i + 1)} من ${n2a(stp.items.length)}</p>`;
        bench({ fill: '#f7f7f4', act: it.act, cap: it.say });
        say(it.say, { speak: true });
        benchDecide(10000, (cut) => {
          const ok = it.safe ? cut !== true : cut === true; // لا ضغط = استمرار
          attempt(`ref-${i}`, 5, ok); if (ok) right++;
          benchStamp(cut ? 'cut' : 'go');
          if (ok) A.sfx.ok(); else A.sfx.no();
          say((ok ? 'أصبت! ' : 'انتبه! ') + it.why);
          setTimeout(() => {
            if (my !== tok) return;
            i++;
            if (i < stp.items.length) one();
            else {
              $('#bench').hidden = true;
              say(`حكّمتَ ${n2a(right)} من ${n2a(stp.items.length)} بشكل صحيح. تذكّر: ننظر، ونلمس بالقفاز، ونشمّ بالتلويح… ولا نتذوّق أبدًا.`);
              setTask(nextBtn('إلى التصوير')); onNext(nextStep);
            }
          }, 2600);
        });
      };
      one();
    },

    q(stp, sc) {
      if (stp.clip === 'saltSugar') { st.split = [rush('salt'), rush('sugar')]; st.splitNames = ['الملح', 'المسحوق المجهول']; st.splitT = 0; st.mode = 'split'; closePlayer(); }
      else { closePlayer(); }
      say(stp.q);
      choose({ q: stp.q, opts: stp.opts, ok: stp.ok, key: `q-${sc.id}-${S.step}`, sub: stp.sub, good: stp.good, hint: stp.hint, onDone: () => { if (st.mode === 'split') { st.mode = 'still'; st.rec = rush(sc.mat); st.t = SIM.duration(st.rec); } nextStep(); } });
    },

    label(stp, sc) {
      bench({ fill: '#f7f7f4', act: '', cap: 'قرأنا الملصق: إنه «سكر»!', label: 'سكر' });
      $('.bBtns', $('#bench')).innerHTML = ''; $('.timer', $('#bench')).hidden = true;
      A.sfx.sparkle();
      say('قرأنا الملصق: إنه سكر! هكذا نعرف ما لا تخبرنا به العين، بلا تذوّق.');
      S.captions.sugar = 'المسحوق المجهول ذاب في الماء واختفى مثل الملح، وقرأنا الملصق فعرفنا أنه سكر.'; save();
      setTask(nextBtn()); onNext(() => { $('#bench').hidden = true; nextStep(); });
    },

    pour(stp) {
      st.mode = 'pour'; st.pourT = 0; st.pourPlay = false; closePlayer(); vfMode('استعداد');
      say('اضغط «شغّل اللقطة» وراقب الماء جيدًا.');
      const ui = (done) => {
        setTask(`<h3>لقطة السكب</h3><div class="row"><button class="btn ${done ? 'ghost' : 'red'}" id="pPlayPour"><svg><use href="#${done ? 'i-again' : 'i-play'}"/></svg>${done ? 'شاهدها مرة أخرى' : 'شغّل اللقطة'}</button></div>${done ? nextBtn() : ''}`);
        $('#pPlayPour').onclick = () => { A.unlock(); A.sfx.pour(); st.pourT = 0; st.pourPlay = true; vfMode('تصوير', true); };
        if (done) onNext(() => { st.onPourEnd = null; nextStep(); });
      };
      st.onPourEnd = () => { vfMode('قطع!'); ui(true); say('ماذا لاحظت؟ قارن الماء في الكأس بالماء في الصحن.'); };
      ui(false);
    },
  };

  function thumb(c, rec, t) {
    if (!c) return; const x = c.getContext('2d');
    SIM.draw(x, SIM.frameAt(rec, t), { x: 0, y: 0, w: c.width, h: c.height }, { splashes: rec.splashes, bg: 'cool' });
  }
  function tapMark(x, y, ok) {
    const m = document.createElement('div'); m.className = 'tapMark ' + (ok ? 'ok' : 'bad');
    m.style.left = x / dpr + 'px'; m.style.top = y / dpr + 'px';
    $('#stageWrap').appendChild(m); setTimeout(() => m.remove(), 1200);
  }

  // ———— منضدة الفحص («أوقف التصوير!») ————
  let benchKK = null, benchTimer = 0;
  function bench({ fill, act, cap, label = '' }) {
    const b = $('#bench'); b.hidden = false;
    b.innerHTML = `<div class="bScene">${ART.jar({ fill, label })}${ART.klaket({ cls: 'benchKK', scene: '' })}</div>
      <p class="actCap">${esc(cap)}</p><div class="timer"><b></b></div>
      <div class="bBtns"><button class="btn red" data-cut><svg><use href="#i-hand"/></svg>أوقف التصوير!</button><button class="btn green" data-go><svg><use href="#i-check"/></svg>استمر</button></div>`;
    benchKK = $('.benchKK', b);
    if (act) { setTimeout(() => benchKK && benchKK.classList.add('act-' + act), 350); }
  }
  function benchDecide(ms, cb) {
    const b = $('#bench'); let done = false;
    const bar = $('.timer b', b);
    if (bar) { bar.style.transition = 'none'; bar.style.transform = 'scaleX(1)'; requestAnimationFrame(() => { bar.style.transition = `transform ${ms}ms linear`; bar.style.transform = 'scaleX(0)'; }); }
    const fin = (v) => { if (done) return; done = true; clearTimeout(benchTimer); $$('.bBtns button', b).forEach((x) => (x.disabled = true)); cb(v); };
    $('[data-cut]', b).onclick = () => { A.sfx.buzz(); fin(true); };
    $('[data-go]', b).onclick = () => { A.sfx.tap(); fin(false); };
    benchTimer = setTimeout(() => fin(null), ms);
  }
  function benchStamp(kind) {
    const b = $('#bench .bScene'); if (!b) return;
    const s = document.createElement('div');
    s.className = 'stamp ' + (kind === 'go' ? 'go' : 'cut');
    s.textContent = kind === 'cut' ? 'قطع!' : kind === 'go' ? 'استمر ✓' : 'كان يجب الإيقاف!';
    b.appendChild(s);
    if (benchKK && kind === 'cut') { benchKK.className = 'kk benchKK stopped'; }
  }

  // ———— غرفة المونتاج ————
  const ecv = $('#editCv'), eg = ecv.getContext('2d');
  const ed = { sc: null, ra: null, rb: null, t: 0, place: {}, sel: null, done: false };
  function editRoom(sc) {
    show('scrEdit'); A.hush();
    ed.sc = sc; ed.ra = rush(sc.a); ed.rb = rush(sc.b); ed.t = 0; ed.place = {}; ed.sel = null; ed.done = false;
    $('#editTitle').textContent = sc.title;
    $('#lblA').textContent = D.MAT_NAME[sc.a]; $('#lblB').textContent = D.MAT_NAME[sc.b];
    $('#zA').textContent = `${D.MAT_NAME[sc.a]} فقط`; $('#zB').textContent = `${D.MAT_NAME[sc.b]} فقط`;
    $('#kkEdit').innerHTML = ART.klaket({ scene: 'مونتاج' });
    $('#editMsg').textContent = `شاهد لقطتيك جنبًا إلى جنب. ضع كل بطاقة تحت مادتها، أو في «كلاهما» إذا كانت تصف ${D.MAT_NAME[sc.a]} و${D.MAT_NAME[sc.b]} معًا.`;
    A.speak($('#editMsg').textContent, () => {});
    const chips = shuffle(sc.chips.map((c, i) => ({ ...c, i })));
    $('#chips').innerHTML = chips.map((c) => `<button class="chip" data-i="${c.i}">${esc(c.t)}</button>`).join('');
    $$('.zone .zin').forEach((z) => (z.innerHTML = ''));
    const btn = $('#editCheck'); btn.textContent = 'راجع المونتاج'; btn.onclick = checkEdit;
    $$('#chips .chip').forEach(bindChip);
    requestAnimationFrame(resize);
  }
  function placeChip(chip, zone) {
    const i = +chip.dataset.i;
    chip.classList.remove('sel', 'bad', 'ok');
    if (!zone) { $('#chips').appendChild(chip); delete ed.place[i]; }
    else { $(`.zone[data-z="${zone}"] .zin`).appendChild(chip); ed.place[i] = zone; }
    ed.sel = null; A.sfx.tap();
  }
  function bindChip(ch) {
    let drag = null, sx = 0, sy = 0, moved = false;
    ch.addEventListener('pointerdown', (e) => {
      if (ed.done || ch.classList.contains('ok')) return;
      sx = e.clientX; sy = e.clientY; moved = false;
      try { ch.setPointerCapture(e.pointerId); } catch (er) { /* */ }
    });
    ch.addEventListener('pointermove', (e) => {
      if (!ch.hasPointerCapture || !ch.hasPointerCapture(e.pointerId)) return;
      if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) {
        moved = true; drag = ch.cloneNode(true); drag.classList.add('drag'); document.body.appendChild(drag);
      }
      if (drag) {
        drag.style.left = e.clientX - drag.offsetWidth / 2 + 'px'; drag.style.top = e.clientY - drag.offsetHeight / 2 + 'px';
        $$('.zone').forEach((z) => { const r = z.getBoundingClientRect(); z.classList.toggle('hot', e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom); });
      }
    });
    const up = (e) => {
      if (drag) {
        drag.remove(); drag = null;
        const z = $$('.zone').find((zz) => zz.classList.contains('hot')); $$('.zone').forEach((zz) => zz.classList.remove('hot'));
        if (z) placeChip(ch, z.dataset.z);
        else { const r = $('#chips').getBoundingClientRect(); if (e.clientY >= r.top - 10) placeChip(ch, null); }
      } else if (!moved) {
        // اختيار بالنقر ثم النقر على المنطقة
        if (ed.done || ch.classList.contains('ok')) return;
        const zin = ch.closest('.zone');
        if (ed.sel && ed.sel !== ch && zin) { placeChip(ed.sel, zin.dataset.z); return; }
        A.sfx.tap();
        if (ed.sel === ch) { ch.classList.remove('sel'); ed.sel = null; return; }
        $$('.chip').forEach((c) => c.classList.remove('sel')); ch.classList.add('sel'); ed.sel = ch;
        $('#editMsg').textContent = 'الآن اضغط على المكان المناسب لهذه البطاقة.';
      }
    };
    ch.addEventListener('pointerup', up); ch.addEventListener('pointercancel', () => { if (drag) { drag.remove(); drag = null; } });
  }
  $$('.zone').forEach((z) => {
    const act = () => { if (ed.sel) placeChip(ed.sel, z.dataset.z); };
    z.addEventListener('click', (e) => { if (e.target.closest('.chip')) return; act(); });
    z.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
  });
  $('#chips').addEventListener('click', (e) => { if (e.target === $('#chips') && ed.sel && ed.sel.parentElement !== $('#chips')) placeChip(ed.sel, null); });
  function checkEdit() {
    const sc = ed.sc;
    if (Object.keys(ed.place).length < sc.chips.length) { A.sfx.no(); $('#editMsg').textContent = 'ضع كل البطاقات في أماكنها أولًا.'; return; }
    let wrong = 0;
    sc.chips.forEach((c, i) => {
      const ch = $(`.chip[data-i="${i}"]`); const ok = ed.place[i] === c.z;
      attempt(`edit-${sc.id}-${i}`, c.z === 'both' ? 7 : 8, ok);
      if (ok) { ch.classList.add('ok'); } else { wrong++; ch.classList.add('bad'); }
    });
    if (wrong) {
      A.sfx.no();
      $('#editMsg').textContent = `${n2a(wrong)} ${wrong > 2 ? 'بطاقات' : wrong === 2 ? 'بطاقتان' : 'بطاقة'} في غير مكانها، فأعدتُها إليك. شاهد اللقطتين مرة أخرى: هل الصفة للمادتين معًا أم لواحدة فقط؟`;
      setTimeout(() => { $$('.chip.bad').forEach((c) => placeChip(c, null)); }, 900);
      return;
    }
    ed.done = true; A.sfx.fanfare(); S.edits[sc.id] = { sim: sc.sim, dif: sc.dif }; save();
    const m = `مونتاج رائع! وجه التشابه: ${sc.sim}. وجه الاختلاف: ${sc.dif}.`;
    $('#editMsg').textContent = m; A.speak(m, () => {});
    const btn = $('#editCheck'); btn.textContent = 'التالي ←'; btn.onclick = () => { A.sfx.tap(); A.hush(); nextScene(); };
  }
  function drawEdit(dt) {
    if (!ed.ra || !ecv.width) return;
    ed.t += dt;
    const da = SIM.duration(ed.ra), db = SIM.duration(ed.rb), L = Math.max(da, db) + 1.5;
    const t = 0.8 + (ed.t % L);
    const W = ecv.width, H = ecv.height;
    SIM.draw(eg, SIM.frameAt(ed.ra, Math.min(da, t)), { x: W / 2, y: 0, w: W / 2, h: H }, { splashes: ed.ra.splashes, bg: 'cool' });
    SIM.draw(eg, SIM.frameAt(ed.rb, Math.min(db, t)), { x: 0, y: 0, w: W / 2, h: H }, { splashes: ed.rb.splashes, bg: 'warm' });
    eg.fillStyle = '#000'; eg.fillRect(W / 2 - 3 * dpr, 0, 6 * dpr, H);
  }

  // ———— العرض الأول ————
  let filmCtl = null, filmBlob = null, filmURL = null;
  async function premiere() {
    show('scrPremiere'); A.hush(); save();
    const cin = $('#scrPremiere .cinema'); cin.classList.remove('open');
    $('#premDown').hidden = true; $('#premNext').disabled = true; $('#premAgain').disabled = true;
    $('#premMsg').textContent = 'تفضّل إلى مقعدك… العرض الأول لفيلمك يبدأ الآن!';
    try { await Promise.all(['700 60px "Aref Ruqaa"', '700 40px "Baloo Bhaijaan 2"', '800 40px "Baloo Bhaijaan 2"', '600 30px "Reem Kufi"'].map((f) => document.fonts.load(f))); } catch (e) { /* */ }
    const fc = $('#filmCv'); const g2 = fc.getContext('2d'); g2.fillStyle = '#000'; g2.fillRect(0, 0, fc.width, fc.height);
    await wait(500); cin.classList.add('open'); A.sfx.applause(1.6); await wait(1600);
    runFilm(!PREVIEW);
  }
  function filmInput() {
    const sc = (id) => D.SCENES.find((s) => s.id === id);
    const scenes = ['s1', 's2', 's3', 's4'].map((id) => { const s = sc(id); return { n: s.n, title: s.title, mat: s.mat, rec: rush(s.mat), captures: S.captures[s.mat] || {}, caption: S.captions[s.mat] || '', narr: S.narr[s.mat] || null }; });
    const compares = ['e1', 'e2'].map((id) => { const s = sc(id); return { title: s.title.replace('غرفة المونتاج: ', 'مقارنة: '), a: s.a, b: s.b, recA: rush(s.a), recB: rush(s.b), sim: s.sim, dif: s.dif }; });
    const d = new Date();
    return { name: S.name, scenes, compares, pour: { caption: 'سكبنا الماء في الصحن: تغيّر شكله، أما لونه وكميته فبقيا كما هما.' }, bigIdea: D.BIG_IDEA, voiced: Object.keys(S.narr).length > 0, date: d.toLocaleDateString('ar-BH', { year: 'numeric', month: 'long', day: 'numeric' }) };
  }
  function runFilm(record) {
    const film = FILM.build(filmInput());
    $('#premNext').disabled = true; $('#premAgain').disabled = true;
    filmCtl = FILM.play($('#filmCv'), film, {
      record: record && !filmBlob,
      onProgress: (p) => { $('#premMsg').textContent = `يُعرض الآن: «الحياة السرّية داخل الكأس» · إخراج ${S.name}`; },
      onEnd: (natural, blob) => {
        filmCtl = null; $('#premNext').disabled = false; $('#premAgain').disabled = false;
        if (blob && blob.size > 1000) { filmBlob = blob; if (filmURL) URL.revokeObjectURL(filmURL); filmURL = URL.createObjectURL(blob); }
        $('#premDown').hidden = !filmBlob;
        endCard();
        if (natural) { A.sfx.applause(3); $('#premMsg').textContent = filmBlob ? 'تصفيق حار! يمكنك تنزيل فيلمك ومشاركته مع أسرتك.' : 'تصفيق حار! الجمهور أحب فيلمك.'; }
      },
    });
    $('#premNext').disabled = false;
  }
  function endCard() {
    const c = $('#filmCv'), x = c.getContext('2d'), W = c.width, H = c.height;
    x.fillStyle = '#06070c'; x.fillRect(0, 0, W, H);
    const gr = x.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * 0.6); gr.addColorStop(0, 'rgba(255,190,80,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    FILM.text(x, 'النهاية', W / 2, H / 2 - 40, { font: '700 120px "Aref Ruqaa"', color: '#ffcf4a' });
    FILM.text(x, `فيلم من إخراج ${S.name}`, W / 2, H / 2 + 90, { font: '700 44px "Baloo Bhaijaan 2"', color: '#f1e4c8' });
  }
  $('#premAgain').onclick = () => { A.sfx.tap(); if (filmCtl) filmCtl.stop(); runFilm(false); };
  $('#premDown').onclick = () => {
    if (!filmBlob) return; A.sfx.tap();
    const ext = /mp4/.test(filmBlob.type) ? 'mp4' : 'webm';
    const a = document.createElement('a'); a.href = filmURL; a.download = `فيلم-${S.name}-الحياة-السرية-داخل-الكأس.${ext}`; document.body.appendChild(a); a.click(); a.remove();
  };
  $('#premNext').onclick = () => { A.sfx.tap(); if (filmCtl) filmCtl.stop(); startJury(); };

  // ———— لجنة المهرجان ————
  const jury = { i: 0, ans: [], clip: null, cv: null, t: 0 };
  function startJury() {
    show('scrJury'); A.musicStop(true); jury.i = 0; jury.ans = []; jury.order = D.JURY.map((q) => ({ ...q, perm: shuffle(q.opts.map((_, i) => i)) }));
    juryQ();
  }
  function juryQ() {
    const q = jury.order[jury.i];
    $('#juryProg').textContent = `السؤال ${n2a(jury.i + 1)} من ${n2a(jury.order.length)}`;
    $('#jCard').innerHTML = `${q.clip ? '<canvas class="jClip" id="jClip"></canvas>' : ''}<h3>${esc(q.q)}</h3>
      <div class="opts">${q.perm.map((oi) => `<button class="opt" data-i="${oi}"><span>${esc(q.opts[oi])}</span></button>`).join('')}</div><div id="jfb"></div>`;
    jury.clip = null;
    if (q.clip) {
      const c = $('#jClip'); const r = c.getBoundingClientRect(); c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr);
      jury.cv = c; jury.t = 0;
      if (q.clip === 'pebble') jury.clip = { kind: 'one', rec: jury.peb || (jury.peb = SIM.scriptedTake('pebble', [], 6, 9)) };
      if (q.clip === 'pour') jury.clip = { kind: 'pour' };
      if (q.clip === 'saltSugar') jury.clip = { kind: 'two', a: rush('salt'), b: rush('sugar'), na: 'الملح', nb: 'السكر' };
      if (q.clip === 'oilSugar') jury.clip = { kind: 'two', a: rush('sugar'), b: rush('oil'), na: 'السكر', nb: 'الزيت' };
    }
    A.speak(q.q, () => {});
    $$('#jCard .opt').forEach((b) => (b.onclick = () => {
      const i = +b.dataset.i, ok = i === q.ok;
      jury.ans.push({ sub: q.sub, ok });
      $$('#jCard .opt').forEach((x) => { x.disabled = true; if (+x.dataset.i === q.ok) x.classList.add('ok'); else if (x !== b) x.classList.add('dim'); });
      if (!ok) b.classList.add('bad');
      ok ? A.sfx.ok() : A.sfx.no();
      $('#jfb').innerHTML = `<div class="feedback ${ok ? '' : 'warn'}">${ok ? 'إجابة صحيحة! ' : 'الإجابة الصحيحة مظلّلة بالأخضر. '}${esc(q.why)}</div><div class="row end"><button class="btn gold" id="jNext">${jury.i < jury.order.length - 1 ? 'السؤال التالي ←' : 'قرار اللجنة ←'}</button></div>`;
      $('#jNext').focus({ preventScroll: true });
      $('#jNext').onclick = () => { A.sfx.tap(); jury.i++; if (jury.i < jury.order.length) juryQ(); else { jury.clip = null; results(); } };
    }));
  }
  function drawJuryClip(dt) {
    const c = jury.cv, cl = jury.clip; if (!c || !cl || !document.body.contains(c)) return;
    const x = c.getContext('2d'); jury.t += dt;
    if (cl.kind === 'pour') { P2.pour.draw(x, jury.t % (P2.pour.dur + 1.5), { x: 0, y: 0, w: c.width, h: c.height }, {}); return; }
    if (cl.kind === 'one') { const d = SIM.duration(cl.rec); SIM.draw(x, SIM.frameAt(cl.rec, Math.min(d, jury.t % (d + 1.2))), { x: 0, y: 0, w: c.width, h: c.height }, { splashes: cl.rec.splashes }); return; }
    const da = SIM.duration(cl.a), db = SIM.duration(cl.b), L = Math.max(da, db) + 1.2, t = 0.8 + (jury.t % L);
    SIM.draw(x, SIM.frameAt(cl.a, Math.min(da, t)), { x: c.width / 2, y: 0, w: c.width / 2, h: c.height }, { splashes: cl.a.splashes });
    SIM.draw(x, SIM.frameAt(cl.b, Math.min(db, t)), { x: 0, y: 0, w: c.width / 2, h: c.height }, { splashes: cl.b.splashes, bg: 'warm' });
    x.fillStyle = '#000'; x.fillRect(c.width / 2 - 3, 0, 6, c.height);
    FILM.text(x, cl.na, c.width * 0.75, 28 * dpr, { font: `800 ${20 * dpr}px "Baloo Bhaijaan 2"` });
    FILM.text(x, cl.nb, c.width * 0.25, 28 * dpr, { font: `800 ${20 * dpr}px "Baloo Bhaijaan 2"` });
  }

  // ———— النتيجة ————
  function results() {
    show('scrResult'); A.sfx.drumroll(1.4);
    const score = jury.ans.filter((a) => a.ok).length;
    const tier = D.TIERS.find((t) => score >= t.min);
    S.jury = { score, ans: jury.ans }; save();
    const per = {};
    [5, 6, 7, 8].forEach((s) => { const [c, t] = S.score[s]; const jc = jury.ans.filter((a) => a.sub === s && a.ok).length, jt = jury.ans.filter((a) => a.sub === s).length; per[s] = { c: c + jc, t: t + jt }; });
    saveRecord(score, tier, per);
    const weak = [5, 6, 7, 8].filter((s) => per[s].t && per[s].c / per[s].t < 0.6).map((s) => D.SUB_SHORT[s]);
    $('#resWrap').innerHTML = `<div class="award ${tier.id}">${ART.klaket({ gold: tier.id === 'gold', scene: tier.id === 'gold' ? 'ذهبي' : '' })}</div>
      <h2>${tier.name}</h2><p class="score">قرار اللجنة: ${n2a(score)} من ${n2a(D.JURY.length)} · المخرج ${esc(S.name)}</p>
      <div class="resMsg">${esc(tier.msg)}${weak.length && tier.id !== 'gold' ? `<br>ركّز على: ${weak.join('، ')}.` : ''}</div>
      <div class="bars">${[5, 6, 7, 8].map((s) => { const p = per[s].t ? Math.round((per[s].c / per[s].t) * 100) : 0; return `<div class="bar"><span>${D.SUB_SHORT[s]}</span><span class="tr"><b class="${p < 60 ? 'low' : ''}" style="width:${p}%"></b></span><span>${n2a(p)}٪</span></div>`; }).join('')}</div>
      <div class="resBtns"><button class="btn ghost" id="rFilm"><svg><use href="#i-play"/></svg>شاهد فيلمي</button>${PREVIEW ? '' : '<button class="btn ghost" id="rPoster"><svg><use href="#i-down"/></svg>نزّل ملصق فيلمي</button>'}
      ${tier.id !== 'gold' ? '<button class="btn gold" id="rJury">أعد أسئلة اللجنة</button>' : ''}<button class="btn ghost" id="rNew">مخرج جديد</button></div>`;
    setTimeout(() => (tier.id === 'gold' ? (A.sfx.fanfare(), A.sfx.applause(3)) : A.sfx.sparkle()), 1500);
    A.speak(`${tier.name}. ${tier.msg}`, () => {});
    $('#rFilm').onclick = () => { A.sfx.tap(); show('scrPremiere'); $('#scrPremiere .cinema').classList.add('open'); $('#premNext').textContent = 'إلى النتيجة'; $('#premNext').onclick = () => { if (filmCtl) filmCtl.stop(); show('scrResult'); }; runFilm(false); };
    if ($('#rPoster')) $('#rPoster').onclick = async () => {
      A.sfx.tap();
      try { await document.fonts.load('700 60px "Aref Ruqaa"'); } catch (e) { /* */ }
      const c = FILM.poster({ name: S.name, rec: rush('salt'), t: (S.captures.salt || {}).during || 6, tier: tier.id, award: tier.name, date: new Date().toLocaleDateString('ar-BH', { year: 'numeric', month: 'long', day: 'numeric' }) });
      c.toBlob((b) => { if (!b) return; const u = URL.createObjectURL(b); const a = document.createElement('a'); a.href = u; a.download = `ملصق-فيلم-${S.name}.png`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); }, 'image/png');
    };
    const rj = $('#rJury'); if (rj) rj.onclick = () => { A.sfx.tap(); startJury(); };
    $('#rNew').onclick = async () => { A.sfx.tap(); const v = await modal(`<h2 id="mTitle">ابدأ مخرجًا جديدًا؟</h2><p>ستُحفظ نتيجتك في لوحة المعلم، ثم تبدأ رحلة جديدة.</p><div class="mbtns"><button class="btn gold" data-m="y">نعم</button><button class="btn ghost" data-m="n">إلغاء</button></div>`); if (v === 'y') { store.del(PKEY); location.hash = ''; location.reload(); } };
  }
  function saveRecord(score, tier, per) {
    const recs = store.get(RKEY) || [];
    const mins = Math.max(1, Math.round((Date.now() - S.t0) / 60000));
    const pred = Object.keys(D.TRUTH).filter((m) => S.boards[m]).map((m) => ({ m, ok: S.boards[m] === D.TRUTH[m] }));
    const rec = { name: S.name, date: new Date().toISOString(), score, tier: tier.id, mins, per, pred: pred.filter((p) => p.ok).length + '/' + pred.length, voice: Object.keys(S.narr).length };
    const i = recs.findIndex((r) => r.name === S.name && r.t0 === S.t0); rec.t0 = S.t0;
    if (i >= 0) recs[i] = rec; else recs.push(rec);
    store.set(RKEY, recs);
  }

  // ———— لوحة المعلم ————
  function qrSVG(text) { try { const q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { return ''; } }
  function teacher() {
    show('scrTeacher'); A.hush();
    const recs = store.get(RKEY) || []; const N = recs.length;
    const avg = N ? recs.reduce((a, r) => a + r.score, 0) / N : 0;
    const cnt = (id) => recs.filter((r) => r.tier === id).length;
    const cls = {}; [5, 6, 7, 8].forEach((s) => { let c = 0, t = 0; recs.forEach((r) => { if (r.per && r.per[s]) { c += r.per[s].c; t += r.per[s].t; } }); cls[s] = t ? Math.round((c / t) * 100) : 0; });
    $('#teachWrap').innerHTML = `<h2>لوحة المعلم</h2><p>نتائج تلاميذ المسار الثاني على هذا الجهاز. أسئلة اللجنة الستة: سؤالان للملاحظة الآمنة، وسؤالان للملاحظة في الماء، وسؤال للتشابه، وسؤال للاختلاف.</p>
      <div class="cards"><div class="card">عدد التلاميذ<b>${n2a(N)}</b></div><div class="card">متوسط درجة اللجنة<b>${n2a(avg.toFixed(1))} / ٦</b></div><div class="card">الكلاكيت الذهبي (٥–٦)<b>${n2a(cnt('gold'))}</b></div><div class="card">الفضي (٣–٤)<b>${n2a(cnt('silver'))}</b></div><div class="card">متدرّب (أقل من ٣)<b>${n2a(cnt('bronze'))}</b></div></div>
      <div class="bars" style="max-width:none">${[5, 6, 7, 8].map((s) => `<div class="bar"><span>${D.SUB_SHORT[s]}</span><span class="tr"><b class="${cls[s] < 60 ? 'low' : ''}" style="width:${cls[s]}%"></b></span><span>${n2a(cls[s])}٪</span></div>`).join('')}</div>
      <div style="overflow-x:auto"><table class="tbl"><thead><tr><th>التلميذ</th><th>التاريخ</th><th>درجة اللجنة</th><th>الجائزة</th>${[5, 6, 7, 8].map((s) => `<th>${D.SUB_SHORT[s]}</th>`).join('')}<th>توقّعات صحيحة</th><th>تسجيلات صوتية</th><th>الدقائق</th></tr></thead><tbody>
      ${recs.map((r) => `<tr><td>${esc(r.name)}</td><td>${n2a(new Date(r.date).toLocaleDateString('ar-BH'))}</td><td>${n2a(r.score)} / ٦</td><td>${r.tier === 'gold' ? 'ذهبي' : r.tier === 'silver' ? 'فضي' : 'متدرّب'}</td>${[5, 6, 7, 8].map((s) => `<td>${r.per && r.per[s] && r.per[s].t ? n2a(Math.round((r.per[s].c / r.per[s].t) * 100)) + '٪' : '–'}</td>`).join('')}<td>${n2a(r.pred || '–')}</td><td>${n2a(r.voice || 0)}</td><td>${n2a(r.mins)}</td></tr>`).join('') || '<tr><td colspan="11">لا توجد نتائج بعد.</td></tr>'}</tbody></table></div>
      <div class="qrBox"><div class="qr">${qrSVG(D.FULL_URL)}</div><div><b>رابط النشاط للتلاميذ</b><p dir="ltr" style="margin:4px 0;word-break:break-all">${D.FULL_URL}</p><p style="margin:0;color:var(--muted)">النتائج تُحفظ على كل جهاز وحده. صدّرها من كل جهاز ثم اجمعها.</p></div></div>
      <div class="row">${PREVIEW ? '' : '<button class="btn gold" id="tCsv"><svg><use href="#i-down"/></svg>تصدير النتائج (CSV)</button>'}<button class="btn ghost" id="tBack">رجوع إلى النشاط</button><button class="btn red" id="tClear">حذف كل النتائج</button></div>`;
    $('#tBack').onclick = () => { location.hash = ''; };
    if ($('#tCsv')) $('#tCsv').onclick = () => {
      const head = ['الاسم', 'التاريخ', 'درجة اللجنة من 6', 'الجائزة', ...[5, 6, 7, 8].map((s) => D.SUB_SHORT[s] + ' %'), 'توقعات صحيحة', 'تسجيلات صوتية', 'الدقائق'];
      const rows = recs.map((r) => [r.name, new Date(r.date).toLocaleString('en-GB'), r.score, r.tier, ...[5, 6, 7, 8].map((s) => (r.per && r.per[s] && r.per[s].t ? Math.round((r.per[s].c / r.per[s].t) * 100) : '')), r.pred, r.voice, r.mins]);
      const csv = '﻿' + [head, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
      const u = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); const a = document.createElement('a'); a.href = u; a.download = 'نتائج-المسار-الثاني.csv'; document.body.appendChild(a); a.click(); a.remove();
    };
    $('#tClear').onclick = async () => { const v = await modal(`<h2 id="mTitle">حذف كل النتائج؟</h2><p>ستُحذف نتائج ${n2a(N)} تلميذ من هذا الجهاز، ولا يمكن استرجاعها.</p><div class="mbtns"><button class="btn red" data-m="y">احذف</button><button class="btn ghost" data-m="n">إلغاء</button></div>`); if (v === 'y') { store.set(RKEY, []); teacher(); } };
  }

  // ———— نافذة ————
  function modal(html) {
    return new Promise((res) => {
      const m = $('#modal'); $('#mBox').innerHTML = html; m.hidden = false;
      const prev = document.activeElement; const first = $('#mBox button'); first && first.focus();
      const close = (v) => { m.hidden = true; document.removeEventListener('keydown', key); prev && prev.focus && prev.focus(); res(v); };
      const key = (e) => { if (e.key === 'Escape') close('n'); };
      document.addEventListener('keydown', key);
      $$('#mBox [data-m]').forEach((b) => (b.onclick = () => close(b.dataset.m)));
    });
  }

  // ———— الملصق الحي في شاشة البداية ————
  const posterLive = { on: true, cv: null, rec: null, t: 0 };
  function drawPosterArt(dt) {
    if (!$('#scrTitle').classList.contains('on')) return;
    const c = posterLive.cv; if (!c) return;
    if (!posterLive.rec) posterLive.rec = SIM.scriptedTake('sugar', [[2.7, 10.5]], 16, 11);
    posterLive.t += dt; const d = SIM.duration(posterLive.rec);
    const t = posterLive.t % (d + 1.5);
    SIM.draw(c.getContext('2d'), SIM.frameAt(posterLive.rec, Math.min(d, t)), { x: 0, y: 0, w: c.width, h: c.height }, { splashes: posterLive.rec.splashes, bg: 'warm' });
  }

  // ———— البداية ————
  function initTitle() {
    const art = $('#posterArt');
    art.innerHTML = `<canvas width="420" height="460" aria-hidden="true"></canvas>${ART.klaket({ scene: 'أكشن!' })}`;
    posterLive.cv = $('canvas', art);
    const p = store.get(PKEY);
    if (p && p.name && (p.scene > 0 || p.step > 0) && !p.jury) {
      const box = $('#resumeBox'); box.hidden = false;
      const sc = D.SCENES[Math.min(p.scene, D.SCENES.length - 1)];
      box.innerHTML = `أهلًا ${esc(p.name)}! <button class="link" id="resume" type="button">أكمل من «${esc(sc ? sc.title : 'العرض الأول')}»</button>`;
      $('#nameIn').value = p.name;
      $('#resume').onclick = () => { A.unlock(); S = { ...fresh(p.name), ...p, rushes: {}, narr: {}, step: 0 }; begin(true); };
    }
  }
  $('#nameForm').addEventListener('submit', (e) => {
    e.preventDefault(); const name = $('#nameIn').value.trim().replace(/\s+/g, ' ').slice(0, 24);
    if (!name) { $('#nameIn').focus(); return; }
    A.unlock(); A.sfx.clap(); S = fresh(name); save(); begin(false);
  });
  function begin(resumed) {
    filmBlob = null;
    if (resumed) { startScene(); return; }
    show('scrStudio'); mountKK('أهلًا'); setIdle('salt'); closePlayer(); sceneDots();
    let i = 0;
    const one = () => {
      say(D.STORY[i].replace('مخرج', `مخرج ${esc(S.name)}`));
      if (i === D.STORY.length - 1) kkMood('wiggle', 1100);
      setTask(nextBtn(i < D.STORY.length - 1 ? 'التالي' : 'إلى الاستوديو!'));
      onNext(() => { i++; if (i < D.STORY.length) one(); else startScene(); });
    };
    one();
  }
  $('#tTeach').onclick = () => { A.sfx.tap(); location.hash = 'teacher'; };
  $('#sndBtn').onclick = () => { const on = !A.prefs.sfx; A.prefs.sfx = on; A.prefs.voice = on; if (!on) A.hush(); $('#sndBtn use').setAttribute('href', on ? '#i-sound' : '#i-mute'); $('#sndBtn').setAttribute('aria-label', on ? 'إيقاف الصوت' : 'تشغيل الصوت'); };
  function route() { if (location.hash === '#teacher') teacher(); else if (!S) show('scrTitle'); else if ($('#scrTeacher').classList.contains('on')) show('scrTitle'); }
  window.addEventListener('hashchange', route);
  initTitle(); route(); requestAnimationFrame(loop);
  // للاختبار الآلي
  window.__p2 = { get S() { return S; }, st, jump(scene, step = 0) { S = S || fresh('تجربة'); S.scene = scene; S.step = step; startScene(); }, results, premiere, startJury, ed };
})();
