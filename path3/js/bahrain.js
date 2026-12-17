// خريطة البحرين المبسّطة لرسائل الحمام الزاجل: يطير «زاجل» من كل مدينة إلى سوق المنامة بالرسالة،
// ثم يعود بالردّ فيُضاء فانوس المدينة إن كان الحلّ صحيحًا
'use strict';
window.P3 = window.P3 || {};
(function (P3) {
  const { Art } = P3;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (t) => t * t * (3 - 2 * t);
  // حدود الخريطة (خطوط الطول والعرض): الجزء الشمالي من البحرين حيث المدن
  const MAIN = [[50.452, 26.214], [50.476, 26.222], [50.5, 26.231], [50.53, 26.236], [50.555, 26.238], [50.578, 26.243], [50.596, 26.238], [50.614, 26.217], [50.601, 26.199], [50.579, 26.182], [50.585, 26.163], [50.603, 26.142], [50.612, 26.112], [50.619, 26.08], [50.628, 26.04], [50.49, 26.04], [50.482, 26.07], [50.472, 26.105], [50.458, 26.145], [50.449, 26.18]];
  const MUHARRAQ = [[50.586, 26.251], [50.6, 26.268], [50.616, 26.284], [50.636, 26.29], [50.648, 26.281], [50.662, 26.262], [50.672, 26.246], [50.657, 26.236], [50.631, 26.24], [50.603, 26.244]];
  const SITRA = [[50.616, 26.166], [50.641, 26.171], [50.665, 26.152], [50.661, 26.122], [50.637, 26.112], [50.62, 26.131]];
  const NASAN = [[50.39, 26.162], [50.41, 26.176], [50.426, 26.161], [50.416, 26.141], [50.395, 26.146]];
  const TOWNS = {
    'المنامة': [50.578, 26.226], 'المحرّق': [50.612, 26.258], 'الرفاع': [50.556, 26.128], 'سترة': [50.639, 26.146], 'عالي': [50.529, 26.155], 'الحدّ': [50.656, 26.248],
  };

  function create(cv) {
    const c = cv.getContext('2d'); let W = 600, H = 300, dpr = 1, on = true, last = performance.now(), t = 0;
    const st = { pins: {}, fly: null, home: 'المنامة', pigeon: null, bursts: [] };
    // مقياس واحد للمحورين (بلا تمطيط)، والمدن في الوسط مهما كان شكل اللوحة
    const LONC = 50.556, LATC = 26.195, KX = 0.897; let SC = 1000;
    const P = (lon, lat) => [W / 2 + (lon - LONC) * KX * SC, H / 2 - (lat - LATC) * SC];
    const T = (name) => P(...TOWNS[name]);
    let land = null;
    function size() {
      const w = cv.clientWidth || 600, h = cv.clientHeight || 300; dpr = Math.min(2, window.devicePixelRatio || 1);
      if (w !== W || h !== H || cv.width !== Math.round(w * dpr)) { W = w; H = h; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); land = null; }
      SC = Math.min(W / (0.25 * KX), H / 0.215);
    }
    function poly(g, pts) { g.beginPath(); pts.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); }
    function smooth(g, pts) { const q = pts.map(([lo, la]) => P(lo, la)); g.beginPath(); const n = q.length; g.moveTo((q[n - 1][0] + q[0][0]) / 2, (q[n - 1][1] + q[0][1]) / 2); for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.closePath(); }
    function paintLand() {
      land = document.createElement('canvas'); land.width = cv.width; land.height = cv.height; const g = land.getContext('2d'); g.scale(dpr, dpr);
      g.fillStyle = Art.lg(g, 0, 0, 0, H, [[0, '#1b6f9a'], [1, '#0f4d74']]); g.fillRect(0, 0, W, H);
      // ضحل حول الجزر
      for (const pts of [MAIN, MUHARRAQ, SITRA, NASAN]) { smooth(g, pts); g.strokeStyle = 'rgba(120,220,230,.35)'; g.lineWidth = 14; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = 'rgba(160,240,240,.35)'; g.lineWidth = 6; g.stroke(); }
      for (const pts of [MAIN, MUHARRAQ, SITRA, NASAN]) { smooth(g, pts); g.fillStyle = Art.lg(g, 0, 0, W * 0.3, H, [[0, '#f1d9a6'], [1, '#d9b277']]); g.fill(); g.strokeStyle = '#a77d45'; g.lineWidth = 2; g.stroke(); }
      // جسر الملك فهد وجسور المحرّق
      g.strokeStyle = 'rgba(240,230,210,.8)'; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); let a = P(50.452, 26.17), b = P(50.27, 26.19); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); a = P(50.592, 26.24); b = P(50.598, 26.25); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); a = P(50.61, 26.213); b = P(50.632, 26.241); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); a = P(50.603, 26.16); b = P(50.62, 26.155); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.setLineDash([]);
      // نخيل الشمال
      const R = Art.seeded(73); for (let k = 0; k < 46; k++) { const lo = 50.47 + R() * 0.1, la = 26.19 + R() * 0.035; const [x, y] = P(lo, la); g.fillStyle = `rgba(${60 + R() * 30},${130 + R() * 40},${60 + R() * 20},.85)`; g.beginPath(); g.arc(x, y, 2 + R() * 2, 0, TAU); g.fill(); }
      // سهم الشمال
      g.save(); g.translate(W - 26, 30); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.moveTo(0, -14); g.lineTo(7, 6); g.lineTo(0, 2); g.lineTo(-7, 6); g.closePath(); g.fill(); g.font = '700 12px "Readex Pro", sans-serif'; g.textAlign = 'center'; g.fillText('ش', 0, 20); g.restore();
      g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '600 12px "Readex Pro", sans-serif'; g.textAlign = 'center'; g.fillText('الخليج العربي', Math.max(W * 0.18, 56), H * 0.2); g.fillText('خريطة مبسّطة لشمال البحرين', Math.max(W * 0.2, 96), H - 10);
    }
    function pin(name, state) {
      const [x, y] = T(name); const souq = name === 'المنامة';
      if (state === 'ok' || souq) { Art.lanternGlow(c, x, y - 12, souq ? 34 : 30, 0.6 + Math.sin(t * 5 + x) * 0.08); Art.lantern(c, x, y - 12, souq ? 0.42 : 0.36, true); }
      else if (state === 'no') { c.fillStyle = '#7a3530'; c.beginPath(); c.arc(x, y - 6, 7, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 3, y - 9); c.lineTo(x + 3, y - 3); c.moveTo(x + 3, y - 9); c.lineTo(x - 3, y - 3); c.stroke(); }
      else { c.fillStyle = state === 'now' ? '#ffd166' : '#fff6df'; c.strokeStyle = '#6b4310'; c.lineWidth = 2; c.beginPath(); c.arc(x, y - 6, state === 'now' ? 6 + Math.sin(t * 6) * 1.5 : 4.5, 0, TAU); c.fill(); c.stroke(); }
      c.font = `${souq ? 700 : 600} ${souq ? 14 : 13}px "Readex Pro", sans-serif`; c.textAlign = 'center';
      const lab = souq ? 'سوق المنامة' : name; const lw = c.measureText(lab).width + 10; const ly = name === 'المحرّق' ? y - 26 : y + 16;
      const lx = name === 'الحدّ' ? x + 16 : x;
      c.fillStyle = souq ? 'rgba(107,67,34,.92)' : 'rgba(20,30,50,.72)'; Art.rr(c, lx - lw / 2, ly - 12, lw, 17, 6); c.fill(); c.fillStyle = souq ? '#ffe9b8' : '#fff'; c.fillText(lab, lx, ly + 1);
    }
    function bird(x, y, s, flap, dir) {
      c.save(); c.translate(x, y); c.scale(s * dir, s);
      c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(4, 26, 10, 3, 0, 0, TAU); c.fill();
      c.fillStyle = '#d9a640'; c.strokeStyle = '#6b4310'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(10, 2); c.lineTo(20, -2); c.lineTo(18, 6); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(2, 2, 12, 8, 0, 0, TAU); c.fill(); c.stroke();
      c.beginPath(); c.arc(-9, -5, 6.5, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#f08a2a'; c.beginPath(); c.moveTo(-15, -5); c.lineTo(-20, -3); c.lineTo(-15, -2); c.closePath(); c.fill();
      c.fillStyle = '#1b1424'; c.beginPath(); c.arc(-10, -6, 1.6, 0, TAU); c.fill();
      c.fillStyle = '#e8c06a'; c.beginPath(); c.moveTo(-2, 0); c.quadraticCurveTo(6, -16 * flap, 14, -2); c.closePath(); c.fill(); c.stroke();
      if (st.fly && st.fly.mail) { c.fillStyle = '#fbf3df'; c.strokeStyle = '#8a5a16'; c.lineWidth = 1.2; c.fillRect(-4, 8, 12, 8); c.strokeRect(-4, 8, 12, 8); c.beginPath(); c.moveTo(-4, 8); c.lineTo(2, 12); c.lineTo(8, 8); c.stroke(); }
      c.restore();
    }
    function frame(now) {
      if (!on) return; requestAnimationFrame(frame);
      let dt = (now - last) / 1000; last = now; if (!(dt > 0)) return; dt = Math.min(dt, 0.05); t += dt;
      if (cv.offsetParent === null) return; size(); if (!land) paintLand();
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(land, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      // موج
      c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1.4; for (let k = 0; k < 9; k++) { const y = (H * (k + 0.5)) / 9, x = ((k * 97 + t * 14) % (W + 60)) - 30; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 7, y - 4, x + 14, y); c.quadraticCurveTo(x + 21, y + 4, x + 28, y); c.stroke(); }
      // سفينة شراعية صغيرة
      const bx = ((t * 9) % (W * 0.35)) + W * 0.02, by = H * 0.68; c.fillStyle = '#7a4a22'; c.beginPath(); c.moveTo(bx - 12, by); c.lineTo(bx + 12, by); c.lineTo(bx + 8, by + 5); c.lineTo(bx - 9, by + 5); c.closePath(); c.fill(); c.fillStyle = '#fff6df'; c.beginPath(); c.moveTo(bx - 1, by - 2); c.lineTo(bx - 1, by - 20); c.lineTo(bx + 10, by - 3); c.closePath(); c.fill();
      // المسار
      const F = st.fly;
      if (F) {
        F.t += dt; const k = clamp(F.t / F.dur, 0, 1), e = ease(k);
        const [x0, y0] = F.a, [x1, y1] = F.b, cx = (x0 + x1) / 2, cy = Math.min(y0, y1) - 46;
        c.strokeStyle = 'rgba(255,240,200,.75)'; c.lineWidth = 2; c.setLineDash([4, 5]); c.beginPath(); for (let q = 0; q <= 1.0001; q += 0.05) { const qq = Math.min(q, e); const x = (1 - qq) * (1 - qq) * x0 + 2 * (1 - qq) * qq * cx + qq * qq * x1, y = (1 - qq) * (1 - qq) * y0 + 2 * (1 - qq) * qq * cy + qq * qq * y1; q ? c.lineTo(x, y) : c.moveTo(x, y); if (q >= e) break; } c.stroke(); c.setLineDash([]);
        F.x = (1 - e) * (1 - e) * x0 + 2 * (1 - e) * e * cx + e * e * x1; F.y = (1 - e) * (1 - e) * y0 + 2 * (1 - e) * e * cy + e * e * y1;
        if (k >= 1 && !F.done) { F.done = true; if (F.lit) st.pins[F.lit] = F.litState; if (F.litState === 'ok') burst(x1, y1 - 12); F.res && F.res(); }
      }
      for (const name of Object.keys(TOWNS)) pin(name, st.pins[name] || '');
      for (const b of st.bursts) { b.t += dt; const k = b.t / 1; if (k > 1) continue; b.p.forEach((q) => { c.fillStyle = q.c; c.globalAlpha = 1 - k; c.beginPath(); c.arc(b.x + q.vx * k, b.y + q.vy * k + 30 * k * k, 2.4, 0, TAU); c.fill(); }); c.globalAlpha = 1; }
      st.bursts = st.bursts.filter((b) => b.t < 1);
      // الحمامة
      if (F && !F.done) bird(F.x, F.y, 0.9, Math.sin(t * 22), F.b[0] < F.a[0] ? 1 : -1);
      else { const [x, y] = F ? F.b : T(st.home); bird(x + 14, y - 22 + Math.sin(t * 3) * 1.5, 0.75, 0.25 + Math.sin(t * 2) * 0.05, -1); }
    }
    function burst(x, y) { st.bursts.push({ x, y, t: 0, p: Array.from({ length: 22 }, (_, i) => ({ vx: Math.cos((i / 22) * TAU) * 40, vy: Math.sin((i / 22) * TAU) * 40 - 10, c: ['#ffd166', '#ff8fab', '#7ee0d2', '#fff'][i % 4] })) }); }
    requestAnimationFrame(frame);
    const go = (from, to, o = {}) => new Promise((res) => { size(); const pf = st.fly; if (pf && !pf.done) { pf.done = true; if (pf.lit) st.pins[pf.lit] = pf.litState; pf.res && pf.res(); } st.fly = { a: T(from), b: T(to), t: 0, dur: o.dur || 2.2, res, mail: o.mail, lit: o.lit, litState: o.litState }; if (o.sound !== false && P3.A) P3.A.sfx.flutter(); });
    return {
      setPins(map) { st.pins = Object.assign({}, map); },
      arrive(town) { st.pins[town] = 'now'; return go(town, 'المنامة', { mail: true }); },
      reply(town, ok) { return go('المنامة', town, { mail: true, dur: 1.8, lit: town, litState: ok ? 'ok' : 'no' }); },
      stop() { on = false; },
      TOWNS,
    };
  }
  P3.Bahrain = { create };
})(window.P3);
