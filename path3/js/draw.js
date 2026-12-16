// رسم المواد: لكل مادة شكلها ولونها، والماء سائل متّصل يُرسم بطريقة «الكُرات المندمجة»
'use strict';
window.P3 = window.P3 || {};
(function (P3) {
  const { MAT } = P3;
  const PAL = {
    sand: ['#e4c387', '#d5ae6d', '#c89d5d', '#eed6a3', '#ba8e54'],
    gravel: ['#8f8981', '#a59e93', '#716c65', '#9c8c76', '#b9b0a2'],
    pebble: ['#7b7873', '#928e88', '#67625b', '#86796a'],
    lentil: ['#d97a2c', '#e38d3e', '#c96820', '#eaa055'],
    rice: ['#f8f2e2', '#efe5cd', '#fcf9f0'],
    flour: ['#fbf8f1', '#f4efe3', '#fffdf8', '#efe8d8'],
    bean: ['#8e1f2a', '#a3262f', '#7a1822', '#b23a3a'],
    chick: ['#e2c48e', '#d8b87e', '#ecd3a2'],
    silt: ['#8b6a42', '#7a5b36', '#9c7b4f'],
  };
  // أشكال الحصى غير المنتظمة
  const SHAPES = [];
  for (let k = 0; k < 8; k++) { const pts = []; const n = 7 + (k % 3); for (let v = 0; v < n; v++) { const a = (v / n) * Math.PI * 2; const rr = 0.78 + Math.random() * 0.3; pts.push([Math.cos(a) * rr, Math.sin(a) * rr * (0.82 + (k % 2) * 0.12)]); } SHAPES.push(pts); }

  function shade(arr, s) { return arr[(s * arr.length) | 0]; }

  function particles(ctx, sim, opt = {}) {
    const { x, y, r, ang, seed, mat, alive, n } = sim;
    const groups = {};
    const ids = MAT;
    // تجميع حسب المادة واللون لرسم سريع
    for (let i = 0; i < n; i++) {
      if (!alive[i]) continue; const m = mat[i];
      if (m === ids.water.id) continue;
      if (opt.skip && opt.skip(i)) continue;
      (groups[m] || (groups[m] = [])).push(i);
    }
    const circ = (list, key, alpha = 1) => {
      const pal = PAL[key]; const by = pal.map(() => []);
      for (const i of list) by[(seed[i] * pal.length) | 0].push(i);
      ctx.globalAlpha = alpha;
      by.forEach((L, k) => { if (!L.length) return; ctx.fillStyle = pal[k]; ctx.beginPath(); for (const i of L) { ctx.moveTo(x[i] + r[i], y[i]); ctx.arc(x[i], y[i], r[i], 0, 6.2832); } ctx.fill(); });
      ctx.globalAlpha = 1;
    };
    const poly = (list, key, outline) => {
      const pal = PAL[key]; const by = pal.map(() => []);
      for (const i of list) by[(seed[i] * pal.length) | 0].push(i);
      const path = (L) => { for (const i of L) { const sh = SHAPES[(seed[i] * 97 | 0) % SHAPES.length], c = Math.cos(ang[i]), s = Math.sin(ang[i]), R = r[i] * 1.08; sh.forEach((p, v) => { const px = x[i] + (p[0] * c - p[1] * s) * R, py = y[i] + (p[0] * s + p[1] * c) * R; if (v) ctx.lineTo(px, py); else ctx.moveTo(px, py); }); ctx.closePath(); } };
      by.forEach((L, k) => { if (!L.length) return; ctx.fillStyle = pal[k]; ctx.beginPath(); path(L); ctx.fill(); });
      ctx.strokeStyle = outline; ctx.lineWidth = 0.9; ctx.beginPath(); path(list); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); for (const i of list) { const R = r[i]; ctx.moveTo(x[i] - R * 0.2, y[i] - R * 0.35); ctx.ellipse(x[i] - R * 0.3, y[i] - R * 0.35, R * 0.42, R * 0.24, -0.5, 0, 6.2832); } ctx.fill();
    };
    const draw = {
      [ids.sand.id]: (L) => circ(L, opt.flour ? 'flour' : 'sand'),
      [ids.silt.id]: (L) => circ(L, 'silt', 0.85),
      [ids.gravel.id]: (L) => poly(L, 'gravel', 'rgba(40,36,32,.55)'),
      [ids.pebble.id]: (L) => poly(L, 'pebble', 'rgba(30,28,26,.6)'),
      [ids.lentil.id]: (L) => {
        if (opt.beans) { const pal = PAL.bean; const by = pal.map(() => []); for (const i of L) by[(seed[i] * pal.length) | 0].push(i); by.forEach((B, k) => { if (!B.length) return; ctx.fillStyle = pal[k]; ctx.beginPath(); for (const i of B) { ctx.moveTo(x[i] + r[i] * 1.3, y[i]); ctx.ellipse(x[i], y[i], r[i] * 1.3, r[i] * 0.78, ang[i], 0, 6.2832); } ctx.fill(); }); ctx.fillStyle = 'rgba(255,220,220,.35)'; ctx.beginPath(); for (const i of L) { ctx.moveTo(x[i], y[i]); ctx.ellipse(x[i] - r[i] * 0.4, y[i] - r[i] * 0.25, r[i] * 0.45, r[i] * 0.18, ang[i], 0, 6.2832); } ctx.fill(); return; }
        const pal = PAL.lentil; const by = pal.map(() => []); for (const i of L) by[(seed[i] * pal.length) | 0].push(i);
        by.forEach((B, k) => { if (!B.length) return; ctx.fillStyle = pal[k]; ctx.beginPath(); for (const i of B) { ctx.moveTo(x[i] + r[i], y[i]); ctx.ellipse(x[i], y[i], r[i] * 1.05, r[i] * 0.74, ang[i], 0, 6.2832); } ctx.fill(); });
        ctx.strokeStyle = 'rgba(120,50,10,.55)'; ctx.lineWidth = 0.7; ctx.beginPath(); for (const i of L) { ctx.moveTo(x[i] + r[i], y[i]); ctx.ellipse(x[i], y[i], r[i] * 1.05, r[i] * 0.74, ang[i], 0, 6.2832); } ctx.stroke();
        ctx.fillStyle = 'rgba(255,230,190,.55)'; ctx.beginPath(); for (const i of L) { ctx.moveTo(x[i], y[i]); ctx.ellipse(x[i] - r[i] * 0.3, y[i] - r[i] * 0.25, r[i] * 0.38, r[i] * 0.2, ang[i], 0, 6.2832); } ctx.fill();
      },
      [ids.rice.id]: (L) => {
        if (opt.beans) { circ(L, 'chick'); ctx.strokeStyle = 'rgba(140,100,50,.5)'; ctx.lineWidth = 0.8; ctx.beginPath(); for (const i of L) { ctx.moveTo(x[i] + r[i] * 0.2, y[i] - r[i] * 0.9); ctx.quadraticCurveTo(x[i] + r[i] * 0.5, y[i], x[i] + r[i] * 0.1, y[i] + r[i] * 0.6); } ctx.stroke(); return; }
        ctx.fillStyle = PAL.rice[0]; ctx.strokeStyle = 'rgba(150,130,90,.6)'; ctx.lineWidth = 0.7; ctx.beginPath();
        for (const i of L) { ctx.moveTo(x[i] + r[i], y[i]); ctx.ellipse(x[i], y[i], r[i] * 1.5, r[i] * 0.55, ang[i], 0, 6.2832); }
        ctx.fill(); ctx.stroke();
      },
      [ids.iron.id]: (L) => {
        const seg = (dx, dy) => { ctx.beginPath(); for (const i of L) { const Lh = r[i] * 1.9, c = Math.cos(ang[i]) * Lh, s = Math.sin(ang[i]) * Lh; ctx.moveTo(x[i] - c + dx, y[i] - s + dy); ctx.lineTo(x[i] + c + dx, y[i] + s + dy); } ctx.stroke(); };
        ctx.lineCap = 'round'; ctx.strokeStyle = '#2a2f36'; ctx.lineWidth = 1.9; seg(0, 0);
        ctx.strokeStyle = 'rgba(190,200,212,.75)'; ctx.lineWidth = 0.6; seg(-0.35, -0.45); ctx.lineCap = 'butt';
      },
      [ids.salt.id]: (L) => crystals(L, '#ffffff', '#9cc7e4'),
      [ids.sugar.id]: (L) => crystals(L, '#fffaf1', '#d9c59c'),
      [ids.clip.id]: (L) => {
        ctx.lineWidth = 1.5; ctx.strokeStyle = '#b8c1cb'; ctx.lineCap = 'round';
        for (const i of L) {
          ctx.save(); ctx.translate(x[i], y[i]); ctx.rotate(ang[i]); const R = r[i];
          ctx.beginPath(); ctx.moveTo(-R * 0.2, R * 0.2); ctx.lineTo(R * 1.0, R * 0.2); ctx.arc(R * 1.0, -R * 0.05, R * 0.25, Math.PI / 2, -Math.PI / 2, true); ctx.lineTo(-R * 1.1, -R * 0.3); ctx.arc(-R * 1.1, 0.0, R * 0.3, -Math.PI / 2, Math.PI / 2, true); ctx.lineTo(R * 0.6, R * 0.3);
          ctx.strokeStyle = '#7d8893'; ctx.lineWidth = 2.2; ctx.stroke(); ctx.strokeStyle = '#dfe5ec'; ctx.lineWidth = 1; ctx.stroke();
          ctx.restore();
        }
      },
    };
    function crystals(L, fill, edge) {
      const path = () => { for (const i of L) { const s = r[i] * 0.95, c = Math.cos(ang[i]) * s, sn = Math.sin(ang[i]) * s; ctx.moveTo(x[i] + c - sn, y[i] + sn + c); ctx.lineTo(x[i] - c - sn, y[i] - sn + c); ctx.lineTo(x[i] - c + sn, y[i] - sn - c); ctx.lineTo(x[i] + c + sn, y[i] + sn - c); ctx.closePath(); } };
      ctx.fillStyle = fill; ctx.beginPath(); path(); ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 0.7; ctx.stroke();
    }
    const order = [ids.silt.id, ids.sand.id, ids.iron.id, ids.salt.id, ids.sugar.id, ids.rice.id, ids.lentil.id, ids.pebble.id, ids.gravel.id, ids.clip.id];
    for (const m of order) if (groups[m] && m !== ids.silt.id) draw[m](groups[m]);
    if (opt.water !== false) water(ctx, sim, opt);
    if (groups[ids.silt.id]) draw[ids.silt.id](groups[ids.silt.id]);
    vapor(ctx, sim);
  }

  // ———— الماء ————
  const K = 0.5; let wc = null, wctx = null, sprite = null;
  function mkSprite() {
    sprite = document.createElement('canvas'); sprite.width = sprite.height = 32; const g = sprite.getContext('2d');
    const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.45, 'rgba(0,0,0,.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  }
  function water(ctx, sim, opt) {
    const { x, y, alive, mat, n } = sim; const W = Math.ceil(sim.W * K), H = Math.ceil(sim.H * K);
    if (!wc || wc.width !== W || wc.height !== H) { wc = document.createElement('canvas'); wc.width = W; wc.height = H; wctx = wc.getContext('2d', { willReadFrequently: true }); }
    if (!sprite) mkSprite();
    wctx.clearRect(0, 0, W, H);
    const R = 7.6 * K; let any = false; const wid = MAT.water.id;
    let minx = W, miny = H, maxx = 0, maxy = 0;
    for (let i = 0; i < n; i++) {
      if (!alive[i] || mat[i] !== wid) continue; any = true;
      const px = x[i] * K, py = y[i] * K; wctx.drawImage(sprite, px - R, py - R, R * 2, R * 2);
      if (px < minx) minx = px; if (px > maxx) maxx = px; if (py < miny) miny = py; if (py > maxy) maxy = py;
    }
    if (!any) return;
    const bx = Math.max(0, (minx - R - 2) | 0), by = Math.max(0, (miny - R - 2) | 0), bw = Math.min(W, (maxx + R + 3) | 0) - bx, bh = Math.min(H, (maxy + R + 3) | 0) - by;
    if (bw <= 0 || bh <= 0) return;
    const img = wctx.getImageData(bx, by, bw, bh), d = img.data;
    const col = opt.waterColor || [64, 156, 226], rim = [182, 226, 255];
    for (let p = 0; p < d.length; p += 4) {
      const a = d[p + 3];
      if (a < 96) { d[p + 3] = 0; continue; }
      if (a < 126) { d[p] = rim[0]; d[p + 1] = rim[1]; d[p + 2] = rim[2]; d[p + 3] = 225; } else { d[p] = col[0]; d[p + 1] = col[1]; d[p + 2] = col[2]; d[p + 3] = opt.waterAlpha || 150; }
    }
    wctx.putImageData(img, bx, by);
    ctx.imageSmoothingEnabled = true; ctx.drawImage(wc, bx, by, bw, bh, bx / K, by / K, bw / K, bh / K);
  }

  let puff = null;
  function vapor(ctx, sim) {
    if (!sim.vapor.length) return;
    if (!puff) { puff = document.createElement('canvas'); puff.width = puff.height = 32; const g = puff.getContext('2d'); const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); }
    for (const v of sim.vapor) { const k = v.life / v.max; ctx.globalAlpha = Math.max(0, (1 - k) * 0.55 * Math.min(1, v.life * 4)); const s = v.size * (1 + k * 2.2); ctx.drawImage(puff, v.x - s, v.y - s, s * 2, s * 2); }
    ctx.globalAlpha = 1;
  }

  P3.Draw = { particles, water, vapor, PAL };
})(window.P3);
