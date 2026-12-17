// «مختبر الفحص»: يفحص المخترع عيّنة نقية من كل مكوّن بأربعة فحوص (العدسة، المغناطيس، كأس الماء، الحرارة)
// فيكتشف بنفسه الخاصية التي تختلف فيها المكوّنات قبل أن يختار أداة الفصل
'use strict';
window.P3 = window.P3 || {};
(function (P3) {
  const { Art, MAT } = P3;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const COUNT = { lentil: 15, pebble: 13, rice: 15, gravel: 6, sand: 64, iron: 64, silt: 90, salt: 24, sugar: 24, clip: 5 };

  // نتائج الفحوص: نص يظهر للطفل، وقيمة للمقارنة (null = لا تدخل في المقارنة)
  function result(test, k) {
    const m = P3.D.MATS[k];
    if (test === 'lens') {
      if (k === 'water') return { txt: 'سائل شفاف', v: null };
      const tiny = m.size === 'صغير' || m.size === 'ناعم جدًا';
      return { txt: `${m.size}، ${m.look}${tiny ? '' : '، نمسكه بأصابعنا'}`, v: tiny ? 'دقيق' : m.size + m.look };
    }
    if (test === 'magnet') return { txt: m.mag ? 'ينجذب!' : 'لا ينجذب', v: m.mag ? 1 : 0 };
    if (test === 'water') {
      if (k === 'water') return { txt: 'هو السائل نفسه', v: 'liquid' };
      if (m.sol === 'يذوب') return { txt: 'يذوب ويختفي', v: 'dis' };
      return { txt: k === 'silt' ? 'لا يذوب، يعكّره ثم يرسب' : 'لا يذوب، يرسب', v: 'no' };
    }
    if (test === 'heat') return k === 'water' ? { txt: 'يتبخّر ويصعد', v: 'evap' } : { txt: 'يبقى كما هو', v: 'stay' };
    return { txt: '', v: null };
  }
  function differs(test, keys) { const vs = new Set(keys.map((k) => result(test, k).v).filter((v) => v !== null)); return vs.size > 1; }

  function create(stage, keys, o = {}) {
    const tall = P3.Scenes.souqMode(stage) === 'tall';
    const cw = tall ? 520 : 900, ch = 600; const { W, H } = stage.fit(cw, ch); const ox = (W - cw) / 2, oy = (H - ch) / 2;
    const n = keys.length, bw = tall ? (n > 2 ? 124 : 150) : 172, bh = tall ? 196 : 214;
    const tableY = oy + 446;
    const R = Art.seeded(4242 + n);
    const xs = n === 2 ? [0.68, 0.32] : [0.8, 0.5, 0.2]; // من اليمين إلى اليسار
    const B = keys.map((key, i) => {
      const x = ox + cw * xs[i], top = tableY - bh, bot = tableY - 8;
      const b = { key, x, top, bot, x0: x - bw / 2 + 8, x1: x + bw / 2 - 8, grains: [], level0: key === 'water' ? 0.5 : 0, level: 0, tint: 0, tag: null, alpha: 1, glow: 0, hop: 0 };
      b.level = b.level0;
      if (key !== 'water') {
        const r = clamp(MAT[key].r * (key === 'gravel' ? 1.5 : key === 'silt' ? 2 : 2.5), 2.2, 13); let y = bot - r, row = 0, made = 0; const tot = COUNT[key] || 20;
        while (made < tot && y > top + 30) { for (let gx = b.x0 + r + (row % 2) * r; gx < b.x1 - r && made < tot; gx += r * 2.05) { const g = { x: gx + (R() - 0.5) * r * 0.5, y: y + (R() - 0.5) * r * 0.4, r, a: R() * TAU, s: 1 }; g.hx = g.x; g.hy = g.y; b.grains.push(g); made++; } y -= r * 1.6; row++; }
      }
      return b;
    });
    const sc = { W, H, t: 0, letterbox: '#140f0c', beakers: B, test: null, busy: false, used: Object.assign({}, o.used || {}) };
    const stars = [];
    // ———— الرسم ————
    function bgPaint(c) {
      c.fillStyle = Art.lg(c, 0, 0, 0, H, [[0, '#2a2030'], [0.62, '#3a2a26'], [1, '#2a1c14']]); c.fillRect(0, 0, W, H);
      // لوح أدوات على الجدار
      const by0 = oy + 88, by1 = tableY - bh - 26;
      c.fillStyle = 'rgba(150,100,55,.3)'; Art.rr(c, ox + 30, by0, cw - 60, by1 - by0, 16); c.fill(); c.strokeStyle = 'rgba(90,60,30,.6)'; c.lineWidth = 3; c.stroke();
      c.fillStyle = 'rgba(0,0,0,.2)'; for (let gx = ox + 48; gx < ox + cw - 40; gx += 24) for (let gy = by0 + 14; gy < by1 - 6; gy += 24) { c.beginPath(); c.arc(gx, gy, 2, 0, TAU); c.fill(); }
      pegTools(c, (by0 + by1) / 2);
      c.fillStyle = '#6b4322'; Art.rr(c, W / 2 - 150, oy + 24, 300, 50, 12); c.fill(); c.strokeStyle = '#3e2412'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#f6ecd6'; c.font = '700 26px "Readex Pro", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('مختبر الفحص', W / 2, oy + 50); c.textBaseline = 'alphabetic';
      // الطاولة
      c.fillStyle = Art.lg(c, 0, tableY, 0, tableY + 40, [[0, '#8a5a30'], [1, '#5a3618']]); c.fillRect(0, tableY, W, 34); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, tableY + 34, W, 10);
      c.fillStyle = '#3e2716'; c.fillRect(0, tableY + 44, W, H - tableY);
    }
    // أدوات المختبر معلّقة على اللوح: الأداة المستعملة الآن تُرفع عن اللوح
    const PEG = ['lens', 'magnet', 'water', 'heat'];
    function pegTools(c, cy) {
      const T = sc.test;
      PEG.forEach((id, i) => {
        const x = ox + cw * (0.8 - i * 0.2), y = cy, used = sc.used && sc.used[id];
        if (T && T.id === id) { c.strokeStyle = 'rgba(255,230,180,.5)'; c.setLineDash([5, 5]); c.lineWidth = 2; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.stroke(); c.setLineDash([]); return; }
        if (used) { c.fillStyle = 'rgba(42,157,143,.25)'; c.beginPath(); c.arc(x, y, 34, 0, TAU); c.fill(); }
        c.strokeStyle = '#2a2236'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 40); c.lineTo(x, y - 26); c.stroke();
        if (id === 'lens') { c.strokeStyle = '#6b4322'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 10, y + 10); c.lineTo(x + 24, y + 26); c.stroke(); c.fillStyle = 'rgba(190,230,255,.45)'; c.strokeStyle = '#d9a640'; c.lineWidth = 5; c.beginPath(); c.arc(x - 2, y - 4, 17, 0, TAU); c.fill(); c.stroke(); }
        else if (id === 'magnet') Art.magnet(c, x, y + 26, 0.55, false);
        else if (id === 'water') { c.fillStyle = 'rgba(220,240,255,.3)'; c.strokeStyle = '#9fc3df'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 16, y - 20); c.lineTo(x + 16, y - 20); c.lineTo(x + 13, y + 22); c.lineTo(x - 13, y + 22); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#4aa3e6'; c.fillRect(x - 13.5, y + 2, 27, 19); }
        else if (id === 'heat') { c.fillStyle = '#6f7a85'; Art.rr(c, x - 20, y + 14, 40, 9, 4); c.fill(); const fh = 18 + Math.sin(sc.t * 9) * 2; c.fillStyle = Art.rg(c, x, y + 10, 1, fh, [[0, 'rgba(255,240,180,1)'], [0.5, 'rgba(255,160,40,.9)'], [1, 'rgba(255,80,20,0)']]); c.beginPath(); c.ellipse(x, y + 6, 9, fh * 0.75, 0, 0, TAU); c.fill(); }
        if (used) { c.fillStyle = '#2a9d8f'; c.beginPath(); c.arc(x + 26, y - 22, 9, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x + 22, y - 22); c.lineTo(x + 25, y - 19); c.lineTo(x + 30, y - 25); c.stroke(); }
      });
    }
    function drawBeaker(c, b) {
      const w = b.x1 - b.x0 + 16, x = b.x - w / 2, h = b.bot - b.top + 8;
      if (b.glow > 0) { c.fillStyle = Art.rg(c, b.x, b.bot - 50, 10, w, [[0, `rgba(255,214,110,${0.4 * b.glow})`], [1, 'rgba(255,214,110,0)']]); c.fillRect(b.x - w, b.top - 60, w * 2, h + 80); }
      c.fillStyle = 'rgba(220,240,255,.1)'; Art.rr(c, x, b.top, w, h, 14); c.fill();
      c.save(); c.globalAlpha = b.alpha;
      if (b.level > 0) { const ly = b.bot - (b.bot - b.top - 10) * b.level; c.fillStyle = Art.lg(c, 0, ly, 0, b.bot, [[0, 'rgba(96,176,236,.55)'], [1, 'rgba(40,120,200,.7)']]); c.fillRect(x + 3, ly, w - 6, b.bot + 6 - ly); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(x + 3, ly, w - 6, 2); }
      for (const g of b.grains) if (g.s > 0.02) P3.Scenes.piece(c, b.key, g.x, g.y, g.r * g.s, g.a);
      if (b.tint > 0) { const ly = b.bot - (b.bot - b.top - 10) * b.level; c.fillStyle = `rgba(139,106,66,${0.75 * b.tint})`; c.fillRect(x + 3, ly, w - 6, b.bot + 6 - ly); }
      c.restore();
      c.strokeStyle = 'rgba(230,245,255,.8)'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, b.top); c.lineTo(x, b.bot - 6); c.quadraticCurveTo(x, b.bot + 8, x + 14, b.bot + 8); c.lineTo(x + w - 14, b.bot + 8); c.quadraticCurveTo(x + w, b.bot + 8, x + w, b.bot - 6); c.lineTo(x + w, b.top); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 8, b.top + 12); c.lineTo(x + 8, b.bot - 12); c.stroke();
      c.strokeStyle = 'rgba(230,245,255,.55)'; c.lineWidth = 1.4; for (let k = 1; k <= 4; k++) { const yy = b.bot - k * (h / 5); c.beginPath(); c.moveTo(x + w - 14, yy); c.lineTo(x + w - 4, yy); c.stroke(); }
      // البطاقة
      const nm = P3.D.MATS[b.key].name; c.font = '700 17px "Readex Pro", sans-serif'; const tw = Math.max(70, c.measureText(nm).width + 22);
      c.fillStyle = '#f6ecd6'; Art.rr(c, b.x - tw / 2, tableY + 6 + Math.sin(b.hop * 12) * b.hop * 4, tw, 26, 8); c.fill(); c.fillStyle = '#3b2a1d'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nm, b.x, tableY + 19 + Math.sin(b.hop * 12) * b.hop * 4); c.textBaseline = 'alphabetic';
    }
    function drawTag(c, b) {
      if (!b.tag) return; const k = ease(clamp(b.tag.t / 0.35, 0, 1));
      c.save(); c.translate(b.x, tableY + 38); c.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); c.globalAlpha = k;
      c.font = `700 ${tall ? 14 : 16}px "Readex Pro", sans-serif`;
      const lines = wrapTxt(c, b.tag.txt, tall ? 100 : 150), lh = tall ? 18 : 20, th = lines.length * lh + 12;
      const tw = Math.max(...lines.map((l) => c.measureText(l).width)) + 22;
      if (b.tag.diff) { c.shadowColor = 'rgba(255,200,80,.9)'; c.shadowBlur = 16 + Math.sin(sc.t * 6) * 6; }
      c.fillStyle = b.tag.diff ? '#ffd166' : '#fff6df'; Art.rr(c, -tw / 2, 8, tw, th, 10); c.fill(); c.shadowBlur = 0;
      c.beginPath(); c.moveTo(-7, 9); c.lineTo(7, 9); c.lineTo(0, 1); c.fill();
      c.fillStyle = '#3b2a1d'; c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach((l, i) => c.fillText(l, 0, 8 + 6 + lh / 2 + i * lh)); c.textBaseline = 'alphabetic';
      c.restore();
    }
    function wrapTxt(c, text, w) { const words = text.split(' '); const out = []; let line = ''; for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (c.measureText(t).width > w && line) { out.push(line); line = wd; } else line = t; } if (line) out.push(line); return out; }

    // ———— الفحوص ————
    const DUR = { lens: 1.1 * n + 0.6, magnet: 3.4, water: 3.6, heat: 3.6 };
    sc.run = (id) => new Promise((res) => {
      if (sc.busy) return; sc.busy = true; const diff = differs(id, keys);
      B.forEach((b) => { b.tag = null; b.glow = 0; });
      sc.test = { id, t: 0, dur: DUR[id], diff, res, fired: {} };
      if (id === 'water') P3.A.sfx.pour(); if (id === 'heat') P3.A.sfx.sizzle(); if (id === 'lens') P3.A.sfx.whoosh();
    });
    function setTag(b, id, diff) { if (b.tag) return; const r = result(id, b.key); b.tag = { txt: r.txt, t: 0, diff }; b.glow = diff ? 1 : 0.35; P3.A.sfx.drop(); if (id !== 'lens') P3.A.sing(b.key, false); }
    function updTest(dt) {
      const T = sc.test; if (!T) return; T.t += dt; const u = T.t / T.dur;
      const once = (k, f) => { if (!T.fired[k]) { T.fired[k] = 1; f(); } };
      if (T.id === 'lens') {
        const per = 1 / n; B.forEach((b, i) => { if (u > per * (i + 0.75)) setTag(b, 'lens', T.diff); });
      } else if (T.id === 'magnet') {
        once('z', () => setTimeout(() => P3.A.sfx.zap(), 700));
        B.forEach((b) => {
          const mag = MAT[b.key] && P3.D.MATS[b.key].mag; const my = b.top - 14;
          b.grains.forEach((g, j) => {
            if (!mag) { g.x = g.hx + (u > 0.3 && u < 0.7 ? Math.sin(sc.t * 40 + j) * 0.4 : 0); return; }
            if (!g.tx) { g.tx = b.x + (j % 2 ? 24 : -24) + (Math.random() - 0.5) * 14; g.ty = my + 4 + Math.random() * 16; }
            const up = ease(seg(u, 0.28, 0.52)), dn = seg(u, 0.78, 0.92);
            if (dn > 0) { g.x = lerp(g.tx, g.hx, dn); g.y = lerp(g.ty, g.hy, dn * dn); } else { g.x = lerp(g.hx, g.tx, up) + (up > 0.99 ? Math.sin(sc.t * 30 + j) * 0.6 : 0); g.y = lerp(g.hy, g.ty, up); }
          });
          if (u > 0.55) setTag(b, 'magnet', T.diff);
        });
      } else if (T.id === 'water') {
        B.forEach((b) => {
          const fill = ease(seg(u, 0.05, 0.35)); b.level = lerp(b.level0, Math.max(0.78, b.level0 + 0.25), fill);
          const sol = P3.D.MATS[b.key].sol === 'يذوب';
          b.grains.forEach((g, j) => { if (sol) g.s = 1 - ease(seg(u, 0.36 + (j % 5) * 0.03, 0.62 + (j % 5) * 0.03)); });
          if (b.key === 'silt') { b.tint = u < 0.5 ? ease(seg(u, 0.3, 0.45)) * 0.8 : 0.8 * (1 - ease(seg(u, 0.55, 0.82))) + 0.12 * seg(u, 0.55, 0.82); b.grains.forEach((g) => { g.y = g.hy - Math.sin(Math.PI * seg(u, 0.3, 0.8)) * 26 * ((g.hx * 7) % 1); }); }
          if (u > 0.66) setTag(b, 'water', T.diff);
        });
      } else if (T.id === 'heat') {
        B.forEach((b) => {
          if (b.key === 'water') { b.level = lerp(b.level0, 0.18, ease(seg(u, 0.2, 0.78))); if (Math.random() < 0.5) stars.push({ x: b.x + (Math.random() - 0.5) * 70, y: b.bot - (b.bot - b.top) * b.level, vy: -40 - Math.random() * 30, life: 1.4, steam: 1 }); }
          if (u > 0.7) setTag(b, 'heat', T.diff);
        });
      }
      // إعادة العيّنات كما كانت (عيّنة جديدة)
      if (u > 0.9 && T.id !== 'lens' && T.id !== 'magnet') { const k = seg(u, 0.9, 1); B.forEach((b) => { b.alpha = k < 0.5 ? 1 - k * 2 : (k - 0.5) * 2; if (k >= 0.5) { b.level = b.level0; b.tint = 0; b.grains.forEach((g) => { g.s = 1; g.x = g.hx; g.y = g.hy; }); } }); }
      if (u >= 1) { sc.used[T.id] = true; B.forEach((b) => { b.alpha = 1; b.level = b.level0; b.tint = 0; b.grains.forEach((g) => { g.s = 1; g.x = g.hx; g.y = g.hy; delete g.tx; }); }); sc.test = null; sc.busy = false; T.res({ id: T.id, diff: T.diff, rows: keys.map((k) => result(T.id, k)) }); }
    }
    sc.update = (dt) => {
      sc.t += dt; updTest(dt);
      for (const b of B) { if (b.tag) b.tag.t += dt; if (b.hop > 0) b.hop = Math.max(0, b.hop - dt); }
      for (const s of stars) { s.y += s.vy * dt; s.x += Math.sin(sc.t * 3 + s.y * 0.05) * 0.4; s.life -= dt; }
      for (let i = stars.length - 1; i >= 0; i--) if (stars[i].life <= 0) stars.splice(i, 1);
    };
    sc.draw = (c) => {
      bgPaint(c); const T = sc.test, u = T ? T.t / T.dur : 0;
      // سخّانات تحت الأكواب أثناء فحص الحرارة
      if (T && T.id === 'heat') B.forEach((b) => { const k = seg(u, 0, 0.12) * (1 - seg(u, 0.9, 1)); c.fillStyle = `rgba(255,90,30,${0.5 * k})`; Art.rr(c, b.x - 50, b.bot + 10, 100, 8, 4); c.fill(); for (let f = 0; f < 5; f++) { const fx = b.x - 40 + f * 20, fh = (14 + Math.sin(sc.t * 18 + f) * 5) * k; c.fillStyle = Art.rg(c, fx, b.bot + 10, 1, fh, [[0, 'rgba(255,240,180,.95)'], [0.5, 'rgba(255,160,40,.8)'], [1, 'rgba(255,80,20,0)']]); c.beginPath(); c.ellipse(fx, b.bot + 8 - fh * 0.3, 5, fh * 0.6, 0, 0, TAU); c.fill(); } });
      for (const b of B) drawBeaker(c, b);
      // تيّار الماء
      if (T && T.id === 'water' && u < 0.38) B.forEach((b) => { const k = seg(u, 0, 0.06) * (1 - seg(u, 0.32, 0.38)); const ly = b.bot - (b.bot - b.top - 10) * b.level; c.fillStyle = `rgba(90,170,235,${0.8 * k})`; c.fillRect(b.x - 5, oy + 90, 10, ly - oy - 90); c.fillStyle = '#5b7f9c'; Art.rr(c, b.x - 22, oy + 74, 44, 22, 8); c.fill(); });
      // البخار
      for (const s of stars) { c.fillStyle = `rgba(240,245,255,${clamp(s.life / 1.4, 0, 1) * 0.45})`; c.beginPath(); c.arc(s.x, s.y, 7 + (1.4 - s.life) * 10, 0, TAU); c.fill(); }
      // المغناطيس
      if (T && T.id === 'magnet') B.forEach((b) => { const d = ease(seg(u, 0, 0.25)) * (1 - ease(seg(u, 0.9, 1))); const my = lerp(oy - 40, b.top - 14, d); Art.magnet(c, b.x, my, 0.9, u > 0.25 && u < 0.85); });
      // العدسة المكبّرة
      if (T && T.id === 'lens') {
        const per = 1 / n, i = Math.min(n - 1, Math.floor(u / per)), f = (u - i * per) / per; const b = B[i];
        const lx = b.x + lerp(40, -40, ease(f)), ly = b.bot - 46, r = tall ? 46 : 56;
        c.save(); c.beginPath(); c.arc(lx, ly, r, 0, TAU); c.clip(); c.fillStyle = '#20180f'; c.fillRect(lx - r, ly - r, r * 2, r * 2);
        c.translate(lx, ly); c.scale(2.4, 2.4); c.translate(-lx, -ly); drawBeaker(c, b); c.restore();
        c.strokeStyle = '#3b2a1d'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(lx + r * 0.7, ly + r * 0.7); c.lineTo(lx + r * 1.5, ly + r * 1.5); c.stroke(); c.strokeStyle = '#8a5a30'; c.lineWidth = 8; c.stroke();
        c.strokeStyle = '#d9a640'; c.lineWidth = 7; c.beginPath(); c.arc(lx, ly, r, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.beginPath(); c.arc(lx, ly, r - 8, Math.PI * 1.1, Math.PI * 1.45); c.stroke();
      }
      for (const b of B) drawTag(c, b);
    };
    sc.down = (p) => { if (sc.busy) return; const b = B.find((q) => Math.abs(p.x - q.x) < bw / 2 + 4 && p.y > q.top - 20 && p.y < tableY + 34); if (b) { b.hop = 0.6; P3.A.sing(b.key, true); o.onTap && o.onTap(b.key); } };
    sc.move = (p) => { const hit = B.some((q) => Math.abs(p.x - q.x) < bw / 2 + 4 && p.y > q.top - 20 && p.y < tableY + 34); stage.cv.style.cursor = hit ? 'pointer' : ''; };
    sc.dispose = () => { stage.cv.style.cursor = ''; };
    return sc;
  }
  const TESTS = [
    { id: 'lens', name: 'العدسة المكبّرة', row: 'الحجم والشكل', ask: 'ما حجم حبيباته؟ هل نمسكه بأصابعنا؟' },
    { id: 'magnet', name: 'المغناطيس', row: 'المغناطيس', ask: 'هل ينجذب للمغناطيس؟' },
    { id: 'water', name: 'كأس الماء', row: 'في الماء', ask: 'هل يذوب في الماء؟' },
    { id: 'heat', name: 'الحرارة', row: 'بالحرارة', ask: 'ماذا يحدث له إذا سخن؟' },
  ];
  P3.Lab = { create, result, differs, TESTS };
})(window.P3);
