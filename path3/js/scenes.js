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
    return (c) => { const k = stage.s * stage.dpr; if (!(k > 0)) return; if (!bg || Math.abs(k - k0) > 0.05) { bg = Art.background(id, W, H, k); k0 = k; } c.drawImage(bg, 0, 0, W, H); };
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
      // التجّار خلف طاولاتهم: فرحون، ثم مذهولون من الريح، ثم حزانى في الصباح
      if (P3.Chars) stalls.forEach((s, k) => { const m = t < 3.7 ? 'happy' : t < 11.4 ? 'shock' : t < 15.2 ? 'sad' : 'hope'; P3.Chars.draw(c, ids[k], s.x, H + 4, 0.78, m, t + k * 0.7, { prop: false }); });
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
      const k = stage.s * stage.dpr; if (!(k > 0) || !(W > 0)) return;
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
          // التاجر في باب دكّانه: حزين حتى يُضاء فانوسه
          if (P3.Chars) P3.Chars.draw(c, id, x, base - 3, 0.6, lit ? (sc.hover === i ? 'cheer' : 'happy') : (sc.hover === i ? 'hope' : 'sad'), t, { prop: id === 'water' });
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
  function showcase(stage, shop, so = {}) {
    const tall = souqMode(stage) === 'tall';
    const cw = tall ? 520 : 900, ch = tall ? 620 : 640; const { W, H } = stage.fit(cw, ch); const ox = (W - cw) / 2, oy = (H - ch) / 2;
    const sim = new P3.Sim(W, H); sim.vmax = 400;
    const sc = { W, H, t: 0, sim, letterbox: '#120e0a' }; const bg = cachedBg(stage, shop.id === 'salt' ? 'salt' : shop.id, W, H);
    const jw = 190, jh = 270, jx = ox + cw / 2 - jw / 2, jy = oy + (tall ? 230 : 270), ty = jy + jh;
    sim.body({ segs: [[jx, jy, jx, ty], [jx, ty, jx + jw, ty], [jx + jw, ty, jx + jw, jy]] });
    P3.Station.packMix(sim, shop.mix, (shop.zoom || 1) * 0.9, shop.brine, jx + 5, jy + 10, jx + jw - 5, ty - 4);
    // التاجر بجانب جرّته، ومشاعره تتغيّر مع الحكاية
    const mer = so.mood && P3.Chars && P3.Chars.LOOK[shop.id] ? { id: shop.id, mood: so.mood, x: jx + jw + (tall ? 92 : 165), y: ty + 34, s: tall ? (shop.id === 'water' ? 0.66 : 0.78) : 1.12, hop: 0 } : null;
    sc.mer = mer;
    sc.update = (dt) => { sc.t += dt; sim.step(dt); if (mer && mer.hop > 0) mer.hop -= dt; };
    sc.draw = (c) => {
      bg(c);
      if (mer) { Art.lanternGlow(c, mer.x, mer.y - 120 * mer.s, 150 * mer.s, mer.mood === 'cheer' ? 0.45 : 0.18); P3.Chars.draw(c, mer.id, mer.x, mer.y, mer.s, mer.hop > 0 ? 'happy' : mer.mood, sc.t); }
      c.fillStyle = Art.lg(c, 0, ty, 0, ty + 40, [[0, '#7a4a26'], [1, '#4e2e16']]); c.fillRect(0, ty + 2, W, 30); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, ty + 32, W, 8);
      c.fillStyle = 'rgba(220,240,255,.12)'; c.fillRect(jx, jy, jw, jh);
      Draw.particles(c, sim, {});
      Art.jar(c, jx, jy, jw, jh, null, 0);
      // لافتة الدكّان
      c.fillStyle = '#6b4322'; Art.rr(c, W / 2 - 150, oy + 30, 300, 54, 12); c.fill(); c.strokeStyle = '#3e2412'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#f6ecd6'; c.font = '700 28px "Readex Pro", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(shop.name, W / 2, oy + 58); c.textBaseline = 'alphabetic';
      if (sc.label) { c.fillStyle = 'rgba(8,10,24,.75)'; Art.rr(c, W / 2 - 160, ty + 46, 320, 40, 12); c.fill(); c.fillStyle = '#ffd98a'; c.font = '600 19px "Readex Pro", sans-serif'; c.textAlign = 'center'; c.fillText(sc.label, W / 2, ty + 73); }
    };
    // لمس التاجر: يقفز فرحًا ويحيّيك
    sc.down = (p) => { if (mer && Math.abs(p.x - mer.x) < 60 * mer.s && p.y < mer.y && p.y > mer.y - 210 * mer.s) { mer.hop = 1.2; P3.A.sfx.tap(); so.onMer && so.onMer(); } };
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


  // ════════ مهرجان السوق: ألعاب نارية والتجّار يهتفون حول الجرار الأربع ════════
  function festival(stage, o) {
    const tall = souqMode(stage) === 'tall';
    const cw = tall ? 560 : 1100, ch = tall ? 760 : 680; const { W, H } = stage.fit(cw, ch); const ox = (W - cw) / 2, oy = (H - ch) / 2;
    const sc = { W, H, t: 0, letterbox: '#070a1a' }; const bg = cachedBg(stage, 'square', W, H);
    const floor = oy + ch - (tall ? 40 : 46);
    const ids = ['grain', 'potter', 'smith', 'water', 'salt'];
    const ms = tall ? 0.62 : 0.92;
    const mers = ids.map((id, k) => {
      if (tall) { const row = k < 3 ? 0 : 1; const x = ox + (row === 0 ? cw * (0.82 - k * 0.32) : cw * (0.66 - (k - 3) * 0.32)); return { id, x, y: row === 0 ? floor - 6 : floor - 6, s: ms, hop: 0, row }; }
      return { id, x: ox + cw * (0.92 - k * 0.21) - (k > 1 ? cw * 0.0 : 0), y: floor, s: ms, hop: 0 };
    });
    if (!tall) { mers[0].x = ox + cw * 0.93; mers[1].x = ox + cw * 0.82; mers[2].x = ox + cw * 0.2; mers[3].x = ox + cw * 0.09; mers[4].x = ox + cw * 0.715; }
    else { mers.forEach((m, k) => { m.x = ox + cw * [0.86, 0.62, 0.38, 0.14, 0.5][k]; m.y = k === 4 ? floor - 4 : floor - 4; }); }
    // الجرار الأربع على المنصّة
    const jars = [['iron', 'برادة الحديد'], ['gravel', 'الحصى'], ['sand', 'الرمل'], ['salt', 'الملح']];
    const jw = tall ? 70 : 76, jh = tall ? 86 : 100, podW = jars.length * (jw + (tall ? 18 : 12)) + 20, podX = W / 2 - podW / 2, podY = tall ? floor - 250 : floor - 50;
    const R = Art.seeded(99);
    const jarGrains = jars.map(([key], i) => { const x0 = podX + 20 + i * (jw + (tall ? 18 : 12)), arr = []; const r = key === 'gravel' ? MAT.gravel.r * 1.1 : Math.max(2.6, MAT[key].r * 2.1); for (let y = podY - 8 - r; y > podY - jh * 0.75; y -= r * 1.6) for (let x = x0 + 6 + r; x < x0 + jw - 6 - r; x += r * 2.05) arr.push([x + (R() - 0.5) * r * 0.4, y, r, R() * TAU]); return { x0, arr, key }; });
    const rockets = [], sparks = [];
    let nextR = 0.3;
    function launch() {
      const x = ox + cw * (0.12 + R() * 0.76); const col = ['#ffd166', '#ff6b9a', '#7ee0d2', '#a78bfa', '#ff9f43', '#7cc6ff'][(R() * 6) | 0];
      rockets.push({ x, y: H + 10, vx: (R() - 0.5) * 40, vy: -(H * 0.95 + R() * H * 0.35), col, life: 0.9 + R() * 0.35 });
      P3.A.tone(500 + R() * 300, 0, 0.5, { vol: 0.02, f2: 1400, type: 'sine' });
    }
    function boom(r) {
      const n = 46 + ((R() * 30) | 0), sp = 140 + R() * 120, ring = R() < 0.4;
      for (let k = 0; k < n; k++) { const a = (k / n) * TAU + R() * 0.1, v = ring ? sp : sp * (0.35 + R() * 0.75); sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col: R() < 0.2 ? '#fff' : r.col, life: 1.2 + R() * 0.8, t: 0 }); }
      P3.A.noise(0, 0.6, { vol: 0.16, f: 500, f2: 90, q: 0.6, ft: 'lowpass' }); P3.A.noise(0.05, 0.5, { vol: 0.03, f: 5000, q: 0.6, ft: 'highpass' });
    }
    sc.update = (dt) => {
      sc.t += dt; nextR -= dt; if (nextR <= 0) { launch(); if (R() < 0.35) launch(); nextR = 0.55 + R() * 0.7; }
      for (const r of rockets) { r.x += r.vx * dt; r.y += r.vy * dt; r.vy += 520 * dt; r.life -= dt; if (r.life <= 0 && !r.done) { r.done = true; boom(r); } }
      for (let i = rockets.length - 1; i >= 0; i--) if (rockets[i].done) rockets.splice(i, 1);
      for (const p of sparks) { p.t += dt; p.vx *= 1 - 1.4 * dt; p.vy = p.vy * (1 - 1.4 * dt) + 90 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
      for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i].t > sparks[i].life) sparks.splice(i, 1);
      for (const m of mers) if (m.hop > 0) m.hop -= dt;
    };
    sc.draw = (c) => {
      const t = sc.t; bg(c);
      c.fillStyle = 'rgba(8,10,40,.55)'; c.fillRect(0, 0, W, H);
      // الألعاب النارية
      c.globalCompositeOperation = 'lighter';
      for (const r of rockets) { c.fillStyle = r.col; c.beginPath(); c.arc(r.x, r.y, 2.6, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,220,160,.35)'; c.beginPath(); c.arc(r.x - r.vx * 0.03, r.y - r.vy * 0.03, 1.8, 0, TAU); c.fill(); }
      for (const p of sparks) { const a = Math.max(0, 1 - p.t / p.life); c.fillStyle = p.col; c.globalAlpha = a; c.beginPath(); c.arc(p.x, p.y, 2.2 * (0.6 + a * 0.6), 0, TAU); c.fill(); }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      // حبل الأعلام والفوانيس
      const sag = (x) => oy + 26 + Math.sin(((x - ox) / cw) * Math.PI) * 34;
      c.strokeStyle = '#2a2236'; c.lineWidth = 2; c.beginPath(); for (let x = ox; x <= ox + cw; x += 10) x === ox ? c.moveTo(x, sag(x)) : c.lineTo(x, sag(x)); c.stroke();
      const cols = ['#e63946', '#ffd166', '#2a9d8f', '#f4a261', '#a78bfa'];
      for (let k = 0, x = ox + 20; x < ox + cw - 10; x += 34, k++) { const y = sag(x); if (k % 4 === 2) { Art.lanternGlow(c, x, y + 26, 40, 0.5); Art.lantern(c, x, y + 26, 0.45, true); } else { c.fillStyle = cols[k % cols.length]; c.beginPath(); c.moveTo(x - 10, y); c.lineTo(x + 10, y); c.lineTo(x, y + 20 + Math.sin(t * 4 + k) * 2); c.closePath(); c.fill(); } }
      // اللافتة
      c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
      const by = oy + (tall ? 150 : 140), bwid = tall ? 500 : 640, sc1 = 1 + Math.sin(t * 2.4) * 0.025;
      c.translate(W / 2, by); c.scale(sc1, sc1);
      c.fillStyle = '#7a1f2a'; Art.rr(c, -bwid / 2, -46, bwid, 92, 20); c.fill(); c.strokeStyle = '#ffd166'; c.lineWidth = 4; c.stroke();
      c.fillStyle = '#ffd166'; c.shadowColor = 'rgba(255,209,102,.8)'; c.shadowBlur = 18; c.font = `400 ${tall ? 40 : 52}px Lalezar, sans-serif`;
      const txt = tall ? `عاش المخترع ${o.name || ''}!` : `السوق يحتفل بالمخترع ${o.name || ''}!`; const tw = c.measureText(txt).width; if (tw > bwid - 40) { const k = (bwid - 40) / tw; c.scale(k, k); } c.fillText(txt, 0, 2); c.restore();
      // المنصّة والجرار
      c.fillStyle = Art.lg(c, 0, podY, 0, podY + 40, [[0, '#8a5a30'], [1, '#5a3618']]); Art.rr(c, podX, podY, podW, 34, 10); c.fill();
      Art.lanternGlow(c, W / 2, podY - jh / 2, podW * 0.7, 0.3 + Math.sin(t * 3) * 0.05);
      jarGrains.forEach((J, i) => {
        if (J.key === 'salt') { /* بلّورات الملح */ }
        for (const g of J.arr) piece(c, J.key, g[0], g[1], g[2], g[3]);
        Art.jar(c, J.x0, podY - jh, jw, jh, null, 0.6 + Math.sin(t * 3 + i) * 0.3);
        c.fillStyle = '#f6ecd6'; Art.rr(c, J.x0 + jw / 2 - 40, podY + 6, 80, 22, 7); c.fill(); c.fillStyle = '#3b2a1d'; c.font = `700 ${tall ? 12 : 13}px "Readex Pro", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(jars[i][1], J.x0 + jw / 2, podY + 17); c.textBaseline = 'alphabetic';
      });
      // التجّار يهتفون
      for (const m of mers) P3.Chars.draw(c, m.id, m.x, m.y, m.s, m.hop > 0 ? 'happy' : 'cheer', t + m.x * 0.01, { prop: m.id === 'water' });
    };
    const hit = (p) => mers.find((m) => Math.abs(p.x - m.x) < 55 * m.s && p.y < m.y && p.y > m.y - 220 * m.s);
    sc.down = (p) => { const m = hit(p); if (m) { m.hop = 1.4; P3.A.sfx.tap(); o.onMer && o.onMer(m.id); } else { launch(); } };
    sc.move = (p) => { stage.cv.style.cursor = hit(p) ? 'pointer' : ''; };
    sc.dispose = () => { stage.cv.style.cursor = ''; };
    return sc;
  }

  P3.Scenes = { storm, souq, souqMode, showcase, portrait, swatch, poster, piece, festival };
})(window.P3);
