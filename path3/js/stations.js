// محطات الأدوات الخمس: كل محطة تعمل على أي خلطة بحسب خصائص مكوّناتها، فالنجاح والفشل حقيقيان لا مكتوبان مسبقًا
'use strict';
window.P3 = window.P3 || {};
(function (P3) {
  const { MAT, MLIST, Art, Draw } = P3;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  function spawnMix(sim, mix, zoom, brine, x0, y0, x1, y1) {
    for (const [key, n] of mix) {
      const m = MAT[key];
      for (let k = 0; k < n; k++) {
        const r = key === 'water' ? undefined : (m.r + (m.rv ? (Math.random() * 2 - 1) * m.rv : 0)) * (zoom || 1);
        sim.spawn(key, x0 + Math.random() * (x1 - x0), y0 + Math.random() * (y1 - y0), { r, ls: key === 'water' ? brine || 0 : 0 });
      }
    }
  }
  function bowlSegs(x, y, w, h) {
    const P = [[x - w / 2, y], [x - w * 0.44, y + h * 0.65], [x - w * 0.405, y + h * 0.92], [x - w * 0.3, y + h], [x + w * 0.3, y + h], [x + w * 0.405, y + h * 0.92], [x + w * 0.44, y + h * 0.65], [x + w / 2, y]];
    const segs = []; for (let k = 0; k < P.length - 1; k++) segs.push([P[k][0], P[k][1], P[k + 1][0], P[k + 1][1]]); return segs;
  }
  // سكب الخلطة تدريجيًا من الأعلى بدل ظهورها دفعة واحدة (فلا تتراكب الحبيبات وتتطاير)
  function pourMix(sc, mix, zoom, brine, x0, y0, x1, y1, perFrame) {
    const q = []; for (const [key, n] of mix) for (let k = 0; k < n; k++) q.push(key);
    for (let i = q.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [q[i], q[j]] = [q[j], q[i]]; }
    sc.pourQ = { q, zoom, brine, x0, y0, x1, y1, per: perFrame || Math.ceil(q.length / 70) };
  }
  // ملء وعاء بالخلطة دون تراكب (صفوف من الأسفل إلى الأعلى)
  function packMix(sim, mix, zoom, brine, x0, y0, x1, y1) {
    const q = []; for (const [key, n] of mix) for (let k = 0; k < n; k++) q.push(key);
    for (let i = q.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [q[i], q[j]] = [q[j], q[i]]; }
    let x = x0, y = y1, rowH = 0;
    for (const key of q) {
      const m = MAT[key]; const r = key === 'water' ? m.r : (m.r + (m.rv ? (Math.random() * 2 - 1) * m.rv : 0)) * (zoom || 1);
      if (x + r * 2 > x1) { x = x0 + Math.random() * 2; y -= rowH + 0.4; rowH = 0; }
      if (y - r * 2 < y0) y = y0 + r;
      sim.spawn(key, x + r, y - r, { r: key === 'water' ? undefined : r, ls: key === 'water' ? brine || 0 : 0 }); x += r * 2 + 0.4; rowH = Math.max(rowH, r * 2);
    }
  }
  function pourTick(sc) {
    const P = sc.pourQ; if (!P || !P.q.length) return;
    for (let k = 0; k < P.per && P.q.length; k++) { const key = P.q.pop(); const m = MAT[key]; const r = key === 'water' ? undefined : (m.r + (m.rv ? (Math.random() * 2 - 1) * m.rv : 0)) * (P.zoom || 1); sc.sim.spawn(key, P.x0 + Math.random() * (P.x1 - P.x0), P.y0 + Math.random() * (P.y1 - P.y0), { r, ls: key === 'water' ? P.brine || 0 : 0, vy: 60 }); }
  }
  function totals(sim) { const c = sim.count(-1e5, -1e5, 1e5, 1e5); return c; }
  const ID = (k) => MAT[k].id;
  const mixKeys = (shop) => shop.mix.map((m) => m[0]).concat(shop.brine ? ['salt'] : []);

  // هل انفصلت المكوّنات بين مكانين؟ كل مكوّن ≥ ٩٠٪ في جهة واحدة، وفي الجهتين مكوّنات مختلفة
  function split(keys, A, B, tol = 0.9) {
    const side = {}; let ok = true;
    for (const k of keys) {
      let a, b;
      if (k === 'salt') { a = A.ls + A[ID('salt')]; b = B.ls + B[ID('salt')]; } else { a = A[ID(k)]; b = B[ID(k)]; }
      const t = a + b; if (t < 1) continue; const f = a / t;
      if (f >= tol) side[k] = 'A'; else if (f <= 1 - tol) side[k] = 'B'; else { side[k] = 'mix'; ok = false; }
    }
    const vals = Object.values(side); if (!vals.includes('A') || !vals.includes('B')) ok = false;
    return { ok, side };
  }

  function common(stage, shop, ui, cw, ch) {
    const { W, H } = stage.fit(cw, ch);
    const sim = new P3.Sim(W, H); sim.vmax = 520;
    const sc = { W, H, sim, t: 0, ox: (W - cw) / 2, oy: (H - ch) / 2, cx: W / 2, cy: H / 2, letterbox: '#120e0a', flyers: [], ended: false, idle: 0, shop, ui, keys: mixKeys(shop) };
    let bg = null, bgk = 0;
    sc.bgId = shop.id;
    sc.drawBg = (c) => { const k = stage.s * stage.dpr; if (!bg || Math.abs(k - bgk) > 0.05) { bg = Art.background(sc.bgId, W, H, k); bgk = k; } c.drawImage(bg, 0, 0, W, H); };
    sc.draw = (c) => {
      if (sc.drawSky) sc.drawSky(c); else sc.drawBg(c);
      sc.back && sc.back(c); Draw.particles(c, sim, sc.dopt || {}); sc.front && sc.front(c);
      for (const f of sc.flyers) { const t = clamp(f.t / f.dur, 0, 1), e = t * t * (3 - 2 * t); const x = lerp(f.x0, f.x1, e), y = lerp(f.y0, f.y1, e) - Math.sin(t * Math.PI) * 90; drawPiece(c, f.key, x, y, f.r, f.ang); Art.tweezers(c, x + f.r * 0.4, y + f.r * 0.2, false); }
      if (sc.overlay) sc.overlay(c);
    };
    sc.update = (dt) => {
      sc.t += dt; sc.idle += dt; pourTick(sc); sc.tick && sc.tick(dt); sim.step(dt); P3.A.events(sim.drain());
      for (const f of sc.flyers) { f.t += dt; if (f.t >= f.dur && !f.done) { f.done = true; sim.spawn(f.key, f.x1, f.y1, { r: f.r }); P3.A.sfx.drop(); f.onLand && f.onLand(); } }
      sc.flyers = sc.flyers.filter((f) => !f.done);
      if (!sc.ended && sc.watch) sc.watch(dt);
      if (!sc.ended && sc.idle > 9 && !sc.hinted) { sc.hinted = true; ui.nudge && ui.nudge(); }
    };
    sc.end = (res) => { if (sc.ended) return; sc.ended = true; res.tool = sc.tool; setTimeout(() => ui.finish(res), res.delay != null ? res.delay : 900); };
    sc.touch = () => { sc.idle = 0; };
    sc.ground = () => sim.body({ segs: [[-20, H - 6, W + 20, H - 6]], meta: { sound: 'floor' } });
    return sc;
  }
  function drawPiece(c, key, x, y, r, ang) {
    const fake = { n: 1, x: [x], y: [y], r: [r], ang: [ang || 0], seed: [0.3], mat: [MAT[key].id], alive: [1], W: 10, H: 10, vapor: [] };
    Draw.particles(c, fake, { water: false });
  }

  // ════════ ١) الالتقاط باليد ════════
  function hand(stage, shop, ui) {
    const sc = common(stage, shop, ui, 680, 560); const { sim } = sc; sc.tool = 'hand';
    const x0 = sc.ox + 70, x1 = sc.ox + 610, fy = sc.oy + 440;
    const bx = sc.ox + 150, by = sc.oy + 150, bw = 170, bh = 74;
    sim.body({ segs: [[x0 - 22, fy - 50, x0, fy + 4], [x0, fy + 4, x1, fy + 4], [x1, fy + 4, x1 + 22, fy - 50]], meta: { sound: 'tray' } });
    sim.body({ segs: bowlSegs(bx, by, bw, bh), t: 4 });
    sc.ground();
    pourMix(sc, shop.mix, shop.zoom, shop.brine, x0 + 50, fy - 120, x1 - 50, fy - 80, 3);
    let T0 = null;
    let picks = 0, slips = 0, cur = null, tw = { x: -99, y: -99, on: false };
    const inBowl = (i) => sim.x[i] > bx - bw / 2 - 6 && sim.x[i] < bx + bw / 2 + 6 && sim.y[i] < by + bh + 6 && sim.y[i] > by - 60;
    const pickable = sc.keys.some((k) => MAT[k].size >= 2);
    sc.back = (c) => { Art.khoos(c, x0, x1, fy, 50); Art.bowlBack(c, bx, by, bw, bh, '#b9822f'); };
    sc.front = (c) => { Art.bowl(c, bx, by, bw, bh, '#b9822f'); if (tw.on) Art.tweezers(c, tw.x, tw.y, true); };
    sc.down = (p) => {
      sc.touch(); P3.A.ac(); const tol = 30 / stage.s + 2;
      const i = sim.pick(p.x, p.y, tol, (j) => sim.mat[j] !== ID('water'));
      if (i < 0) { if (!pickable && sc.t > 0.4) failSmall(); return; }
      const m = MLIST[sim.mat[i]];
      if (m.size < 2) { failSmall(); return; }
      const key = m.key, r = sim.r[i], ang = sim.ang[i], fx = sim.x[i], fyy = sim.y[i]; const back = inBowl(i);
      sim.kill(i); P3.A.sfx.pick();
      if (back) { sc.flyers.push({ key, r, ang, x0: fx, y0: fyy, x1: lerp(x0, x1, 0.3 + Math.random() * 0.4), y1: fy - 90, t: 0, dur: 0.55 }); return; }
      picks++;
      if (key === shop.keep && shop.tool === 'hand') { slips++; ui.say(`هذه ${P3.D.MATS[key].one}! لا نريد أن نُخرجها. اضغط عليها في الطاسة لتعيدها.`, { who: 'shop' }); }
      sc.flyers.push({ key, r, ang, x0: fx, y0: fyy, x1: bx + (Math.random() - 0.5) * bw * 0.4, y1: by + 8, t: 0, dur: 0.6 });
      if (shop.tool !== 'hand' && picks >= 5) sc.end({ ok: false, why: P3.D.WHY_FAIL[shop.id].hand, picks, delay: 300 });
    };
    function failSmall() { sc.end({ ok: false, why: P3.D.WHY_FAIL[shop.id] && P3.D.WHY_FAIL[shop.id].hand || 'الحبيبات صغيرة جدًا على الأصابع.', delay: 200 }); }
    sc.move = (p) => { tw.x = p.x; tw.y = p.y; tw.on = p.type === 'mouse'; };
    sc.watch = () => {
      if (sc.pourQ.q.length) return; if (!T0) T0 = totals(sim);
      if (shop.tool !== 'hand' || sc.flyers.length) return;
      const tray = sim.count(x0 - 30, fy - 150, x1 + 30, fy + 10), b = sim.count(bx - bw, by - 60, bx + bw, by + bh + 10);
      sc.progress = 1 - tray[ID(shop.out)] / Math.max(1, T0[ID(shop.out)]);
      if (tray[ID(shop.out)] === 0 && b[ID(shop.keep)] === 0) sc.end({ ok: true, picks, slips });
    };
    return sc;
  }

  // ════════ ٢) الغربال ════════
  function sieve(stage, shop, ui) {
    const sc = common(stage, shop, ui, 680, 600); const { sim } = sc; sc.tool = 'sieve';
    const sy = sc.oy + 250, hw = 150; let sx = sc.cx, tx = sc.cx, shakeV = 0, shakeT = 0, auto = false, lastPx = null;
    const RIM = 100; // جدران عالية فلا يقفز الحصى خارج الغربال حين يُهزّ بقوة
    const sv = sim.body({ x: sx, y: sy, kind: 'wall', hole: 1, fr: 0.12, segs: [[-hw + 22, -RIM - 14, -hw, -RIM, 'wall'], [-hw, -RIM, -hw, 0, 'wall'], [-hw, 0, hw, 0, 'sieve'], [hw, 0, hw, -RIM, 'wall'], [hw, -RIM, hw - 22, -RIM - 14, 'wall']], meta: { sound: 'sieve' } });
    const by = sc.oy + 440, bw = 520;
    sim.body({ segs: bowlSegs(sc.cx, by, bw, 92), t: 4, meta: { sound: 'bowl' } });
    sc.ground();
    pourMix(sc, shop.mix, shop.zoom, shop.brine, sc.cx - 90, sy - 80, sc.cx + 90, sy - 50, 4);
    let T0 = null;
    sc.back = (c) => { Art.bowlBack(c, sc.cx, by, bw, 92); };
    sc.front = (c) => { Art.sieve(c, sv.x, sv.y, hw, RIM, sv.hole); Art.bowl(c, sc.cx, by, bw, 92, '#c8603a'); if (sc.t < 3 && !sc.moved) arrowHint(c, sv.x, sv.y + 30, sc.t); };
    sc.down = (p) => { sc.touch(); P3.A.ac(); lastPx = p.x; sc.grab = p.x - tx; };
    sc.move = (p) => { if (!p.drag || lastPx == null) return; sc.touch(); sc.moved = true; tx = clamp(p.x - sc.grab, sc.cx - 90, sc.cx + 90); };
    sc.up = () => { lastPx = null; };
    sc.setAuto = (v) => { auto = v; sc.touch(); };
    let jig = 0; sc.motion = (a) => { if (a > 13) { jig = Math.min(1, jig + (a - 13) / 12); sc.touch(); sc.moved = true; } };
    sc.tick = (dt) => {
      if (auto) { tx = sc.cx + Math.sin(sc.t * 15) * 30; sc.moved = true; }
      if (jig > 0) { tx = sc.cx + Math.sin(sc.t * 30) * 50 * jig; jig = Math.max(0, jig - dt * 1.6); }
      const nx = lerp(sx, tx, 0.55); const v = dt > 0 ? Math.abs(nx - sx) / dt : 0; sx = nx;
      shakeV = lerp(shakeV, clamp(v / 340, 0, 1), 0.25); sv.shake = shakeV;
      if (shakeV > 0.25) { shakeT += dt; if (Math.random() < shakeV * 0.5) P3.A.sfx.shake(shakeV); }
      sim.moveBody(sv, sx, sy, 0);
    };
    sc.watch = () => {
      if (sc.pourQ.q.length) return; if (!T0) T0 = totals(sim);
      const S = sim.count(sx - hw - 14, sy - 260, sx + hw + 14, sy + 6), B = sim.count(sc.cx - bw / 2 - 20, sy + 6, sc.cx + bw / 2 + 20, by + 100);
      const small = sc.keys.filter((k) => k !== 'water' && k !== 'salt' && MAT[k].size <= 1);
      let left = 0, tot = 0; for (const k of small) { left += S[ID(k)]; tot += T0[ID(k)]; }
      sc.progress = tot ? 1 - left / tot : 0;
      const settled = sim.energy() < 25;
      if (shop.tool === 'sieve' && tot && left / tot < 0.04 && settled) { const r = split(sc.keys, B, S, 0.8); if (r.ok) sc.end({ ok: true, shake: shakeT }); }
      if (shop.tool !== 'sieve' && shakeT > 3.2 && settled) sc.end({ ok: false, why: P3.D.WHY_FAIL[shop.id].sieve });
      if (shop.tool !== 'sieve' && sc.t > 5 && sc.keys.includes('water') && settled && S[ID('water')] === 0 && shakeT > 0.4) sc.end({ ok: false, why: P3.D.WHY_FAIL[shop.id].sieve });
    };
    return sc;
  }
  function arrowHint(c, x, y, t) {
    const dx = Math.sin(t * 5) * 40; c.save(); c.globalAlpha = 0.85; Art.hand(c, x + dx, y + 30, 1.3);
    c.strokeStyle = '#fff'; c.lineWidth = 3; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(x - 70, y + 70); c.lineTo(x + 70, y + 70); c.stroke(); c.setLineDash([]); c.restore();
  }

  // ════════ ٣) المغناطيس ════════
  function magnet(stage, shop, ui) {
    const sc = common(stage, shop, ui, 680, 560); const { sim } = sc; sc.tool = 'magnet';
    const x0 = sc.ox + 50, x1 = sc.ox + 470, fy = sc.oy + 460;
    const jx = sc.ox + 510, jy = sc.oy + 290, jw = 130, jh = 170;
    sim.body({ segs: [[x0 - 12, fy - 58, x0 + 6, fy], [x0 + 6, fy, x1 - 6, fy], [x1 - 6, fy, x1 + 12, fy - 58]], meta: { sound: 'tray' } });
    // فم الجرّة واسع كالقمع فلا تتساقط البرادة خارجها
    sim.body({ segs: [[jx - 30, jy - 34, jx, jy], [jx, jy, jx, jy + jh], [jx, jy + jh, jx + jw, jy + jh], [jx + jw, jy + jh, jx + jw, jy], [jx + jw, jy, jx + jw + 30, jy - 34]], meta: { sound: 'jar' } });
    sc.ground();
    pourMix(sc, shop.mix, shop.zoom, shop.brine, x0 + 40, fy - 95, x1 - 40, fy - 65);
    let T0 = null;
    const m = sim.magnet({ x: sc.ox + 250, y: sc.oy + 150, range: 125, str: 26000, tr: 14, reach: 36, max: 600 });
    let tx = m.x, ty = m.y, drag = false, near = 0, inJar = false;
    sc.back = (c) => { Art.tray(c, x0, x1, fy, 58); };
    // حين يقترب الطفل من النهاية تلمع البرادة الباقية في الصينية لتدلّه عليها
    sc.overlay = (c) => {
      if (!(sc.progress > 0.75) || sc.ended) return; const fe = ID('iron'), fc = ID('clip');
      c.save(); c.fillStyle = '#fff6c8';
      for (let i = 0; i < sim.n; i++) {
        if (!sim.alive[i] || sim.held[i] >= 0 || (sim.mat[i] !== fe && sim.mat[i] !== fc) || sim.x[i] < x0 - 10 || sim.x[i] > x1 + 10 || sim.y[i] < fy - 160) continue;
        const k = 0.5 + 0.5 * Math.sin(sc.t * 6 + i * 1.7); if (k < 0.55) continue; const R = 2 + k * 4;
        c.globalAlpha = k; c.beginPath(); c.moveTo(sim.x[i], sim.y[i] - R * 2); c.lineTo(sim.x[i] + R * 0.4, sim.y[i] - R * 0.4); c.lineTo(sim.x[i] + R * 2, sim.y[i]); c.lineTo(sim.x[i] + R * 0.4, sim.y[i] + R * 0.4); c.lineTo(sim.x[i], sim.y[i] + R * 2); c.lineTo(sim.x[i] - R * 0.4, sim.y[i] + R * 0.4); c.lineTo(sim.x[i] - R * 2, sim.y[i]); c.lineTo(sim.x[i] - R * 0.4, sim.y[i] - R * 0.4); c.closePath(); c.fill();
      }
      c.restore();
    };
    sc.front = (c) => { Art.jar(c, jx, jy, jw, jh, 'الحديد', 0); c.strokeStyle = '#c9a24a'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(jx - 30, jy - 34); c.lineTo(jx + 2, jy); c.moveTo(jx + jw + 30, jy - 34); c.lineTo(jx + jw - 2, jy); c.stroke(); c.lineCap = 'butt'; Art.magnet(c, m.x, m.y, 1.15, m.on); if (sc.t < 3.5 && !sc.moved) { c.save(); c.globalAlpha = 0.8; Art.hand(c, m.x + 10 + Math.sin(sc.t * 3) * 6, m.y - 70, 1.3); c.restore(); } };
    sc.down = (p) => { sc.touch(); P3.A.ac(); drag = true; sc.grabT = p.type === 'touch' ? 34 : 0; sc.move(Object.assign({ drag: true }, p)); };
    sc.move = (p) => { if (!drag) return; sc.touch(); sc.moved = true; tx = clamp(p.x, 20, sc.W - 20); ty = clamp(p.y - (sc.grabT || 0), 60, fy - 14); };
    sc.up = () => { drag = false; };
    sc.tick = (dt) => {
      m.x = lerp(m.x, tx, 0.45); m.y = lerp(m.y, ty, 0.45);
      // المغناطيس يستقرّ فوق سطح الخلطة ولا يغوص فيها
      let a = -26, b = 26, dep = 16;
      for (let i = 0; i < sim.n; i++) if (sim.alive[i] && sim.held[i] === 0) { a = Math.min(a, sim.ox[i] - 4); b = Math.max(b, sim.ox[i] + 4); dep = Math.max(dep, sim.oy[i] + sim.r[i] + 3); }
      let top = 1e9; for (let i = 0; i < sim.n; i++) { if (!sim.alive[i] || sim.held[i] >= 0) continue; const dx = sim.x[i] - m.x; if (dx > a && dx < b && sim.y[i] > m.y - 60) top = Math.min(top, sim.y[i] - sim.r[i]); }
      if (m.y > top - dep) m.y = top - dep;
      // لا يخترق المغناطيس جدار الجرّة
      if (m.x > jx - 56 && m.x < jx + jw + 56 && m.y > jy - 40 && !(m.x > jx + 24 && m.x < jx + jw - 24)) m.y = Math.min(m.y, jy - 40);
      // يُفلت الحديد حين يصير المغناطيس فوق فم الجرّة (والقمع يجمع ما يتطاير)
      const nowIn = m.y > jy - 110 && m.x > jx + 8 && m.x < jx + jw - 8;
      if (nowIn && !inJar) { sim.release(m); m.on = false; P3.A.sfx.drop(); } else if (!nowIn && inJar) m.on = true;
      inJar = nowIn;
      if (m.x > x0 && m.x < x1 && m.y > fy - 150) near += dt;
    };
    sc.watch = () => {
      if (sc.pourQ.q.length) return; if (!T0) T0 = totals(sim);
      const J = sim.count(jx - 4, jy - 60, jx + jw + 4, jy + jh + 6, { free: true }), Tr = sim.count(x0 - 20, fy - 300, x1 + 20, fy + 6, { free: true });
      const tot = T0[ID('iron')] + T0[ID('clip')], inTray = Tr[ID('iron')] + Tr[ID('clip')];
      sc.progress = tot ? Math.max(0, 1 - (inTray + m.count) / tot) : 0;
      if (shop.tool === 'magnet') {
        if (tot && inTray <= tot * 0.08 && !m.count && J[ID('iron')] + J[ID('clip')] >= tot * 0.6) { const r = split(sc.keys, J, Tr, 0.85); if (r.ok) sc.end({ ok: true, time: sc.t }); }
      } else if (near > 3.2 && m.count === 0 && J[ID('iron')] === 0) sc.end({ ok: false, why: P3.D.WHY_FAIL[shop.id].magnet });
    };
    return sc;
  }

  // ════════ ٤) ورق الترشيح ════════
  function filter(stage, shop, ui) {
    const sc = common(stage, shop, ui, 720, 640); const { sim } = sc; sc.tool = 'filter';
    const fx = sc.ox + 450, fy = sc.oy + 236;
    sim.body({ segs: [
      [fx - 140, fy - 8, fx - 12, fy + 128], [fx - 12, fy + 128, fx - 12, fy + 188], [fx + 140, fy - 8, fx + 12, fy + 128], [fx + 12, fy + 128, fx + 12, fy + 188],
      [fx - 140, fy - 8, fx - 108, fy + 2], [fx + 140, fy - 8, fx + 108, fy + 2],
      [fx - 108, fy + 2, fx, fy + 106, 'filter'], [fx + 108, fy + 2, fx, fy + 106, 'filter'],
    ], fr: 0, slick: true, meta: { sound: 'glass' } });
    const ft = fy + 168, fb = fy + 380;
    sim.body({ segs: [[fx - 20, ft, fx - 20, ft + 36], [fx - 20, ft + 36, fx - 104, fb], [fx - 104, fb, fx + 104, fb], [fx + 104, fb, fx + 20, ft + 36], [fx + 20, ft + 36, fx + 20, ft]], fr: 0.05, slick: true, meta: { sound: 'glass' } });
    sc.ground();
    const JP = [[84, -86], [66, -75], [72, -50], [74, 45], [52, 75], [-52, 75], [-74, 45], [-72, -50], [-66, -75], [-74, -80], [-82, -74], [-86, -48], [-88, 48], [-60, 88], [60, 88], [88, 48], [86, -48], [80, -70], [92, -84]];
    const px0 = fx - 146, py0 = fy - 124;
    const jg = sim.body({ x: px0, y: py0, a: 0, segs: [[-66, -75, -72, -50], [-72, -50, -74, 45], [-74, 45, -52, 75], [-52, 75, 52, 75], [52, 75, 74, 45], [74, 45, 72, -50], [72, -50, 66, -75], [66, -75, 84, -86]], fr: 0, t: 3, meta: { sound: 'jug' } });
    packMix(sim, shop.mix, shop.zoom, shop.brine, px0 - 66, py0 - 120, px0 + 66, py0 + 70); sc.pourQ = { q: [] };
    let T0 = null;
    let ang = 0, target = 0, grab = null, auto = false, emptyT = 0;
    sc.back = (c) => { Art.flask(c, fx, ft, fb, shop.keep === 'water' ? 'ماء صافٍ؟' : 'ما مرّ'); Art.paper(c, fx, fy); Art.jug(c, jg); };
    sc.front = (c) => { Art.funnel(c, fx, fy); Art.jugFront(c, jg); if (sc.t < 3.5 && !sc.moved) { c.save(); c.globalAlpha = 0.85; Art.hand(c, px0 + Math.sin(sc.t * 3) * 30, py0 + 110, 1.4); c.restore(); } };
    // الماء ينزل خلف ورق الترشيح ليُرى عبر القمع الزجاجي
    sc.down = (p) => { sc.touch(); P3.A.ac(); grab = { x: p.x, a: target }; };
    sc.move = (p) => { if (!grab || !p.drag) return; sc.touch(); sc.moved = true; target = clamp(grab.a + (p.x - grab.x) / 170, 0, 1.95); };
    sc.up = () => { grab = null; };
    sc.setAuto = (v) => { auto = v; sc.touch(); };
    sc.tick = (dt) => {
      if (auto) { target = Math.min(1.95, target + dt * (ang < 0.9 ? 0.5 : 0.07)); sc.moved = true; }
      if (sc.pourQ.q.length) return; const d = clamp(target - ang, -0.9 * dt, 0.9 * dt); ang += d; sim.moveBody(jg, px0, py0, ang);
      if (d > 0.002 && Math.random() < 0.05) P3.A.sfx.pour();
    };
    const hasW = sc.keys.includes('water');
    const inJug = () => { let k = 0; for (let i = 0; i < sim.n; i++) { if (!sim.alive[i] || (hasW && sim.mat[i] !== ID('water'))) continue; const [lx, ly] = sim.toLocal(jg, sim.x[i], sim.y[i]); if (lx > -80 && lx < 80 && ly > -90 && ly < 80) k++; } return k; };
    sc.watch = (dt) => {
      if (sc.pourQ.q.length || sc.t < 2) return; if (!T0) T0 = totals(sim);
      const n0 = sc._n0 || (sc._n0 = inJug()); const left = inJug();
      sc.progress = 1 - left / n0;
      // تكاد الجرّة تفرغ، أو أُميلت إلى آخرها وبقيت قطرات عالقة في زاويتها
      const nearEmpty = left <= Math.max(3, n0 * 0.08) && ang > 0.9, tilted = ang >= 1.8 && left <= n0 * 0.2;
      if (nearEmpty || tilted) emptyT += dt; else emptyT = 0;
      const paper = sim.count(fx - 150, fy - 30, fx + 150, fy + 126);
      if (emptyT > (nearEmpty ? 1.2 : 3) && (paper[ID('water')] <= 2 || emptyT > 9) && sim.energy() < 30) {
        const F = sim.count(fx - 110, ft - 4, fx + 110, fb + 6); const P = sim.count(fx - 150, fy - 30, fx + 150, fy + 130);
        const spilled = sim.count(0, fb + 8, sc.W, sc.H)[ID('water')] + sim.count(0, 0, fx - 150, fb + 8)[ID('water')];
        if (shop.tool === 'filter') {
          const solids = sc.keys.filter((k) => k !== 'water' && k !== 'salt').reduce((s, k) => s + F[ID(k)], 0);
          if (F[ID('water')] >= T0[ID('water')] * 0.72 && solids <= 3) sc.end({ ok: true, spilled });
          else if (solids > 3) sc.end({ ok: false, retry: true, why: 'تسرّب شيء من الرمل إلى الدورق. أعد المحاولة واسكب ببطء.' });
          else sc.end({ ok: false, retry: true, why: 'انسكب كثير من الماء خارج القمع! أعد المحاولة، وأمِل الجرّة ببطء حتى لا يفيض القمع.' });
        } else sc.end({ ok: false, why: P3.D.WHY_FAIL[shop.id].filter, flaskLoad: F.ls, paper: P });
      }
    };
    return sc;
  }

  // ════════ ٥) التبخير بحرارة الشمس ════════
  function evap(stage, shop, ui) {
    const sc = common(stage, shop, ui, 680, 600); const { sim } = sc; sc.tool = 'evap';
    const x0 = sc.cx - 190, x1 = sc.cx + 190, py = sc.oy + 520, ph = 74;
    sim.body({ segs: [[x0 - 14, py - ph, x0, py], [x0, py, x1, py], [x1, py, x1 + 14, py - ph]], t: 4, meta: { sound: 'pan' } });
    sc.ground();
    const hasW = sc.keys.includes('water');
    pourMix(sc, shop.mix, shop.zoom, shop.brine, x0 + 30, py - 110, x1 - 30, py - 70, 7); sim.crystalZoom = shop.zoom;
    const ht = sim.heater({ x0: x0 - 20, y0: py - 160, x1: x1 + 20, y1: py + 4, level: 0 });
    const scx = sc.cx, scy = sc.oy + 470, rS = Math.min(330, sc.W * 0.46);
    let th = 0.12, tTh = 0.12, drag = false, auto = false, day = 1, night = 0, dayDone = false;
    const coast = shop.id === 'salt';
    let layer = null, lk = 0;
    sc.drawSky = (c) => {
      Art.sky(c, sc.W, sc.H, night > 0 ? -1 : th, day);
      if (night > 0) { c.fillStyle = 'rgba(255,255,255,.8)'; for (let k = 0; k < 40; k++) c.fillRect((k * 97) % sc.W, (k * 53) % (sc.H * 0.5), 1.5, 1.5); }
      else { const sx = scx + Math.cos(th) * rS, sy = scy - Math.sin(th) * rS * 0.92; Art.sun(c, sx, sy, 30, Math.sin(th)); }
      const k = stage.s * stage.dpr;
      if (!layer || Math.abs(k - lk) > 0.05) {
        lk = k; layer = document.createElement('canvas'); layer.width = Math.round(sc.W * k); layer.height = Math.round(sc.H * k); const g = layer.getContext('2d'); g.scale(k, k);
        const floor = sc.H * 0.8;
        if (coast) Art.saltCoast(g, sc.W, sc.H, py + 12);
        else { Art.windTower(g, sc.W * 0.08, py - 30, 60, 200, '#caa077'); g.fillStyle = '#d9b48a'; g.fillRect(0, py - 30, sc.W, sc.H); g.fillStyle = '#c39a6c'; for (let x = 0; x < sc.W; x += 46) g.fillRect(x, py - 52, 30, 24); }
      }
      c.drawImage(layer, 0, 0, sc.W, sc.H);
      if (night > 0) { c.fillStyle = 'rgba(8,12,30,.45)'; c.fillRect(0, 0, sc.W, sc.H); }
    };
    sc.back = (c) => { Art.panBack(c, x0, x1, py, ph); };
    sc.front = (c) => {
      Art.pan(c, x0, x1, py, ph);
      c.save(); c.font = '700 20px "Readex Pro", sans-serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.9)'; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 4;
      const lab = `اليوم ${['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'][day] || String(day).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d])}`; c.strokeText(lab, sc.cx, sc.oy + 40); c.fillText(lab, sc.cx, sc.oy + 40); c.restore();
      if (sc.t < 4 && !sc.moved && night <= 0) { const sx = scx + Math.cos(th) * rS, sy = scy - Math.sin(th) * rS * 0.92; c.save(); c.globalAlpha = 0.85; Art.hand(c, sx - 10 - Math.sin(sc.t * 3) * 20, sy + 46, 1.4); c.restore(); }
    };
    sc.down = (p) => { sc.touch(); P3.A.ac(); const sx = scx + Math.cos(th) * rS, sy = scy - Math.sin(th) * rS * 0.92; if (Math.hypot(p.x - sx, p.y - sy) < 90 / Math.max(0.6, stage.s)) drag = true; else drag = 'any'; sc.lastX = p.x; };
    sc.move = (p) => {
      if (!drag || !p.drag || night > 0) return; sc.touch(); sc.moved = true;
      if (drag === true) { let a = Math.atan2(-(p.y - scy) / 0.92, p.x - scx); if (a < 0) a = a < -Math.PI / 2 ? Math.PI : 0; if (a > tTh) tTh = Math.min(a, tTh + 0.5); }
      else { const d = (sc.lastX - p.x) / 200; if (d > 0) tTh = Math.min(Math.PI, tTh + d); sc.lastX = p.x; }
    };
    sc.up = () => { drag = false; };
    sc.setAuto = (v) => { auto = v; sc.touch(); };
    sc.tick = (dt) => {
      if (night > 0) { night -= dt; ht.level = 0; if (night <= 0) { th = 0.05; tTh = 0.05; day++; } return; }
      if (auto) { tTh = Math.min(Math.PI, tTh + dt * 1.5); sc.moved = true; }
      const prev = th; th = lerp(th, tTh, 0.2); const sp = dt > 0 ? Math.max(0, (th - prev) / dt) : 0;
      ht.level = Math.min(3.5, sp) * Math.sin(th) * 0.95;
      if (ht.level > 0.2 && Math.random() < 0.06 && hasW) P3.A.sfx.sizzle();
      if (th > Math.PI - 0.04) { night = 0.9; dayDone = true; th = Math.PI; }
    };
    sc.watch = () => {
      if (sc.pourQ.q.length) return;
      const w = sim.count(x0 - 30, py - 260, x1 + 30, py + 12)[ID('water')]; const w0 = sc._w0 != null ? sc._w0 : (sc._w0 = w); // ماء الوعاء فقط
      sc.progress = w0 ? 1 - w / w0 : (dayDone ? 1 : th / Math.PI);
      sc.days = day;
      // آخر قطرات عالقة تحت البلّورات: يومٌ مشمس آخر يكفي لتبخيرها
      if (hasW && w > 0 && w <= Math.max(2, w0 * 0.03)) { if (sc._lowDay == null) sc._lowDay = day; else if (day > sc._lowDay) { for (let i = 0; i < sim.n; i++) if (sim.alive[i] && sim.mat[i] === ID('water') && sim.x[i] > x0 - 30 && sim.x[i] < x1 + 30 && sim.y[i] > py - 260 && sim.y[i] < py + 12) sim.evaporate(i); } }
      if (hasW && w === 0 && sim.energy() < 30) {
        if (shop.tool === 'evap') sc.end({ ok: true, days: day, delay: 1400 }); else sc.end({ ok: false, why: P3.D.WHY_FAIL[shop.id].evap, delay: 1200 });
      } else if (!hasW && dayDone) sc.end({ ok: false, why: P3.D.WHY_FAIL[shop.id].evap, delay: 300 });
    };
    return sc;
  }

  P3.Station = { hand, sieve, magnet, filter, evap, spawnMix, packMix, split, drawPiece };
})(window.P3);
