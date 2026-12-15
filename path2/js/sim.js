// محرّك «الحياة السرّية داخل الكأس»: محاكاة ما يحدث للمواد في كأس الماء، وتسجيل اللقطات، ورسمها
'use strict';
window.P2 = window.P2 || {};
(function (P2) {
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }

  // هندسة الكأس (وحدات داخلية، الأصل في منتصف قاع الكأس من الداخل)
  const G = { R0: 150, R1: 168, H: 430, L: 300, wall: 8, base: 26, E: 0.17 };
  const radiusAt = (y) => G.R0 + (G.R1 - G.R0) * (y / G.H);

  const K = { none: 0, salt: 1, sugar: 2, sand: 3, oil: 4, pebble: 5, bubble: 6 };
  const ST = { held: 0, air: 1, water: 2, rest: 3, gone: 4 };
  const OMAX = 7.5; // أقصى سرعة دوران للماء عند التحريك
  const FPS = 20; // عدد الإطارات المسجّلة في الثانية
  const FIELDS = 6; // kind, x, y, z, s, rot

  const MAT = {
    salt: { kind: K.salt, count: 62, size: [6.4, 10.2], vt: -150, dis: 0.36, tool: 1 },
    sugar: { kind: K.sugar, count: 54, size: [7.2, 11.4], vt: -140, dis: 0.27, tool: 1 },
    sand: { kind: K.sand, count: 240, size: [2.3, 4.7], vt: -270, tool: 1 },
    oil: { kind: K.oil, count: 34, size: [8, 13], vt: 95, tool: 2 },
    pebble: { kind: K.pebble, count: 6, size: [13, 21], vt: -420, tool: 1 },
  };

  // ———————————————————— المحاكاة ————————————————————
  class Sim {
    constructor(mat, seed = 7) {
      this.mat = mat; this.cfg = MAT[mat]; this.rand = rng(seed * 9973 + mat.length * 131);
      this.t = 0; this.omega = 0; this.cloud = 0; this.shimmer = 0; this.layer = 0; this.layerTotal = 0;
      this.stirAcc = 0; this.stirEver = false; this.maxDisp = 0; this.dropped = false;
      this.tool = { kind: this.cfg.tool, x: 260, y: 560, ang: 0, vis: 1, stream: 0 };
      this.ctrlX = null; this.autoStir = 0; this.parts = []; this.splashes = [];
      this.rec = { mat, frames: [], splashes: this.splashes, fps: FPS, n: 0 };
      this._acc = 0; this._lastX = null;
      this._spawn();
      this._placeHeld();
      this.rec.n = this.parts.length;
      this._record();
    }
    _spawn() {
      const c = this.cfg, R = this.rand;
      const n = c.count;
      for (let i = 0; i < n; i++) {
        const s = lerp(c.size[0], c.size[1], R());
        // موضع داخل الملعقة أو الإبريق
        const a = R() * TAU, rr = Math.sqrt(R());
        this.parts.push({ k: c.kind, st: ST.held, ox: Math.cos(a) * rr * 30, oy: Math.abs(Math.sin(a)) * rr * 10 + (i / n) * 8, oz: (R() - 0.5) * 18,
          x: 0, y: 0, z: 0, r: 0, th: 0, vy: 0, vx: 0, w: 0, s, s0: s, rot: R() * TAU, vrot: (R() - 0.5) * 3,
          ph: R() * TAU, rel: (c.kind === K.oil ? 0.05 + (i / n) * 0.95 : 0.15 + (i / n) * 0.75) + R() * 0.06, lift: 0.4 + R() * 0.9 });
      }
      if (c.kind === K.oil) this.layerTotal = this.parts.reduce((a, p) => a + p.s ** 3, 0);
      // فقاعات للاستعمال عند الارتطام
      for (let i = 0; i < 26; i++) this.parts.push({ k: K.bubble, st: ST.gone, x: 0, y: 0, z: 0, r: 0, th: 0, vy: 0, w: 0, s: 2, s0: 2, rot: 0, vrot: 0, ph: R() * TAU, lift: 1 });
      if (c.kind === K.oil) { // قطيرات احتياطية تنفصل عن طبقة الزيت عند التحريك
        for (let i = 0; i < 110; i++) this.parts.push({ k: K.oil, st: ST.gone, spare: true, x: 0, y: 0, z: 0, r: 0, th: 0, vy: 0, w: 0, s: 4, s0: 4, rot: 0, vrot: 0, ph: R() * TAU, lift: 0.5 + R() });
      }
    }
    _placeHeld() {
      const tool = this.tool, a = tool.ang;
      for (const p of this.parts) {
        if (p.st !== ST.held || p.k === K.bubble || p.spare) continue;
        const lx = p.ox, ly = p.oy + 6;
        p.x = tool.x + lx * Math.cos(a) - ly * Math.sin(a); p.y = tool.y + lx * Math.sin(a) + ly * Math.cos(a); p.z = p.oz;
      }
    }
    get done() { return this.metrics().final; }
    stirInput(x, dt) { // x بوحدات الكأس؛ يُستدعى أثناء سحب التلميذ
      if (!this.dropped || this.t < this.dipAt) return;
      const lim = radiusAt(G.L - 120) - 40;
      x = clamp(x, -lim, lim);
      if (this._lastX != null && dt > 0) {
        const v = Math.abs(x - this._lastX) / dt; // سرعة الملعقة
        this.omega = Math.min(OMAX, this.omega + v * 0.0021 * Math.min(dt * 60, 2));
        if (v > 60) { this.stirAcc += Math.min(v, 900) * dt * 0.01; this.stirEver = true; }
      }
      this._lastX = x; this.ctrlX = x;
    }
    releaseStir() { this._lastX = null; }
    setAutoStir(on) { this.autoStir = on ? 1 : 0; }
    get dipAt() { return this.cfg.tool === 2 ? 3.4 : 2.5; }

    step(dt) {
      this.t += dt; const t = this.t, R = this.rand, c = this.cfg, tool = this.tool;
      // حركة الأداة: دخول، ميلان، ثم الغمس للتحريك
      const holdX = 120, holdY = G.L + 130;
      if (c.tool === 1) {
        if (t < 1.1) { const e = ease(t / 1.1); tool.x = lerp(330, holdX, e); tool.y = lerp(G.H + 260, holdY, e); tool.ang = 0; tool.kind = 1; }
        else if (t < 2.0) { const e = ease((t - 1.1) / 0.6); tool.x = holdX; tool.y = holdY; tool.ang = -0.95 * e; }
        else if (t < this.dipAt) { const e = ease((t - 2.0) / (this.dipAt - 2.0)); tool.ang = lerp(-0.95, 0, e); tool.x = lerp(holdX, 90, e); tool.y = lerp(holdY, G.L - 110, e); }
        else this._stirTool(dt);
      } else { // إبريق الزيت ثم الملعقة
        if (t < 1.1) { const e = ease(t / 1.1); tool.kind = 2; tool.x = lerp(360, 150, e); tool.y = lerp(G.H + 260, G.L + 150, e); tool.ang = 0; }
        else if (t < 2.6) { const e = ease((t - 1.1) / 0.5); tool.kind = 2; tool.ang = -1.05 * e; tool.stream = t > 1.45 && t < 2.55 ? 1 : 0; }
        else if (t < 2.9) { tool.kind = 2; tool.stream = 0; const e = ease((t - 2.6) / 0.3); tool.ang = lerp(-1.05, 0, e); tool.y = lerp(G.L + 150, G.H + 300, e); }
        else if (t < this.dipAt) { const e = ease((t - 2.9) / (this.dipAt - 2.9)); tool.kind = 1; tool.ang = 0; tool.x = lerp(200, 90, e); tool.y = lerp(G.H + 260, G.L - 110, e); }
        else this._stirTool(dt);
      }
      // التحريك التلقائي (لمن لا يستطيع السحب)
      if (this.autoStir && t >= this.dipAt) {
        const lim = radiusAt(G.L - 120) - 50;
        this.stirInput(Math.sin(t * 7.5) * lim, dt);
      }
      // إطلاق المادة
      const relT = c.tool === 1 ? 1.35 : 1.45;
      for (const p of this.parts) {
        if (p.st === ST.held && p.k !== K.bubble && !p.spare) {
          const a = tool.ang;
          const lx = p.ox, ly = p.oy + 6;
          p.x = tool.x + lx * Math.cos(a) - ly * Math.sin(a); p.y = tool.y + lx * Math.sin(a) + ly * Math.cos(a); p.z = p.oz;
          if (c.tool === 2) { p.x = tool.x - 40; p.y = tool.y + 10; }
          if (t > relT + p.rel) {
            p.st = ST.air; this.dropped = true;
            if (c.tool === 2) { p.x = tool.x - 74 + (R() - 0.5) * 8; p.y = tool.y - 22; p.z = (R() - 0.5) * 30; p.vy = -120; }
            else { p.vy = -40 - R() * 50; p.x += (R() - 0.5) * 34; p.z = (R() - 0.5) * 70; }
            p.vx = (R() - 0.5) * 20;
          }
        }
      }
      // الماء: دوران واضمحلال
      const orel = Math.min(1, Math.abs(this.omega) / OMAX);
      this.omega *= Math.exp(-dt / 1.5);
      if (Math.abs(this.omega) < 0.02) this.omega = 0;
      let dissolving = 0, sandIn = false;
      for (const p of this.parts) {
        if (p.st === ST.held || p.st === ST.gone) continue;
        if (p.st === ST.air) {
          p.vy -= 980 * dt; p.y += p.vy * dt; p.x += p.vx * dt;
          if (p.y <= G.L) { this._enter(p); }
          continue;
        }
        const Rr = radiusAt(p.y) - p.s - 3;
        // الدوران حول محور الكأس
        const prof = 0.55 + 0.45 * (p.r / G.R0);
        let tau = 0.25;
        if (p.k === K.sand) tau = 0.12; else if (p.k === K.pebble) tau = 2.6; else if (p.k === K.oil) tau = 0.18; else if (p.k === K.bubble) tau = 0.3;
        if (p.st === ST.rest) tau *= p.k === K.sand ? 1.8 : 3;
        p.w += (this.omega * prof - p.w) * Math.min(1, dt / tau);
        p.th += p.w * dt;
        // حركة شعاعية: طرد للخارج أثناء الدوران، وتجمّع في الوسط على القاع (ظاهرة أوراق الشاي)
        if (p.st === ST.rest) { if (orel > 0.02 && p.k !== K.pebble) p.r -= (14 + 30 * orel) * orel * dt; }
        else p.r += (p.k === K.oil || p.k === K.bubble ? -1.2 : 6) * orel * dt * 6;
        p.r = clamp(p.r, 0, Math.max(0, Rr));
        // الحركة الرأسية
        const n = 0.5 + 0.5 * Math.sin(t * (2.1 + p.lift) + p.ph);
        let target = c.kind === p.k ? c.vt : 0;
        if (p.k === K.bubble) target = 160;
        if (p.k === K.oil) target = 38 + p.s * 6 - orel * (120 * p.lift) * (0.2 + n) * clamp((p.y - 40) / 120, 0, 1);
        if (p.k === K.sand) target = c.vt + orel * 640 * p.lift * (n - 0.12);
        if (p.k === K.salt || p.k === K.sugar) target = c.vt * (0.55 + 0.45 * p.s / p.s0) + orel * 120 * (n - 0.3);
        if (p.st === ST.rest) {
          if (p.k === K.sand && orel > 0.3 && R() < orel * 3.5 * dt) { p.st = ST.water; p.vy = 80 + R() * 140; }
        } else {
          p.vy += (target - p.vy) * Math.min(1, dt / 0.14);
          p.y += p.vy * dt;
          if (p.y <= p.s * 0.75) {
            if (p.k === K.oil || p.k === K.bubble) { p.y = p.s * 0.75; p.vy = 30; }
            else { p.y = p.s * 0.75 + (p.k === K.sand ? R() * 4 : 0); p.vy = 0; p.st = ST.rest; }
          }
          const top = G.L - (p.k === K.oil ? this.layerThick() * 0.5 : 0);
          if (p.y >= top - p.s * 0.3) {
            if (p.k === K.oil) { p.st = ST.gone; this.layer += p.s ** 3; continue; }
            if (p.k === K.bubble) { p.st = ST.gone; continue; }
            p.y = top - p.s * 0.3; p.vy = Math.min(0, p.vy);
          }
        }
        // الذوبان
        if ((p.k === K.salt || p.k === K.sugar) && p.s > 0) {
          const rate = c.dis * (1 + 4.2 * orel) * (0.75 + 0.5 * ((p.ph * 7) % 1));
          p.s -= rate * dt * (p.k === K.sugar ? 1 : 1);
          dissolving += rate * p.s0;
          if (p.s < 1.7) { p.st = ST.gone; p.s = 0; }
        }
        if (p.k === K.sand) sandIn = true;
        p.rot += p.vrot * dt * (1 + orel * 3);
        p.x = p.r * Math.cos(p.th); p.z = p.r * Math.sin(p.th);
      }
      // طبقة الزيت تتفكك إلى قطيرات عند التحريك القوي
      if (c.kind === K.oil && this.layer > 0 && orel > 0.22) {
        const want = orel * 70 * dt;
        let made = 0;
        for (const p of this.parts) {
          if (made >= want + R()) break;
          if (p.spare && p.st === ST.gone) {
            const s = 3.2 + R() * 6.5; if (this.layer < s ** 3) break;
            this.layer -= s ** 3; p.s = s; p.s0 = s; p.st = ST.water; p.k = K.oil;
            p.r = Math.sqrt(R()) * (G.R0 - 20); p.th = R() * TAU; p.y = G.L - 12 - R() * 25; p.vy = -60 - R() * 120; p.w = this.omega * 0.8;
            p.x = p.r * Math.cos(p.th); p.z = p.r * Math.sin(p.th); made++;
          }
        }
      }
      // عكارة الرمل الناعم ولمعان الماء أثناء الذوبان
      if (sandIn) this.cloud += (orel * 1.25 * (1 - this.cloud) - this.cloud / 2.6) * dt;
      else this.cloud *= Math.exp(-dt / 2.6);
      this.cloud = clamp(this.cloud, 0, 1);
      this.shimmer += (Math.min(1, dissolving / 160) - this.shimmer) * Math.min(1, dt / 1.2);
      // التسجيل بمعدل ثابت
      this._acc += dt;
      while (this._acc >= 1 / FPS) { this._acc -= 1 / FPS; this._record(); }
      const m = this.metrics(); if (m.dispersed > this.maxDisp) this.maxDisp = m.dispersed;
    }
    _stirTool(dt) {
      const tool = this.tool;
      const tx = this.ctrlX != null ? this.ctrlX : 90;
      tool.kind = 1; tool.ang = 0;
      tool.x += (tx - tool.x) * Math.min(1, dt / 0.06);
      tool.y += (G.L - 110 - tool.y) * Math.min(1, dt / 0.2);
      // اقتراب طرف الملعقة من الجزيئات يدفعها
    }
    _enter(p) {
      const R = this.rand;
      p.st = ST.water; p.vy *= 0.3;
      if (p.k === K.oil) p.vy = -60 - R() * 90;
      // حوّل الإحداثيات إلى أسطوانية
      const lim = radiusAt(G.L) - p.s - 6;
      const x = clamp(p.x, -lim, lim);
      const z = clamp(p.z || 0, -Math.sqrt(Math.max(0, lim * lim - x * x)), Math.sqrt(Math.max(0, lim * lim - x * x)));
      p.r = Math.hypot(x, z); p.th = Math.atan2(z, x); p.y = G.L - 1;
      // رذاذ وفقاعات
      const last = this.splashes[this.splashes.length - 1];
      if (!last || this.t - last.t > 0.18) this.splashes.push({ t: this.t, x, z, big: p.k === K.pebble || p.k === K.oil ? 1 : 0.6 });
      let nb = p.k === K.pebble ? 6 : p.k === K.sand ? 0.25 : 1.2;
      for (const b of this.parts) {
        if (nb <= 0) break;
        if (b.k === K.bubble && b.st === ST.gone) {
          if (nb < 1 && R() > nb) break;
          b.st = ST.water; b.s = 1.6 + R() * 3; b.r = clamp(p.r + (R() - 0.5) * 20, 0, G.R0 - 10); b.th = p.th + (R() - 0.5) * 0.4; b.y = G.L - 20 - R() * 50; b.vy = 40; b.w = 0;
          b.x = b.r * Math.cos(b.th); b.z = b.r * Math.sin(b.th); nb--;
        }
      }
    }
    layerThick() { return this.layerTotal ? 26 * (this.layer / this.layerTotal) : 0; }
    metrics() {
      const c = this.cfg; let tot = 0, cur = 0, inW = 0, held = 0, settled = 0, susp = 0, n = 0, disp = 0, left = 0;
      for (const p of this.parts) {
        if (p.k === K.bubble || p.spare) continue;
        n++;
        if (p.st === ST.held || p.st === ST.air) held++;
        if (c.kind === K.salt || c.kind === K.sugar) { tot += p.s0 * p.s0; cur += p.s * p.s; if (p.st !== ST.gone) left++; }
        if (p.st === ST.water || p.st === ST.rest) inW++;
        if (p.st === ST.rest) settled++; else if (p.st === ST.water) susp++;
      }
      if (c.kind === K.oil) {
        let dv = 0;
        for (const p of this.parts) if (p.k === K.oil && p.st === ST.water) dv += p.s ** 3;
        disp = this.layerTotal ? dv / this.layerTotal : 0;
      }
      const dissolved = tot ? 1 - cur / tot : 0;
      const entered = 1 - held / n;
      const settledF = n ? settled / n : 0;
      const layerF = this.layerTotal ? this.layer / this.layerTotal : 0;
      let phase = 'before', final = false;
      if (c.kind === K.salt || c.kind === K.sugar) {
        if (entered < 0.6 || dissolved < 0.12) phase = 'before';
        else if (left === 0) { phase = 'after'; final = true; }
        else if (dissolved >= 0.22 && dissolved <= 0.88) phase = 'during';
        else phase = dissolved < 0.22 ? 'early' : 'late';
      } else if (c.kind === K.sand) {
        if (entered < 0.6 || !this.stirEver) phase = 'before';
        else if (this.cloud >= 0.38 || susp / n >= 0.3) phase = 'during';
        else if (settledF >= 0.9 && this.cloud < 0.2) { phase = 'after'; final = true; }
        else phase = 'late';
      } else if (c.kind === K.oil) {
        if (entered < 0.6) phase = 'before';
        else if (disp >= 0.28) phase = 'during';
        else if (this.maxDisp >= 0.28 && layerF >= 0.88) { phase = 'after'; final = true; }
        else phase = this.maxDisp >= 0.28 ? 'late' : 'early';
      } else if (c.kind === K.pebble) {
        if (entered < 0.6) phase = 'before';
        else if (settledF >= 0.99) { phase = 'after'; final = true; }
        else phase = 'during';
      }
      return { dissolved, entered, settled: settledF, cloud: this.cloud, dispersed: disp, layer: layerF, phase, final, stirEver: this.stirEver, stirAcc: this.stirAcc };
    }
    live() { // إطار من الحالة الحالية دون تسجيل (للعرض الحي السلس)
      if (!this._lb || this._lb.length !== this.parts.length * FIELDS) this._lb = new Float32Array(this.parts.length * FIELDS);
      return this._frame(this._lb, this.t);
    }
    _record() { this.rec.frames.push(this._frame(new Float32Array(this.parts.length * FIELDS), this.rec.frames.length / FPS)); }
    _frame(buf, tt) {
      const n = this.parts.length;
      for (let i = 0; i < n; i++) {
        const p = this.parts[i], o = i * FIELDS;
        if (p.st === ST.gone || (p.k === K.oil && p.st !== ST.water && p.st !== ST.rest)) { buf[o] = 0; continue; }
        buf[o] = p.k; buf[o + 1] = p.x; buf[o + 2] = p.y; buf[o + 3] = p.z || 0; buf[o + 4] = p.s; buf[o + 5] = p.rot;
      }
      const m = this.metrics();
      return { t: tt, p: buf, omega: this.omega, cloud: this.cloud, shimmer: this.shimmer,
        layer: this.layerThick(), tool: [this.tool.kind, this.tool.x, this.tool.y, this.tool.ang, this.tool.stream], m };
    }
  }

  // لقطة مبرمجة: تحريك آلي بجدول زمني (للأسئلة ولإعادة البناء)
  function scriptedTake(mat, stir = [[2.7, 6.5]], dur = 14, seed = 3) {
    const s = new Sim(mat, seed);
    const dt = 1 / 60;
    while (s.t < dur) {
      const on = stir.some(([a, b]) => s.t >= a && s.t < b);
      s.setAutoStir(on); if (!on) s.releaseStir();
      s.step(dt);
    }
    return s.rec;
  }

  // ———————————————————— التشغيل وقراءة الإطارات ————————————————————
  function duration(rec) { return (rec.frames.length - 1) / rec.fps; }
  const tmp = { p: null };
  function frameAt(rec, t) {
    const fr = rec.frames, N = fr.length;
    const f = clamp(t * rec.fps, 0, N - 1);
    const i = Math.floor(f), j = Math.min(N - 1, i + 1), a = f - i;
    const A = fr[i], B = fr[j];
    if (a < 0.001 || i === j) return A;
    const len = A.p.length;
    if (!tmp.p || tmp.p.length !== len) tmp.p = new Float32Array(len);
    const out = tmp.p, pa = A.p, pb = B.p;
    for (let o = 0; o < len; o += FIELDS) {
      if (pa[o] && pb[o]) {
        out[o] = pa[o];
        for (let q = 1; q < FIELDS; q++) out[o + q] = pa[o + q] + (pb[o + q] - pa[o + q]) * a;
        // تجنّب القفز عبر جانبي الكأس عند الدوران
        if (Math.abs(pb[o + 1] - pa[o + 1]) > 120) out[o + 1] = a < 0.5 ? pa[o + 1] : pb[o + 1];
      } else { const S = a < 0.5 ? pa : pb; for (let q = 0; q < FIELDS; q++) out[o + q] = S[o + q]; }
    }
    return { t: lerp(A.t, B.t, a), p: out, omega: lerp(A.omega, B.omega, a), cloud: lerp(A.cloud, B.cloud, a), shimmer: lerp(A.shimmer, B.shimmer, a),
      layer: lerp(A.layer, B.layer, a), tool: A.tool.map((v, k) => (k === 0 || k === 4 ? (a < 0.5 ? v : B.tool[k]) : lerp(v, B.tool[k], a))), m: a < 0.5 ? A.m : B.m };
  }

  // ———————————————————— الرسم ————————————————————
  const sprites = {};
  function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function polyPath(g, pts) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }
  function blob(R, n, rad, jit) { const pts = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU; const r = rad * (1 - jit + R() * jit * 2); pts.push([Math.cos(a) * r, Math.sin(a) * r]); } return pts; }

  function buildSprites() {
    if (sprites.ready) return; const R = rng(42);
    // بلّورة الملح: مكعّب
    const salt = mk(64, 64), g = salt.getContext('2d');
    g.translate(32, 33);
    const s = 17, d = 9;
    g.lineJoin = 'round';
    g.fillStyle = '#f4f8fb'; polyPath(g, [[-s, -s + d], [-s + d, -s], [s, -s], [s - d, -s + d]]); g.fill(); // الوجه العلوي
    g.fillStyle = '#dfe9f1'; polyPath(g, [[-s, -s + d], [s - d, -s + d], [s - d, s], [-s, s]]); g.fill(); // الأمامي
    g.fillStyle = '#c3d3e0'; polyPath(g, [[s - d, -s + d], [s, -s], [s, s - d], [s - d, s]]); g.fill(); // الجانبي
    g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.6;
    polyPath(g, [[-s, -s + d], [-s + d, -s], [s, -s], [s, s - d], [s - d, s], [-s, s]]); g.stroke();
    g.beginPath(); g.moveTo(-s, -s + d); g.lineTo(s - d, -s + d); g.lineTo(s, -s); g.moveTo(s - d, -s + d); g.lineTo(s - d, s); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(-s + 4, -s + d + 3, 4, 10);
    sprites.salt = salt;
    // بلّورة السكر: منشور مستطيل مائل
    const sug = mk(64, 64), h = sug.getContext('2d');
    h.translate(32, 32); h.rotate(-0.35);
    const pts = [[-20, -6], [-12, -13], [16, -11], [21, -3], [14, 9], [-14, 11]];
    h.fillStyle = '#fbfaf3'; polyPath(h, pts); h.fill();
    h.fillStyle = '#e7e9e4'; polyPath(h, [[-14, 11], [14, 9], [21, -3], [16, -11], [10, -2], [-16, 0]]); h.fill();
    h.fillStyle = '#d4dad8'; polyPath(h, [[14, 9], [21, -3], [16, -11], [10, -2]]); h.fill();
    h.strokeStyle = 'rgba(255,255,255,.95)'; h.lineWidth = 1.5; polyPath(h, pts); h.stroke();
    h.beginPath(); h.moveTo(-16, 0); h.lineTo(10, -2); h.lineTo(16, -11); h.moveTo(10, -2); h.lineTo(14, 9); h.stroke();
    h.fillStyle = '#fff'; h.beginPath(); h.arc(-8, -6, 2.2, 0, TAU); h.fill();
    sprites.sugar = sug;
    // حبيبات الرمل
    const sandCols = ['#c99a5b', '#b4813f', '#dcb878', '#a26f37', '#e4c58c', '#8f6a3e', '#d0a464'];
    sprites.sand = [];
    for (let i = 0; i < 8; i++) {
      const c = mk(32, 32), q = c.getContext('2d'); q.translate(16, 16);
      const pp = blob(R, 7, 12, 0.3); q.fillStyle = sandCols[i % sandCols.length]; polyPath(q, pp); q.fill();
      q.strokeStyle = 'rgba(70,45,20,.55)'; q.lineWidth = 1.5; q.stroke();
      q.fillStyle = 'rgba(255,240,210,.55)'; q.beginPath(); q.arc(-3, -4, 3, 0, TAU); q.fill();
      sprites.sand.push(c);
    }
    // قطرة زيت
    const oil = mk(64, 64), o = oil.getContext('2d');
    let gr = o.createRadialGradient(26, 24, 2, 32, 32, 30);
    gr.addColorStop(0, '#fff6c2'); gr.addColorStop(0.35, '#ffd659'); gr.addColorStop(0.85, '#e8a315'); gr.addColorStop(1, '#b77708');
    o.fillStyle = gr; o.beginPath(); o.arc(32, 32, 29, 0, TAU); o.fill();
    o.strokeStyle = 'rgba(140,85,0,.6)'; o.lineWidth = 2; o.stroke();
    o.fillStyle = 'rgba(255,255,255,.85)'; o.beginPath(); o.ellipse(23, 20, 8, 5, -0.6, 0, TAU); o.fill();
    sprites.oil = oil;
    // الحصى
    const pebCols = [['#8d8a85', '#b5b1aa'], ['#7a6a5a', '#a8927b'], ['#9a9590', '#cfcac2'], ['#6e6862', '#9d968e'], ['#a08a72', '#c9b49b']];
    sprites.pebble = [];
    for (let i = 0; i < 5; i++) {
      const c = mk(64, 64), q = c.getContext('2d'); q.translate(32, 32);
      const pp = blob(R, 12, 27, 0.14);
      const g2 = q.createRadialGradient(-8, -10, 2, 0, 0, 30); g2.addColorStop(0, pebCols[i][1]); g2.addColorStop(1, pebCols[i][0]);
      q.fillStyle = g2; polyPath(q, pp); q.fill();
      q.strokeStyle = 'rgba(40,35,30,.5)'; q.lineWidth = 2; q.stroke();
      for (let k = 0; k < 9; k++) { q.fillStyle = `rgba(${R() > 0.5 ? '255,255,255' : '40,30,20'},.18)`; q.beginPath(); q.arc((R() - 0.5) * 36, (R() - 0.5) * 30, 1 + R() * 3, 0, TAU); q.fill(); }
      sprites.pebble.push(c);
    }
    // فقاعة
    const bub = mk(32, 32), b = bub.getContext('2d');
    b.strokeStyle = 'rgba(255,255,255,.85)'; b.lineWidth = 2; b.beginPath(); b.arc(16, 16, 13, 0, TAU); b.stroke();
    b.fillStyle = 'rgba(255,255,255,.15)'; b.fill();
    b.fillStyle = 'rgba(255,255,255,.95)'; b.beginPath(); b.arc(11, 10, 3, 0, TAU); b.fill();
    sprites.bubble = bub;
    sprites.ready = true;
  }

  // خلفية الاستوديو (تُرسم مرة لكل مقاس)
  const bgCache = new Map();
  function studioBg(w, h, tone) {
    const key = `${w}x${h}:${tone}`;
    if (bgCache.has(key)) return bgCache.get(key);
    if (bgCache.size > 12) bgCache.clear();
    const c = mk(Math.max(1, w), Math.max(1, h)), g = c.getContext('2d'), R = rng(5);
    const top = tone === 'warm' ? '#2a1d18' : '#0f1a2b', mid = tone === 'warm' ? '#160f0d' : '#0a1120';
    let gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, mid);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // بقع ضوء ضبابية (بوكيه)
    for (let i = 0; i < 26; i++) {
      const x = R() * w, y = R() * h * 0.62, r = (0.02 + R() * 0.06) * Math.max(w, h);
      const warm = R() > 0.45;
      const rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, warm ? 'rgba(255,190,110,.22)' : 'rgba(120,190,255,.18)'); rg.addColorStop(0.6, warm ? 'rgba(255,170,90,.08)' : 'rgba(110,170,255,.06)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }
    // بقعة الضوء على الكأس
    const sp = g.createRadialGradient(w / 2, h * 0.55, 0, w / 2, h * 0.55, h * 0.75);
    sp.addColorStop(0, 'rgba(255,236,200,.16)'); sp.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sp; g.fillRect(0, 0, w, h);
    bgCache.set(key, c); return c;
  }

  function tableTop(g, v, oy, k) {
    const ty = oy + G.base * k * 0.55;
    const gr = g.createLinearGradient(0, ty, 0, v.y + v.h);
    gr.addColorStop(0, '#4a3426'); gr.addColorStop(0.08, '#3a281d'); gr.addColorStop(1, '#1a110c');
    g.fillStyle = gr; g.fillRect(v.x, ty, v.w, v.y + v.h - ty);
    g.strokeStyle = 'rgba(255,220,170,.18)'; g.lineWidth = Math.max(1, k * 1.5);
    g.beginPath(); g.moveTo(v.x, ty); g.lineTo(v.x + v.w, ty); g.stroke();
    // عروق الخشب
    g.globalAlpha = 0.08; g.strokeStyle = '#000';
    for (let i = 1; i < 6; i++) { const yy = ty + (v.y + v.h - ty) * (i / 6) ** 1.4; g.beginPath(); g.moveTo(v.x, yy); g.bezierCurveTo(v.x + v.w * 0.3, yy - 4, v.x + v.w * 0.6, yy + 5, v.x + v.w, yy); g.stroke(); }
    g.globalAlpha = 1;
    return ty;
  }

  // يرسم إطارًا واحدًا داخل مستطيل العرض v = {x,y,w,h}
  // opts: zoom, focus:[x,y] (وحدات الكأس), bg:'cool'|'warm'|false, label, noTool, glow
  function draw(g, fr, v, opts = {}) {
    buildSprites();
    const zoom = opts.zoom || 1;
    g.save();
    g.beginPath(); g.rect(v.x, v.y, v.w, v.h); g.clip();
    if (opts.bg === false) { g.fillStyle = '#0b1220'; g.fillRect(v.x, v.y, v.w, v.h); }
    else if (opts.bg !== 'none') g.drawImage(studioBg(Math.round(v.w), Math.round(v.h), opts.bg || 'cool'), v.x, v.y, v.w, v.h);
    let k = Math.min(v.h / 640, v.w / 520);
    let ox = v.x + v.w / 2, oy = v.y + v.h * 0.86;
    if (zoom > 1) {
      const f = opts.focus || [0, 120];
      const k2 = k * zoom;
      ox = v.x + v.w / 2 - f[0] * k2; oy = v.y + v.h * 0.52 + f[1] * k2;
      k = k2;
    }
    const P = (x, y, z = 0) => [ox + x * k, oy - y * k + z * k * G.E];
    const t = fr.t;
    // الطاولة والظل
    tableTop(g, v, oy, k);
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.beginPath(); g.ellipse(ox, oy + G.base * k * 0.75, (G.R0 + 26) * k, (G.R0 + 26) * G.E * k * 1.1, 0, 0, TAU); g.fill();
    const rL = radiusAt(G.L);
    const ry = (r) => r * G.E * k;
    // الجدار الخلفي للكأس
    g.fillStyle = 'rgba(210,235,255,.05)';
    g.beginPath(); { const [ax, ay] = P(-G.R1, G.H); g.moveTo(ax, ay); } { const [bx, by] = P(-G.R0, 0); g.lineTo(bx, by); }
    g.ellipse(ox, oy, G.R0 * k, ry(G.R0), 0, Math.PI, 0, true); { const [cx, cy] = P(G.R1, G.H); g.lineTo(cx, cy); }
    g.ellipse(ox, oy - G.H * k, G.R1 * k, ry(G.R1), 0, 0, Math.PI, true); g.fill();
    // جسم الماء
    const waterPath = (y0, y1) => {
      const r0 = radiusAt(y0), r1 = radiusAt(y1);
      g.beginPath(); { const [ax, ay] = P(-r1, y1); g.moveTo(ax, ay); } { const [bx, by] = P(-r0, y0); g.lineTo(bx, by); }
      g.ellipse(ox, oy - y0 * k, r0 * k, ry(r0), 0, Math.PI, 0, true);
      { const [cx, cy] = P(r1, y1); g.lineTo(cx, cy); }
      g.ellipse(ox, oy - y1 * k, r1 * k, ry(r1), 0, 0, Math.PI, true); g.closePath();
    };
    waterPath(0, G.L);
    let gr = g.createLinearGradient(0, oy - G.L * k, 0, oy);
    gr.addColorStop(0, 'rgba(140,215,255,.20)'); gr.addColorStop(1, 'rgba(70,160,230,.32)');
    g.fillStyle = gr; g.fill();
    // انعكاسات ضوئية في القاع
    g.save(); waterPath(0, G.L); g.clip();
    g.strokeStyle = 'rgba(200,240,255,.10)'; g.lineWidth = Math.max(1, 2.2 * k);
    for (let i = 0; i < 7; i++) {
      const yy = 8 + i * 5, ph = t * 1.3 + i * 1.7;
      g.beginPath();
      for (let xx = -G.R0; xx <= G.R0; xx += 12) { const [px, py] = P(xx, yy + Math.sin(xx * 0.05 + ph) * 3, Math.cos(xx * 0.03 + ph) * 60); if (xx === -G.R0) g.moveTo(px, py); else g.lineTo(px, py); }
      g.stroke();
    }
    g.restore();
    // ترتيب الجزيئات حسب العمق
    const pa = fr.p, N = pa.length / FIELDS;
    const order = drawOrder(pa, N);
    // الموجات الملتوية حول البلورات الذائبة (شليرن)
    if (fr.shimmer > 0.02) {
      g.save(); waterPath(0, G.L); g.clip();
      g.strokeStyle = `rgba(235,250,255,${0.13 * fr.shimmer})`; g.lineWidth = Math.max(1, 1.3 * k);
      for (let i = 0; i < 5; i++) {
        const yy = G.L - 40 - i * 52 + Math.sin(t * 0.9 + i * 2.1) * 14, ph = t * 2 + i * 1.7;
        g.beginPath();
        for (let xx = -rL; xx <= rL; xx += 10) { const [px, py] = P(xx, yy + Math.sin(xx * 0.04 + ph) * 8 + Math.sin(xx * 0.11 - ph * 1.3) * 3); if (xx === -rL) g.moveTo(px, py); else g.lineTo(px, py); }
        g.stroke();
      }
      g.restore();
    }
    const drawP = (o) => {
      const kind = pa[o]; if (!kind) return;
      const x = pa[o + 1], y = pa[o + 2], z = pa[o + 3], s = pa[o + 4], rot = pa[o + 5];
      if (s <= 0.2) return;
      const [px, py] = P(x, y, z);
      const dsc = 1 + 0.12 * (z / G.R0);
      let d = 2 * s * k * dsc * (kind === K.salt || kind === K.sugar ? 1.9 : kind === K.sand ? 2.6 : kind === K.pebble ? 2.3 : kind === K.bubble ? 1.3 : 2.15);
      if (d < 0.6) return;
      const back = z < 0;
      g.globalAlpha = back ? 0.82 : 1;
      let spr;
      if (kind === K.salt) { spr = sprites.salt; g.globalAlpha *= clamp(0.45 + s / 9, 0.45, 1); }
      else if (kind === K.sugar) { spr = sprites.sugar; g.globalAlpha *= clamp(0.45 + s / 10, 0.45, 1); }
      else if (kind === K.sand) spr = sprites.sand[(o / FIELDS) % 8];
      else if (kind === K.oil) spr = sprites.oil;
      else if (kind === K.pebble) spr = sprites.pebble[(o / FIELDS) % 5];
      else spr = sprites.bubble;
      if (kind === K.oil || kind === K.bubble) g.drawImage(spr, px - d / 2, py - d / 2, d, d);
      else { g.save(); g.translate(px, py); g.rotate(rot); g.drawImage(spr, -d / 2, -d / 2, d, d); g.restore(); }
      // خيوط الذوبان تحت البلورة
      if ((kind === K.salt || kind === K.sugar) && y < G.L - 2 && fr.shimmer > 0.05 && s < 9.6) {
        g.globalAlpha = 0.3 * Math.min(1, fr.shimmer * 1.5) * (kind === K.sugar ? 1.3 : 1);
        g.strokeStyle = 'rgba(240,252,255,1)'; g.lineWidth = Math.max(0.8, s * k * 0.35);
        g.beginPath(); g.moveTo(px, py);
        const L2 = (16 + s * 5) * k, ph = t * 3 + o;
        g.bezierCurveTo(px + Math.sin(ph) * 6 * k, py + L2 * 0.35, px - Math.sin(ph * 0.7) * 8 * k, py + L2 * 0.7, px + Math.sin(ph * 1.3) * 5 * k, py + L2);
        g.stroke();
      }
    };
    for (const o of order.back) drawP(o);
    // سحابة الرمل الناعم
    if (fr.cloud > 0.01) {
      waterPath(0, G.L);
      const cg = g.createLinearGradient(0, oy - G.L * k, 0, oy);
      cg.addColorStop(0, `rgba(170,128,70,${0.25 * fr.cloud})`); cg.addColorStop(1, `rgba(140,98,48,${0.62 * fr.cloud})`);
      g.fillStyle = cg; g.fill();
    }
    for (const o of order.front) drawP(o);
    g.globalAlpha = 1;
    // طبقة الزيت
    if (fr.layer > 0.3) {
      const y0 = G.L - fr.layer;
      waterPath(y0, G.L);
      const og = g.createLinearGradient(0, oy - G.L * k, 0, oy - y0 * k + ry(rL));
      og.addColorStop(0, 'rgba(255,214,90,.92)'); og.addColorStop(1, 'rgba(226,150,20,.88)');
      g.fillStyle = og; g.fill();
      g.strokeStyle = 'rgba(255,240,180,.7)'; g.lineWidth = Math.max(1, 1.5 * k);
      g.beginPath(); g.ellipse(ox, oy - y0 * k, radiusAt(y0) * k, ry(radiusAt(y0)), 0, 0, Math.PI); g.stroke();
    }
    // سطح الماء
    g.beginPath(); g.ellipse(ox, oy - G.L * k, rL * k, ry(rL), 0, 0, TAU);
    g.fillStyle = fr.layer > 0.3 ? 'rgba(255,226,120,.35)' : 'rgba(225,245,255,.16)'; g.fill();
    g.strokeStyle = fr.layer > 0.3 ? 'rgba(255,236,170,.9)' : 'rgba(235,250,255,.75)'; g.lineWidth = Math.max(1, 1.8 * k); g.stroke();
    // رذاذ الارتطام
    if (opts.splashes) {
      for (const sp of opts.splashes) {
        const age = t - sp.t; if (age < 0 || age > 0.7) continue;
        const a = 1 - age / 0.7, rr = (10 + age * 90 * sp.big) * k;
        const [sx, sy] = P(sp.x, G.L, sp.z);
        g.strokeStyle = `rgba(255,255,255,${0.7 * a})`; g.lineWidth = Math.max(1, 2 * k * a);
        g.beginPath(); g.ellipse(sx, sy, rr, rr * 0.28, 0, 0, TAU); g.stroke();
        g.fillStyle = `rgba(230,248,255,${0.8 * a})`;
        for (let i = 0; i < 6; i++) { const ang = Math.PI * (0.15 + 0.7 * (i / 5)); const dd = age * 140 * k * sp.big; g.beginPath(); g.arc(sx + Math.cos(ang) * dd * (i % 2 ? 1 : -1) * 0.8, sy - Math.sin(ang) * dd + age * age * 300 * k, Math.max(0.8, 3 * k * a), 0, TAU); g.fill(); }
      }
    }
    // الأداة: ملعقة أو إبريق
    if (!opts.noTool) drawTool(g, fr, P, k);
    // الواجهة الأمامية للزجاج
    glassFront(g, P, ox, oy, k);
    g.restore();
  }

  function drawOrder(pa, N) {
    const back = [], front = [];
    for (let i = 0; i < N; i++) { const o = i * FIELDS; if (!pa[o]) continue; (pa[o + 3] < 0 ? back : front).push(o); }
    back.sort((a, b) => pa[a + 3] - pa[b + 3]); front.sort((a, b) => pa[a + 3] - pa[b + 3]);
    return { back, front };
  }

  function drawTool(g, fr, P, k) {
    const [kind, x, y, ang, stream] = fr.tool;
    if (!kind) return;
    if (kind === 1) { // ملعقة
      g.save();
      const [bx, by] = P(x, y);
      g.translate(bx, by); g.rotate(-ang);
      const hl = 520 * k;
      const hg = g.createLinearGradient(-6 * k, 0, 6 * k, 0); hg.addColorStop(0, '#8d97a3'); hg.addColorStop(0.5, '#f1f4f8'); hg.addColorStop(1, '#7a8591');
      g.strokeStyle = hg; g.lineCap = 'round'; g.lineWidth = 11 * k;
      g.beginPath(); g.moveTo(26 * k, -4 * k); g.lineTo(26 * k + hl * 0.5, -hl * 0.95); g.stroke();
      const bg = g.createLinearGradient(-30 * k, -10 * k, 30 * k, 10 * k); bg.addColorStop(0, '#dfe5ec'); bg.addColorStop(0.5, '#ffffff'); bg.addColorStop(1, '#8e99a6');
      g.fillStyle = bg; g.beginPath(); g.ellipse(0, 4 * k, 40 * k, 15 * k, 0, 0, Math.PI); g.lineTo(-40 * k, 4 * k); g.fill();
      g.strokeStyle = 'rgba(90,100,115,.8)'; g.lineWidth = 1.5 * k; g.beginPath(); g.ellipse(0, 4 * k, 40 * k, 15 * k, 0, 0, Math.PI); g.stroke();
      g.restore();
    } else { // إبريق زيت صغير
      g.save();
      const [bx, by] = P(x, y);
      g.translate(bx, by); g.rotate(-ang);
      const w = 70 * k, h = 90 * k;
      g.fillStyle = 'rgba(235,245,255,.25)'; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2.5 * k;
      g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(-w / 2 - 14 * k, -h / 2 - 6 * k); g.lineTo(-w / 2, -h / 2 + 10 * k); g.lineTo(-w / 2, h / 2); g.lineTo(w / 2, h / 2); g.lineTo(w / 2, -h / 2); g.closePath(); g.fill(); g.stroke();
      if (fr.t < 2.6) { g.fillStyle = 'rgba(245,180,30,.9)'; const lv = fr.t < 1.4 ? 0.62 : Math.max(0, 0.62 - (fr.t - 1.4) * 0.5); g.fillRect(-w / 2 + 3 * k, h / 2 - h * lv, w - 6 * k, h * lv - 3 * k); }
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 6 * k; g.beginPath(); g.arc(w / 2 + 10 * k, 0, 18 * k, -1.2, 1.2); g.stroke();
      g.restore();
      if (stream) { // خيط الزيت
        const [lx, ly] = P(x - 74, y - 20);
        const [sx, sy] = P(x - 70, G.L);
        g.strokeStyle = 'rgba(245,185,40,.92)'; g.lineWidth = 7 * k; g.lineCap = 'round';
        g.beginPath(); g.moveTo(lx, ly); g.quadraticCurveTo(lx - 4 * k, (ly + sy) / 2, sx, sy); g.stroke();
      }
    }
  }

  function glassFront(g, P, ox, oy, k) {
    const ry = (r) => r * G.E * k;
    // الجدران
    const [lx0, ly0] = P(-G.R0, 0), [lx1, ly1] = P(-G.R1, G.H), [rx0, ry0] = P(G.R0, 0), [rx1, ry1] = P(G.R1, G.H);
    const wg = g.createLinearGradient(lx0, 0, rx0, 0);
    wg.addColorStop(0, 'rgba(255,255,255,.42)'); wg.addColorStop(0.06, 'rgba(255,255,255,.08)'); wg.addColorStop(0.94, 'rgba(255,255,255,.06)'); wg.addColorStop(1, 'rgba(255,255,255,.36)');
    g.strokeStyle = 'rgba(235,248,255,.6)'; g.lineWidth = Math.max(1.2, 2.4 * k);
    g.beginPath(); g.moveTo(lx0, ly0); g.lineTo(lx1, ly1); g.moveTo(rx0, ry0); g.lineTo(rx1, ry1); g.stroke();
    // لمعات عمودية
    const strip = (x0, x1, a) => {
      const [ax, ay] = P(x0, 6), [bx] = P(x1, 6), [, cy] = P(x0, G.H - 6);
      const sg = g.createLinearGradient(0, cy, 0, ay); sg.addColorStop(0, `rgba(255,255,255,${a})`); sg.addColorStop(0.5, `rgba(255,255,255,${a * 0.5})`); sg.addColorStop(1, `rgba(255,255,255,${a * 0.9})`);
      g.fillStyle = sg; g.fillRect(ax, cy, bx - ax, ay - cy);
    };
    strip(-G.R0 * 0.78, -G.R0 * 0.66, 0.2); strip(-G.R0 * 0.6, -G.R0 * 0.57, 0.12); strip(G.R0 * 0.74, G.R0 * 0.8, 0.12);
    // الحافة العلوية
    g.strokeStyle = 'rgba(240,250,255,.85)'; g.lineWidth = Math.max(1.2, 2.6 * k);
    g.beginPath(); g.ellipse(ox, oy - G.H * k, G.R1 * k, ry(G.R1), 0, 0, Math.PI); g.stroke();
    g.strokeStyle = 'rgba(240,250,255,.45)';
    g.beginPath(); g.ellipse(ox, oy - G.H * k, G.R1 * k, ry(G.R1), 0, Math.PI, TAU); g.stroke();
    // القاعدة السميكة
    const bt = oy + G.base * k * 0.6;
    g.fillStyle = 'rgba(200,230,255,.16)';
    g.beginPath(); g.ellipse(ox, oy, G.R0 * k, ry(G.R0), 0, 0, Math.PI); g.lineTo(ox - (G.R0 + 4) * k, bt);
    g.ellipse(ox, bt, (G.R0 + 4) * k, ry(G.R0 + 4), 0, Math.PI, 0, true); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(235,248,255,.55)'; g.lineWidth = Math.max(1, 1.8 * k);
    g.beginPath(); g.ellipse(ox, bt, (G.R0 + 4) * k, ry(G.R0 + 4), 0, 0, Math.PI); g.stroke();
    g.strokeStyle = 'rgba(235,248,255,.35)';
    g.beginPath(); g.ellipse(ox, oy, G.R0 * k, ry(G.R0), 0, 0, Math.PI); g.stroke();
  }

  // تحويل نقطة من الشاشة إلى إحداثيات الكأس (لسحب الملعقة)
  function screenToGlassX(px, v, zoom = 1) {
    const k = Math.min(v.h / 640, v.w / 520) * zoom;
    return (px - (v.x + v.w / 2)) / k;
  }
  // تحديد منطقة الضغط داخل الكأس: أعلى، وسط، قاع، خارج
  function regionAt(px, py, v) {
    const k = Math.min(v.h / 640, v.w / 520);
    const ox = v.x + v.w / 2, oy = v.y + v.h * 0.86;
    const x = (px - ox) / k, y = (oy - py) / k;
    if (Math.abs(x) > G.R1 + 20 || y < -40 || y > G.H + 30) return 'out';
    if (y > G.L + 20) return 'air';
    if (y > G.L - 55) return 'top';
    if (y < 70) return 'bottom';
    return 'middle';
  }
  // مركز المادة الظاهرة (لعدسة التقريب)
  function focusOf(fr, kind) {
    const pa = fr.p; let sx = 0, sy = 0, n = 0;
    for (let o = 0; o < pa.length; o += FIELDS) { if (pa[o] && pa[o] !== K.bubble && pa[o + 4] > 0.5 && pa[o + 2] < G.L + 40) { sx += pa[o + 1]; sy += pa[o + 2]; n++; } }
    if (!n) return [0, kind === 'oil' ? G.L - 10 : 120];
    return [clamp(sx / n, -100, 100), clamp(sy / n, 40, G.L)];
  }

  P2.Sim = Sim; P2.sim = { G, K, MAT, FPS, draw, frameAt, duration, scriptedTake, screenToGlassX, regionAt, focusOf, rng, ease, clamp, lerp, studioBg, buildSprites };
})(window.P2);
