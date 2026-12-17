// «آلة فكّ الخلطة»: برج من أربعة طوابق يصمّمه التلميذ. كل طابق أداة، والخلطة تنزل من البرميل وتمرّ بها بالترتيب.
// المحاكاة لا تعرف «الإجابة الصحيحة»؛ الترتيب الخاطئ يفشل لأن الخصائص الفيزيائية تفرض ذلك.
'use strict';
window.P3 = window.P3 || {};
(function (P3) {
  const { MAT, MLIST, Art, Draw } = P3;
  const TAU = Math.PI * 2; const ID = (k) => MAT[k].id;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const SLOT_H = 180;
  const ORD = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'];
  const F = { magnet: 1, hand: 1 }; // أسماء الأدوات المؤنّثة
  const TOOLN = { hand: 'يد الالتقاط', sieve: 'الغربال', magnet: 'أسطوانة المغناطيس', filter: 'قمع الترشيح', evap: 'حوض التبخير' };

  function icon(c, tool, x, y, s, col) {
    c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2.4; c.lineCap = 'round'; c.lineJoin = 'round';
    if (tool === 'sieve') { c.beginPath(); c.ellipse(0, 0, 22, 8, 0, 0, TAU); c.stroke(); c.beginPath(); for (let k = -16; k <= 16; k += 8) { c.moveTo(k, -6); c.lineTo(k, 6); } c.moveTo(-18, 0); c.lineTo(18, 0); c.stroke(); }
    else if (tool === 'magnet') { c.lineWidth = 6; c.beginPath(); c.arc(0, -4, 12, Math.PI, 0); c.lineTo(12, 12); c.moveTo(-12, -4); c.lineTo(-12, 12); c.stroke(); }
    else if (tool === 'filter') { c.beginPath(); c.moveTo(-20, -14); c.lineTo(20, -14); c.lineTo(3, 6); c.lineTo(3, 18); c.moveTo(-20, -14); c.lineTo(-3, 6); c.lineTo(-3, 18); c.stroke(); }
    else if (tool === 'evap') { c.beginPath(); c.arc(0, -6, 8, 0, TAU); c.fill(); for (let k = 0; k < 8; k++) { const a = k * TAU / 8; c.moveTo(Math.cos(a) * 12, -6 + Math.sin(a) * 12); c.lineTo(Math.cos(a) * 17, -6 + Math.sin(a) * 17); } c.stroke(); c.beginPath(); c.moveTo(-20, 14); c.lineTo(20, 14); c.stroke(); }
    else if (tool === 'hand') { c.beginPath(); c.moveTo(-8, 16); c.lineTo(-8, -6); c.moveTo(-2, 16); c.lineTo(-2, -14); c.moveTo(4, 16); c.lineTo(4, -12); c.moveTo(10, 16); c.lineTo(10, -6); c.moveTo(-8, 16); c.quadraticCurveTo(-18, 6, -16, 0); c.stroke(); }
    c.restore();
  }

  function create(stage, opts) {
    const cw = 760, ch = 1010; const { W, H } = stage.fit(cw, ch);
    const M = { W, H, cw, ch, ox: (W - cw) / 2, oy: (H - ch) / 2, cx: W / 2, slots: opts.slots || [null, null, null, null], mix: opts.mix, brine: opts.brine || 0, sweet: opts.sweet || 0, mode: 'design', t: 0, runT: 0, sel: null, letterbox: '#0b1630', speed: 1, gearA: 0, blend: 0 };
    const N = M.slots.length; M.slotY = (k) => M.oy + 168 + k * SLOT_H; M.side = (k) => (k % 2 ? -1 : 1);
    M.basinY = M.slotY(N) + 4;
    let sim = null, parts = [], hopper = [], hopper0 = 1, ended = false, flyers = [];

    // ———— بناء الآلة في المحاكاة ————
    function build() {
      sim = new P3.Sim(W, H, 2200); sim.crystalZoom = 1.3; sim.vmax = 420; parts = []; flyers = []; ended = false; M.runT = 0; M.result = null; M.emptyAt = 0; M.acc = 0; M.sig = null; M.stillT = 0; M.spawnT = 0; M.clog = 0;
      const cx = M.cx;
      M.slots.forEach((tool, k) => {
        const y = M.slotY(k), s = M.side(k), P = { tool, k, y, s, out: null };
        const L = (pts) => { const segs = []; for (let i = 0; i < pts.length - 1; i++) segs.push([cx + pts[i][0], y + pts[i][1], cx + pts[i + 1][0], y + pts[i + 1][1]]); return segs; };
        const jar = () => { const jx = cx + s * 264; sim.body({ segs: [[jx - 56, y + 130, jx - 56, y + 232], [jx - 56, y + 232, jx + 56, y + 232], [jx + 56, y + 232, jx + 56, y + 130]], fr: 0.2 }); return { x0: jx - 60, y0: y + 60, x1: jx + 60, y1: y + 236, jx }; };
        if (!tool) {
          sim.body({ slick: true, segs: L([[-92, 12], [-19, 100], [-19, 178]]).concat(L([[92, 12], [19, 100], [19, 178]])), fr: 0 });
        } else if (tool === 'sieve') {
          P.body = sim.body({ slick: true, x: cx, y, kind: 'wall', hole: 1, fr: 0.18, segs: [[-118 * s, -14, -118 * s, 26], [-118 * s, 26, 146 * s, 99.6, 'sieve'], [146 * s, 99.6, 160 * s, 103.5, 'wall']] });
          P.body.shake = 1;
          sim.body({ slick: true, segs: L([[-128 * s, 32], [-19 * s, 146], [-19 * s, 178]]).concat(L([[150 * s, 111], [19 * s, 146], [19 * s, 178]])), fr: 0 });
          sim.body({ slick: true, segs: L([[150 * s, 111], [222 * s, 124]]), fr: 0 });
          P.out = jar(); P.outName = `جرّة الغربال (الطابق ${ORD[k]})`;
        } else if (tool === 'magnet') {
          sim.body({ slick: true, segs: L([[-92, 12], [-17, 72], [-17, 96]]).concat(L([[92, 12], [17, 72], [17, 96]])), fr: 0 });
          sim.body({ slick: true, segs: L([[60 * s, 110], [222 * s, 124]]), fr: 0 });
          sim.body({ slick: true, segs: L([[-40 * s, 110], [-24 * s, 178]]), fr: 0 });
          P.mag = sim.magnet({ x: cx + 36 * s, y: y + 118, tr: 20, range: 78, str: 32000, reach: 14, max: 999, spin: 2.6 * s, scrape: s > 0 ? -0.55 : Math.PI + 0.55, half: -s });
          P.mag.on = false;
          P.out = jar(); P.outName = `جرّة المغناطيس (الطابق ${ORD[k]})`;
        } else if (tool === 'filter') {
          sim.body({ slick: true, segs: L([[-108, 2], [-10, 104], [-10, 178]]).concat(L([[108, 2], [10, 104], [10, 178]]), L([[-108, 2], [-82, 10]]), L([[108, 2], [82, 10]])), fr: 0 });
          sim.body({ slick: true, segs: L([[-82, 10], [0, 92]]).map((q) => q.concat(['filter'])).concat(L([[82, 10], [0, 92]]).map((q) => q.concat(['filter']))), fr: 0 });
          P.out = { x0: cx - 110, y0: y - 30, x1: cx + 110, y1: y + 96 }; P.outName = `ورق الترشيح (الطابق ${ORD[k]})`;
        } else if (tool === 'evap') {
          sim.body({ slick: true, segs: L([[-118, 60], [-104, 150], [104, 150], [118, 60]]), t: 3, fr: 0.2 });
          P.heat = sim.heater({ x0: cx - 120, y0: y - 40, x1: cx + 120, y1: y + 152, level: 0 });
          P.out = { x0: cx - 125, y0: y - 30, x1: cx + 125, y1: y + 156 }; P.outName = `حوض التبخير (الطابق ${ORD[k]})`;
        } else if (tool === 'hand') {
          sim.body({ slick: true, segs: L([[-92, 12], [-22, 96], [-22, 178]]).concat(L([[92, 12], [22, 96], [22, 178]])), fr: 0.1 });
          P.out = jar(); P.outName = `جرّة اليد (الطابق ${ORD[k]})`; P.pickT = 0;
        }
        parts.push(P);
      });
      const by = M.basinY;
      sim.body({ segs: [[cx - 160, by + 10, cx - 146, by + 80], [cx - 146, by + 80, cx + 146, by + 80], [cx + 146, by + 80, cx + 160, by + 10]], t: 3 });
      M.basin = { x0: cx - 165, y0: by - 20, x1: cx + 165, y1: by + 84 };
      sim.body({ segs: [[-20, H - 4, W + 20, H - 4]] });
      // البرميل: طابور الحبيبات
      hopper = [];
      for (const [key, n] of M.mix) for (let k = 0; k < n; k++) hopper.push(key);
      for (let i = hopper.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [hopper[i], hopper[j]] = [hopper[j], hopper[i]]; }
      hopper0 = hopper.length; M.total = {}; for (const [key, n] of M.mix) M.total[key] = (M.total[key] || 0) + n;
      M.total.salt = (M.total.salt || 0) + (M.brine ? Math.round(M.brine * (M.total.water || 0)) : 0);
      M.total.sugar = (M.total.sugar || 0) + (M.sweet ? Math.round(M.sweet * (M.total.water || 0)) : 0);
      // ذراع الالتقاط تلتقط النوع الأقلّ من القطع الكبيرة (نميّزه بالعين: لونه وشكله)
      const big = M.mix.filter(([k]) => MAT[k].size >= 2).sort((a, b) => a[1] - b[1]); M.handKey = big.length ? MAT[big[0][0]].id : -1;
      M.feed = 1.25; if (M.slots.includes('hand') && big.length) M.feed = Math.min(1.25, 6 / 60 / (big[0][1] / hopper0));
    }

    // ———— التشغيل ————
    M.run = () => { build(); M.mode = 'run'; M.blend = 0; P3.A.sfx.lever(); setTimeout(() => P3.A.sfx.hum(true), 300); };
    M.reset = () => { M.mode = 'design'; sim = null; P3.A.sfx.hum(false); };
    M.place = (k, tool) => { M.slots[k] = tool; };

    M.update = (dt) => {
      M.t += dt; if (M.mode === 'design') return;
      M.blend = Math.min(1, M.blend + dt * 1.6);
      const steps = M.speed > 1 ? 2 : 1;
      for (let st = 0; st < steps; st++) stepOnce(dt);
    };
    function stepOnce(dt) {
      M.runT += dt; M.gearA += dt * 2.2;
      if (M.runT > 0.8 && hopper.length) {
        M.acc = Math.min(3, (M.acc || 0) + M.feed); // الالتقاط باليد بطيء، فتتمهّل الآلة إن كثرت القطع التي تلتقطها
        for (; M.acc >= 1 && hopper.length; M.acc--) {
          const key = hopper[hopper.length - 1]; const m = MAT[key]; const r = key === 'water' ? m.r : m.r + (m.rv ? (Math.random() * 2 - 1) * m.rv : 0);
          let ok = false, x = 0, y = 0; for (let tr = 0; tr < 4 && !ok; tr++) { x = M.cx + (Math.random() - 0.5) * 14; y = M.oy + 146 + Math.random() * 4; ok = sim.isFree(x, y, r, 0.5); }
          if (!ok) break; // الفوهة مزدحمة: ننتظر الإطار التالي
          hopper.pop(); M.spawnT = M.runT; sim.spawn(key, x, y, { vy: 140, r, ls: key === 'water' ? M.brine : 0, lu: key === 'water' ? M.sweet : 0 });
        }
      }
      for (const P of parts) {
        if (P.body) { const w = M.runT * 30, a = Math.sin(w) * 3.5, n = Math.cos(w) * 3.2; sim.moveBody(P.body, M.cx + (a * 0.963 + n * 0.268) * P.s, P.y + a * 0.268 - n * 0.963, 0); } // اهتزاز دائري مثل الغرابيل الحقيقية: يرفع الطبقة فتسقط الحبيبات الصغيرة من الفتحات
        if (P.mag) P.mag.on = M.runT > 0.5;
        if (P.heat) { const w = sim.count(P.out.x0, P.out.y0, P.out.x1, P.out.y1)[ID('water')]; P.heat.level = w ? 3.2 : 0; P.hot = w > 0; }
        if (P.tool === 'hand') {
          P.pickT -= dt;
          if (P.pickT <= 0) {
            const i = sim.pick(M.cx, P.y + 70, 90, (j) => sim.mat[j] === M.handKey && sim.y[j] > P.y - 4 && sim.y[j] < P.y + 150);
            if (i >= 0) { const key = MLIST[sim.mat[i]].key; flyers.push({ key, r: sim.r[i], x0: sim.x[i], y0: sim.y[i], x1: P.out.jx + (Math.random() - 0.5) * 50, y1: P.y + 150, t: 0, dur: 0.5 }); sim.kill(i); P.pickT = 0.12; P3.A.sfx.pick(); } else P.pickT = 0.04;
          }
        }
      }
      for (const f of flyers) { f.t += dt; if (f.t >= f.dur && !f.done) { f.done = true; sim.spawn(f.key, f.x1, f.y1, { r: f.r }); } }
      flyers = flyers.filter((f) => !f.done);
      sim.step(dt); P3.A.events(sim.drain());
      // انسدّت فوهة البرميل (طابق ممتلئ لا يفرغ): نوقف التغذية ونحكم على ما وصل
      if (hopper.length && M.runT > 8 && M.runT - (M.spawnT || 0) > 6) { M.clog = hopper.length; hopper.length = 0; }
      if (!hopper.length && !M.emptyAt) M.emptyAt = M.runT;
      if (!ended && M.emptyAt && M.runT > M.emptyAt + 5) {
        const hot = parts.some((P) => P.hot);
        // ماء ما زال في الطريق (ليس في وعاء نهائي)؟
        let wAll = sim.total('water'), wDone = 0; for (const P of parts) if (P.out && P.tool !== 'filter') wDone += sim.count(P.out.x0, P.out.y0, P.out.x1, P.out.y1)[ID('water')];
        wDone += sim.count(M.basin.x0, M.basin.y0, M.basin.x1, M.basin.y1)[ID('water')] + sim.count(0, M.basinY + 86, W, H)[ID('water')];
        const en = sim.energy(), sig = (wAll - wDone) + wAll * 0.5; // يتغير ما دام الماء يتحرك أو يتبخر
        if (M.sig == null || Math.abs(sig - M.sig) > 2 || en > 26) { M.sig = sig; M.stillT = 0; } else M.stillT += dt; // لا تقدّم ولا حركة: الآلة استقرت
        M.dbg = { hot, transit: wAll - wDone, wAll, e: +en.toFixed(1), still: +M.stillT.toFixed(1) };
        if ((!hot && wAll - wDone < Math.max(10, wAll * 0.05) && en < 14) || M.stillT > 3.5 || M.runT > M.emptyAt + 22) { ended = true; P3.A.sfx.hum(false); M.result = evaluate(); opts.onResult && opts.onResult(M.result); }
      }
    }

    // ———— التقييم والتشخيص ————
    function amounts(c) { const o = {}; for (const key of ['iron', 'gravel', 'sand', 'pebble', 'lentil', 'rice', 'clip', 'silt', 'sugar']) o[key] = c[ID(key)]; o.salt = c[ID('salt')]; o.saltD = c.ls; o.sugarD = c.lu; o.water = c[ID('water')]; return o; }
    function evaluate() {
      const outs = [];
      for (const P of parts) if (P.out) outs.push({ name: P.outName, k: P.k, tool: P.tool, a: amounts(sim.count(P.out.x0, P.out.y0, P.out.x1, P.out.y1)), box: P.out });
      outs.push({ name: 'الحوض الأخير', k: N, tool: 'basin', a: amounts(sim.count(M.basin.x0, M.basin.y0, M.basin.x1, M.basin.y1)), box: M.basin });
      const wants = opts.wants || Object.keys(M.total).filter((k) => k !== 'water');
      const res = { outs, items: [], ok: true, slots: M.slots.slice() };
      const solidKeys = ['iron', 'gravel', 'sand', 'pebble', 'lentil', 'rice', 'clip', 'silt', 'salt', 'sugar'];
      for (const w of wants) {
        const tot = M.total[w] || 0; if (!tot) continue;
        let best = null, bestAmt = -1;
        for (const o of outs) { const amt = o.a[w] || 0; if (amt > bestAmt) { bestAmt = amt; best = o; } }
        const solids = solidKeys.reduce((s, k) => s + (best.a[k] || 0), 0);
        const purity = solids ? bestAmt / solids : 0; const share = bestAmt / tot;
        const solu = w === 'salt' || w === 'sugar'; const dk = w === 'salt' ? 'saltD' : 'sugarD';
        const item = { key: w, out: best, purity, share, ok: share >= (solu ? 0.45 : 0.6) && purity >= 0.88 };
        if (!item.ok) {
          res.ok = false;
          const dis = solu ? outs.reduce((s, o) => s + o.a[dk], 0) : 0;
          if (solu && dis > bestAmt) { item.where = outs.reduce((a, o) => (o.a[dk] > a.a[dk] ? o : a)); item.dissolved = true; }
          else { item.where = best; let cMax = 0; for (const k of solidKeys) if (k !== w && (best.a[k] || 0) > cMax) { cMax = best.a[k]; item.with = k; } }
          item.why = diagnose(item);
        }
        res.items.push(item);
      }
      const fl = sim.count(0, M.basinY + 86, W, H); res.lost = 0; for (let q = 0; q < MLIST.length; q++) if (q !== ID('water')) res.lost += fl[q];
      return res;
    }
    const hasTool = (t) => M.slots.indexOf(t);
    function sepTool(a, b) {
      const A = MAT[a], B = MAT[b];
      if (!!A.magnetic !== !!B.magnetic) return 'magnet';
      if ((a === 'salt' || a === 'sugar') !== (b === 'salt' || b === 'sugar')) return 'filter';
      if (A.size >= 2 && B.size >= 2) return 'hand'; // قطعتان كبيرتان نراهما ونميّزهما بالعين
      if (A.size !== B.size) return 'sieve';
      return 'sieve';
    }
    function diagnose(it) {
      const D = P3.D.MATS; const me = D[it.key] ? D[it.key].name : it.key;
      if (it.dissolved) {
        const e = hasTool('evap');
        return { who: it.key, text: `أنا ${me}: ما زلتُ ذائبًا في الماء في «${it.where.name}». ${e < 0 ? 'لا أعود بلّورات إلا إذا تبخّر الماء: أضف حوض التبخير.' : 'حوض التبخير يجب أن يكون في طريقي، بعد أن يُحجز ما لا يذوب.'}` };
      }
      if (!it.with) return { who: it.key, text: `أنا ${me}: تفرّقتُ في أماكن كثيرة، ولم أجتمع في وعاء واحد.` };
      const other = D[it.with] ? D[it.with].name : it.with;
      const tool = sepTool(it.key, it.with); const ti = hasTool(tool); const at = it.where.k;
      let fix;
      const why = { magnet: 'لأن أحدنا ينجذب للمغناطيس والآخر لا ينجذب', sieve: 'لأن حجم حبيباتنا مختلف', filter: 'لأن أحدنا يذوب في الماء والآخر لا يذوب', hand: 'لأننا قطع كبيرة نميّزها بالعين' }[tool];
      if (tool === 'filter' && (it.key === 'salt' || it.with === 'salt')) {
        const sand = it.key === 'salt' ? other : me;
        fix = hasTool('filter') < 0 ? `أضف قمع الترشيح قبل التبخير ليحجز ${sand} ويمرّ الماء والملح الذائب.` : `ضع قمع الترشيح قبل حوض التبخير.`;
      } else if (ti < 0) fix = `أضف ${TOOLN[tool]} إلى الآلة، ${why}.`;
      else if (ti > at) fix = F[tool] ? `${TOOLN[tool]} موجودة، لكنها جاءت بعد «${it.where.name}». ضعها قبله، ${why}.` : `${TOOLN[tool]} موجود، لكنه جاء بعد «${it.where.name}». ضعه قبله، ${why}.`;
      else fix = `${TOOLN[tool]} ${F[tool] ? 'تفصلنا' : 'يفصلنا'} ${why}، ${F[tool] ? 'لكنها' : 'لكنه'} لم ${F[tool] ? 'تكفِ' : 'يكفِ'}. جرّب ترتيبًا آخر.`;
      return { who: it.key, with: it.with, tool, text: `أنا ${me}: انتهيتُ في «${it.where.name}» ${it.key === 'iron' ? 'مختلطة' : 'مختلطًا'} ب${other}. ${fix}` };
    }

    // ———— اللمس: اختيار طابق ————
    M.slotAt = (p) => { for (let k = 0; k < N; k++) { const y = M.slotY(k); if (p.y > y - 6 && p.y < y + SLOT_H - 4 && Math.abs(p.x - M.cx) < 170) return k; } return -1; };
    M.down = (p) => { if (M.mode !== 'design') return; const k = M.slotAt(p); if (k >= 0 && opts.onSlot) opts.onSlot(k); };
    M.move = (p) => { M.hover = M.mode === 'design' ? M.slotAt(p) : -1; };

    // ———— الرسم ————
    let bgRun = null, bgk = 0;
    M.draw = (c) => {
      const k = stage.s * stage.dpr;
      if (!bgRun || Math.abs(k - bgk) > 0.05) { bgRun = Art.background('square', W, H, k); bgk = k; }
      const b = M.mode === 'design' ? 0 : M.blend;
      if (b < 1) drawBlueprintBg(c, 1 - b);
      if (b > 0) { c.globalAlpha = b; c.drawImage(bgRun, 0, 0, W, H); c.globalAlpha = 1; }
      drawFrame(c, b);
      for (let i = 0; i < N; i++) drawSlot(c, i, b, 'back');
      if (sim) Draw.particles(c, sim, {});
      for (const f of flyers) { const t = clamp(f.t / f.dur, 0, 1); P3.Station.drawPiece(c, f.key, f.x0 + (f.x1 - f.x0) * t, f.y0 + (f.y1 - f.y0) * t - Math.sin(t * Math.PI) * 50, f.r, 0); }
      for (let i = 0; i < N; i++) drawSlot(c, i, b, 'front');
      drawHopper(c, b); drawBasin(c, b);
      if (M.result) drawVerdicts(c);
    };
    function drawBlueprintBg(c, a) {
      c.globalAlpha = a; c.fillStyle = '#0f3567'; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(150,210,255,.12)'; c.lineWidth = 1; c.beginPath(); for (let x = 0; x < W; x += 24) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = 0; y < H; y += 24) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
      c.strokeStyle = 'rgba(150,210,255,.25)'; c.beginPath(); for (let x = 0; x < W; x += 120) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = 0; y < H; y += 120) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
      c.globalAlpha = 1;
    }
    const BP = 'rgba(190,230,255,.95)';
    function gear(c, x, y, r, a, teeth, col) {
      c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath();
      for (let i = 0; i < teeth * 2; i++) { const rr = i % 2 ? r : r * 1.18, aa = (i / (teeth * 2)) * TAU; c.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
      c.closePath(); c.fill(); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(0, 0, r * 0.35, 0, TAU); c.fill(); c.restore();
    }
    function drawFrame(c, b) {
      const x0 = M.cx - 196, x1 = M.cx + 196, y0 = M.oy + 150, y1 = M.basinY + 90;
      if (b > 0) {
        c.globalAlpha = b; const wood = Art.lg(c, x0 - 14, 0, x0 + 4, 0, [[0, '#6b4322'], [1, '#9a6a3a']]);
        c.fillStyle = wood; c.fillRect(x0 - 14, y0, 16, y1 - y0); c.fillStyle = Art.lg(c, x1 - 2, 0, x1 + 14, 0, [[0, '#9a6a3a'], [1, '#6b4322']]); c.fillRect(x1 - 2, y0, 16, y1 - y0);
        c.fillStyle = '#c9a24a'; for (let y = y0 + 20; y < y1; y += SLOT_H) { c.beginPath(); c.arc(x0 - 6, y, 5, 0, TAU); c.arc(x1 + 6, y, 5, 0, TAU); c.fill(); }
        gear(c, x0 - 34, y0 + 60, 26, M.gearA, 10, '#b8862f'); gear(c, x0 - 6, y0 + 104, 16, -M.gearA * 1.6, 8, '#8f6a2a'); gear(c, x1 + 30, y1 - 90, 30, -M.gearA * 0.8, 12, '#b8862f'); gear(c, x1 + 2, y1 - 40, 15, M.gearA * 1.7, 8, '#8f6a2a');
        c.globalAlpha = 1;
      }
      if (b < 1) { c.globalAlpha = 1 - b; c.strokeStyle = BP; c.lineWidth = 1.5; c.setLineDash([8, 5]); c.strokeRect(x0 - 12, y0, x1 - x0 + 24, y1 - y0); c.setLineDash([]); c.globalAlpha = 1; }
    }
    function drawHopper(c, b) {
      const x = M.cx, y = M.oy + 18, w = 210, h = 120; const f = M.mode === 'design' ? 1 : hopper.length / hopper0;
      if (b < 1) {
        c.globalAlpha = 1 - b; c.strokeStyle = BP; c.lineWidth = 2; Art.rr(c, x - w / 2, y, w, h, 18); c.stroke();
        c.beginPath(); c.moveTo(x - 30, y + h); c.lineTo(x - 10, y + h + 22); c.lineTo(x + 10, y + h + 22); c.lineTo(x + 30, y + h); c.stroke();
        c.fillStyle = BP; c.font = '700 17px "Readex Pro", sans-serif'; c.textAlign = 'center'; c.fillText(opts.label ? 'برميل ' + opts.label : 'برميل الخلطة الكبرى', x, y + h / 2 + 6); c.globalAlpha = 1;
      }
      if (b > 0) {
        c.globalAlpha = b;
        c.fillStyle = Art.lg(c, x - w / 2, 0, x + w / 2, 0, [[0, '#6b4322'], [0.5, '#b07a44'], [1, '#6b4322']]); Art.rr(c, x - w / 2, y, w, h, 18); c.fill();
        c.fillStyle = 'rgba(40,24,12,.55)'; c.fillRect(x - w / 2 + 10, y + 10 + (h - 20) * (1 - f), w - 20, (h - 20) * f);
        c.fillStyle = '#8a8f96'; for (const yy of [y + 14, y + h - 18]) c.fillRect(x - w / 2 - 2, yy, w + 4, 7);
        c.fillStyle = '#5b5f66'; c.beginPath(); c.moveTo(x - 30, y + h); c.lineTo(x - 10, y + h + 24); c.lineTo(x + 10, y + h + 24); c.lineTo(x + 30, y + h); c.fill();
        c.fillStyle = '#f6ecd6'; c.font = '700 15px "Readex Pro", sans-serif'; c.textAlign = 'center'; c.fillText(opts.label || 'الخلطة الكبرى', x, y + 54);
        c.globalAlpha = 1;
      }
    }
    function drawBasin(c, b) {
      const by = M.basinY, x = M.cx;
      if (b < 1) { c.globalAlpha = 1 - b; c.strokeStyle = BP; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 160, by + 10); c.lineTo(x - 146, by + 80); c.lineTo(x + 146, by + 80); c.lineTo(x + 160, by + 10); c.stroke(); c.fillStyle = BP; c.font = '600 14px "Readex Pro", sans-serif'; c.textAlign = 'center'; c.fillText('الحوض الأخير', x, by + 104); c.globalAlpha = 1; }
      if (b > 0) { c.globalAlpha = b; c.lineJoin = 'round'; c.strokeStyle = '#7d8086'; c.lineWidth = 8; c.beginPath(); c.moveTo(x - 160, by + 10); c.lineTo(x - 146, by + 80); c.lineTo(x + 146, by + 80); c.lineTo(x + 160, by + 10); c.stroke(); c.fillStyle = '#f6ecd6'; c.font = '600 13px "Readex Pro", sans-serif'; c.textAlign = 'center'; c.fillText('الحوض الأخير', x, by + 102); c.lineJoin = 'miter'; c.globalAlpha = 1; }
    }
    M.icon = icon;
    function drawSlot(c, k, b, layer) {
      const tool = M.slots[k], y = M.slotY(k), s = M.side(k), cx = M.cx; const P = parts[k];
      const X = (v) => cx + v, Y = (v) => y + v;
      if (layer === 'back') {
        if (b < 1) {
          c.globalAlpha = 1 - b;
          c.strokeStyle = M.hover === k || M.pick === k ? '#ffd166' : 'rgba(190,230,255,.55)'; c.lineWidth = M.hover === k ? 3 : 1.6; c.setLineDash([10, 6]); Art.rr(c, cx - 175, y - 4, 350, SLOT_H - 10, 14); c.stroke(); c.setLineDash([]);
          c.fillStyle = 'rgba(190,230,255,.85)'; c.font = '700 15px "Readex Pro", sans-serif'; c.textAlign = s > 0 ? 'right' : 'left'; c.fillText(`الطابق ${ORD[k]}`, cx + 165 * s, y + 18);
          if (!tool) { c.textAlign = 'center'; c.font = '600 16px "Readex Pro", sans-serif'; c.fillStyle = 'rgba(190,230,255,.6)'; c.fillText('اضغط هنا لتضع أداة', cx, y + 92); }
          else { blueprintTool(c, tool, k); c.textAlign = 'center'; c.font = '700 15px "Readex Pro", sans-serif'; c.fillStyle = BP; c.fillText(TOOLN[tool], cx - 100 * s, y + 18); }
          c.globalAlpha = 1;
        }
        if (b > 0 && tool) { c.globalAlpha = b; realBack(c, tool, k, P); c.globalAlpha = 1; }
      } else if (b > 0) { c.globalAlpha = b; realFront(c, tool, k, P); c.globalAlpha = 1; }
    }
    function blueprintTool(c, tool, k) {
      const y = M.slotY(k), s = M.side(k), cx = M.cx; c.strokeStyle = BP; c.lineWidth = 2;
      const line = (pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(cx + p[0], y + p[1]) : c.moveTo(cx + p[0], y + p[1]))); c.stroke(); };
      if (tool === 'sieve') { line([[-118 * s, -14], [-118 * s, 26]]); c.setLineDash([3, 4]); line([[-118 * s, 26], [146 * s, 99.6]]); c.setLineDash([]); line([[146 * s, 99.6], [160 * s, 103.5]]); line([[-128 * s, 32], [-19 * s, 146], [-19 * s, 178]]); line([[150 * s, 111], [19 * s, 146], [19 * s, 178]]); line([[150 * s, 111], [222 * s, 124]]); }
      else if (tool === 'magnet') { line([[-92, 12], [-17, 72], [-17, 96]]); line([[92, 12], [17, 72], [17, 96]]); c.beginPath(); c.arc(cx + 36 * s, y + 118, 20, 0, TAU); c.stroke(); line([[60 * s, 110], [222 * s, 124]]); }
      else if (tool === 'filter') { line([[-108, 2], [-10, 104], [-10, 178]]); line([[108, 2], [10, 104], [10, 178]]); c.setLineDash([3, 4]); line([[-82, 10], [0, 92], [82, 10]]); c.setLineDash([]); }
      else if (tool === 'evap') { line([[-118, 60], [-104, 150], [104, 150], [118, 60]]); for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(cx + i * 36, y + 168); c.quadraticCurveTo(cx + i * 36 + 8, y + 160, cx + i * 36, y + 154); c.stroke(); } }
      else if (tool === 'hand') { line([[-92, 12], [-22, 96], [-22, 178]]); line([[92, 12], [22, 96], [22, 178]]); }
      if (tool !== 'filter' && tool !== 'evap') { const jx = cx + s * 264; c.beginPath(); c.moveTo(jx - 56, y + 130); c.lineTo(jx - 56, y + 232); c.lineTo(jx + 56, y + 232); c.lineTo(jx + 56, y + 130); c.stroke(); }
      icon(c, tool, cx - 100 * s, y + 48, 1, BP);
    }
    function realBack(c, tool, k, P) {
      const y = M.slotY(k), s = M.side(k), cx = M.cx;
      if (tool === 'filter') {
        c.fillStyle = 'rgba(210,235,255,.1)'; c.beginPath(); c.moveTo(cx - 108, y + 2); c.lineTo(cx - 10, y + 104); c.lineTo(cx - 10, y + 178); c.lineTo(cx + 10, y + 178); c.lineTo(cx + 10, y + 104); c.lineTo(cx + 108, y + 2); c.fill();
        c.fillStyle = '#fbf6ea'; c.beginPath(); c.moveTo(cx - 82, y + 10); c.lineTo(cx + 82, y + 10); c.lineTo(cx, y + 92); c.fill();
      } else if (tool === 'evap') {
        Art.panBack(c, cx - 104, cx + 104, y + 150, 90);
      }
      if (P && P.out && P.out.jx) { c.fillStyle = 'rgba(220,240,255,.08)'; c.fillRect(P.out.jx - 56, y + 130, 112, 102); }
    }
    function realFront(c, tool, k, P) {
      const y = M.slotY(k), s = M.side(k), cx = M.cx;
      const chute = (pts, col = '#8b8f96', w = 6) => { c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(cx + p[0], y + p[1]) : c.moveTo(cx + p[0], y + p[1]))); c.stroke(); c.lineJoin = 'miter'; };
      if (!tool) { chute([[-92, 12], [-19, 100], [-19, 178]]); chute([[92, 12], [19, 100], [19, 178]]); return; }
      if (tool === 'sieve') {
        const dx = P && P.body ? P.body.x - cx : 0;
        const dy = P && P.body ? P.body.y - y : 0;
        c.save(); c.translate(dx, dy); chute([[-118 * s, -14], [-118 * s, 26]], '#8a5424', 8); chute([[146 * s, 99.6], [160 * s, 103.5]], '#8a5424', 6);
        c.strokeStyle = '#4b3c2c'; c.lineWidth = 2.5; c.setLineDash([2, 3]); c.beginPath(); c.moveTo(cx - 118 * s, y + 26); c.lineTo(cx + 146 * s, y + 99.6); c.stroke(); c.setLineDash([]);
        c.strokeStyle = 'rgba(75,60,44,.35)'; c.lineWidth = 1; c.beginPath(); for (let q = 0; q <= 1; q += 0.0625) { const qx = cx + (-118 + 264 * q) * s, qy = y + 26 + 73.6 * q; c.moveTo(qx, qy - 3); c.lineTo(qx, qy + 3); } c.stroke(); c.restore();
        chute([[-128 * s, 32], [-19 * s, 146], [-19 * s, 178]], '#b0703f'); chute([[150 * s, 111], [19 * s, 146], [19 * s, 178]], '#b0703f'); chute([[150 * s, 111], [222 * s, 124]], '#8a5424', 5);
      } else if (tool === 'magnet') {
        chute([[-92, 12], [-17, 72], [-17, 96]]); chute([[92, 12], [17, 72], [17, 96]]); chute([[60 * s, 110], [222 * s, 124]], '#8a5424', 5); chute([[-40 * s, 110], [-24 * s, 178]], '#8b8f96', 4);
        const mx = cx + 36 * s, my = y + 118; const a = P && P.mag ? M.runT * P.mag.spin : 0;
        c.fillStyle = '#d6322e'; c.beginPath(); c.arc(mx, my, 20, 0, TAU); c.fill();
        c.strokeStyle = '#cfd6de'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 4; i++) { const aa = a + i * Math.PI / 2; c.moveTo(mx, my); c.lineTo(mx + Math.cos(aa) * 18, my + Math.sin(aa) * 18); } c.stroke();
        c.fillStyle = '#3b3f46'; c.beginPath(); c.arc(mx, my, 5, 0, TAU); c.fill();
      } else if (tool === 'filter') {
        chute([[-108, 2], [-10, 104], [-10, 178]], 'rgba(235,248,255,.9)', 3); chute([[108, 2], [10, 104], [10, 178]], 'rgba(235,248,255,.9)', 3);
      } else if (tool === 'evap') {
        Art.pan(c, cx - 104, cx + 104, y + 150, 90);
        const hot = P && P.hot; for (let i = -3; i <= 3; i++) { const fx = cx + i * 28, fl = hot ? 12 + Math.sin(M.t * 14 + i) * 4 : 4; c.fillStyle = hot ? '#ff8a1f' : '#6b5040'; c.beginPath(); c.moveTo(fx - 7, y + 176); c.quadraticCurveTo(fx, y + 176 - fl * 2.2, fx + 7, y + 176); c.fill(); if (hot) { c.fillStyle = '#ffd34d'; c.beginPath(); c.moveTo(fx - 3, y + 176); c.quadraticCurveTo(fx, y + 176 - fl, fx + 3, y + 176); c.fill(); } }
      } else if (tool === 'hand') {
        chute([[-92, 12], [-22, 96], [-22, 178]]); chute([[92, 12], [22, 96], [22, 178]]);
        const ax = cx + 120 * s, ay = y + 20, sw = Math.sin(M.t * 6) * 0.3; c.strokeStyle = '#c9a24a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(ax, ay - 10); c.lineTo(ax - 50 * s, ay + 30 + sw * 20); c.stroke(); Art.hand(c, ax - 54 * s, ay + 44 + sw * 20, 1.1); c.lineCap = 'butt';
      }
      if (P && P.out && P.out.jx) Art.jar(c, P.out.jx - 56, y + 130, 112, 102, null, M.result && verdictOf(P) ? 1 : 0);
    }
    function verdictOf(P) { if (!M.result) return null; const it = M.result.items.find((i) => i.ok && i.out.name === P.outName); return it; }
    function drawVerdicts(c) {
      for (const o of M.result.outs) {
        const ok = M.result.items.find((i) => i.out === o && i.ok); const bad = M.result.items.find((i) => !i.ok && i.where === o);
        if (!ok && !bad) continue;
        const x = (o.box.x0 + o.box.x1) / 2, y = o.box.y1 + 4; const txt = ok ? `✓ ${P3.D.MATS[ok.key].name} نقيّ` : `✗ مختلط`;
        c.font = '700 14px "Readex Pro", sans-serif'; c.textAlign = 'center'; const w = c.measureText(txt).width + 18;
        c.fillStyle = ok ? 'rgba(42,157,143,.95)' : 'rgba(200,70,50,.95)'; Art.rr(c, x - w / 2, y - 2, w, 24, 12); c.fill(); c.fillStyle = '#fff'; c.fillText(txt, x, y + 15);
      }
    }
    M.slotPos = (k) => ({ x: M.cx, y: M.slotY(k) + SLOT_H / 2 });
    M.N = N;
    return M;
  }

  P3.Machine = { create, TOOLN, ORD, icon };
})(window.P3);
