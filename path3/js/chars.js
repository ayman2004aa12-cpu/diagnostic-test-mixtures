// شخصيات التجّار الخمسة: رسوم كرتونية لطيفة بالكود، ولكل واحد مشاعر تتغيّر مع ما يحدث
// المشاعر: sad حزين · worry قلق · hope متفائل · happy سعيد · cheer يهتف ويقفز · shock مذهول
'use strict';
window.P3 = window.P3 || {};
(function (P3) {
  const TAU = Math.PI * 2;
  const INK = '#3a2414';
  const LOOK = {
    grain: { skin: '#cf9464', robe: '#f6f1e6', robeS: '#d8cfbd', head: 'ghutra', beard: '#e9e5dc', beardT: 'full', brow: '#d6d0c6', prop: 'sack', ph: 0.3 },
    potter: { skin: '#bf7f4f', robe: '#dcc7a2', robeS: '#b59c74', head: 'gahfiya', beard: '#2b1d14', beardT: 'short', brow: '#2b1d14', apron: '#9a6440', clay: true, prop: 'pot', ph: 1.1 },
    smith: { skin: '#a96a40', robe: '#55636f', robeS: '#3c4752', head: 'wrap', wrapC: '#ece4d2', beard: '#22160e', beardT: 'mustache', brow: '#22160e', apron: '#6b4026', leather: true, big: 1.14, prop: 'hammer', ph: 2.0 },
    water: { skin: '#b97c4c', robe: '#eef4f7', robeS: '#c9d6de', head: 'wrap', wrapC: '#bfe0f0', beard: '#2b1d14', beardT: 'stubble', brow: '#2b1d14', slim: true, prop: 'yoke', ph: 2.7 },
    salt: { skin: '#c99164', robe: '#23202b', robeS: '#141218', head: 'shayla', trim: '#e0b04a', brow: '#2b1d14', woman: true, prop: 'basket', ph: 3.5 },
  };
  const ell = (c, x, y, rx, ry, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); };
  function shade(hex, amt) { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, v + amt)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }

  // ذراع بمرفق ناعم ويد مستديرة
  function arm(c, L, sx, sy, hx, hy, bend) {
    const mx = (sx + hx) / 2 + bend, my = (sy + hy) / 2 + Math.abs(bend) * 0.3;
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = INK; c.lineWidth = 19; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(mx, my, hx, hy); c.stroke();
    c.strokeStyle = L.robe; c.lineWidth = 14; c.stroke();
    if (L.woman) { c.strokeStyle = L.trim; c.lineWidth = 3; c.beginPath(); const k = 0.82; c.moveTo(sx + (hx - sx) * k - 6, sy + (hy - sy) * k); c.lineTo(sx + (hx - sx) * k + 6, sy + (hy - sy) * k); c.stroke(); }
    c.fillStyle = L.skin; c.strokeStyle = INK; c.lineWidth = 2.6; ell(c, hx, hy, 8.5, 8.5); c.fill(); c.stroke();
  }

  function draw(c, id, x, y, s, mood = 'happy', t = 0, o = {}) {
    const L = LOOK[id]; if (!L) return;
    const bw = (L.slim ? 0.9 : 1) * (L.big || 1);
    c.save(); c.translate(x, y); c.scale(s, s);
    let jy = 0;
    if (mood === 'cheer') jy = -Math.abs(Math.sin(t * 6.5 + L.ph)) * 18;
    else if (mood === 'happy') jy = -Math.abs(Math.sin(t * 3.6 + L.ph)) * 5;
    else if (mood === 'shock') jy = -Math.max(0, Math.sin(t * 14)) * 3;
    // الظل
    c.fillStyle = 'rgba(0,0,0,.28)'; ell(c, 0, 1, 46 * bw * (1 + jy / 70), 7.5); c.fill();
    if (o.prop !== false) propBack(c, L, id, t);
    c.translate(0, jy);
    const sway = mood === 'sad' ? Math.sin(t * 1.3 + L.ph) * 0.035 : mood === 'worry' ? Math.sin(t * 6 + L.ph) * 0.018 : 0;
    c.rotate(sway);
    const breath = 1 + Math.sin(t * 2.2 + L.ph) * 0.014;
    // القدمان
    c.fillStyle = '#6b4322'; c.strokeStyle = INK; c.lineWidth = 2.4;
    ell(c, -15, -4, 13, 6); c.fill(); c.stroke(); ell(c, 15, -4, 13, 6); c.fill(); c.stroke();
    // الغطاء الخلفي للرأس (الغترة والشيلة تنسدلان)
    headBack(c, L, t);
    // الثوب
    c.save(); c.scale(1, breath);
    c.beginPath(); c.moveTo(-28 * bw, -108); c.quadraticCurveTo(-43 * bw, -106, -43 * bw, -88); c.lineTo(-49 * bw, -10); c.quadraticCurveTo(0, 2, 49 * bw, -10); c.lineTo(43 * bw, -88); c.quadraticCurveTo(43 * bw, -106, 28 * bw, -108); c.closePath();
    const g = c.createLinearGradient(-45, 0, 45, 0); g.addColorStop(0, L.robeS); g.addColorStop(0.45, L.robe); g.addColorStop(1, L.robeS);
    c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    if (L.woman) {
      c.strokeStyle = L.trim; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -104); c.lineTo(0, -6); c.stroke();
      c.beginPath(); c.moveTo(-47 * bw, -14); c.quadraticCurveTo(0, -3, 47 * bw, -14); c.stroke();
      c.fillStyle = L.trim; for (let k = 0; k < 4; k++) { ell(c, 0, -90 + k * 20, 2.2, 2.2); c.fill(); }
    } else {
      c.strokeStyle = shade(L.robeS, -30); c.lineWidth = 2; c.beginPath(); c.moveTo(0, -104); c.lineTo(0, -66); c.stroke();
      c.fillStyle = shade(L.robeS, -40); ell(c, 0, -94, 2, 2); c.fill(); ell(c, 0, -80, 2, 2); c.fill();
    }
    if (L.apron) {
      c.fillStyle = L.apron; c.strokeStyle = INK; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(-27 * bw, -78); c.lineTo(27 * bw, -78); c.lineTo(31 * bw, -16); c.quadraticCurveTo(0, -10, -31 * bw, -16); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = shade(L.apron, -40); c.lineWidth = 2; c.beginPath(); c.moveTo(-27 * bw, -78); c.lineTo(-22 * bw, -104); c.moveTo(27 * bw, -78); c.lineTo(22 * bw, -104); c.stroke();
      if (L.clay) { c.fillStyle = 'rgba(200,110,70,.75)'; ell(c, -10, -50, 7, 5, 0.4); c.fill(); ell(c, 12, -34, 5, 4); c.fill(); ell(c, 4, -62, 3, 3); c.fill(); }
      if (L.leather) { c.fillStyle = '#d9b46a'; [[-20, -70], [20, -70], [-22, -24], [22, -24]].forEach(([a, b]) => { ell(c, a * bw, b, 2.4, 2.4); c.fill(); }); c.strokeStyle = 'rgba(255,220,170,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-12, -60); c.lineTo(-6, -30); c.stroke(); }
    }
    c.restore();
    // الذراعان
    const sh = -96 * breath, sx = 37 * bw;
    const pose = armPose(mood, t, L);
    if (mood !== 'shock' && mood !== 'worry') { arm(c, L, -sx, sh, pose[0][0], pose[0][1], pose[0][2]); arm(c, L, sx, sh, pose[1][0], pose[1][1], pose[1][2]); }
    if (L.head === 'ghutra') ghutraDrape(c, L); // طرفا الغترة فوق الكتفين
    if (o.prop !== false) propFront(c, L, id, mood, t);
    // الرأس
    c.save(); c.translate(0, -150 + (breath - 1) * -90);
    if (mood === 'sad') c.rotate(-0.06);
    head(c, L, mood, t, o.open);
    c.restore();
    if (mood === 'shock' || mood === 'worry') { arm(c, L, -sx, sh, pose[0][0], pose[0][1], pose[0][2]); arm(c, L, sx, sh, pose[1][0], pose[1][1], pose[1][2]); }
    c.restore();
  }

  function armPose(mood, t, L) {
    const w = Math.sin(t * 9 + L.ph), u = Math.sin(t * 6.5 + L.ph);
    switch (mood) {
      case 'sad': return [[-15, -50, -6], [15, -50, 6]];
      case 'worry': return [[-9 + Math.sin(t * 8) * 2, -60, -10], [9 - Math.sin(t * 8) * 2, -58, 10]];
      case 'hope': return [[-48, -44, -8], [28, -66, 18]];
      case 'happy': return [[-48, -42, -8], [58 + w * 6, -150 + Math.abs(w) * 4, 16]];
      case 'cheer': return [[-58 - u * 4, -172 + u * 4, -14], [58 + u * 4, -172 + u * 4, 14]];
      case 'shock': return [[-36, -128, -16], [36, -128, 16]];
      default: return [[-48, -42, -8], [48, -42, 8]];
    }
  }

  // ———— الرأس والوجه ————
  function headBack(c, L) {
    if (L.head === 'ghutra') {
      c.save(); c.translate(0, -150);
      checks(c, () => { c.beginPath(); c.moveTo(-44, -10); c.quadraticCurveTo(-58, 40, -50, 58); c.lineTo(50, 58); c.quadraticCurveTo(58, 40, 44, -10); c.arc(0, -6, 45, -0.08, Math.PI + 0.08, true); c.closePath(); }); c.restore();
    } else if (L.head === 'shayla') {
      c.save(); c.translate(0, -150);
      c.beginPath(); c.moveTo(-46, -6); c.quadraticCurveTo(-60, 46, -48, 62); c.lineTo(48, 62); c.quadraticCurveTo(60, 46, 46, -6); c.arc(0, -8, 47, 0, Math.PI, true); c.closePath();
      c.fillStyle = L.robe; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      c.restore();
    }
  }
  function checks(c, path) {
    path(); c.fillStyle = '#fbf8f2'; c.fill(); c.save(); c.clip();
    c.strokeStyle = 'rgba(206,46,52,.78)'; c.lineWidth = 3; c.beginPath();
    for (let k = -90; k <= 90; k += 9) { c.moveTo(k, -90); c.lineTo(k + 70, 90); c.moveTo(k, -90); c.lineTo(k - 70, 90); }
    c.stroke(); c.restore(); path(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  }
  function ghutraDrape(c, L) {
    c.save(); c.translate(0, -150);
    for (const sd of [-1, 1]) checks(c, () => { c.beginPath(); c.moveTo(sd * 30, 16); c.quadraticCurveTo(sd * 46, 40, sd * 40, 70); c.lineTo(sd * 22, 64); c.quadraticCurveTo(sd * 26, 40, sd * 18, 22); c.closePath(); });
    c.restore();
  }
  function head(c, L, mood, t, open) {
    const r = L.woman ? 37 : 40;
    // الأذنان
    if (L.head !== 'ghutra' && L.head !== 'shayla') { c.fillStyle = L.skin; c.strokeStyle = INK; c.lineWidth = 2.6; ell(c, -r, 2, 8, 10); c.fill(); c.stroke(); ell(c, r, 2, 8, 10); c.fill(); c.stroke(); }
    const fg = c.createRadialGradient(-10, -12, 4, 0, 0, r * 1.1); fg.addColorStop(0, shade(L.skin, 22)); fg.addColorStop(1, L.skin);
    c.fillStyle = fg; c.strokeStyle = INK; c.lineWidth = 3; ell(c, 0, 0, r, r * 1.02); c.fill(); c.stroke();
    // اللحية
    if (L.beardT === 'full') { c.fillStyle = L.beard; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-r + 3, 4); c.quadraticCurveTo(-r + 2, 40, 0, 52); c.quadraticCurveTo(r - 2, 40, r - 3, 4); c.quadraticCurveTo(r - 10, 22, 12, 20); c.quadraticCurveTo(0, 14, -12, 20); c.quadraticCurveTo(-r + 10, 22, -r + 3, 4); c.fill(); c.stroke(); }
    else if (L.beardT === 'short') { c.fillStyle = L.beard; c.beginPath(); c.moveTo(-r + 2, 6); c.quadraticCurveTo(-r + 6, 36, 0, 42); c.quadraticCurveTo(r - 6, 36, r - 2, 6); c.quadraticCurveTo(r - 12, 24, 10, 26); c.quadraticCurveTo(0, 22, -10, 26); c.quadraticCurveTo(-r + 12, 24, -r + 2, 6); c.fill(); }
    else if (L.beardT === 'stubble') { c.fillStyle = 'rgba(60,40,25,.22)'; c.beginPath(); c.moveTo(-r + 4, 8); c.quadraticCurveTo(-r + 8, 36, 0, 40); c.quadraticCurveTo(r - 8, 36, r - 4, 8); c.quadraticCurveTo(0, 30, -r + 4, 8); c.fill(); }
    face(c, L, mood, t, r, open);
    if (L.beardT === 'mustache' || L.beardT === 'short' || L.beardT === 'full') { c.fillStyle = L.beardT === 'full' ? L.beard : L.beard; c.strokeStyle = L.beardT === 'full' ? INK : 'rgba(0,0,0,0)'; c.lineWidth = 2; const mw = L.beardT === 'mustache' ? 20 : 15, my = 13; c.beginPath(); c.moveTo(0, my - 2); c.quadraticCurveTo(-mw * 0.6, my - 7, -mw, my + 3); c.quadraticCurveTo(-mw * 0.5, my + 3, 0, my + 1); c.quadraticCurveTo(mw * 0.5, my + 3, mw, my + 3); c.quadraticCurveTo(mw * 0.6, my - 7, 0, my - 2); c.fill(); if (L.beardT === 'full') c.stroke(); }
    // غطاء الرأس الأمامي
    c.strokeStyle = INK; c.lineWidth = 3;
    if (L.head === 'ghutra') {
      checks(c, () => { c.beginPath(); c.arc(0, -4, r + 5, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(r * 0.5, -r * 0.5, 0, -r * 0.48); c.quadraticCurveTo(-r * 0.5, -r * 0.5, -r - 5, -5); c.closePath(); });
      c.strokeStyle = '#17131a'; c.lineWidth = 6; ell(c, 0, -r * 0.62, r * 0.86, 7); c.stroke(); ell(c, 0, -r * 0.62 - 9, r * 0.78, 6); c.stroke();
    } else if (L.head === 'gahfiya') {
      c.beginPath(); c.arc(0, -2, r + 1, Math.PI * 1.08, Math.PI * 1.92); c.quadraticCurveTo(0, -r * 0.5, -r * 0.94, -r * 0.42); c.closePath(); c.fillStyle = '#fbfaf6'; c.fill(); c.stroke();
      c.save(); c.clip(); c.fillStyle = 'rgba(150,140,120,.5)'; for (let a = -30; a <= 30; a += 9) for (let b = -40; b <= -20; b += 7) { ell(c, a + (b % 2) * 3, b, 1.6, 1.6); c.fill(); } c.restore();
    } else if (L.head === 'wrap') {
      c.beginPath(); c.moveTo(-r - 3, -12); c.quadraticCurveTo(-r - 6, -r - 14, 0, -r - 16); c.quadraticCurveTo(r + 6, -r - 14, r + 3, -12); c.quadraticCurveTo(0, -r * 0.5, -r - 3, -12); c.fillStyle = L.wrapC; c.fill(); c.stroke();
      c.strokeStyle = shade(L.wrapC, -50); c.lineWidth = 2; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-r + 2, -18 - k * 9); c.quadraticCurveTo(0, -r * 0.6 - k * 12 - 8, r - 2, -18 - k * 9); c.stroke(); }
    } else if (L.head === 'shayla') {
      c.beginPath(); c.arc(0, -2, r + 9, Math.PI * 0.98, Math.PI * 2.02); c.quadraticCurveTo(r * 0.7, -r * 0.62, 0, -r * 0.68); c.quadraticCurveTo(-r * 0.7, -r * 0.62, -r - 9, 0); c.closePath(); c.fillStyle = L.robe; c.fill(); c.strokeStyle = INK; c.stroke();
      c.strokeStyle = L.trim; c.lineWidth = 3; c.beginPath(); c.moveTo(r + 2, 0); c.quadraticCurveTo(r * 0.7, -r * 0.56, 0, -r * 0.6); c.quadraticCurveTo(-r * 0.7, -r * 0.56, -r - 2, 0); c.stroke();
      c.fillStyle = L.trim; for (let k = -2; k <= 2; k++) { ell(c, k * 12, -r * 0.6 - Math.abs(k) * 2.5 + 3, 1.8, 1.8); c.fill(); }
    }
  }
  function face(c, L, mood, t, r, open) {
    const blink = mood !== 'happy' && mood !== 'cheer' && mood !== 'shock' && ((t + L.ph * 1.7) % 3.4) < 0.13;
    const ex = 14, ey = -2, ink = '#24160e';
    // الخدّان
    if (mood === 'hope' || mood === 'happy' || mood === 'cheer') { c.fillStyle = 'rgba(255,110,120,.38)'; ell(c, -24, 12, 7.5, 5); c.fill(); ell(c, 24, 12, 7.5, 5); c.fill(); }
    // العينان
    c.fillStyle = ink; c.strokeStyle = ink; c.lineCap = 'round';
    for (const sd of [-1, 1]) {
      const x = sd * ex;
      if (blink) { c.lineWidth = 3; c.beginPath(); c.moveTo(x - 5, ey); c.lineTo(x + 5, ey); c.stroke(); continue; }
      if (mood === 'happy' || mood === 'cheer') { c.lineWidth = 3.4; c.beginPath(); c.arc(x, ey + 3, 6, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); continue; }
      if (mood === 'shock') { c.fillStyle = '#fff'; c.lineWidth = 2.4; ell(c, x, ey, 8, 9); c.fill(); c.stroke(); c.fillStyle = ink; ell(c, x, ey + 1, 3, 3.4); c.fill(); continue; }
      c.fillStyle = ink; ell(c, x, ey, 5.2, mood === 'sad' ? 5.6 : 6.8); c.fill();
      c.fillStyle = '#fff'; ell(c, x - 1.6, ey - 2.6, 1.9, 1.9); c.fill(); ell(c, x + 1.8, ey + 2, 0.9, 0.9); c.fill();
      if (mood === 'sad') { c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 6, ey - 4 + sd * -1); c.lineTo(x + 6, ey - 4 - sd * -1); c.stroke(); }
    }
    // الحاجبان
    c.strokeStyle = L.brow; c.lineWidth = L.beardT === 'full' ? 4.6 : 3.4; c.lineCap = 'round';
    for (const sd of [-1, 1]) {
      const x = sd * ex; c.beginPath();
      if (mood === 'sad' || mood === 'worry') { c.moveTo(x + sd * 7, ey - 10); c.lineTo(x - sd * 6, ey - 16); }
      else if (mood === 'shock') { c.arc(x, ey - 10, 7, Math.PI * 1.15, Math.PI * 1.85); }
      else if (mood === 'happy' || mood === 'cheer') { c.arc(x, ey - 9, 7, Math.PI * 1.2, Math.PI * 1.8); }
      else { c.moveTo(x - 6, ey - 13); c.quadraticCurveTo(x, ey - 16, x + 6, ey - 13); }
      c.stroke();
    }
    // الأنف
    c.fillStyle = shade(L.skin, -28); ell(c, 0, 8, 4.2, 3.2); c.fill();
    // الفم
    const my = 22; c.lineWidth = 3; c.strokeStyle = ink;
    if (open) { c.fillStyle = '#6d1f22'; ell(c, 0, my + 2, mood === 'sad' || mood === 'worry' ? 6 : 8, open > 1 ? 7 : 4.5); c.fill(); c.lineWidth = 2.4; c.stroke(); }
    else if (mood === 'sad') { c.beginPath(); c.arc(0, my + 8, 8, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); }
    else if (mood === 'worry') { c.beginPath(); c.moveTo(-9, my + 1); c.quadraticCurveTo(-4.5, my - 3, 0, my + 1); c.quadraticCurveTo(4.5, my + 5, 9, my + 1); c.stroke(); }
    else if (mood === 'shock') { c.fillStyle = '#5a1a1a'; ell(c, 0, my + 2, 5.5, 7); c.fill(); c.stroke(); }
    else if (mood === 'hope') { c.beginPath(); c.arc(0, my - 6, 9, Math.PI * 0.2, Math.PI * 0.8); c.stroke(); }
    else {
      const w = mood === 'cheer' ? 13 : 11, h = mood === 'cheer' ? 15 : 11;
      c.beginPath(); c.moveTo(-w, my - 3); c.quadraticCurveTo(0, my - 1, w, my - 3); c.quadraticCurveTo(w * 0.7, my + h, 0, my + h); c.quadraticCurveTo(-w * 0.7, my + h, -w, my - 3); c.closePath();
      c.fillStyle = '#6d1f22'; c.fill(); c.save(); c.clip(); c.fillStyle = '#ff8a8a'; ell(c, 0, my + h, w * 0.6, h * 0.45); c.fill(); c.fillStyle = '#fff'; c.fillRect(-w, my - 4, w * 2, 4); c.restore(); c.lineWidth = 2.6; c.stroke();
    }
    // دمعة أو قطرة عرق
    if (mood === 'sad') { const k = ((t * 0.7 + L.ph) % 1); c.globalAlpha = 1 - k * 0.8; c.fillStyle = '#7cc6ff'; c.strokeStyle = '#2f7fc0'; c.lineWidth = 1.4; drop(c, -ex - 2, ey + 8 + k * 22, 4.2); c.globalAlpha = 1; }
    if (mood === 'worry' || mood === 'shock') { c.fillStyle = '#bfe6ff'; c.strokeStyle = '#2f7fc0'; c.lineWidth = 1.4; drop(c, r - 6, -r * 0.32 + Math.sin(t * 3) * 1.5, 5); }
  }
  function drop(c, x, y, r) { c.beginPath(); c.moveTo(x, y - r * 2); c.quadraticCurveTo(x + r * 1.1, y - r * 0.2, x, y + r); c.quadraticCurveTo(x - r * 1.1, y - r * 0.2, x, y - r * 2); c.fill(); c.stroke(); }

  // ———— الأدوات المرافقة ————
  function propBack(c, L, id) {
    if (id === 'water') {
      // الكندر: عصا على الكتفين وتنكتان
      for (const sd of [-1, 1]) {
        c.strokeStyle = '#6b4a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(sd * 84, -100); c.lineTo(sd * 76, -64); c.moveTo(sd * 84, -100); c.lineTo(sd * 92, -64); c.stroke();
        const g = c.createLinearGradient(sd * 84 - 18, 0, sd * 84 + 18, 0); g.addColorStop(0, '#9aa6ae'); g.addColorStop(0.5, '#e5ecf0'); g.addColorStop(1, '#8a959d');
        c.fillStyle = g; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.rect(sd * 84 - 17, -64, 34, 40); c.fill(); c.stroke();
        c.fillStyle = 'rgba(64,156,226,.85)'; c.fillRect(sd * 84 - 15, -62, 30, 7);
      }
    }
  }
  function propFront(c, L, id, mood) {
    if (id === 'water') { c.strokeStyle = INK; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-88, -103); c.quadraticCurveTo(0, -112, 88, -103); c.stroke(); c.strokeStyle = '#b07a44'; c.lineWidth = 5.5; c.stroke(); }
    if (mood === 'cheer') return;
    if (id === 'grain') {
      c.save(); c.translate(64, 0);
      c.fillStyle = '#c9a26a'; c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-20, 0); c.quadraticCurveTo(-26, -26, -16, -44); c.lineTo(16, -44); c.quadraticCurveTo(26, -26, 20, 0); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#e08a3c'; for (let k = 0; k < 9; k++) { ell(c, -12 + (k % 5) * 6, -44 - ((k / 5) | 0) * 5, 4, 3.2); c.fill(); }
      c.strokeStyle = '#8a6a3a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-18, -36); c.lineTo(18, -36); c.stroke();
      c.restore();
    } else if (id === 'potter') {
      c.save(); c.translate(64, 0);
      c.fillStyle = '#c8603a'; c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-9, -42); c.lineTo(9, -42); c.quadraticCurveTo(10, -34, 18, -26); c.quadraticCurveTo(24, -10, 12, 0); c.lineTo(-12, 0); c.quadraticCurveTo(-24, -10, -18, -26); c.quadraticCurveTo(-10, -34, -9, -42); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#f2c6a0'; c.lineWidth = 2; c.beginPath(); c.moveTo(-16, -20); c.quadraticCurveTo(0, -14, 16, -20); c.stroke();
      c.restore();
    } else if (id === 'smith') {
      c.save(); c.translate(66, 0); c.rotate(-0.25);
      c.strokeStyle = INK; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -46); c.stroke(); c.strokeStyle = '#a8743e'; c.lineWidth = 4; c.stroke();
      c.fillStyle = '#6f7a85'; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.rect(-14, -58, 28, 14); c.fill(); c.stroke();
      c.restore();
    } else if (id === 'salt') {
      c.save(); c.translate(64, 0);
      c.fillStyle = '#c99a5a'; c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-22, -26); c.lineTo(22, -26); c.lineTo(16, 0); c.lineTo(-16, 0); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#8a6430'; c.lineWidth = 1.6; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(-20, -18 + k * 7 + 7); c.lineTo(20, -18 + k * 7 + 7); c.stroke(); }
      c.fillStyle = '#f6fbff'; c.strokeStyle = 'rgba(120,150,170,.8)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-22, -26); c.quadraticCurveTo(0, -46, 22, -26); c.closePath(); c.fill(); c.stroke();
      c.restore();
    }
  }

  // وجه التاجر وحده (للفقاعة والشريط العلوي)
  function avatar(cv, id, mood, t = 0, px = 64, open = 0) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(px * dpr)) { cv.width = Math.round(px * dpr); cv.height = Math.round(px * dpr); }
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, px, px);
    const L = LOOK[id]; if (!L) return;
    const k = px / 118; c.save(); c.translate(px / 2, px * 0.56); c.scale(k, k);
    c.save(); c.translate(0, 150); headBack(c, L); c.restore();
    if (L.head === 'ghutra') { c.save(); c.translate(0, 150); ghutraDrape(c, L); c.restore(); }
    head(c, L, mood, t, open);
    c.restore();
  }
  const NAMES = { grain: 'العم حسن', potter: 'جاسم', smith: 'بو ناصر', water: 'سالم', salt: 'أم يوسف' };
  P3.Chars = { draw, avatar, LOOK, NAMES };
})(window.P3);
