// أدوات رسم مشتركة: مواد، نسيج من لوحة رسم، لافتات عربية، ضوضاء، جزيئات
import * as THREE from 'three';

export const TAU = Math.PI * 2;
export const rnd = (a, b) => a + Math.random() * (b - a);
export const pickOne = a => a[Math.floor(Math.random() * a.length)];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const easeIO = t => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const easeOut = t => 1 - (1 - t) ** 3;
export const easeIn = t => t * t * t;
export const backOut = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2; };
export const FONT = '"Baloo Bhaijaan 2", "Tajawal", "Segoe UI", sans-serif';
const AR = '٠١٢٣٤٥٦٧٨٩';
export const arNum = n => String(n).replace(/\d/g, d => AR[d]);

export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, ...o });
export function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
export function rr(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// ضوضاء قيمية ثلاثية الأبعاد بسيطة (لتشكيل الصخور والأرض)
function hash(x, y, z) { let h = x * 374761393 + y * 668265263 + z * 2147483647; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967295; }
const lerp = (a, b, t) => a + (b - a) * t, sm = t => t * t * (3 - 2 * t);
export function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = sm(x - xi), yf = sm(y - yi), zf = sm(z - zi);
  const c = (a, b, d) => hash(xi + a, yi + b, zi + d);
  return lerp(lerp(lerp(c(0, 0, 0), c(1, 0, 0), xf), lerp(c(0, 1, 0), c(1, 1, 0), xf), yf), lerp(lerp(c(0, 0, 1), c(1, 0, 1), xf), lerp(c(0, 1, 1), c(1, 1, 1), xf), yf), zf);
}
export const fbm = (x, y, z) => noise3(x, y, z) * 0.55 + noise3(x * 2.1, y * 2.1, z * 2.1) * 0.3 + noise3(x * 4.3, y * 4.3, z * 4.3) * 0.15;

// حبة صخرية غير منتظمة (حبات الرمل والحصى)
export function rockGeo(seed = 1, detail = 2, amt = 0.32, stretch = [1, 0.8, 0.9]) {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = fbm(v.x * 1.6 + seed * 7.1, v.y * 1.6 + seed * 3.3, v.z * 1.6 + seed * 5.7);
    v.multiplyScalar(1 + (n - 0.5) * amt * 2);
    v.set(v.x * stretch[0], v.y * stretch[1], v.z * stretch[2]);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// لافتة نصية عربية عائمة
export function makeLabel(text, { bg = '#0b3b4a', fg = '#ffffff', size = 0.5 } = {}) {
  const fs = 64, m = document.createElement('canvas').getContext('2d');
  m.font = `700 ${fs}px ${FONT}`;
  const w = Math.ceil(m.measureText(text).width) + 70, h = fs + 44;
  const tex = canvasTex(w, h, g => {
    g.fillStyle = 'rgba(0,0,0,.2)'; rr(g, 4, 8, w - 8, h - 10, (h - 10) / 2); g.fill();
    g.fillStyle = bg; rr(g, 2, 2, w - 6, h - 10, (h - 10) / 2); g.fill();
    g.font = `700 ${fs}px ${FONT}`; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = fg; g.fillText(text, w / 2, h / 2 + 2);
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sp.scale.set(size * w / h, size, 1); sp.renderOrder = 30;
  return sp;
}

// نسيج توهج دائري ناعم
let glowT = null;
export function glowTex() {
  if (!glowT) glowT = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  return glowT;
}
export function glow(color = '#ffffff', size = 1, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(size); return s;
}
let sparkT = null;
export function sparkTex() {
  if (!sparkT) sparkT = canvasTex(64, 64, c => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,250,220,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); c.fillStyle = '#fff'; c.fillRect(30, 4, 4, 56); c.fillRect(4, 30, 56, 4); });
  return sparkT;
}

// جزيئات عامة: نثار، غبار، فقاعات، رذاذ
export class Particles {
  constructor(scene, max = 600) {
    this.max = max; this.items = [];
    const geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 3); this.size = new Float32Array(max); this.alpha = new Float32Array(max);
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(this.size, 1));
    geo.setAttribute('alpha', new THREE.BufferAttribute(this.alpha, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: glowTex() }, scale: { value: 400 } },
      vertexShader: 'attribute float size; attribute float alpha; attribute vec3 color; varying vec3 vC; varying float vA; uniform float scale; void main(){ vC=color; vA=alpha; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=size*scale/-mv.z; gl_Position=projectionMatrix*mv; }',
      fragmentShader: 'uniform sampler2D map; varying vec3 vC; varying float vA; void main(){ vec4 t=texture2D(map,gl_PointCoord); float a=t.a*vA; if(a<.02) discard; gl_FragColor=vec4(vC,a); }',
      transparent: true, depthWrite: false,
    });
    this.points = new THREE.Points(geo, mat); this.points.frustumCulled = false; this.points.renderOrder = 10;
    scene.add(this.points);
  }
  emit(at, { n = 40, colors = ['#ffffff'], speed = 2, up = 1.5, life = 1.2, size = 0.12, grav = -4, spread = 1, drag = 0.9, box = null } = {}) {
    for (let i = 0; i < n; i++) {
      if (this.items.length >= this.max) this.items.shift();
      const a = Math.random() * TAU, s = speed * (0.3 + Math.random() * 0.7) * spread;
      const p = box ? new THREE.Vector3(at.x + rnd(-box[0], box[0]), at.y + rnd(-box[1], box[1]), at.z + rnd(-box[2], box[2])) : at.clone();
      this.items.push({ p, v: new THREE.Vector3(Math.cos(a) * s, up * (0.4 + Math.random() * 0.8), Math.sin(a) * s), c: new THREE.Color(pickOne(colors)), life, t: 0, size: size * rnd(0.6, 1.4), grav, drag });
    }
  }
  update(dt) {
    let k = 0;
    for (let i = this.items.length - 1; i >= 0; i--) { const it = this.items[i]; it.t += dt; if (it.t > it.life) this.items.splice(i, 1); }
    for (const it of this.items) {
      it.v.y += it.grav * dt; it.v.multiplyScalar(Math.pow(it.drag, dt * 10) ); it.p.addScaledVector(it.v, dt);
      const f = 1 - it.t / it.life;
      this.pos[k * 3] = it.p.x; this.pos[k * 3 + 1] = it.p.y; this.pos[k * 3 + 2] = it.p.z;
      this.col[k * 3] = it.c.r; this.col[k * 3 + 1] = it.c.g; this.col[k * 3 + 2] = it.c.b; this.alpha[k] = Math.min(1, f * 1.6);
      this.size[k] = it.size * (0.4 + 0.6 * f); k++;
    }
    for (let i = k; i < this.max; i++) this.size[i] = 0;
    const g = this.points.geometry; g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.size.needsUpdate = g.attributes.alpha.needsUpdate = true;
    g.setDrawRange(0, Math.max(1, k));
  }
  clear() { this.items.length = 0; }
}
