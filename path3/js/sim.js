// محرك المحاكاة: حبيبات وماء يُذيب ويتبخّر، وجدران وغرابيل وورق ترشيح ومغناطيس ومصادر حرارة
// كل مادة تحتفظ بخصائصها (الحجم، الانجذاب للمغناطيس، الذوبان)، والأدوات تعمل بهذه الخصائص فقط.
'use strict';
window.P3 = window.P3 || {};
(function (P3) {
  // ———— المواد ————
  const MAT = {}; const MLIST = [];
  function def(key, o) { o.key = key; o.id = MLIST.length; MLIST.push(o); MAT[key] = o; }
  // size: 0 ناعم جدًا، 1 صغير، 2 متوسط، 3 كبير
  def('water',  { r: 3.3, rv: 0,    rho: 1.0, fr: 0.0,  size: -1, liquid: true });
  def('sand',   { r: 2.5, rv: 0.35, rho: 2.6, fr: 0.5,  size: 1 });
  def('gravel', { r: 8.2, rv: 1.5,  rho: 2.6, fr: 0.45, size: 3 });
  def('pebble', { r: 4.7, rv: 0.35, rho: 2.6, fr: 0.45, size: 2 });
  def('lentil', { r: 4.7, rv: 0.2,  rho: 1.4, fr: 0.4,  size: 2 });
  def('rice',   { r: 3.9, rv: 0.2,  rho: 1.4, fr: 0.4,  size: 2 });
  def('iron',   { r: 2.2, rv: 0.25, rho: 7.8, fr: 0.45, size: 1, magnetic: true });
  def('salt',   { r: 2.6, rv: 0.3,  rho: 2.2, fr: 0.35, size: 1, dissolves: true });
  def('sugar',  { r: 2.6, rv: 0.3,  rho: 1.6, fr: 0.35, size: 1, dissolves: true });
  def('clip',   { r: 7.6, rv: 0.5,  rho: 7.8, fr: 0.4,  size: 3, magnetic: true });
  def('silt',   { r: 1.5, rv: 0.2,  rho: 1.12, fr: 0.2, size: 0 });
  const WATER = MAT.water.id, SALT = MAT.salt.id, SUGAR = MAT.sugar.id, SILT = MAT.silt.id;
  const SAT = 1.7; // أقصى ما يحمله جزء الماء من المادة الذائبة قبل أن تتكوّن البلّورات

  function rnd(a, b) { return a + Math.random() * (b - a); }

  class Sim {
    constructor(W, H, cap = 1800) {
      this.W = W; this.H = H; this.cap = cap; this.n = 0; this.g = 1150; this.sub = 3;
      const F = (T) => new T(cap);
      this.x = F(Float32Array); this.y = F(Float32Array); this.px = F(Float32Array); this.py = F(Float32Array);
      this.vx = F(Float32Array); this.vy = F(Float32Array); this.r = F(Float32Array); this.r0 = F(Float32Array);
      this.w = F(Float32Array); this.mat = F(Uint8Array); this.alive = F(Uint8Array); this.held = F(Int16Array);
      this.ox = F(Float32Array); this.oy = F(Float32Array); this.ang = F(Float32Array); this.seed = F(Float32Array);
      this.ls = F(Float32Array); this.lu = F(Float32Array); this.diss = F(Float32Array);
      this.wn = F(Uint8Array); this.above = F(Uint8Array); this.pass = F(Int16Array); this.passT = F(Uint8Array);
      this.lastW = F(Int32Array); this.tag = F(Uint8Array); this.born = F(Float32Array); this.immune = F(Uint8Array);
      this.free = []; this.segs = []; this.bodies = []; this.magnets = []; this.heaters = []; this.zones = [];
      this.vapor = []; this.events = []; this.time = 0; this.paused = false; this.evapRate = 1;
      this.cs = 20; this.gw = Math.ceil(W / this.cs) + 2; this.gh = Math.ceil(H / this.cs) + 6;
      this.cellCount = new Int32Array(this.gw * this.gh); this.cellStart = new Int32Array(this.gw * this.gh + 1);
      this.sorted = new Int32Array(cap); this.cellOf = new Int32Array(cap);
    }

    // ———— الحبيبات ————
    spawn(key, x, y, o = {}) {
      const m = MAT[key]; let i;
      if (this.free.length) i = this.free.pop(); else if (this.n < this.cap) i = this.n++; else return -1;
      const r = o.r || (m.r + (m.rv ? rnd(-m.rv, m.rv) : 0));
      this.x[i] = x; this.y[i] = y; this.px[i] = x; this.py[i] = y; this.vx[i] = o.vx || 0; this.vy[i] = o.vy || 0;
      this.r[i] = r; this.r0[i] = r; this.w[i] = 1 / (m.rho * r * r); this.mat[i] = m.id; this.alive[i] = 1; this.held[i] = -1;
      this.ang[i] = o.ang != null ? o.ang : Math.random() * 6.283; this.seed[i] = Math.random();
      this.ls[i] = o.ls || 0; this.lu[i] = o.lu || 0; this.diss[i] = 0; this.wn[i] = 0; this.above[i] = 0;
      this.pass[i] = -1; this.passT[i] = 0; this.lastW[i] = -1; this.tag[i] = o.tag || 0; this.born[i] = this.time; this.immune[i] = 0;
      return i;
    }
    // ينثر عددًا من الحبيبات داخل مستطيل
    fill(key, n, x0, y0, x1, y1, o = {}) { const ids = []; for (let k = 0; k < n; k++) ids.push(this.spawn(key, rnd(x0, x1), rnd(y0, y1), o)); return ids; }
    // هل المكان خالٍ لحبيبة جديدة؟ (لا تتداخل فتنفجر)
    isFree(x, y, r, gap = 1) {
      for (let i = 0; i < this.n; i++) {
        if (!this.alive[i]) continue; const dx = this.x[i] - x, dy = this.y[i] - y, rr = this.r[i] + r + gap;
        if (dx * dx + dy * dy < rr * rr) return false;
      }
      return true;
    }
    kill(i) { if (!this.alive[i]) return; this.alive[i] = 0; this.held[i] = -1; this.free.push(i); }
    clear() { this.n = 0; this.free = []; this.alive.fill(0); this.vapor = []; this.events = []; }
    each(fn) { for (let i = 0; i < this.n; i++) if (this.alive[i]) fn(i); }

    // ———— الأجسام (جدران متحركة مكوّنة من قطع مستقيمة) ————
    // kind: wall | sieve | filter | gate ؛ hole للغربال: 1 ثقوب صغيرة (يمرّ الصغير والناعم)، 2 ثقوب كبيرة (يمرّ المتوسط أيضًا)
    body(o) {
      const b = { x: o.x || 0, y: o.y || 0, a: o.a || 0, tx: o.x || 0, ty: o.y || 0, ta: o.a || 0, segs: [], on: true, shake: 0, kind: o.kind || 'wall', hole: o.hole || 1, fr: o.fr == null ? 0.3 : o.fr, t: o.t || 2.2, meta: o.meta || {}, slick: !!o.slick };
      b.px0 = b.x; b.py0 = b.y; b.pa0 = b.a;
      for (const s of o.segs || []) this.addSeg(b, s);
      this.bodies.push(b); return b;
    }
    addSeg(b, s) {
      const seg = { b, lax: s[0], lay: s[1], lbx: s[2], lby: s[3], kind: s[4] || b.kind, t: s[5] || b.t, ax: 0, ay: 0, bx: 0, by: 0, pax: 0, pay: 0, pbx: 0, pby: 0, id: this.segs.length };
      this.place(seg, b.x, b.y, b.a); seg.pax = seg.ax; seg.pay = seg.ay; seg.pbx = seg.bx; seg.pby = seg.by;
      b.segs.push(seg); this.segs.push(seg); return seg;
    }
    removeBody(b) { this.bodies = this.bodies.filter((q) => q !== b); this.segs = this.segs.filter((s) => s.b !== b); this.segs.forEach((s, k) => { s.id = k; }); }
    place(seg, x, y, a) { const c = Math.cos(a), s = Math.sin(a); seg.ax = x + seg.lax * c - seg.lay * s; seg.ay = y + seg.lax * s + seg.lay * c; seg.bx = x + seg.lbx * c - seg.lby * s; seg.by = y + seg.lbx * s + seg.lby * c; }
    // نقطة محلية من جسم إلى إحداثيات العالم
    toWorld(b, lx, ly) { const c = Math.cos(b.a), s = Math.sin(b.a); return [b.x + lx * c - ly * s, b.y + lx * s + ly * c]; }
    toLocal(b, x, y) { const c = Math.cos(-b.a), s = Math.sin(-b.a), dx = x - b.x, dy = y - b.y; return [dx * c - dy * s, dx * s + dy * c]; }

    magnet(o) { const m = { x: o.x, y: o.y, tr: o.tr || 10, range: o.range || 120, str: o.str || 9000, on: o.on !== false, max: o.max || 400, vx: 0, vy: 0, lx: o.x, ly: o.y, cx: o.x, cy: o.y, reach: o.reach || 26, count: 0, spin: o.spin || 0, scrape: o.scrape || 0, half: o.half || 0 }; this.magnets.push(m); return m; }
    heater(o) { const h = { x0: o.x0, y0: o.y0, x1: o.x1, y1: o.y1, level: o.level || 0 }; this.heaters.push(h); return h; }

    release(m) {
      const k = this.magnets.indexOf(m);
      for (let i = 0; i < this.n; i++) if (this.alive[i] && this.held[i] === k) {
        this.held[i] = -1; this.vx[i] = Math.max(-70, Math.min(70, m.vx * 0.3)) + rnd(-14, 14); this.vy[i] = Math.max(-40, Math.min(70, m.vy * 0.3)); this.px[i] = this.x[i]; this.py[i] = this.y[i];
      }
      m.count = 0;
    }

    // ———— خطوة الزمن ————
    step(dt) {
      if (this.paused || !(dt > 0.0005)) return;
      dt = Math.min(dt, 1 / 36); this.time += dt;
      // خطوات فرعية تكفي لئلا تعبر الحبيبات الجدران والورق على الأجهزة البطيئة
      const sub = Math.max(this.sub, Math.ceil(dt * 170 - 0.01)), h = dt / sub;
      for (const m of this.magnets) { m.vx = (m.x - m.lx) / dt; m.vy = (m.y - m.ly) / dt; }
      for (let k = 0; k < sub; k++) {
        const f = (k + 1) / sub;
        for (const b of this.bodies) {
          const x = b.px0 + (b.tx - b.px0) * f, y = b.py0 + (b.ty - b.py0) * f, a = b.pa0 + (b.ta - b.pa0) * f;
          b.x = x; b.y = y; b.a = a;
          for (const s of b.segs) { s.pax = s.ax; s.pay = s.ay; s.pbx = s.bx; s.pby = s.by; this.place(s, x, y, a); }
        }
        for (const m of this.magnets) { const mx = m.lx + (m.x - m.lx) * f, my = m.ly + (m.y - m.ly) * f; m.cx = mx; m.cy = my; }
        this.integrate(h);
        this.grid();
        this.pairs();
        this.walls(h);
        this.finish(h);
      }
      for (const m of this.magnets) { m.lx = m.x; m.ly = m.y; }
      for (const b of this.bodies) { b.px0 = b.tx; b.py0 = b.ty; b.pa0 = b.ta; }
      this.post(dt);
    }
    // يجب استدعاؤها قبل step لتحديد موضع الجسم الجديد
    moveBody(b, x, y, a) { b.tx = x; b.ty = y; if (a != null) b.ta = a; }

    integrate(h) {
      const { x, y, px, py, vx, vy, mat, alive, held, wn, r } = this; const g = this.g;
      const maxd = 3.2;
      for (let i = 0; i < this.n; i++) {
        if (!alive[i]) continue;
        px[i] = x[i]; py[i] = y[i];
        const hd = held[i];
        if (hd >= 0) {
          const m = this.magnets[hd];
          if (m.spin) { // أسطوانة مغناطيسية تدور وتكشط ما علق بها عند زاوية معيّنة
            const c = Math.cos(m.spin * h), s = Math.sin(m.spin * h), ox = this.ox[i], oy = this.oy[i];
            this.ox[i] = ox * c - oy * s; this.oy[i] = ox * s + oy * c;
            const a = Math.atan2(this.oy[i], this.ox[i]); let d = a - m.scrape; d = Math.atan2(Math.sin(d), Math.cos(d));
            if (Math.abs(d) < Math.abs(m.spin * h) * 1.5) { held[i] = -1; m.count--; const tx = -Math.sin(a) * Math.sign(m.spin), ty = Math.cos(a) * Math.sign(m.spin); x[i] = m.cx + this.ox[i] * 1.15; y[i] = m.cy + this.oy[i] * 1.15; vx[i] = tx * 70 + this.ox[i] * 1.5; vy[i] = ty * 70; this.pass[i] = -1; this.immune[i] = 90; continue; }
            this.ang[i] = a;
          }
          x[i] = m.cx + this.ox[i]; y[i] = m.cy + this.oy[i]; continue;
        }
        const mm = MLIST[mat[i]]; let gy = g;
        if (!mm.liquid && wn[i] >= 2) {
          gy = g * (1 - 1 / mm.rho); vx[i] *= 0.982; vy[i] *= 0.982;
          if (mat[i] === SILT) { vx[i] += rnd(-28, 28); vy[i] += rnd(-30, 26); }
        }
        // المغناطيس يجذب الحبيبات المغناطيسية فقط
        if (this.immune[i]) this.immune[i]--;
        else if (mm.magnetic) {
          for (let k = 0; k < this.magnets.length; k++) {
            const m = this.magnets[k]; if (!m.on || m.count >= m.max) continue;
            const dx = m.cx - x[i], dy = m.cy - y[i], d = Math.hypot(dx, dy);
            if (m.half && dx * m.half > 0) continue; // المجال في نصف الأسطوانة المواجه للتيار فقط
            if (d < m.range) {
              const s = m.str * (1 - d / m.range) ** 2 / Math.max(d, 4) * (mm.id === MAT.clip.id ? 0.7 : 1);
              vx[i] += dx * s * h; vy[i] += dy * s * h;
              this.ang[i] = Math.atan2(dy, dx);
              if (d < m.tr + r[i] + 1.5) this.stick(i, k);
            }
          }
          if (this.held[i] >= 0) continue;
        }
        vy[i] += gy * h;
        let dx = vx[i] * h, dy = vy[i] * h; const dd = Math.hypot(dx, dy);
        if (dd > maxd) { dx *= maxd / dd; dy *= maxd / dd; }
        x[i] += dx; y[i] += dy;
        if (this.passT[i] > 0) this.passT[i]--;
        wn[i] = 0; this.above[i] = 0;
      }
    }
    stick(i, k) {
      const m = this.magnets[k]; if (m.count >= m.max) return;
      this.held[i] = k; m.count++;
      let ox = this.x[i] - m.cx, oy = this.y[i] - m.cy; const d = Math.hypot(ox, oy) || 1;
      if (d > m.reach + m.tr) { ox *= (m.reach + m.tr) / d; oy *= (m.reach + m.tr) / d; }
      this.ox[i] = ox; this.oy[i] = oy; this.ang[i] = Math.atan2(oy, ox);
      this.events.push({ t: 'stick', m: this.mat[i], x: this.x[i], y: this.y[i] });
    }

    grid() {
      const { cs, gw, gh, cellCount, cellStart, sorted, cellOf, x, y, alive } = this;
      cellCount.fill(0);
      for (let i = 0; i < this.n; i++) {
        if (!alive[i]) { cellOf[i] = -1; continue; }
        let cx = ((x[i] / cs) | 0) + 1, cy = ((y[i] / cs) | 0) + 4;
        if (cx < 0) cx = 0; else if (cx >= gw) cx = gw - 1; if (cy < 0) cy = 0; else if (cy >= gh) cy = gh - 1;
        const c = cx + cy * gw; cellOf[i] = c; cellCount[c]++;
      }
      let acc = 0; for (let c = 0; c < gw * gh; c++) { cellStart[c] = acc; acc += cellCount[c]; } cellStart[gw * gh] = acc;
      const fillp = this._fillp || (this._fillp = new Int32Array(gw * gh));
      fillp.set(cellStart.subarray(0, gw * gh));
      for (let i = 0; i < this.n; i++) { const c = cellOf[i]; if (c >= 0) sorted[fillp[c]++] = i; }
    }

    pairs() {
      const { gw, cellStart, sorted, cellOf, x, y, r, w, mat, held, wn, ls, lu } = this;
      const n = this.n;
      for (let i = 0; i < n; i++) {
        const c = cellOf[i]; if (c < 0) continue;
        const mi = mat[i], wi0 = held[i] >= 0 ? 0 : w[i], liqI = mi === WATER;
        for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
          const cc = c + ox + oy * gw; if (cc < 0 || cc >= cellStart.length - 1) continue;
          const e = cellStart[cc + 1];
          for (let p = cellStart[cc]; p < e; p++) {
            const j = sorted[p]; if (j <= i) continue;
            const dx = x[j] - x[i], dy = y[j] - y[i];
            const mj = mat[j], liqJ = mj === WATER;
            let rr = r[i] + r[j];
            if (liqI && liqJ) rr *= 0.95;
            else if (liqI || liqJ) { const sz = MLIST[liqI ? mj : mi].size; rr *= sz <= 1 ? 0.4 : 0.8; } // الماء يتخلّل المسام بين الحبيبات
            const d2 = dx * dx + dy * dy;
            if (d2 >= rr * rr * 1.44) continue;
            // معلومات الجوار: هل الحبيبة داخل الماء؟ وهل فوق جزء الماء ماء آخر؟
            if (liqI && !liqJ) { wn[j]++; this.lastW[j] = i; } else if (liqJ && !liqI) { wn[i]++; this.lastW[i] = j; }
            if (liqI && liqJ) {
              if (dy < -1.5 && Math.abs(dx) < 4) this.above[i] = 1; else if (dy > 1.5 && Math.abs(dx) < 4) this.above[j] = 1;
              // انتشار المادة الذائبة في الماء
              const a = (ls[j] - ls[i]) * 0.04, b = (lu[j] - lu[i]) * 0.04; ls[i] += a; ls[j] -= a; lu[i] += b; lu[j] -= b;
            } else if (liqI && dy < -1) { if (!this.above[i]) this.above[i] = 2; } else if (liqJ && dy > 1) { if (!this.above[j]) this.above[j] = 2; } // 2 = تغطّيه حبيبات صلبة فقط: يتبخّر أبطأ
            if (d2 >= rr * rr || d2 < 1e-8) continue;
            // سلسلة المغناطيس: حبيبة مغناطيسية تلمس حبيبة معلّقة تلتصق بها
            const hi = held[i], hj = held[j];
            if (hi >= 0 && hj < 0 && MLIST[mj].magnetic && !this.immune[j]) { const m = this.magnets[hi]; if (m.on && Math.hypot(x[j] - m.cx, y[j] - m.cy) < m.tr + m.reach && !(m.half && (m.cx - x[j]) * m.half > 0)) { this.stick(j, hi); continue; } }
            if (hj >= 0 && hi < 0 && MLIST[mi].magnetic && !this.immune[i]) { const m = this.magnets[hj]; if (m.on && Math.hypot(x[i] - m.cx, y[i] - m.cy) < m.tr + m.reach && !(m.half && (m.cx - x[i]) * m.half > 0)) { this.stick(i, hj); continue; } }
            if ((hi >= 0 && !MLIST[mj].magnetic) || (hj >= 0 && !MLIST[mi].magnetic)) continue; // ما علق بالمغناطيس لا يدفع غيره
            const wi = wi0, wj = hj >= 0 ? 0 : w[j], ws = wi + wj; if (ws === 0) continue;
            const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ov = (rr - d) * 0.85;
            x[i] -= nx * ov * wi / ws; y[i] -= ny * ov * wi / ws; x[j] += nx * ov * wj / ws; y[j] += ny * ov * wj / ws;
            // احتكاك: يقلّل الانزلاق الجانبي فتتكوّم الحبيبات
            const fr = (MLIST[mi].fr + MLIST[mj].fr) * 0.5;
            if (fr > 0) {
              const ux = (x[j] - this.px[j]) - (x[i] - this.px[i]), uy = (y[j] - this.py[j]) - (y[i] - this.py[i]);
              const tx = -ny, ty = nx, tu = (ux * tx + uy * ty) * fr * 0.5;
              x[i] += tx * tu * wi / ws; y[i] += ty * tu * wi / ws; x[j] -= tx * tu * wj / ws; y[j] -= ty * tu * wj / ws;
            }
          }
        }
      }
    }

    // هل تعبر الحبيبة هذه القطعة؟
    crosses(seg, i) {
      const mm = MLIST[this.mat[i]];
      if (seg.kind === 'filter') return !!mm.liquid;
      if (seg.kind === 'sieve') {
        if (mm.liquid) return true;
        if (mm.size <= seg.b.hole) return Math.random() < 0.012 + seg.b.shake * 0.35;
        return false;
      }
      if (seg.kind === 'grate') return mm.size <= seg.b.hole || !!mm.liquid; // شبكة تمرّ منها الحبيبات دون هزّ
      if (seg.kind === 'liquid') return !mm.liquid; // يحجز السائل فقط
      return false;
    }

    walls(h) {
      const { x, y, px, py, r, alive, held, mat } = this; const segs = this.segs; const W = this.W, H = this.H;
      for (let i = 0; i < this.n; i++) {
        if (!alive[i] || held[i] >= 0) continue;
        const ri = r[i];
        for (let k = 0; k < segs.length; k++) {
          const s = segs[k]; if (!s.b.on) continue;
          const R = ri + s.t;
          const minx = (s.ax < s.bx ? s.ax : s.bx) - R, maxx = (s.ax > s.bx ? s.ax : s.bx) + R;
          if (x[i] < minx || x[i] > maxx) continue;
          const miny = (s.ay < s.by ? s.ay : s.by) - R, maxy = (s.ay > s.by ? s.ay : s.by) + R;
          if (y[i] < miny || y[i] > maxy) continue;
          const ex = s.bx - s.ax, ey = s.by - s.ay, L2 = ex * ex + ey * ey;
          let t = L2 > 0 ? ((x[i] - s.ax) * ex + (y[i] - s.ay) * ey) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
          const cx = s.ax + ex * t, cy = s.ay + ey * t;
          let dx = x[i] - cx, dy = y[i] - cy; const d2 = dx * dx + dy * dy;
          if (d2 >= R * R) continue;
          if (this.pass[i] === k && this.passT[i] > 0) { if (this.passT[i] < 3) this.passT[i] = 3; continue; } // ما دامت تعبر الفتحة لا يدفعها الجدار
          if (s.kind !== 'wall' && this.crosses(s, i)) {
            this.pass[i] = k; this.passT[i] = 10;
            if (s.kind === 'filter') { px[i] = x[i] - (x[i] - px[i]) * 0.25; py[i] = y[i] - (y[i] - py[i]) * 0.25; }
            continue;
          }
          let d = Math.sqrt(d2), nx, ny;
          if (d < 1e-4) { const L = Math.sqrt(L2) || 1; nx = -ey / L; ny = ex / L; d = 0; } else { nx = dx / d; ny = dy / d; }
          // اتجاه حركة الجدار عند نقطة التلامس
          const sx = (s.ax - s.pax) * (1 - t) + (s.bx - s.pbx) * t, sy = (s.ay - s.pay) * (1 - t) + (s.by - s.pby) * t;
          const vin = ((x[i] - px[i]) - sx) * nx + ((y[i] - py[i]) - sy) * ny;
          x[i] = cx + nx * R; y[i] = cy + ny * R;
          // احتكاك مع الجدار (يحمل الحبيبات مع الغربال حين يهتزّ)
          const fr = s.b.slick ? s.b.fr : Math.min(0.9, MLIST[mat[i]].fr + s.b.fr);
          const ux = (x[i] - px[i]) - sx, uy = (y[i] - py[i]) - sy, tx = -ny, ty = nx, tu = (ux * tx + uy * ty) * fr;
          x[i] -= tx * tu; y[i] -= ty * tu;
          if (vin < -1.6 && Math.random() < 0.5) this.events.push({ t: 'hit', m: mat[i], x: x[i], y: y[i], v: -vin, s: s.b.meta.sound });
        }
        if (y[i] > H + 40 || x[i] < -40 || x[i] > W + 40) this.kill(i);
      }
    }

    finish(h) {
      const { x, y, px, py, vx, vy, alive, held } = this; const inv = 1 / h; const vm = this.vmax;
      for (let i = 0; i < this.n; i++) {
        if (!alive[i]) continue;
        if (held[i] >= 0) { vx[i] = 0; vy[i] = 0; continue; }
        vx[i] = (x[i] - px[i]) * inv; vy[i] = (y[i] - py[i]) * inv;
        if (!(vx[i] === vx[i] && vy[i] === vy[i] && x[i] === x[i] && y[i] === y[i])) { // حماية: لا تضيع حبيبة بقيمة غير عددية
          x[i] = px[i] === px[i] ? px[i] : this.W / 2; y[i] = py[i] === py[i] ? py[i] : 40; vx[i] = 0; vy[i] = 0; continue;
        }
        if (vm) { const sp2 = vx[i] * vx[i] + vy[i] * vy[i]; if (sp2 > vm * vm) { const k = vm / Math.sqrt(sp2); vx[i] *= k; vy[i] *= k; } }
        const mi = this.mat[i];
        if (mi !== WATER) { if (this.wn[i] < 2 && Math.abs(vx[i]) < 6) vx[i] *= 0.7; if (mi !== MAT.iron.id) this.ang[i] += vx[i] * h / this.r[i] * 0.6; }
      }
    }

    // ———— بعد كل إطار: الذوبان والتبخّر والتبلّر ————
    post(dt) {
      const { x, y, r, r0, mat, alive, wn, ls, lu } = this;
      for (let i = 0; i < this.n; i++) {
        if (!alive[i]) continue;
        const mi = mat[i];
        if ((mi === SALT || mi === SUGAR) && wn[i] >= 2 && this.held[i] < 0) {
          const j = this.lastW[i]; const load = j >= 0 && alive[j] ? (mi === SALT ? ls[j] : lu[j]) : 0;
          if (load > SAT * 0.85) continue; // محلول مشبع: لا يذوب المزيد
          const sp = Math.hypot(this.vx[i], this.vy[i]);
          this.diss[i] += dt * (0.45 + Math.min(2.5, sp / 60)) * (this.dissolveRate || 1);
          if (this.diss[i] > 1) {
            r[i] = r0[i] * Math.max(0, 1 - (this.diss[i] - 1) * 0.9);
            if (r[i] < 0.75) {
              if (j >= 0 && alive[j]) { if (mi === SALT) ls[j] += 1; else lu[j] += 1; }
              this.kill(i); this.events.push({ t: 'dissolve', m: mi, x: x[i], y: y[i] });
            }
          }
        } else if (mi === WATER) {
          if (ls[i] > SAT) { ls[i] -= 1; this.crystal(SALT, x[i], y[i]); }
          if (lu[i] > SAT) { lu[i] -= 1; this.crystal(SUGAR, x[i], y[i]); }
        }
      }
      // التبخّر من سطح الماء الساخن
      for (const ht of this.heaters) {
        if (ht.level <= 0) continue;
        const p = ht.level * dt * 1.6 * this.evapRate;
        for (let i = 0; i < this.n; i++) {
          if (!alive[i] || mat[i] !== WATER || this.above[i] === 1) continue;
          if (x[i] < ht.x0 || x[i] > ht.x1 || y[i] < ht.y0 || y[i] > ht.y1) continue;
          if (Math.random() < (this.above[i] ? p * 0.4 : p)) this.evaporate(i);
        }
      }
      // البخار
      for (const v of this.vapor) { v.x += v.vx * dt + Math.sin(v.life * 5 + v.s) * 0.3; v.y += v.vy * dt; v.vy *= 0.995; v.life += dt; }
      this.vapor = this.vapor.filter((v) => v.life < v.max);
      if (this.vapor.length > 260) this.vapor.splice(0, this.vapor.length - 260);
    }
    evaporate(i) {
      const { x, y, ls, lu } = this;
      const j = this.nearestWater(i, 16);
      if (j >= 0) { ls[j] += ls[i]; lu[j] += lu[i]; } else {
        // آخر قطرة: يبقى ما كان ذائبًا فيها
        let s = ls[i], u = lu[i];
        while (s >= 0.5) { this.crystal(SALT, x[i] + rnd(-2, 2), y[i]); s -= 1; }
        while (u >= 0.5) { this.crystal(SUGAR, x[i] + rnd(-2, 2), y[i]); u -= 1; }
      }
      this.vapor.push({ x: x[i], y: y[i] - 3, vx: rnd(-8, 8), vy: rnd(-46, -28), life: 0, max: rnd(1.4, 2.4), s: Math.random() * 6, size: rnd(5, 10) });
      this.events.push({ t: 'evap', m: WATER, x: x[i], y: y[i] });
      this.kill(i);
    }
    crystal(mid, x, y) {
      const i = this.spawn(MLIST[mid].key, x, y, { r: MLIST[mid].r * rnd(0.85, 1.1) * (this.crystalZoom || 1) });
      if (i >= 0) { this.diss[i] = -2.5; this.events.push({ t: 'crystal', m: mid, x, y }); }
      return i;
    }
    nearestWater(i, rad) {
      let best = -1, bd = rad * rad;
      for (let j = 0; j < this.n; j++) {
        if (j === i || !this.alive[j] || this.mat[j] !== WATER) continue;
        const dx = this.x[j] - this.x[i], dy = this.y[j] - this.y[i], d2 = dx * dx + dy * dy;
        if (d2 < bd) { bd = d2; best = j; }
      }
      return best;
    }

    // ———— قياسات ————
    count(x0, y0, x1, y1, o = {}) {
      const c = new Array(MLIST.length).fill(0); let ls = 0, lu = 0;
      for (let i = 0; i < this.n; i++) {
        if (!this.alive[i]) continue; if (o.free && this.held[i] >= 0) continue;
        if (this.x[i] < x0 || this.x[i] > x1 || this.y[i] < y0 || this.y[i] > y1) continue;
        c[this.mat[i]]++; if (this.mat[i] === WATER) { ls += this.ls[i]; lu += this.lu[i]; }
      }
      c.ls = ls; c.lu = lu; return c;
    }
    total(key) { const id = MAT[key].id; let k = 0; for (let i = 0; i < this.n; i++) if (this.alive[i] && this.mat[i] === id) k++; return k; }
    load() { let s = 0, u = 0; for (let i = 0; i < this.n; i++) if (this.alive[i] && this.mat[i] === WATER) { s += this.ls[i]; u += this.lu[i]; } return { s, u }; }
    energy() { let e = 0, k = 0; for (let i = 0; i < this.n; i++) if (this.alive[i] && this.held[i] < 0 && this.mat[i] !== SILT) { e += Math.abs(this.vx[i]) + Math.abs(this.vy[i]); k++; } return k ? e / k : 0; }
    // أقرب حبيبة إلى نقطة (للالتقاط باليد)
    pick(px, py, rad = 14, filter) {
      let best = -1, bd = Infinity;
      for (let i = 0; i < this.n; i++) {
        if (!this.alive[i] || this.held[i] >= 0) continue; if (filter && !filter(i)) continue;
        const dx = this.x[i] - px, dy = this.y[i] - py, d = Math.hypot(dx, dy) - this.r[i];
        if (d < rad && d < bd) { bd = d; best = i; }
      }
      return best;
    }
    drain() { const e = this.events; this.events = []; return e; }
  }

  P3.MAT = MAT; P3.MLIST = MLIST; P3.Sim = Sim; P3.SAT = SAT;
})(window.P3);
