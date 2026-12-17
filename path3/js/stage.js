// لوحة المسرح: تضبط حجم العالم على حجم الشاشة، وتحوّل اللمس إلى إحداثيات العالم، وتدير حلقة الرسم
'use strict';
window.P3 = window.P3 || {};
(function (P3) {
  class Stage {
    constructor(canvas) {
      this.cv = canvas; this.ctx = canvas.getContext('2d'); this.scene = null; this.dpr = 1; this.s = 1; this.ox = 0; this.oy = 0;
      this.raf = 0; this.last = 0; this.pointers = new Map();
      const ro = new ResizeObserver(() => this.resize()); ro.observe(canvas.parentElement); this.resize();
      const pt = (e) => { const r = this.cv.getBoundingClientRect(); return { x: (e.clientX - r.left - this.ox) / this.s, y: (e.clientY - r.top - this.oy) / this.s, sx: e.clientX, sy: e.clientY, id: e.pointerId, type: e.pointerType }; };
      canvas.addEventListener('pointerdown', (e) => { if (!this.scene) return; e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch (er) { /* */ } const p = pt(e); this.pointers.set(e.pointerId, p); this.scene.down && this.scene.down(p); });
      canvas.addEventListener('pointermove', (e) => { if (!this.scene) return; const p = pt(e); if (this.pointers.has(e.pointerId)) { this.pointers.set(e.pointerId, p); p.drag = true; } this.scene.move && this.scene.move(p); });
      const up = (e) => { if (!this.scene) return; const p = pt(e); this.pointers.delete(e.pointerId); this.scene.up && this.scene.up(p); };
      canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
      canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    // يختار عرض العالم وارتفاعه بحيث يحوي «صندوق المحتوى» ويملأ الشاشة
    fit(cw, ch) {
      const r = this.cv.parentElement.getBoundingClientRect(); const a = Math.max(0.4, r.width / Math.max(1, r.height));
      if (a > cw / ch) return { W: Math.round(ch * a), H: ch }; return { W: cw, H: Math.round(cw / a) };
    }
    resize() {
      const r = this.cv.parentElement.getBoundingClientRect(); this.dpr = Math.min(2, window.devicePixelRatio || 1);
      this.cv.width = Math.max(2, Math.round(r.width * this.dpr)); this.cv.height = Math.max(2, Math.round(r.height * this.dpr));
      this.cv.style.width = r.width + 'px'; this.cv.style.height = r.height + 'px'; this.cw = r.width; this.ch = r.height; this.layout();
    }
    layout() {
      if (!this.scene) return; const W = this.scene.W, H = this.scene.H;
      this.s = Math.min(this.cw / W, this.ch / H); this.ox = (this.cw - W * this.s) / 2; this.oy = (this.ch - H * this.s) / 2;
    }
    set(scene) {
      if (this.scene && this.scene.dispose) this.scene.dispose();
      this.scene = scene; this.layout(); this.pointers.clear(); this.last = 0;
      if (!this.raf) this.raf = requestAnimationFrame((t) => this.tick(t));
    }
    stop() { if (this.scene && this.scene.dispose) this.scene.dispose(); this.scene = null; cancelAnimationFrame(this.raf); this.raf = 0; }
    tick(t) {
      this.raf = requestAnimationFrame((tt) => this.tick(tt));
      // بعض المتصفحات (وخاصة على الهواتف) تعطي إطارين بالزمن نفسه أو زمنًا أقدم: لا نحرّك المحاكاة بزمن صفري أو سالب
      let dt = this.last ? (t - this.last) / 1000 : 1 / 60; if (t > this.last) this.last = t;
      dt = dt > 0 ? Math.min(1 / 30, dt) : 0; const sc = this.scene; if (!sc) return;
      if (document.hidden) return;
      try {
        if (dt > 0.0005 && sc.update) sc.update(dt);
        const c = this.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = sc.letterbox || '#120e0a'; c.fillRect(0, 0, this.cv.width, this.cv.height);
        c.setTransform(this.s * this.dpr, 0, 0, this.s * this.dpr, this.ox * this.dpr, this.oy * this.dpr);
        c.save(); c.beginPath(); c.rect(0, 0, sc.W, sc.H); c.clip(); sc.draw(c, dt); c.restore();
      } catch (e) { console.error(e); }
    }
    // يحوّل نقطة من العالم إلى إحداثيات الشاشة (لوضع عناصر HTML فوق اللوحة)
    toScreen(x, y) { const r = this.cv.getBoundingClientRect(); return { x: r.left + this.ox + x * this.s, y: r.top + this.oy + y * this.s }; }
  }
  P3.Stage = Stage;
})(window.P3);
