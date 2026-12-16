// رسوم الورشة: خلفيات الدكاكين، والأدوات (طبق الخوص، الغربال، المغناطيس، القمع، الجرّة، حوض الملح)
'use strict';
window.P3 = window.P3 || {};
(function (P3) {
  const TAU = Math.PI * 2;
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function lg(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
  function rg(c, x, y, r0, r1, stops) { const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
  function seeded(s) { let v = s; return () => { v = (v * 16807) % 2147483647; return (v - 1) / 2147483646; }; }

  // ———— برج الرياح (البارجيل) والأقواس: هوية السوق ————
  function windTower(c, x, base, w, h, col) {
    c.fillStyle = col; c.fillRect(x, base - h, w, h);
    c.fillRect(x - 4, base - h - 6, w + 8, 8);
    const slots = 3; const sw = w / (slots * 2 + 1);
    c.fillStyle = 'rgba(0,0,0,.35)'; for (let k = 0; k < slots; k++) c.fillRect(x + sw * (1 + k * 2), base - h + 10, sw, h * 0.34);
    c.fillStyle = col; for (let k = 0; k < 5; k++) c.fillRect(x - 4 + k * (w + 8) / 4 - 2, base - h - 12, 4, 7);
  }
  function arches(c, x0, x1, base, h, col, n) {
    const w = (x1 - x0) / n; c.fillStyle = col; c.fillRect(x0, base - h, x1 - x0, h);
    c.fillStyle = 'rgba(0,0,0,.4)';
    for (let k = 0; k < n; k++) { const ax = x0 + k * w + w * 0.18, aw = w * 0.64; c.beginPath(); c.moveTo(ax, base); c.lineTo(ax, base - h * 0.5); c.quadraticCurveTo(ax + aw / 2, base - h * 0.98, ax + aw, base - h * 0.5); c.lineTo(ax + aw, base); c.fill(); }
  }
  function lanternGlow(c, x, y, r, a = 0.5) { c.fillStyle = rg(c, x, y, 0, r, [[0, `rgba(255,200,110,${a})`], [1, 'rgba(255,170,80,0)']]); c.fillRect(x - r, y - r, r * 2, r * 2); }
  function lantern(c, x, y, s = 1, lit = true) {
    c.save(); c.translate(x, y); c.scale(s, s);
    if (lit) lanternGlow(c, 0, 14, 60, 0.45);
    c.strokeStyle = '#3a2614'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -18); c.lineTo(0, -4); c.stroke();
    c.fillStyle = '#5a3b1c'; c.beginPath(); c.moveTo(-9, -4); c.lineTo(9, -4); c.lineTo(5, -9); c.lineTo(-5, -9); c.fill();
    c.fillStyle = lit ? lg(c, 0, -2, 0, 30, [[0, '#ffe7a8'], [1, '#f39a2e']]) : '#4b3a2a'; c.beginPath(); c.moveTo(-10, -2); c.lineTo(10, -2); c.lineTo(7, 26); c.lineTo(-7, 26); c.closePath(); c.fill();
    c.strokeStyle = '#3a2614'; c.lineWidth = 1.5; c.stroke(); c.beginPath(); c.moveTo(0, -2); c.lineTo(0, 26); c.moveTo(-8.5, 12); c.lineTo(8.5, 12); c.stroke();
    c.fillStyle = '#5a3b1c'; c.fillRect(-8, 26, 16, 4);
    c.restore();
  }

  // ———— خلفيات الدكاكين ————
  function background(id, W, H, k) {
    const cv = document.createElement('canvas'); cv.width = Math.max(2, Math.round(W * k)); cv.height = Math.max(2, Math.round(H * k));
    const c = cv.getContext('2d'); c.scale(k, k); const R = seeded(id.length * 977 + 13);
    const floor = H * 0.8;
    if (id === 'grain') {
      c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#4a2f1b'], [1, '#2a1a0e']]); c.fillRect(0, 0, W, H);
      // رفوف وأكياس خيش
      for (let row = 0; row < 2; row++) {
        const y = H * 0.24 + row * H * 0.2; c.fillStyle = '#6b4424'; c.fillRect(0, y + 46, W, 10); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(0, y + 56, W, 6);
        for (let x = 20 + row * 40; x < W; x += 110) {
          const cols = ['#e08a3c', '#f3ead4', '#9fb04a', '#d0423a', '#e9c46a']; const fill = cols[(x / 110 + row * 2 | 0) % cols.length];
          c.fillStyle = '#b89463'; c.beginPath(); c.moveTo(x, y + 46); c.quadraticCurveTo(x - 8, y + 4, x + 10, y); c.lineTo(x + 70, y); c.quadraticCurveTo(x + 88, y + 4, x + 80, y + 46); c.fill();
          c.fillStyle = fill; c.beginPath(); c.ellipse(x + 40, y + 4, 30, 8, 0, 0, TAU); c.fill();
          c.fillStyle = 'rgba(0,0,0,.18)'; for (let d = 0; d < 14; d++) c.fillRect(x + 14 + R() * 52, y + R() * 6, 2, 2);
          c.strokeStyle = 'rgba(80,50,20,.5)'; c.lineWidth = 1; c.beginPath(); for (let l = 0; l < 4; l++) { c.moveTo(x + 6, y + 12 + l * 9); c.lineTo(x + 74, y + 12 + l * 9); } c.stroke();
        }
      }
      lanternGlow(c, W * 0.5, H * 0.08, W * 0.5, 0.25);
      c.fillStyle = lg(c, 0, floor - 30, 0, H, [[0, '#8a5630'], [1, '#5a3418']]); c.fillRect(0, floor - 30, W, H);
      c.strokeStyle = 'rgba(40,20,8,.35)'; c.lineWidth = 1; for (let y = floor - 20; y < H; y += 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y + 3); c.stroke(); }
    } else if (id === 'potter') {
      c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#f3b27a'], [0.55, '#f8dcb4'], [1, '#e8c08e']]); c.fillRect(0, 0, W, H);
      windTower(c, W * 0.12, H * 0.5, 54, 150, '#c9976a'); windTower(c, W * 0.82, H * 0.48, 46, 120, '#c08f62');
      c.fillStyle = '#cf9e70'; c.fillRect(0, H * 0.42, W, floor - H * 0.42);
      c.strokeStyle = 'rgba(120,70,40,.3)'; c.lineWidth = 1;
      for (let y = H * 0.42 + 18; y < floor; y += 18) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (y / 18 % 2) * 26; x < W; x += 52) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 18); c.stroke(); } }
      for (let x = 30; x < W; x += 95) { const h = 60 + R() * 40, w = 40 + R() * 16; const y = floor - 4; c.fillStyle = lg(c, x - w / 2, 0, x + w / 2, 0, [[0, '#b7522f'], [0.5, '#d9774a'], [1, '#9a4024']]); c.beginPath(); c.moveTo(x - w * 0.25, y - h); c.quadraticCurveTo(x - w * 0.7, y - h * 0.6, x - w * 0.5, y - h * 0.25); c.quadraticCurveTo(x - w * 0.4, y, x, y); c.quadraticCurveTo(x + w * 0.4, y, x + w * 0.5, y - h * 0.25); c.quadraticCurveTo(x + w * 0.7, y - h * 0.6, x + w * 0.25, y - h); c.closePath(); c.fill(); c.fillStyle = '#7d3218'; c.fillRect(x - w * 0.27, y - h - 6, w * 0.54, 7); }
      c.fillStyle = lg(c, 0, floor, 0, H, [[0, '#b4835a'], [1, '#8d6040']]); c.fillRect(0, floor, W, H - floor);
    } else if (id === 'smith') {
      c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#2b2422'], [1, '#191413']]); c.fillRect(0, 0, W, H);
      c.fillStyle = rg(c, W * 0.1, floor - 60, 10, 320, [[0, 'rgba(255,120,30,.55)'], [1, 'rgba(255,80,20,0)']]); c.fillRect(0, 0, W, H);
      c.fillStyle = '#3a302c'; rr(c, W * 0.02, floor - 150, 150, 150, 18); c.fill(); c.fillStyle = rg(c, W * 0.02 + 75, floor - 60, 4, 60, [[0, '#ffd36b'], [0.5, '#ff7a1f'], [1, '#5a1a08']]); rr(c, W * 0.02 + 30, floor - 90, 90, 50, 25); c.fill();
      // أدوات معلّقة
      c.strokeStyle = '#11100f'; c.lineWidth = 6; c.lineCap = 'round';
      for (let k = 0; k < 4; k++) { const x = W * 0.6 + k * 60; c.beginPath(); c.moveTo(x, H * 0.12); c.lineTo(x + (k % 2 ? 6 : -6), H * 0.12 + 110); c.stroke(); }
      c.fillStyle = '#11100f'; c.fillRect(W * 0.6 - 18, H * 0.12 + 104, 36, 18); c.lineCap = 'butt';
      c.fillStyle = '#4a3a2e'; c.fillRect(0, H * 0.1, W, 8);
      c.fillStyle = lg(c, 0, floor, 0, H, [[0, '#3d322c'], [1, '#221b18']]); c.fillRect(0, floor, W, H - floor);
      for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(255,${150 + R() * 80 | 0},60,${0.25 + R() * 0.4})`; c.fillRect(W * 0.05 + R() * 200, floor - 160 - R() * 200, 2, 2); }
    } else if (id === 'water') {
      c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#8fd0f0'], [0.6, '#dff3f2'], [1, '#cfe6cf']]); c.fillRect(0, 0, W, H);
      const palm = (x, b, h, s) => { c.strokeStyle = '#6b4a2b'; c.lineWidth = 10 * s; c.beginPath(); c.moveTo(x, b); c.quadraticCurveTo(x + 18 * s, b - h / 2, x + 6 * s, b - h); c.stroke(); c.fillStyle = '#2f7d4a'; for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.48; c.beginPath(); c.moveTo(x + 6 * s, b - h); c.quadraticCurveTo(x + 6 * s + Math.cos(a) * 60 * s, b - h + Math.sin(a) * 40 * s - 20 * s, x + 6 * s + Math.cos(a) * 110 * s, b - h + Math.sin(a) * 30 * s + 30 * s); c.quadraticCurveTo(x + 6 * s + Math.cos(a) * 50 * s, b - h + Math.sin(a) * 20 * s, x + 6 * s, b - h); c.fill(); } };
      palm(W * 0.08, floor, 300, 1); palm(W * 0.9, floor, 260, 0.9); palm(W * 0.75, floor, 200, 0.7);
      c.fillStyle = '#9c8a6a'; rr(c, W * 0.02, floor - 50, 170, 60, 20); c.fill(); c.fillStyle = '#5fb4dc'; rr(c, W * 0.02 + 14, floor - 42, 142, 22, 10); c.fill();
      c.fillStyle = lg(c, 0, floor, 0, H, [[0, '#a98c62'], [1, '#86694a']]); c.fillRect(0, floor, W, H - floor);
    } else if (id === 'salt') {
      // السماء تُرسم حيّة في محطة التبخير؛ هنا ساحل ثابت
      c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#6fb6e8'], [0.55, '#cfeaf6'], [1, '#e9dcc0']]); c.fillRect(0, 0, W, H);
      saltCoast(c, W, H, floor);
    } else {
      c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#14203f'], [0.6, '#2b3561'], [1, '#4b3b52']]); c.fillRect(0, 0, W, H);
      for (let k = 0; k < 70; k++) { c.fillStyle = `rgba(255,255,255,${0.3 + R() * 0.6})`; c.fillRect(R() * W, R() * H * 0.5, 1.5, 1.5); }
      arches(c, 0, W, H * 0.7, H * 0.25, '#1d1a2c', 7);
      windTower(c, W * 0.06, H * 0.6, 50, 170, '#221f33'); windTower(c, W * 0.86, H * 0.62, 56, 190, '#221f33');
      c.fillStyle = lg(c, 0, H * 0.7, 0, H, [[0, '#3b2f3a'], [1, '#1f1820']]); c.fillRect(0, H * 0.7, W, H * 0.3);
    }
    return cv;
  }
  function saltCoast(c, W, H, floor) {
    const sea = floor - 120;
    c.fillStyle = lg(c, 0, sea, 0, floor, [[0, '#2a8fb0'], [1, '#5fc0cf']]); c.fillRect(0, sea, W, floor - sea);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; for (let y = sea + 14; y < floor - 10; y += 18) { c.beginPath(); for (let x = 0; x <= W; x += 20) c.lineTo(x, y + Math.sin(x / 30 + y) * 2); c.stroke(); }
    // سفينة شراعية بعيدة
    c.fillStyle = '#5b3a1f'; c.beginPath(); c.moveTo(W * 0.72, sea + 8); c.lineTo(W * 0.82, sea + 8); c.lineTo(W * 0.8, sea + 16); c.lineTo(W * 0.74, sea + 16); c.fill();
    c.fillStyle = '#f3ead8'; c.beginPath(); c.moveTo(W * 0.765, sea + 6); c.lineTo(W * 0.765, sea - 34); c.lineTo(W * 0.805, sea + 4); c.fill();
    c.fillStyle = lg(c, 0, floor - 20, 0, H, [[0, '#ead8b4'], [1, '#d4bd92']]); c.fillRect(0, floor - 20, W, H);
    // أكوام ملح صغيرة
    for (let k = 0; k < 4; k++) { const x = W * (0.06 + k * 0.05), y = floor - 6; c.fillStyle = '#f6f8fa'; c.beginPath(); c.moveTo(x - 20, y); c.quadraticCurveTo(x, y - 34, x + 20, y); c.fill(); }
  }
  function mixc(a, b, t) { return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`; }
  function sky(c, W, H, th) {
    const night = th < 0 || th > Math.PI; const h = night ? 0 : Math.pow(Math.sin(th), 0.7);
    const top = night ? '#0d1530' : mixc([62, 70, 140], [52, 140, 220], h), bot = night ? '#26315a' : mixc([255, 176, 120], [196, 230, 248], h);
    c.fillStyle = lg(c, 0, 0, 0, H * 0.75, [[0, top], [1, bot]]); c.fillRect(0, 0, W, H);
  }
  function sun(c, x, y, r, glow = 1) {
    c.fillStyle = rg(c, x, y, r * 0.5, r * 3.4, [[0, `rgba(255,230,140,${0.55 * glow})`], [1, 'rgba(255,200,90,0)']]); c.fillRect(x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8);
    c.fillStyle = rg(c, x - r * 0.3, y - r * 0.3, 0, r, [[0, '#fff6c8'], [0.7, '#ffd04d'], [1, '#f5a623']]); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }

  // ———— الأدوات ————
  // طبق خوص من سعف النخيل
  function khoos(c, x0, x1, y, h) {
    c.save();
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse((x0 + x1) / 2, y + 10, (x1 - x0) / 2 + 10, 14, 0, 0, TAU); c.fill();
    const g = lg(c, 0, y - h, 0, y + 8, [[0, '#e1b866'], [1, '#a9792e']]); c.fillStyle = g;
    c.beginPath(); c.moveTo(x0 - 22, y - h); c.lineTo(x1 + 22, y - h); c.lineTo(x1, y + 6); c.lineTo(x0, y + 6); c.closePath(); c.fill();
    // نسيج الخوص: أشرطة ملوّنة
    c.clip();
    const bands = ['#c2412f', '#2f7d6b', '#e1b866', '#7b3f8a'];
    for (let k = 0; k < 4; k++) { c.fillStyle = bands[k]; c.globalAlpha = 0.55; c.fillRect(x0 - 30, y - h + 4 + k * (h / 4), x1 - x0 + 60, 3); }
    c.globalAlpha = 0.25; c.strokeStyle = '#5a3a12'; c.lineWidth = 1;
    for (let x = x0 - 30; x < x1 + 30; x += 7) { c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + 6, y + 6); c.stroke(); }
    c.restore();
  }
  // وعاء فخاري بمقطع عرضي: الداخل يُرسم خلف الحبيبات، والجدار والحافة أمامها
  function bowlPath(c, x, y, w, h) { c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w * 0.44, y + h * 0.65); c.quadraticCurveTo(x - w * 0.4, y + h, x - w * 0.3, y + h); c.lineTo(x + w * 0.3, y + h); c.quadraticCurveTo(x + w * 0.4, y + h, x + w * 0.44, y + h * 0.65); c.lineTo(x + w / 2, y); }
  function bowlBack(c, x, y, w, h = 92, col = '#c8603a') {
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x, y + h + 10, w * 0.4, 9, 0, 0, TAU); c.fill();
    c.fillStyle = lg(c, 0, y, 0, y + h, [[0, 'rgba(70,40,28,.55)'], [1, 'rgba(50,28,18,.7)']]); bowlPath(c, x, y, w, h); c.closePath(); c.fill();
  }
  function bowl(c, x, y, w, h, col = '#c8603a') {
    c.lineJoin = 'round'; c.strokeStyle = shadeHex(col, -60); c.lineWidth = 11; bowlPath(c, x, y, w, h); c.stroke();
    c.strokeStyle = lg(c, x - w / 2, 0, x + w / 2, 0, [[0, shadeHex(col, -20)], [0.5, shadeHex(col, 25)], [1, shadeHex(col, -25)]]); c.lineWidth = 7; bowlPath(c, x, y, w, h); c.stroke();
    c.fillStyle = shadeHex(col, 35); c.beginPath(); c.ellipse(x - w / 2, y, 7, 4, 0, 0, TAU); c.ellipse(x + w / 2, y, 7, 4, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,240,210,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - w * 0.36, y + h + 3); c.lineTo(x + w * 0.2, y + h + 3); c.stroke(); c.lineJoin = 'miter';
  }
  function shadeHex(hex, amt) { const n = parseInt(hex.slice(1), 16); let r = (n >> 16) + amt, g = ((n >> 8) & 255) + amt, b = (n & 255) + amt; r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b)); return `rgb(${r},${g},${b})`; }

  // غربال خشبي بشبكة (منظر جانبي) — x,y مركز الشبكة
  function sieve(c, x, y, hw, rim, hole) {
    c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-hw, 2, hw * 2, 4);
    // الشبكة
    c.strokeStyle = '#6b5a45'; c.lineWidth = 1; c.beginPath();
    const step = hole > 1 ? 9 : 5; for (let k = -hw; k <= hw; k += step) { c.moveTo(k, -2); c.lineTo(k + 3, 2); c.moveTo(k + 3, -2); c.lineTo(k, 2); }
    c.stroke(); c.strokeStyle = '#4b3c2c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-hw, 0); c.lineTo(hw, 0); c.stroke();
    // الإطار الخشبي
    const wood = lg(c, 0, -rim, 0, 4, [[0, '#c68a4a'], [1, '#8a5424']]);
    c.fillStyle = wood; rr(c, -hw - 12, -rim, 12, rim + 8, 3); c.fill(); rr(c, hw, -rim, 12, rim + 8, 3); c.fill();
    c.strokeStyle = '#5a3412'; c.lineWidth = 1.5; rr(c, -hw - 12, -rim, 12, rim + 8, 3); c.stroke(); rr(c, hw, -rim, 12, rim + 8, 3); c.stroke();
    c.fillStyle = '#a86c34'; c.fillRect(-hw - 12, -rim - 4, hw * 2 + 24, 6);
    c.restore();
  }
  // مغناطيس على شكل حدوة (القطبان إلى الأسفل) — x,y نقطة الجذب بين القطبين
  function magnet(c, x, y, s = 1, active = true) {
    c.save(); c.translate(x, y); c.scale(s, s);
    if (active) { c.strokeStyle = 'rgba(255,90,90,.18)'; c.lineWidth = 1.2; for (let k = 1; k <= 3; k++) { c.beginPath(); c.ellipse(0, -2, 16 + k * 12, 10 + k * 9, 0, 0, Math.PI); c.stroke(); } }
    c.lineWidth = 15; c.lineCap = 'butt';
    c.strokeStyle = '#d6322e'; c.beginPath(); c.arc(0, -40, 24, Math.PI, 0); c.lineTo(24, -12); c.moveTo(-24, -40); c.lineTo(-24, -12); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); c.arc(0, -40, 28, Math.PI * 1.1, Math.PI * 1.6); c.stroke();
    c.fillStyle = '#cfd6de'; c.fillRect(-31.5, -12, 15, 12); c.fillRect(16.5, -12, 15, 12);
    c.fillStyle = '#8f99a4'; c.fillRect(-31.5, -2, 15, 2); c.fillRect(16.5, -2, 15, 2);
    // مقبض خشبي
    c.fillStyle = '#7a4a22'; rr(c, -7, -84, 14, 22, 4); c.fill();
    c.restore();
  }
  // وعاء زجاجي للنواتج مع بطاقة
  function jar(c, x, y, w, h, label, glow, col) {
    if (glow) { c.fillStyle = rg(c, x + w / 2, y + h / 2, 10, w * 1.2, [[0, `rgba(255,220,120,${0.35 * glow})`], [1, 'rgba(255,220,120,0)']]); c.fillRect(x - w, y - h * 0.4, w * 3, h * 1.8); }
    c.fillStyle = 'rgba(220,240,255,.12)'; rr(c, x, y, w, h, 10); c.fill();
    c.strokeStyle = 'rgba(230,245,255,.75)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + h - 10); c.quadraticCurveTo(x, y + h, x + 10, y + h); c.lineTo(x + w - 10, y + h); c.quadraticCurveTo(x + w, y + h, x + w, y + h - 10); c.lineTo(x + w, y); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 7, y + 10); c.lineTo(x + 7, y + h - 14); c.stroke();
    if (label) { c.fillStyle = col || '#f6ecd6'; rr(c, x + w / 2 - 34, y + h + 6, 68, 20, 6); c.fill(); c.fillStyle = '#3b2a1d'; c.font = '600 12px "Readex Pro", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, x + w / 2, y + h + 16.5); }
  }
  // قمع زجاجي (أمام الحبيبات) وورقة ترشيح (خلفها حتى يُرى ما يبقى عليها)
  function funnelPath(c, fx, fy) { c.beginPath(); c.moveTo(fx - 140, fy - 8); c.lineTo(fx - 12, fy + 128); c.lineTo(fx - 12, fy + 188); c.lineTo(fx + 12, fy + 188); c.lineTo(fx + 12, fy + 128); c.lineTo(fx + 140, fy - 8); }
  function paper(c, fx, fy) {
    c.fillStyle = 'rgba(210,235,255,.10)'; funnelPath(c, fx, fy); c.closePath(); c.fill();
    c.fillStyle = '#fbf6ea'; c.beginPath(); c.moveTo(fx - 110, fy + 1); c.lineTo(fx + 110, fy + 1); c.lineTo(fx, fy + 108); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(150,140,120,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(fx - 40, fy + 1); c.lineTo(fx, fy + 108); c.lineTo(fx + 50, fy + 1); c.stroke();
    c.strokeStyle = 'rgba(170,160,140,.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(fx - 110, fy + 1); c.lineTo(fx, fy + 108); c.lineTo(fx + 110, fy + 1); c.stroke();
  }
  function funnel(c, fx, fy) {
    c.strokeStyle = 'rgba(235,248,255,.9)'; c.lineWidth = 2.6; funnelPath(c, fx, fy); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 4; c.beginPath(); c.moveTo(fx - 120, fy + 4); c.lineTo(fx - 30, fy + 100); c.stroke();
  }
  function flask(c, fx, top, bot, label) {
    c.fillStyle = 'rgba(210,235,255,.12)'; c.beginPath(); c.moveTo(fx - 18, top); c.lineTo(fx - 18, top + 34); c.lineTo(fx - 96, bot - 6); c.quadraticCurveTo(fx - 98, bot, fx - 90, bot); c.lineTo(fx + 90, bot); c.quadraticCurveTo(fx + 98, bot, fx + 96, bot - 6); c.lineTo(fx + 18, top + 34); c.lineTo(fx + 18, top); c.fill();
    c.strokeStyle = 'rgba(235,248,255,.8)'; c.lineWidth = 2.2; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(fx - 28, top + 52); c.lineTo(fx - 78, bot - 16); c.stroke();
    if (label) { c.fillStyle = '#f6ecd6'; rr(c, fx - 40, bot + 8, 80, 20, 6); c.fill(); c.fillStyle = '#3b2a1d'; c.font = '600 12px "Readex Pro", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, fx, bot + 18.5); }
  }
  // جرّة فخارية تُمال للسكب: الإحداثيات المحلية مركزها شفة الصبّ
  function jug(c, b) {
    c.save(); c.translate(b.x, b.y); c.rotate(b.a);
    c.fillStyle = lg(c, -95, 0, 95, 0, [[0, '#8f3f22'], [0.45, '#d0784a'], [1, '#93421f']]);
    c.beginPath(); c.moveTo(-70, -80); c.quadraticCurveTo(-98, -40, -94, 20); c.quadraticCurveTo(-90, 86, -40, 90); c.lineTo(40, 90); c.quadraticCurveTo(90, 86, 94, 20); c.quadraticCurveTo(98, -40, 72, -78); c.lineTo(96, -92); c.lineTo(80, -70); c.closePath(); c.fill();
    c.strokeStyle = '#5a2310'; c.lineWidth = 2.4; c.stroke();
    c.fillStyle = '#4e2312'; c.beginPath(); c.moveTo(-66, -75); c.lineTo(66, -75); c.lineTo(72, -50); c.lineTo(74, 45); c.lineTo(52, 75); c.lineTo(-52, 75); c.lineTo(-74, 45); c.lineTo(-72, -50); c.closePath(); c.fill();
    c.restore();
  }
  function jugFront(c, b) {
    c.save(); c.translate(b.x, b.y); c.rotate(b.a);
    // مقطع عرضي: نرى الجدار الأمامي شفّافًا قليلًا ليظهر ما في الداخل
    c.strokeStyle = '#b4603a'; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-66, -75); c.lineTo(-72, -50); c.lineTo(-74, 45); c.lineTo(-52, 75); c.lineTo(52, 75); c.lineTo(74, 45); c.lineTo(72, -50); c.lineTo(66, -75); c.lineTo(88, -88); c.stroke();
    c.strokeStyle = '#f0c27a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-92, -10); c.quadraticCurveTo(-60, -4, -76, -10); c.moveTo(76, -10); c.lineTo(93, -10); c.stroke(); c.lineJoin = 'miter';
    c.restore();
  }
  // حوض الملح: الداخل خلف الحبيبات والجدران أمامها
  function panBack(c, x0, x1, y, h) {
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse((x0 + x1) / 2, y + 12, (x1 - x0) / 2 + 20, 10, 0, 0, TAU); c.fill();
    c.fillStyle = lg(c, 0, y - h, 0, y, [[0, '#6d5a44'], [1, '#4c3d2d']]); c.beginPath(); c.moveTo(x0 - 14, y - h); c.lineTo(x1 + 14, y - h); c.lineTo(x1, y); c.lineTo(x0, y); c.closePath(); c.fill();
  }
  function pan(c, x0, x1, y, h) {
    c.lineJoin = 'round'; c.strokeStyle = '#5b4630'; c.lineWidth = 12; c.beginPath(); c.moveTo(x0 - 14, y - h); c.lineTo(x0, y); c.lineTo(x1, y); c.lineTo(x1 + 14, y - h); c.stroke();
    c.strokeStyle = '#9a7c57'; c.lineWidth = 7; c.stroke(); c.lineJoin = 'miter';
    c.fillStyle = '#b8946a'; c.fillRect(x0 - 22, y - h - 4, 16, 6); c.fillRect(x1 + 6, y - h - 4, 16, 6);
  }
  // صينية خشبية مسطّحة
  function tray(c, x0, x1, y, h) {
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x0 - 6, y + 4, x1 - x0 + 12, 8);
    c.fillStyle = lg(c, 0, y - h, 0, y + 6, [[0, '#a8743f'], [1, '#6e4520']]);
    c.beginPath(); c.moveTo(x0 - 10, y - h); c.lineTo(x0 + 2, y - h); c.lineTo(x0 + 8, y - 6); c.lineTo(x1 - 8, y - 6); c.lineTo(x1 - 2, y - h); c.lineTo(x1 + 10, y - h); c.lineTo(x1 + 2, y + 6); c.lineTo(x0 - 2, y + 6); c.closePath(); c.fill();
    c.strokeStyle = '#4a2c12'; c.lineWidth = 1.8; c.stroke();
  }
  // الملقط (يظهر عند الالتقاط)
  function tweezers(c, x, y, open) {
    c.save(); c.translate(x, y); c.rotate(-0.6);
    c.strokeStyle = '#b9c2cc'; c.lineWidth = 3.4; c.lineCap = 'round';
    const o = open ? 7 : 2; c.beginPath(); c.moveTo(-o, 0); c.lineTo(-4, -60); c.moveTo(o, 0); c.lineTo(4, -60); c.stroke();
    c.strokeStyle = '#7d8893'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-o + 1, -2); c.lineTo(-3, -58); c.stroke();
    c.restore();
  }
  function hand(c, x, y, s = 1) {
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#f2c79b'; c.strokeStyle = '#a86e44'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-6, 0); c.lineTo(-6, -22); c.quadraticCurveTo(-6, -27, -2, -27); c.quadraticCurveTo(2, -27, 2, -22); c.lineTo(2, -10); c.lineTo(8, -12); c.quadraticCurveTo(13, -12, 13, -7); c.lineTo(13, 8); c.quadraticCurveTo(13, 20, 2, 20); c.lineTo(-4, 20); c.quadraticCurveTo(-14, 18, -16, 8); c.lineTo(-18, 0); c.quadraticCurveTo(-17, -4, -12, -2); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }

  P3.Art = { background, sky, sun, saltCoast, khoos, bowl, bowlBack, bowlPath, sieve, magnet, jar, funnel, paper, flask, jug, jugFront, pan, panBack, tray, tweezers, hand, lantern, lanternGlow, windTower, arches, rr, lg, rg, shadeHex, seeded };
})(window.P3);
