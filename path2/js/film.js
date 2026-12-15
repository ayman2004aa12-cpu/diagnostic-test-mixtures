// لقطة السكب، والعرض الأول للفيلم (تركيب المشاهد وتسجيلها فيديو)، وملصق الفيلم
'use strict';
window.P2 = window.P2 || {};
(function (P2) {
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const n2a = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);

  // ———————————— لقطة السكب: الماء يأخذ شكل الإناء ————————————
  const POUR = { dur: 8.2, A0: 150 * 150 };
  function polyArea(p) { let a = 0; for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; a += x1 * y2 - x2 * y1; } return Math.abs(a) / 2; }
  function clipBelow(p, level) { // يُبقي الجزء الذي تحت الخط الأفقي (y >= level في إحداثيات الشاشة)
    const out = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], ina = a[1] >= level, inb = b[1] >= level;
      if (ina) out.push(a);
      if (ina !== inb) { const t = (level - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * t, level]); }
    }
    return out;
  }
  function levelFor(p, area) {
    let lo = Math.min(...p.map((q) => q[1])), hi = Math.max(...p.map((q) => q[1]));
    if (area <= 0) return hi;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (polyArea(clipBelow(p, m)) > area) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  function glassPose(t) {
    // الزاوية (درجات) وموضع حافة السكب
    const rest = [625, 290], up = [480, 300];
    let th = 0, lip = rest;
    if (t < 1) { th = 0; lip = rest; }
    else if (t < 2.2) { const e = ease((t - 1) / 1.2); th = 48 * e; lip = [rest[0] + (up[0] - rest[0]) * e, rest[1] + (up[1] - rest[1]) * e]; }
    else if (t < 5.2) { const e = ease((t - 2.2) / 3); th = 48 + 70 * e; lip = up; }
    else if (t < 6.4) { const e = ease((t - 5.2) / 1.2); th = 118 * (1 - e); lip = [up[0] + (rest[0] - up[0]) * e, up[1] + (rest[1] - up[1]) * e]; }
    else { th = 0; lip = rest; }
    return { th: th * Math.PI / 180, lip };
  }
  function glassPoly(pose) {
    const L = [-75, -230], c = Math.cos(-pose.th), s = Math.sin(-pose.th);
    return [[-75, 0], [75, 0], [75, -230], [-75, -230]].map(([x, y]) => { const dx = x - L[0], dy = y - L[1]; return [pose.lip[0] + dx * c - dy * s, pose.lip[1] + dx * s + dy * c]; });
  }
  function amaxAt(th) { const pose = { th, lip: [0, 0] }; const p = glassPoly(pose); const lipY = p[3][1]; return polyArea(clipBelow(p, lipY)); }
  function glassArea(t) {
    let thMax = 0; // أكبر ميلان حتى هذه اللحظة
    for (let tt = 0; tt <= t; tt += 0.05) thMax = Math.max(thMax, glassPose(tt).th);
    return Math.min(POUR.A0, amaxAt(thMax));
  }
  const bowlPoly = (() => { const p = []; for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI; p.push([330 + 190 * Math.cos(a), 420 + 100 * Math.sin(a)]); } return p; })();

  function drawPour(g, t, v, opts = {}) {
    const k = Math.min(v.w / 1000, v.h / 600), ox = v.x + (v.w - 1000 * k) / 2, oy = v.y + (v.h - 600 * k) / 2;
    g.save(); g.beginPath(); g.rect(v.x, v.y, v.w, v.h); g.clip();
    if (opts.bg !== 'none') g.drawImage(P2.sim.studioBg(Math.round(v.w), Math.round(v.h), 'cool'), v.x, v.y, v.w, v.h);
    g.translate(ox, oy); g.scale(k, k);
    // الطاولة
    let gr = g.createLinearGradient(0, 520, 0, 640); gr.addColorStop(0, '#4a3426'); gr.addColorStop(1, '#1a110c');
    g.fillStyle = gr; g.fillRect(-400, 520, 1800, 300);
    g.strokeStyle = 'rgba(255,220,170,.2)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-400, 520); g.lineTo(1400, 520); g.stroke();
    const A = glassArea(t), B = POUR.A0 - A;
    const rate = (glassArea(Math.max(0, t - 0.08)) - A) / 0.08;
    // الصحن
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(330, 524, 200, 14, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(210,235,255,.08)'; g.beginPath(); bowlPoly.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
    if (B > 50) {
      const lv = levelFor(bowlPoly, B), wp = clipBelow(bowlPoly, lv);
      g.fillStyle = 'rgba(95,180,240,.55)'; g.beginPath(); wp.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
      const half = 190 * Math.sqrt(Math.max(0, 1 - ((lv - 420) / 100) ** 2));
      g.fillStyle = 'rgba(200,235,255,.35)'; g.beginPath(); g.ellipse(330, lv, half, Math.max(2, half * 0.08), 0, 0, TAU); g.fill();
      if (rate > 10) { g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; for (let i = 1; i <= 2; i++) { const r = ((t * 2 + i * 0.5) % 1) * 60 + 10; g.beginPath(); g.ellipse(430, lv, r, r * 0.12, 0, 0, TAU); g.stroke(); } }
    }
    g.strokeStyle = 'rgba(235,248,255,.8)'; g.lineWidth = 4; g.beginPath(); bowlPoly.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    g.strokeStyle = 'rgba(235,248,255,.55)'; g.lineWidth = 3; g.beginPath(); g.ellipse(330, 420, 190, 16, 0, 0, TAU); g.stroke();
    // خيط الماء
    const pose = glassPose(t), gp = glassPoly(pose);
    if (rate > 20) {
      const lip = gp[3], lvB = B > 50 ? levelFor(bowlPoly, B) : 515, w = clamp(rate / 1800, 0.25, 1) * 16;
      g.strokeStyle = 'rgba(120,200,250,.75)'; g.lineWidth = w; g.lineCap = 'round';
      g.beginPath(); g.moveTo(lip[0], lip[1]); g.quadraticCurveTo(lip[0] - 18, (lip[1] + lvB) / 2, lip[0] - 22, lvB); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = Math.max(1, w * 0.25);
      g.beginPath(); g.moveTo(lip[0] + 2, lip[1]); g.quadraticCurveTo(lip[0] - 15, (lip[1] + lvB) / 2, lip[0] - 20, lvB); g.stroke();
    }
    // الكأس وماؤه
    if (pose.th < 0.02) { g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(700, 524, 90, 10, 0, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(210,235,255,.07)'; g.beginPath(); gp.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
    if (A > 30) {
      const lv = levelFor(gp, A), wp = clipBelow(gp, lv);
      g.fillStyle = 'rgba(95,180,240,.55)'; g.beginPath(); wp.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
      const xs = wp.filter((q) => Math.abs(q[1] - lv) < 0.5).map((q) => q[0]);
      if (xs.length >= 2) { g.strokeStyle = 'rgba(220,245,255,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(Math.min(...xs), lv); g.lineTo(Math.max(...xs), lv); g.stroke(); }
    }
    g.strokeStyle = 'rgba(235,248,255,.85)'; g.lineWidth = 5; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(gp[3][0], gp[3][1]); g.lineTo(gp[0][0], gp[0][1]); g.lineTo(gp[1][0], gp[1][1]); g.lineTo(gp[2][0], gp[2][1]); g.stroke();
    // لمعة
    const m = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    const h0 = m(gp[0], gp[1], 0.18), h1 = m(gp[3], gp[2], 0.18);
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 10; g.beginPath(); g.moveTo(...m(h0, h1, 0.06)); g.lineTo(...m(h0, h1, 0.9)); g.stroke();
    g.restore();
    return { A, B, rate };
  }
  P2.pour = { draw: drawPour, dur: POUR.dur };

  // ———————————— «كلاكيت» صورةً للفيلم والملصق ————————————
  const kkImgs = {};
  function kkImage(gold) {
    const key = gold ? 'g' : 'n';
    if (kkImgs[key]) return kkImgs[key];
    const ink = gold ? '#7a4f05' : '#12151a';
    const s1 = gold ? '#ffe9a3' : '#fff', s2 = gold ? '#c98a12' : '#1b1e24';
    const body = gold ? 'url(#gb)' : '#262b35';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 236" width="400" height="472"><defs><pattern id="st" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><rect width="26" height="26" fill="${s1}"/><rect width="13" height="26" fill="${s2}"/></pattern><linearGradient id="gb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe58a"/><stop offset=".5" stop-color="#f4b62a"/><stop offset="1" stop-color="#b9780a"/></linearGradient></defs>
<path d="M78 190v24M122 190v24" stroke="${ink}" stroke-width="9" stroke-linecap="round"/><ellipse cx="72" cy="218" rx="16" ry="8" fill="#e8453c"/><ellipse cx="128" cy="218" rx="16" ry="8" fill="#e8453c"/>
<path d="M32 132q-20 6-24 28M168 132q20-8 24-34" stroke="${ink}" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="8" cy="162" r="10" fill="#fff" stroke="${ink}" stroke-width="3"/><circle cx="192" cy="96" r="10" fill="#fff" stroke="${ink}" stroke-width="3"/>
<rect x="28" y="86" width="144" height="106" rx="14" fill="${body}" stroke="${ink}" stroke-width="4"/><rect x="28" y="86" width="144" height="20" fill="url(#st)" stroke="${ink}" stroke-width="4"/>
<ellipse cx="74" cy="132" rx="17" ry="20" fill="#fff"/><ellipse cx="126" cy="132" rx="17" ry="20" fill="#fff"/><circle cx="77" cy="136" r="8" fill="#12151a"/><circle cx="129" cy="136" r="8" fill="#12151a"/><circle cx="80" cy="132" r="2.6" fill="#fff"/><circle cx="132" cy="132" r="2.6" fill="#fff"/>
<ellipse cx="54" cy="156" rx="9" ry="5" fill="#ff7a8a" opacity=".45"/><ellipse cx="146" cy="156" rx="9" ry="5" fill="#ff7a8a" opacity=".45"/><ellipse cx="100" cy="150" rx="6" ry="4.5" fill="#ff9f7a"/>
<path d="M86 160q14 14 28 0" stroke="${gold ? '#7a4f05' : '#fff'}" stroke-width="4" fill="none" stroke-linecap="round"/>
<g transform="rotate(-14 30 84)"><rect x="26" y="62" width="148" height="21" rx="3" fill="url(#st)" stroke="${ink}" stroke-width="4"/></g><circle cx="31" cy="85" r="5.5" fill="#ffc531" stroke="${ink}" stroke-width="2"/></svg>`;
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    kkImgs[key] = im; return im;
  }

  // ———————————— أدوات الكتابة على اللوحة ————————————
  function wrap(g, text, maxW) {
    const words = String(text).split(/\s+/); const lines = []; let cur = '';
    for (const w of words) { const t2 = cur ? cur + ' ' + w : w; if (g.measureText(t2).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t2; }
    if (cur) lines.push(cur); return lines;
  }
  function text(g, s, x, y, { font = '700 40px "Baloo Bhaijaan 2"', color = '#fff', align = 'center', shadow = true, maxW = 0, lh = 1.35, alpha = 1 } = {}) {
    g.save(); g.globalAlpha *= alpha; g.font = font; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.direction = 'rtl';
    if (shadow) { g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 8; g.shadowOffsetY = 2; }
    const lines = maxW ? wrap(g, s, maxW) : [s]; const size = parseFloat(font.match(/(\d+)px/)[1]);
    const y0 = y - ((lines.length - 1) * size * lh) / 2;
    lines.forEach((ln, i) => g.fillText(ln, x, y0 + i * size * lh));
    g.restore(); return lines.length;
  }
  function goldText(g, s, x, y, size, alpha = 1) {
    g.save(); g.globalAlpha *= alpha; g.font = `700 ${size}px "Aref Ruqaa"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
    const gr = g.createLinearGradient(0, y - size * 0.6, 0, y + size * 0.6); gr.addColorStop(0, '#fff3c4'); gr.addColorStop(0.5, '#ffcf4a'); gr.addColorStop(1, '#c47f0a');
    g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 18; g.shadowOffsetY = 4; g.fillStyle = gr; g.fillText(s, x, y); g.restore();
  }
  function letterbox(g, W, H, b = 64) { g.fillStyle = '#000'; g.fillRect(0, 0, W, b); g.fillRect(0, H - b, W, b); }
  function subtitle(g, W, H, s, alpha = 1) {
    if (!s) return;
    g.save(); g.globalAlpha = alpha; g.font = '700 34px "Baloo Bhaijaan 2"'; g.direction = 'rtl';
    const lines = wrap(g, s, W - 220); const lh = 44, h = lines.length * lh + 18, y = H - 34 - h;
    g.fillStyle = 'rgba(0,0,0,.62)'; const w = Math.min(W - 160, Math.max(...lines.map((l) => g.measureText(l).width)) + 60);
    g.beginPath(); g.roundRect ? g.roundRect((W - w) / 2, y, w, h, 14) : g.rect((W - w) / 2, y, w, h); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((ln, i) => g.fillText(ln, W / 2, y + 9 + lh / 2 + i * lh));
    g.restore();
  }
  function scratches(g, W, H, t) {
    g.save(); g.globalAlpha = 0.18; g.strokeStyle = '#fff'; g.lineWidth = 1.5;
    const r = P2.sim.rng(Math.floor(t * 12) + 1);
    for (let i = 0; i < 3; i++) { const x = r() * W; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 20, H); g.stroke(); }
    for (let i = 0; i < 14; i++) { g.fillStyle = r() > 0.5 ? '#fff' : '#000'; g.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 3); }
    g.restore();
  }
  function vignette(g, W, H, a = 0.55) { const gr = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.72); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }

  // ———————————— بناء الفيلم ————————————
  // in: { name, scenes:[{n,title,mat,rec,captures:{slot:t},caption,narr}], pour:{caption}, compares:[{title,a,b,recA,recB,sim,dif}], bigIdea:[..], date }
  function build(input) {
    const D = P2.data, S = P2.sim; const segs = [];
    const W = 1280, H = 720, V = { x: 0, y: 0, w: W, h: H };
    // ١) العدّ التنازلي
    segs.push({ dur: 3, sfx: 'whoosh', draw(g, t) {
      g.fillStyle = '#1b1712'; g.fillRect(0, 0, W, H);
      const n = 3 - Math.floor(t); const f = t % 1;
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3;
      g.beginPath(); g.arc(W / 2, H / 2, 210, 0, TAU); g.stroke(); g.beginPath(); g.arc(W / 2, H / 2, 170, 0, TAU); g.stroke();
      g.beginPath(); g.moveTo(W / 2 - 300, H / 2); g.lineTo(W / 2 + 300, H / 2); g.moveTo(W / 2, H / 2 - 300); g.lineTo(W / 2, H / 2 + 300); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(W / 2, H / 2); g.arc(W / 2, H / 2, 300, -Math.PI / 2, -Math.PI / 2 + f * TAU); g.closePath(); g.fill();
      text(g, n2a(Math.max(1, n)), W / 2, H / 2 + 8, { font: '700 200px "Reem Kufi"', color: '#f3ead7' });
      scratches(g, W, H, t); vignette(g, W, H, 0.7);
    } });
    // ٢) العنوان
    segs.push({ dur: 5, music: true, draw(g, t) {
      g.fillStyle = '#07080d'; g.fillRect(0, 0, W, H);
      const gr = g.createRadialGradient(W / 2, H * 0.45, 10, W / 2, H * 0.45, W * 0.6); gr.addColorStop(0, 'rgba(255,190,80,.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      text(g, 'استوديو الصف الثالث يقدّم', W / 2, 120, { font: '600 34px "Reem Kufi"', color: '#ffe08a', alpha: clamp(t / 0.8, 0, 1) });
      const a = clamp((t - 0.8) / 1, 0, 1), sc = 0.9 + 0.1 * ease(a);
      g.save(); g.translate(W / 2, H * 0.45); g.scale(sc, sc); goldText(g, 'الحياة السرّية', 0, -62, 108, a); goldText(g, 'داخل الكأس', 0, 62, 108, a); g.restore();
      text(g, 'فيلم وثائقي علمي', W / 2, H * 0.72, { font: '600 34px "Baloo Bhaijaan 2"', color: '#f1e4c8', alpha: clamp((t - 2) / 0.8, 0, 1) });
      text(g, `إخراج: ${input.name}`, W / 2, H * 0.82, { font: '800 44px "Baloo Bhaijaan 2"', color: '#ffcf4a', alpha: clamp((t - 2.6) / 0.8, 0, 1) });
      g.globalAlpha = clamp((t - 0.4) / 1, 0, 1); const im = kkImage(false); if (im.complete) g.drawImage(im, W - 230, H - 270, 170, 200); g.globalAlpha = 1;
      scratches(g, W, H, t); vignette(g, W, H, 0.6);
      if (t > 4.5) { g.fillStyle = `rgba(0,0,0,${(t - 4.5) / 0.5})`; g.fillRect(0, 0, W, H); }
    } });
    // ٣) المشاهد المصوّرة
    for (const sc of input.scenes) {
      segs.push({ dur: 2.2, sfx: 'clap', draw(g, t) {
        g.fillStyle = '#0a0d16'; g.fillRect(0, 0, W, H);
        text(g, `المشهد ${n2a(sc.n)}`, W / 2, H / 2 - 70, { font: '600 40px "Reem Kufi"', color: '#ffe08a', alpha: clamp(t / 0.4, 0, 1) });
        goldText(g, `«${sc.title}»`, W / 2, H / 2 + 30, 96, clamp((t - 0.2) / 0.5, 0, 1));
        vignette(g, W, H); if (t > 1.8) { g.fillStyle = `rgba(0,0,0,${(t - 1.8) / 0.4})`; g.fillRect(0, 0, W, H); }
      } });
      const rec = sc.rec, rd = S.duration(rec), t0 = Math.min(0.9, rd * 0.1);
      const caps = Object.entries(sc.captures || {}).filter(([, v]) => v != null).sort((a, b) => a[1] - b[1]);
      const freeze = 1.5, nf = caps.length;
      const playLen = rd - t0;
      const narr = sc.narr && sc.narr.buf ? sc.narr.buf.duration : 0;
      const target = Math.max(6.5, narr + 1.2 - nf * freeze);
      const speed = clamp(playLen / target, 1.1, 3.2);
      const pieces = []; let cur = t0;
      for (const [slot, ct] of caps) { const tt = clamp(ct, t0, rd); pieces.push({ a: cur, b: tt }); pieces.push({ freeze: tt, slot }); cur = tt; }
      pieces.push({ a: cur, b: rd });
      let total = 0; for (const p of pieces) { p.start = total; p.len = p.freeze != null ? freeze : (p.b - p.a) / speed; total += p.len; }
      total += 0.6;
      segs.push({ dur: total, narr: sc.narr, draw(g, t) {
        let p = pieces.find((q) => t >= q.start && t < q.start + q.len) || pieces[pieces.length - 1];
        let ft, fz = false;
        if (p.freeze != null) { ft = p.freeze; fz = true; } else ft = Math.min(p.b, p.a + (t - p.start) * speed);
        const fr = S.frameAt(rec, ft);
        if (!fz) S.draw(g, fr, V, { splashes: rec.splashes, bg: 'cool' });
        else {
          S.draw(g, fr, V, { splashes: rec.splashes, bg: 'warm' });
          const lt = t - p.start;
          if (lt < 0.35) { g.fillStyle = `rgba(255,255,255,${0.85 * (1 - lt / 0.35)})`; g.fillRect(0, 0, W, H); }
          // ختم لحظة الدليل
          g.save(); g.strokeStyle = '#fff'; g.lineWidth = 14; g.strokeRect(40, 40, W - 80, H - 80); g.restore();
          const lbl = (D.SLOT_LABEL[sc.mat] || {})[p.slot] || '';
          g.save(); g.translate(W - 250, 150); g.rotate(-0.08);
          g.fillStyle = 'rgba(246,183,43,.95)'; g.beginPath(); g.roundRect ? g.roundRect(-190, -52, 380, 104, 16) : g.rect(-190, -52, 380, 104); g.fill();
          text(g, `لحظة الدليل: ${D.SLOT[p.slot].t}`, 0, -16, { font: '800 36px "Baloo Bhaijaan 2"', color: '#2b1a00', shadow: false });
          text(g, lbl, 0, 26, { font: '600 26px "Baloo Bhaijaan 2"', color: '#3a2500', shadow: false, maxW: 360 });
          g.restore();
        }
        letterbox(g, W, H, 54);
        text(g, `المشهد ${n2a(sc.n)}: ${sc.title}`, W - 40, 27, { font: '600 24px "Reem Kufi"', color: 'rgba(255,224,138,.9)', align: 'right', shadow: false });
        subtitle(g, W, H, sc.caption, clamp(t / 0.6, 0, 1));
        vignette(g, W, H, 0.35);
      } });
    }
    // ٤) لقطة السكب
    if (input.pour) {
      segs.push({ dur: 6.2, draw(g, t) {
        P2.pour.draw(g, Math.min(P2.pour.dur, 0.6 + t * 1.25), V, {});
        letterbox(g, W, H, 54);
        text(g, 'لقطة: الماء المتحوّل', W - 40, 27, { font: '600 24px "Reem Kufi"', color: 'rgba(255,224,138,.9)', align: 'right', shadow: false });
        subtitle(g, W, H, input.pour.caption, clamp(t / 0.6, 0, 1)); vignette(g, W, H, 0.35);
      } });
    }
    // ٥) المقارنات بشاشة مقسومة
    for (const cp of input.compares) {
      const ra = cp.recA, rb = cp.recB, da = S.duration(ra), db = S.duration(rb);
      segs.push({ dur: 7.5, draw(g, t) {
        const p = t / 7.5;
        const fa = S.frameAt(ra, Math.min(da, 0.8 + p * (da - 0.8) * 1.15)), fb = S.frameAt(rb, Math.min(db, 0.8 + p * (db - 0.8) * 1.15));
        S.draw(g, fa, { x: W / 2, y: 0, w: W / 2, h: H }, { splashes: ra.splashes, bg: 'cool' });
        S.draw(g, fb, { x: 0, y: 0, w: W / 2, h: H }, { splashes: rb.splashes, bg: 'warm' });
        g.fillStyle = '#000'; g.fillRect(W / 2 - 4, 0, 8, H);
        letterbox(g, W, H, 54);
        text(g, D.MAT_NAME[cp.a], W * 0.75, 96, { font: '800 40px "Baloo Bhaijaan 2"', color: '#fff' });
        text(g, D.MAT_NAME[cp.b], W * 0.25, 96, { font: '800 40px "Baloo Bhaijaan 2"', color: '#fff' });
        text(g, cp.title, W - 40, 27, { font: '600 24px "Reem Kufi"', color: 'rgba(255,224,138,.9)', align: 'right', shadow: false });
        subtitle(g, W, H, t < 3.7 ? `وجه التشابه: ${cp.sim}.` : `وجه الاختلاف: ${cp.dif}.`, 1);
      } });
    }
    // ٦) النتيجة الكبرى
    segs.push({ dur: 6, draw(g, t) {
      g.fillStyle = '#081020'; g.fillRect(0, 0, W, H);
      const gr = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * 0.6); gr.addColorStop(0, 'rgba(111,211,255,.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      goldText(g, 'ماذا اكتشفنا؟', W / 2, 150, 76, clamp(t / 0.6, 0, 1));
      text(g, input.bigIdea[0], W / 2, 320, { font: '700 42px "Baloo Bhaijaan 2"', alpha: clamp((t - 0.8) / 0.6, 0, 1), maxW: W - 200 });
      text(g, input.bigIdea[1], W / 2, 450, { font: '700 42px "Baloo Bhaijaan 2"', color: '#ffe08a', alpha: clamp((t - 2) / 0.6, 0, 1), maxW: W - 200 });
      vignette(g, W, H);
    } });
    // ٧) الشارة الختامية
    const credits = [['إخراج وتصوير', input.name], ['تعليق صوتي', input.voiced ? input.name : 'كلاكيت'], ['مساعد المخرج', 'كلاكيت'], ['نجوم الفيلم', 'الملح · الرمل · السكر · الزيت · الماء'], ['صُوّر في', `استوديو الكأس · ${input.date}`]];
    segs.push({ dur: 9, end: true, draw(g, t) {
      g.fillStyle = '#05060a'; g.fillRect(0, 0, W, H);
      const y0 = H + 40 - t * 120;
      goldText(g, 'الحياة السرّية داخل الكأس', W / 2, y0, 70);
      credits.forEach(([a, b], i) => { const y = y0 + 150 + i * 110; text(g, a, W / 2, y, { font: '600 28px "Reem Kufi"', color: '#ffe08a' }); text(g, b, W / 2, y + 42, { font: '700 38px "Baloo Bhaijaan 2"', color: '#fff', maxW: W - 200 }); });
      const im = kkImage(true); if (im.complete) g.drawImage(im, W / 2 - 80, y0 + 150 + credits.length * 110 + 10, 160, 190);
      vignette(g, W, H, 0.7);
      if (t > 8.2) { g.fillStyle = `rgba(0,0,0,${(t - 8.2) / 0.8})`; g.fillRect(0, 0, W, H); }
    } });
    let acc = 0; segs.forEach((s) => { s.start = acc; acc += s.dur; });
    return { segs, total: acc };
  }

  // تشغيل الفيلم على اللوحة، مع تسجيله فيديو إن أمكن
  function play(cv, film, { record = false, onEnd, onProgress } = {}) {
    const g = cv.getContext('2d'); const A = P2.audio;
    let raf = 0, t0 = performance.now(), segIdx = -1, stopped = false, recorder = null, chunks = [], mime = '';
    if (record && cv.captureStream && window.MediaRecorder) {
      try {
        const vs = cv.captureStream(30); const as = A.recordStream();
        const tracks = [...vs.getVideoTracks(), ...(as ? as.getAudioTracks() : [])];
        const ms = new MediaStream(tracks);
        const types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
        mime = types.find((x) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x)) || '';
        recorder = new MediaRecorder(ms, mime ? { mimeType: mime, videoBitsPerSecond: 4000000 } : undefined);
        recorder.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
        recorder.start(500);
      } catch (e) { recorder = null; }
    }
    A.musicStart(0.85);
    const frame = (now) => {
      if (stopped) return;
      const t = (now - t0) / 1000;
      if (t >= film.total) { finish(true); return; }
      let i = film.segs.findIndex((s) => t >= s.start && t < s.start + s.dur); if (i < 0) i = film.segs.length - 1;
      const s = film.segs[i];
      if (i !== segIdx) {
        segIdx = i;
        if (s.sfx && A.sfx[s.sfx]) A.sfx[s.sfx]();
        if (s.narr && s.narr.buf) { A.musicDuck(0.22); A.playBuffer(s.narr.buf, 0.3); setTimeout(() => A.musicDuck(0.85), (s.narr.buf.duration + 0.6) * 1000); }
      }
      g.save(); s.draw(g, t - s.start); g.restore();
      onProgress && onProgress(t / film.total);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    function finish(natural) {
      if (stopped) return; stopped = true; cancelAnimationFrame(raf); A.musicStop();
      if (recorder && recorder.state !== 'inactive') {
        recorder.onstop = () => { const blob = new Blob(chunks, { type: (mime || 'video/webm').split(';')[0] }); onEnd && onEnd(natural, natural ? blob : null); };
        try { recorder.stop(); } catch (e) { onEnd && onEnd(natural, null); }
      } else onEnd && onEnd(natural, null);
    }
    return { stop: () => finish(false) };
  }

  // ملصق الفيلم (صورة PNG للتنزيل)
  function poster(input) {
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1d2238'); gr.addColorStop(1, '#090b14'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, 470); for (let i = 0; i < 36; i++) { g.rotate(TAU / 36); g.fillStyle = 'rgba(255,205,100,.06)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-40, -1200); g.lineTo(40, -1200); g.closePath(); g.fill(); } g.restore();
    g.strokeStyle = '#c8952a'; g.lineWidth = 10; g.strokeRect(30, 30, W - 60, H - 60); g.strokeStyle = '#6e5016'; g.lineWidth = 3; g.strokeRect(48, 48, W - 96, H - 96);
    text(g, 'استوديو الصف الثالث يقدّم', W / 2, 120, { font: '600 40px "Reem Kufi"', color: '#ffe08a' });
    goldText(g, 'الحياة السرّية', W / 2, 230, 120); goldText(g, 'داخل الكأس', W / 2, 360, 120);
    if (input.rec) { const fr = P2.sim.frameAt(input.rec, input.t || 0); g.save(); g.beginPath(); g.roundRect ? g.roundRect(240, 450, 600, 560, 30) : g.rect(240, 450, 600, 560); g.clip(); P2.sim.draw(g, fr, { x: 240, y: 450, w: 600, h: 560 }, { bg: 'warm', zoom: 1.05, focus: [0, 180] }); g.restore(); g.strokeStyle = '#f6b72b'; g.lineWidth = 8; g.beginPath(); g.roundRect ? g.roundRect(240, 450, 600, 560, 30) : g.rect(240, 450, 600, 560); g.stroke(); }
    const im = kkImage(input.tier === 'gold'); if (im.complete) g.drawImage(im, 760, 820, 230, 272);
    text(g, 'فيلم وثائقي علمي', W / 2, 1075, { font: '600 40px "Baloo Bhaijaan 2"', color: '#f1e4c8' });
    text(g, `إخراج: ${input.name}`, W / 2, 1150, { font: '800 58px "Baloo Bhaijaan 2"', color: '#ffcf4a' });
    text(g, `${input.award} · ${input.date}`, W / 2, 1235, { font: '600 34px "Reem Kufi"', color: '#ffe08a' });
    return c;
  }

  P2.film = { build, play, poster, kkImage, text, n2a };
})(window.P2);
