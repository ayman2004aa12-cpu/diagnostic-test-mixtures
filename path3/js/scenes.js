// المشاهد: عاصفة الشمال (افتتاحية)، وشارع السوق (خريطة الدكاكين)، وطاولة الدكّان (جرّة الخلطة)، وصور الخلطات المصغّرة
'use strict';
window.P3 = window.P3 || {};
(function (P3) {
  const { Art, Draw, MAT } = P3;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const R = Art.seeded(20261216);
  const piece = (c, key, x, y, r, a, opt) => {
    const fake = { n: 1, x: [x], y: [y], r: [r], ang: [a || 0], seed: [((x * 7.31 + y * 3.17) % 1 + 1) % 1], mat: [MAT[key].id], alive: [1], W: 10, H: 10, vapor: [] };
    Draw.particles(c, fake, Object.assign({ water: false }, opt || {}));
  };
  const SHOP_GOODS = { grain: ['lentil', 'lentil', 'lentil', 'pebble'], potter: ['sand', 'sand', 'gravel', 'sand'], smith: ['iron', 'iron', 'sand', 'iron'], water: ['water'], salt: ['salt', 'salt', 'salt'] };
  const SHOP_WALL = { grain: '#d9b07a', potter: '#d08a5c', smith: '#8d8178', water: '#b9c9b4', salt: '#e2dccd' };

  function cachedBg(stage, id, W, H) {
    let bg = null, k0 = 0;
    return (c) => { const k = stage.s * stage.dpr; if (!bg || Math.abs(k - k0) > 0.05) { bg = Art.background(id, W, H, k); k0 = k; } c.drawImage(bg, 0, 0, W, H); };
  }

  // ════════ عاصفة الشمال ════════
  function storm(stage, o) {
    const { W, H } = stage.fit(1200, 760);
    const sc = { W, H, t: 0, letterbox: '#07070c' }; const bg = cachedBg(stage, 'square', W, H);
    const cx = W / 2, floor = H * 0.86;
    const stalls = [0, 1, 2, 3, 4].map((k) => ({ x: W * (0.14 + k * 0.18), y: floor }));
    const ids = ['grain', 'potter', 'smith', 'water', 'salt'];
    const goods = [];
    ids.forEach((id, k) => { const g = SHOP_GOODS[id]; for (let n = 0; n < 26; n++) { const key = g[n % g.length] === 'water' ? 'iron' : g[n % g.length]; goods.push({ key: id === 'water' ? (n % 2 ? 'sand' : 'silt') : key, home: k, hx: stalls[k].x + (R() - 0.5) * 90, hy: floor - 8 - R() * 26, lift: 6.6 + R() * 2.2 + k * 0.15, a: R() * TAU, rad: 80 + R() * 300, sp: 1.4 + R() * 1.6, r: MAT[key].r * 1.9, ang: R() * TAU, spin: (R() - 0.5) * 10, dest: (k + 1 + (R() * 4 | 0)) % 5 }); } });
    goods.forEach((g) => { g.dx = stalls[g.dest].x + (R() - 0.5) * 100; g.dy = floor - 6 - R() * 24; g.fall = 11.2 + R() * 1.6; });
    const streaks = Array.from({ length: 190 }, () => ({ x: R() * W, y: R() * H, l: 30 + R() * 110, v: 900 + R() * 900, a: 0.08 + R() * 0.3 }));
    const lamps = [0, 1, 2, 3, 4].map((k) => ({ x: W * (0.14 + k * 0.18), y: H * 0.34, out: 4.3 + k * 0.55 }));
    const flashes = [3.75, 5.3, 6.9, 9.6];
    const beats = [
      [0.2, 'سوق المنامة القديم، قبل الغروب… خمسة دكاكين صغيرة: حبوب، ورمل للفخّار، وبرادة حديد، وجرار ماء، وملح البحر.'],
      [3.7, 'فجأة… هبّت ريح الشمال!'],
      [7.0, 'طارت البضائع من الدكاكين، ودارت في الهواء، واختلط كل شيء ببعضه!'],
      [11.4, 'وفي الصباح… في كل دكّان خلطة لا يعرف صاحبها كيف يفكّها.'],
      [14.6, `والسوق كلّه يبحث عن مخترع… ${o.name ? 'إنه أنت يا ' + o.name + '!' : ''}`],
    ];
    let bi = 0, fired = {};
    const once = (k, f) => { if (!fired[k]) { fired[k] = 1; f(); } };
    sc.update = (dt) => {
      sc.t += dt; const t = sc.t;
      while (bi < beats.length && t >= beats[bi][0]) { o.caption(beats[bi][1]); bi++; }
      once('m', () => P3.A.music(true));
      if (t > 3.6) once('w', () => { P3.A.sfx.wind(1); P3.A.sfx.thunder(); });
      flashes.forEach((f, k) => { if (t > f) once('f' + k, () => k && P3.A.sfx.thunder()); });
      if (t > 10.8) once('w2', () => P3.A.sfx.wind(0.25));
      if (t > 13.6) once('w3', () => P3.A.sfx.wind(0));
      for (const s of streaks) { s.x -= s.v * dt * windAt(t); if (s.x < -s.l) { s.x = W + R() * 200; s.y = R() * H; } }
      if (t > 18.2) once('end', () => o.done());
    };
    function windAt(t) { return t < 3.5 ? 0.04 : t < 4.2 ? (t - 3.5) / 0.7 : t < 10.8 ? 1 : Math.max(0.03, 1 - (t - 10.8) / 2.5); }
    sc.draw = (c) => {
      const t = sc.t; bg(c);
      // غروب ثم غبار ثم فجر
      const dusk = clamp(1 - t / 4, 0, 1) * 0.5, dust = clamp((t - 3.4) / 1.4, 0, 1) * clamp((13.6 - t) / 2.6, 0, 1), dawn = clamp((t - 11.6) / 2.4, 0, 1);
      if (dusk > 0) { c.fillStyle = Art.lg(c, 0, 0, 0, H, [[0, `rgba(255,140,60,${dusk})`], [0.7, `rgba(255,190,120,${dusk * 0.4})`], [1, 'rgba(0,0,0,0)']]); c.fillRect(0, 0, W, H); }
      if (dawn > 0) { c.fillStyle = Art.lg(c, 0, 0, 0, H, [[0, `rgba(255,190,160,${dawn * 0.55})`], [0.6, `rgba(255,225,190,${dawn * 0.35})`], [1, `rgba(255,240,220,${dawn * 0.15})`]]); c.fillRect(0, 0, W, H); }
      // الطاولات
      stalls.forEach((s, k) => { c.fillStyle = '#5a3a22'; c.fillRect(s.x - 70, s.y, 140, 10); c.fillStyle = '#3e2716'; c.fillRect(s.x - 62, s.y + 10, 8, H - s.y); c.fillRect(s.x + 54, s.y + 10, 8, H - s.y); });
      // الفوانيس تتأرجح وتنطفئ
      lamps.forEach((l) => { const sw = Math.sin(t * 7 + l.x) * 0.35 * windAt(t); const lit = t < l.out || t > 15.2; c.save(); c.translate(l.x, l.y - 60); c.rotate(sw); c.strokeStyle = '#2a2236'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 46); c.stroke(); if (lit) Art.lanternGlow(c, 0, 70, 90, 0.4); Art.lantern(c, 0, 70, 1, lit); c.restore(); });
      // البضائع
      for (const g of goods) {
        let x, y, a = g.ang;
        if (t < g.lift) { x = g.hx; y = g.hy; }
        else if (t < g.fall) {
          const u = t - g.lift, k = clamp(u / 1.2, 0, 1), th = g.a + g.sp * u;
          const vx = cx + Math.cos(th) * g.rad * (0.7 + 0.3 * Math.sin(u * 2 + g.a)), vy = H * 0.42 + Math.sin(th) * g.rad * 0.38 - u * 6;
          x = lerp(g.hx, vx, ease(k)); y = lerp(g.hy, vy, ease(k)); a = g.ang + g.spin * u;
          if (!g.sx) g.sx = 0; g.sx = x; g.sy = y;
        } else { const k = clamp((t - g.fall) / 0.9, 0, 1); x = lerp(g.sx, g.dx, k); y = lerp(g.sy, g.dy, k * k); a = g.ang + g.spin * (g.fall - g.lift); }
        piece(c, g.key, x, y, g.r, a);
      }
      // خطوط الرمل الطائر
      if (dust > 0) {
        c.fillStyle = `rgba(170,120,60,${dust * 0.45})`; c.fillRect(0, 0, W, H);
        c.lineCap = 'round'; for (const s of streaks) { c.strokeStyle = `rgba(235,200,140,${s.a * dust})`; c.lineWidth = 1.6; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x + s.l, s.y - s.l * 0.08); c.stroke(); } c.lineCap = 'butt';
      }
      // البرق
      for (const f of flashes) { const d = t - f; if (d > 0 && d < 0.5) { c.fillStyle = `rgba(235,240,255,${(1 - d / 0.5) * 0.75})`; c.fillRect(0, 0, W, H); } }
      // عنوان النهاية
      if (t > 15.3) { const k = clamp((t - 15.3) / 0.8, 0, 1); c.save(); c.globalAlpha = k; c.font = `400 ${Math.round(W * 0.085)}px Lalezar, sans-serif`; c.textAlign = 'center'; c.fillStyle = '#ffb547'; c.shadowColor = 'rgba(255,181,71,.7)'; c.shadowBlur = 30; c.fillText('آلة فكّ الخلطة', cx, H * 0.3); c.restore(); }
    };
    sc.down = () => {};
    return sc;
  }

  function souqMode(stage) { const r = stage.cv.parentElement.getBoundingClientRect(); const a = r.width / Math.max(1, r.height); return a >= 1.5 ? 'wide' : a >= 0.95 ? 'mid' : 'tall'; }
  // ════════ شارع السوق ════════
  // o: { lit: {id: true}, solved machine?, onPick(id), hint }
  function souq(stage, o) {
    const mode = souqMode(stage);
    const cw = { wide: 1290, mid: 1000, tall: 760 }[mode], ch = { wide: 720, mid: 900, tall: 1180 }[mode]; const { W, H } = stage.fit(cw, ch);
    const ox = (W - cw) / 2, oy = (H - ch) / 2; const portrait = mode !== 'wide';
    const sc = { W, H, t: 0, letterbox: '#0b1126', mode, hover: -1 };
    const list = P3.D.SHOPS.map((s) => s.id).concat(['square']);
    const ROWS = { wide: [oy + 600], mid: [oy + 420, oy + 840], tall: [oy + 330, oy + 710, oy + 1090] }[mode];
    const doors = list.map((id, k) => {
      let x, base;
      if (mode === 'tall') { const col = k % 2, row = (k / 2) | 0; x = ox + (col === 0 ? cw * 0.73 : cw * 0.27); base = ROWS[row]; }
      else if (mode === 'mid') { const col = k % 3, row = (k / 3) | 0; x = ox + cw * (0.83 - col * 0.33); base = ROWS[row]; }
      else { x = ox + cw - 115 - k * 212; base = ROWS[0]; }
      return { id, x, base, w: id === 'square' ? 196 : 176, h: id === 'square' ? 330 : 290 };
    });
    sc.doors = doors;
    const stars = Array.from({ length: 90 }, () => [R() * W, R() * H * 0.45, 0.4 + R() * 0.6]);
    let layer = null, lk = 0;
    function paintStatic(g) {
      g.fillStyle = Art.lg(g, 0, 0, 0, H, [[0, '#0c1330'], [0.55, '#1d2754'], [1, '#2c2540']]); g.fillRect(0, 0, W, H);
      for (const s of stars) { g.fillStyle = `rgba(255,255,255,${s[2]})`; g.fillRect(s[0], s[1], 1.6, 1.6); }
      g.fillStyle = '#f3ecd0'; g.beginPath(); g.arc(W * 0.12, H * 0.1, 28, 0, TAU); g.fill(); g.fillStyle = '#1d2754'; g.beginPath(); g.arc(W * 0.12 + 11, H * 0.1 - 6, 25, 0, TAU); g.fill();
      Art.windTower(g, W * 0.04, H * 0.42, 46, 150, '#1a1f3d'); Art.windTower(g, W * 0.9, H * 0.4, 54, 170, '#1a1f3d');
      // الأرض الحجرية
      for (let row = 0; row < ROWS.length; row++) {
        const base = ROWS[row];
        g.fillStyle = Art.lg(g, 0, base, 0, base + 60, [[0, '#4a3d3a'], [1, '#2b2326']]); g.fillRect(0, base, W, portrait ? 50 : H - base);
        g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; for (let x = (row * 23) % 60; x < W; x += 60) { g.beginPath(); g.moveTo(x, base); g.lineTo(x - 14, base + (portrait ? 50 : H - base)); g.stroke(); }
      }
      for (const d of doors) facade(g, d);
    }
    function facade(g, d) {
      const { x, base, w, h, id } = d; const x0 = x - w / 2, top = base - h;
      if (id === 'square') {
        g.fillStyle = '#5b4a6a'; g.fillRect(x0 - 10, top - 20, w + 20, h + 20);
        g.fillStyle = '#4a3b58'; for (let k = 0; k < 7; k++) g.fillRect(x0 - 10 + k * ((w + 20) / 7), top - 34, (w + 20) / 7 - 6, 16);
        g.fillStyle = '#0d0c18'; g.beginPath(); g.moveTo(x0 + 24, base); g.lineTo(x0 + 24, top + 110); g.quadraticCurveTo(x, top + 10, x0 + w - 24, top + 110); g.lineTo(x0 + w - 24, base); g.fill();
        return;
      }
      g.fillStyle = SHOP_WALL[id]; g.fillRect(x0, top, w, h);
      g.fillStyle = 'rgba(0,0,0,.12)'; for (let k = 0; k < 6; k++) g.fillRect(x0 + k * (w / 6), top - 12, w / 6 - 5, 12);
      g.fillStyle = 'rgba(0,0,0,.08)'; for (let k = 0; k < 18; k++) g.fillRect(x0 + R() * w, top + R() * h, 10 + R() * 18, 2);
      // باب مقوّس
      g.fillStyle = '#1d140e'; g.beginPath(); g.moveTo(x - 46, base); g.lineTo(x - 46, top + 120); g.quadraticCurveTo(x, top + 70, x + 46, top + 120); g.lineTo(x + 46, base); g.fill();
      g.strokeStyle = 'rgba(80,50,20,.6)'; g.lineWidth = 5; g.stroke();
      // لافتة خشبية
      g.fillStyle = '#6b4322'; Art.rr(g, x - w * 0.42, top + 18, w * 0.84, 40, 8); g.fill(); g.strokeStyle = '#3e2412'; g.lineWidth = 2; g.stroke();
      const shop = P3.D.SHOPS.find((s) => s.id === id);
      g.fillStyle = '#f6ecd6'; g.font = '700 20px "Readex Pro", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(shop.name, x, top + 39); g.textBaseline = 'alphabetic';
    }
    sc.draw = (c) => {
      const k = stage.s * stage.dpr;
      if (!layer || Math.abs(k - lk) > 0.05) { lk = k; layer = document.createElement('canvas'); layer.width = Math.round(W * k); layer.height = Math.round(H * k); const g = layer.getContext('2d'); g.scale(k, k); paintStatic(g); }
      c.drawImage(layer, 0, 0, W, H);
      const t = sc.t;
      doors.forEach((d, i) => {
        const { x, base, h, id } = d; const top = base - h; const lit = id === 'square' ? o.squareOpen : !!o.lit[id];
        if (id === 'square') {
          if (o.squareOpen) { Art.lanternGlow(c, x, top + 160, 170, 0.35 + Math.sin(t * 3) * 0.05); }
          c.fillStyle = '#f6ecd6'; c.font = '700 20px "Readex Pro", sans-serif'; c.textAlign = 'center'; c.fillText('ساحة السوق', x, top - 44);
          if (!o.squareOpen) {
            // سلسلة وقفل
            c.strokeStyle = '#8a8f96'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 72, top + 160); c.lineTo(x + 72, top + 200); c.moveTo(x + 72, top + 160); c.lineTo(x - 72, top + 200); c.stroke();
            c.fillStyle = '#c9a24a'; Art.rr(c, x - 18, top + 168, 36, 30, 6); c.fill(); c.strokeStyle = '#c9a24a'; c.lineWidth = 5; c.beginPath(); c.arc(x, top + 168, 11, Math.PI, 0); c.stroke();
            c.fillStyle = 'rgba(246,236,214,.85)'; c.font = '600 15px "Readex Pro", sans-serif'; c.fillText('أضئ الفوانيس الخمسة', x, base - 24);
          } else {
            c.fillStyle = '#ffd98a'; c.font = '400 30px Lalezar, sans-serif'; c.fillText(o.machineDone ? '✓' : 'الخلطة الكبرى', x, top + 210 + Math.sin(t * 2) * 4);
          }
        } else {
          if (lit) { c.fillStyle = Art.rg(c, x, base - 40, 4, 120, [[0, 'rgba(255,200,110,.55)'], [1, 'rgba(255,170,80,0)']]); c.fillRect(x - 130, base - 170, 260, 200); c.fillStyle = 'rgba(255,190,100,.35)'; c.beginPath(); c.moveTo(x - 44, base); c.lineTo(x - 44, top + 122); c.quadraticCurveTo(x, top + 74, x + 44, top + 122); c.lineTo(x + 44, base); c.fill(); }
          // فانوس معلّق
          const lx = x + 70, ly = top + 96 + Math.sin(t * 1.6 + i) * 1.5;
          c.strokeStyle = '#2a2236'; c.lineWidth = 2; c.beginPath(); c.moveTo(lx, top + 62); c.lineTo(lx, ly - 22); c.stroke();
          if (lit) Art.lanternGlow(c, lx, ly, 70 + Math.sin(t * 9 + i) * 4, 0.45);
          Art.lantern(c, lx, ly, 0.75, lit);
          // بضاعة عند الباب
          const goods = SHOP_GOODS[id];
          if (id === 'water') { c.fillStyle = 'rgba(64,156,226,.6)'; c.fillRect(x - 84, base - 34, 38, 32); Art.jar(c, x - 86, base - 52, 42, 50, null, 0); }
          else for (let q = 0; q < 9; q++) { const g = goods[q % goods.length]; const rr = Math.max(4, MAT[g].r * (g === 'gravel' ? 1.3 : 2.1)); piece(c, g, x - 92 + (q % 3) * rr * 1.9 + (q > 5 ? rr : 0), base - rr - ((q / 3) | 0) * rr * 1.6, rr, q); }
          if (lit) { c.fillStyle = '#2a9d8f'; c.beginPath(); c.arc(x - 60, top + 92, 15, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x - 67, top + 92); c.lineTo(x - 62, top + 98); c.lineTo(x - 52, top + 86); c.stroke(); }
        }
        if (sc.hover === i || (o.pulse === id && !lit)) { c.strokeStyle = `rgba(255,209,102,${0.55 + Math.sin(t * 5) * 0.35})`; c.lineWidth = 4; c.setLineDash([10, 7]); Art.rr(c, d.x - d.w / 2 - 8, top - 50, d.w + 16, h + 58, 16); c.stroke(); c.setLineDash([]); }
      });
      if (sc.hand) { const d = doors.find((q) => q.id === sc.hand); if (d) { c.save(); c.globalAlpha = 0.9; Art.hand(c, d.x + Math.sin(t * 3) * 8, d.base - 60, 1.3); c.restore(); } }
    };
    sc.update = (dt) => { sc.t += dt; };
    const hit = (p) => doors.findIndex((d) => Math.abs(p.x - d.x) < d.w / 2 + 6 && p.y > d.base - d.h - 50 && p.y < d.base + 10);
    sc.move = (p) => { sc.hover = hit(p); stage.cv.style.cursor = sc.hover >= 0 ? 'pointer' : ''; };
    sc.down = (p) => { const i = hit(p); if (i >= 0) o.onPick(doors[i].id); };
    sc.dispose = () => { stage.cv.style.cursor = ''; };
    return sc;
  }

  // ════════ طاولة الدكّان: جرّة الخلطة ════════
  function showcase(stage, shop) {
    const tall = souqMode(stage) === 'tall';
    const cw = tall ? 520 : 900, ch = tall ? 620 : 640; const { W, H } = stage.fit(cw, ch); const ox = (W - cw) / 2, oy = (H - ch) / 2;
    const sim = new P3.Sim(W, H); sim.vmax = 400;
    const sc = { W, H, t: 0, sim, letterbox: '#120e0a' }; const bg = cachedBg(stage, shop.id === 'salt' ? 'salt' : shop.id, W, H);
    const jw = 190, jh = 270, jx = ox + cw / 2 - jw / 2, jy = oy + (tall ? 230 : 270), ty = jy + jh;
    sim.body({ segs: [[jx, jy, jx, ty], [jx, ty, jx + jw, ty], [jx + jw, ty, jx + jw, jy]] });
    P3.Station.packMix(sim, shop.mix, (shop.zoom || 1) * 0.9, shop.brine, jx + 5, jy + 10, jx + jw - 5, ty - 4);
    sc.update = (dt) => { sc.t += dt; sim.step(dt); };
    sc.draw = (c) => {
      bg(c);
      c.fillStyle = Art.lg(c, 0, ty, 0, ty + 40, [[0, '#7a4a26'], [1, '#4e2e16']]); c.fillRect(0, ty + 2, W, 30); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, ty + 32, W, 8);
      c.fillStyle = 'rgba(220,240,255,.12)'; c.fillRect(jx, jy, jw, jh);
      Draw.particles(c, sim, {});
      Art.jar(c, jx, jy, jw, jh, null, 0);
      // لافتة الدكّان
      c.fillStyle = '#6b4322'; Art.rr(c, W / 2 - 150, oy + 30, 300, 54, 12); c.fill(); c.strokeStyle = '#3e2412'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#f6ecd6'; c.font = '700 28px "Readex Pro", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(shop.name, W / 2, oy + 58); c.textBaseline = 'alphabetic';
      if (sc.label) { c.fillStyle = 'rgba(8,10,24,.75)'; Art.rr(c, W / 2 - 160, ty + 46, 320, 40, 12); c.fill(); c.fillStyle = '#ffd98a'; c.font = '600 19px "Readex Pro", sans-serif'; c.textAlign = 'center'; c.fillText(sc.label, W / 2, ty + 73); }
    };
    return sc;
  }

  // ════════ صورة مصغّرة لخلطة في جرّة (للرسائل وبطاقات المواد) ════════
  function portrait(cv, mats, opt = {}) {
    const W = 220, H = 170; const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; const c = cv.getContext('2d'); c.scale(dpr, dpr);
    const sim = new P3.Sim(W, H, 900); sim.vmax = 300;
    const jx = 50, jy = 30, jw = 120, jh = 126;
    sim.body({ segs: [[jx, jy, jx, jy + jh], [jx, jy + jh, jx + jw, jy + jh], [jx + jw, jy + jh, jx + jw, jy]] });
    const counts = { water: 150, sand: 120, iron: 70, gravel: 9, pebble: 18, lentil: 30, rice: 34, salt: 40, sugar: 40, clip: 7, silt: 50 };
    const mix = mats.map((k, i) => [k, Math.round(counts[k] * (i ? 0.55 : 1))]);
    P3.Station.packMix(sim, mix, opt.zoom || 1, opt.brine || 0, jx + 4, jy + 10, jx + jw - 4, jy + jh - 3);
    if (opt.sweet) for (let i = 0; i < sim.n; i++) if (sim.mat[i] === MAT.water.id) sim.lu[i] = opt.sweet;
    for (let f = 0; f < (opt.steps || 70); f++) sim.step(1 / 60);
    const g = Art.lg(c, 0, 0, 0, H, [[0, '#3a2c1e'], [1, '#22180f']]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    Art.lanternGlow(c, W * 0.5, 0, 150, 0.25);
    c.fillStyle = 'rgba(220,240,255,.12)'; c.fillRect(jx, jy, jw, jh);
    Draw.particles(c, sim, { flour: opt.flour, beans: opt.beans });
    Art.jar(c, jx, jy, jw, jh, null, 0);
    return sim;
  }
  // عيّنة مكبّرة لمادة واحدة (بطاقة الهوية)
  function swatch(cv, key) {
    const W = 160, H = 64; const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; const c = cv.getContext('2d'); c.scale(dpr, dpr);
    c.fillStyle = key === 'water' || key === 'salt' ? '#1d3f5e' : '#2b2218'; c.fillRect(0, 0, W, H);
    if (key === 'water' || key === 'salt') {
      c.fillStyle = 'rgba(64,156,226,.55)'; c.fillRect(0, 16, W, H);
      c.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(20 + k * 25, 30 + (k % 2) * 12, 3, 0, TAU); c.fill(); }
      if (key === 'salt') { const rr = MAT.salt.r * 3; for (let k = 0; k < 5; k++) piece(c, 'salt', 22 + k * 28, 18 + (k % 2) * 6, rr, k); c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '600 11px "Readex Pro"'; c.textAlign = 'center'; c.fillText('يذوب فيختفي', W / 2, H - 6); }
      return;
    }
    const r = Math.max(4, Math.min(14, MAT[key].r * (key === 'gravel' ? 1.5 : 2.6)));
    const rnd = Art.seeded(key.length * 31 + 7);
    for (let y = H - r; y > 6; y -= r * 1.5) for (let x = r; x < W; x += r * 2.05) piece(c, key, x + (rnd() - 0.5) * r * 0.6, y + (rnd() - 0.5) * r * 0.5, r, rnd() * TAU);
  }

  // ════════ ملصق البداية الحيّ ════════
  function poster(cv) {
    const c = cv.getContext('2d'); let t = 0, last = performance.now(), on = true, bgc = null, bw = 0, bh = 0;
    const motes = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), v: 0.02 + Math.random() * 0.05, s: 1 + Math.random() * 2.2, k: ['lentil', 'gravel', 'iron', 'salt', 'sand', 'pebble'][(Math.random() * 6) | 0], a: Math.random() * TAU }));
    function frame(now) {
      if (!on) return; requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      if (cv.offsetParent === null) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1); const w = cv.clientWidth, h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); bgc = null; }
      if (!bgc || bw !== w || bh !== h) { bw = w; bh = h; bgc = Art.background('square', w, h, dpr); }
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.drawImage(bgc, 0, 0, w, h);
      for (let k = 0; k < 7; k++) { const x = w * (0.08 + k * 0.14), y = h * 0.18 + Math.sin(t * 1.3 + k) * 3; Art.lanternGlow(c, x, y + 30, 80 + Math.sin(t * 7 + k * 2) * 5, 0.35); Art.lantern(c, x, y + 30, 0.8, true); c.strokeStyle = 'rgba(30,25,45,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y + 8); c.stroke(); }
      for (const m of motes) { m.x -= m.v * dt; m.a += dt * 2; if (m.x < -0.05) { m.x = 1.05; m.y = Math.random(); } piece(c, m.k, m.x * w, m.y * h + Math.sin(t + m.a) * 10, MAT[m.k].r * m.s, m.a); }
    }
    requestAnimationFrame(frame);
    return { stop() { on = false; } };
  }

  P3.Scenes = { storm, souq, souqMode, showcase, portrait, swatch, poster, piece };
})(window.P3);
