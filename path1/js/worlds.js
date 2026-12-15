// العوالم المجهرية: بلورات الملح، بحر الماء، صخور الرمل، بحيرة الزيت، بلورات السكر، وادي الأحجام، حجرة العينات
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TAU, rnd, pickOne, std, canvasTex, fbm, rockGeo, glow, sparkTex, makeLabel } from './gfx.js';

// ---------- السماء: قبة متدرجة وأضواء المطبخ البعيدة الضبابية ----------
function sky(top, mid, bottom) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { cTop: { value: new THREE.Color(top) }, cMid: { value: new THREE.Color(mid) }, cBot: { value: new THREE.Color(bottom) }, dim: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 cTop,cMid,cBot; uniform float dim; varying vec3 vP; void main(){ float h=vP.y; vec3 c = h>0. ? mix(cMid,cTop,pow(h,.7)) : mix(cMid,cBot,pow(-h,.5)); c=mix(c,vec3(.03,.06,.11),dim*.88); gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}',
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(160, 40, 20), m); s.renderOrder = -10; s.userData.isSky = true; return s;
}
let bokehT = null;
function bokeh(n, colors, minY = 0.05) {
  if (!bokehT) bokehT = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 30, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.8, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.fill(); });
  const g = new THREE.Group(); g.userData.isBokeh = true;
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bokehT, color: pickOne(colors), transparent: true, opacity: rnd(0.18, 0.5), depthWrite: false, fog: false }));
    const a = Math.random() * TAU, el = rnd(minY, 0.85), R = 130;
    s.position.set(Math.cos(a) * Math.cos(el) * R, Math.sin(el) * R, Math.sin(a) * Math.cos(el) * R); s.scale.setScalar(rnd(8, 26));
    g.add(s);
  }
  return g;
}

// تدرّج عمودي للأشعة: يتلاشى عند الطرفين حتى لا تظهر حواف الأسطوانة
let beamT = null;
function beamTex() {
  if (!beamT) beamT = canvasTex(8, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#000'); gr.addColorStop(0.25, '#fff'); gr.addColorStop(0.55, '#bbb'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  return beamT;
}
// خطوط ضوئية متموجة (شبكة خلايا) قابلة للتكرار
let causT = null;
export function causticTex() {
  if (causT) return causT;
  const N = 256, P = 34, pts = Array.from({ length: P }, () => [Math.random() * N, Math.random() * N]);
  causT = canvasTex(N, N, (g) => {
    const img = g.createImageData(N, N), d = img.data;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let f1 = 1e9, f2 = 1e9;
      for (const [px, py] of pts) { let dx = Math.abs(x - px), dy = Math.abs(y - py); if (dx > N / 2) dx = N - dx; if (dy > N / 2) dy = N - dy; const dd = dx * dx + dy * dy; if (dd < f1) { f2 = f1; f1 = dd; } else if (dd < f2) f2 = dd; }
      const e = Math.sqrt(f2) - Math.sqrt(f1), v = Math.max(0, 1 - e / 7) ** 2.2 * 255, i = (y * N + x) * 4;
      d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }, false);
  causT.wrapS = causT.wrapT = THREE.RepeatWrapping;
  return causT;
}

// ---------- سطح سائل متموّج ----------
export class Liquid {
  constructor({ size = 110, seg = 72, color = '#52b6ea', opacity = 0.55, amp = 0.12, speed = 1, rough = 0.06, emissive = '#000000', ei = 0 } = {}) {
    const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2);
    this.base = geo.attributes.position.array.slice();
    this.mat = new THREE.MeshPhysicalMaterial({ color, transparent: true, opacity, roughness: rough, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.3, emissive, emissiveIntensity: ei, side: THREE.DoubleSide, depthWrite: false });
    this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.renderOrder = 5; this.mesh.receiveShadow = true;
    this.amp = amp; this.speed = speed; this.level = 0; this.calm = 1;
  }
  heightAt(x, z, t) { const s = this.speed, a = this.amp * this.calm; return this.level + a * (Math.sin(x * 0.45 + t * 1.3 * s) * 0.6 + Math.sin(z * 0.38 - t * 1.1 * s) * 0.5 + Math.sin((x + z) * 0.9 + t * 2.1 * s) * 0.25); }
  update(t) {
    const p = this.mesh.geometry.attributes.position, b = this.base;
    for (let i = 0; i < p.count; i++) p.array[i * 3 + 1] = this.heightAt(b[i * 3], b[i * 3 + 2], t);
    p.needsUpdate = true; this.mesh.geometry.computeVertexNormals();
  }
}

// ---------- أرض قاعدية بنسيج ----------
function groundPlane(color, spec = {}) {
  const tex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${spec.dark ? '60,40,20' : '255,255,255'},${rnd(0.04, 0.16)})`; const s = rnd(2, 9); g.fillRect(rnd(0, w), rnd(0, h), s, s); }
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${rnd(0.03, 0.08)})`; const s = rnd(2, 7); g.fillRect(rnd(0, w), rnd(0, h), s, s); }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(14, 14);
  const m = new THREE.Mesh(new THREE.CircleGeometry(120, 64), std('#ffffff', { map: tex, roughness: spec.rough ?? 0.8 }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
}

// ---------- كومة حبيبات (مثيلات متعددة) ----------
function scatter({ geo, mat, n, rMin = 0, rMax = 28, size = [0.5, 0.8], hAt, colors, sink = 0.25, tumble = true }) {
  const im = new THREE.InstancedMesh(geo, mat, n), d = new THREE.Object3D(), col = new THREE.Color(), data = [];
  for (let i = 0; i < n; i++) {
    const r = Math.sqrt(rnd(rMin * rMin, rMax * rMax)), a = Math.random() * TAU, s = rnd(size[0], size[1]);
    const x = Math.cos(a) * r, z = Math.sin(a) * r, y = hAt(x, z) + s * (0.5 - sink) + rnd(-0.1, 0.25) * s;
    d.position.set(x, y, z); d.rotation.set(tumble ? rnd(0, TAU) : rnd(-0.3, 0.3), rnd(0, TAU), tumble ? rnd(0, TAU) : rnd(-0.3, 0.3)); d.scale.setScalar(s); d.updateMatrix();
    im.setMatrixAt(i, d.matrix); data.push({ p: d.position.clone(), q: d.quaternion.clone(), s, r });
    if (colors) { col.set(pickOne(colors)); im.setColorAt(i, col); }
  }
  im.castShadow = true; im.receiveShadow = true; im.userData.data = data;
  return im;
}
// تقليص الحبيبات (للذوبان) مع ترتيب زمني حسب البعد
export function shrinkInstances(im, k, order = 'r') {
  const d = new THREE.Object3D(), data = im.userData.data;
  data.forEach((it, i) => {
    const local = Math.min(1, Math.max(0, k * 1.6 - (order === 'r' ? it.r / 40 : it.p.y / 6) * 0.6));
    const s = it.s * (1 - local);
    d.position.copy(it.p); d.position.y -= local * it.s * 0.3; d.quaternion.copy(it.q); d.scale.setScalar(Math.max(0.0001, s)); d.updateMatrix(); im.setMatrixAt(i, d.matrix);
  });
  im.instanceMatrix.needsUpdate = true;
}

const crystalMat = (color = '#e9f1f8') => new THREE.MeshPhysicalMaterial({ color, roughness: 0.22, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.8, specularIntensity: 0.9 });
const glassyMat = (color = '#ffffff', att = '#e6f3ff') => new THREE.MeshPhysicalMaterial({ color, transmission: 1, thickness: 1.2, roughness: 0.05, ior: 1.54, clearcoat: 1, envMapIntensity: 1.6, attenuationColor: new THREE.Color(att), attenuationDistance: 4, specularIntensity: 1 });

function sparkleField(n, R, hAt, lift = 0.6) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    const r = R * Math.sqrt(Math.random()), a = Math.random() * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r;
    s.position.set(x, hAt(x, z) + lift + rnd(0, 0.4), z); s.userData = { ph: rnd(0, TAU), sp: rnd(1.5, 4) }; s.scale.setScalar(0.01); g.add(s);
  }
  g.userData.tick = t => g.children.forEach(s => { const k = Math.max(0, Math.sin(t * s.userData.sp + s.userData.ph)); s.scale.setScalar(0.9 * k ** 4 + 0.001); });
  return g;
}

// أرضية زجاجية بعيدة مع ظلال ضوئية متموجة (قاع الكأس أو الوعاء)
function causticFloor(y, tint = '#bfe6ff', R = 80) {
  const tex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = tint; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(0,0,0,${rnd(0.02, 0.06)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(2, 6), rnd(2, 6)); } });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(8, 8);
  const caus = causticTex().clone(); caus.needsUpdate = true; caus.repeat.set(7, 7);
  const m = new THREE.Mesh(new THREE.CircleGeometry(R, 64), new THREE.MeshStandardMaterial({ color: '#ffffff', map: tex, roughness: 0.5, emissive: '#fff6dc', emissiveMap: caus, emissiveIntensity: 0.6 }));
  m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true;
  m.userData.tick = t => { caus.offset.set(Math.sin(t * 0.13) * 0.2, t * 0.02); };
  return m;
}

// قاع الكأس الزجاجي: نرى من خلاله خشب الطاولة مكبّرًا، مع خطوط ضوئية متموجة
function tableFloor(y, R = 80) {
  const tex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#c99260'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(${100 + Math.random() * 40},${60 + Math.random() * 20},25,${0.12 + Math.random() * 0.16})`; g.lineWidth = rnd(2, 6); g.beginPath(); const yy = Math.random() * h; g.moveTo(0, yy); g.bezierCurveTo(w * 0.3, yy + rnd(-14, 14), w * 0.7, yy + rnd(-14, 14), w, yy + rnd(-8, 8)); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(250, 0, 5, h);
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 3);
  const caus = causticTex().clone(); caus.needsUpdate = true;
  caus.repeat.set(8, 8);
  const m = new THREE.Mesh(new THREE.CircleGeometry(R, 64), new THREE.MeshStandardMaterial({ color: '#ffffff', map: tex, roughness: 0.5, emissive: '#cfefff', emissiveMap: caus, emissiveIntensity: 0.55 }));
  m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true;
  m.userData.tick = t => { caus.offset.set(Math.sin(t * 0.13) * 0.2, t * 0.02); };
  return m;
}

function hAtMound(amp = 1.6, spread = 380, rough = 1.0, seed = 0) {
  return (x, z) => amp * Math.exp(-(x * x + z * z) / spread) + (fbm(x * 0.12 + seed, seed, z * 0.12) - 0.5) * rough - 0.2 * Math.min(1, (x * x + z * z) / 900);
}

// ======================================================================
export function buildWorld(kind) {
  const g = new THREE.Group(); g.name = 'world-' + kind;
  const W = { kind, group: g, ticks: [], solid: false, liquid: null, spawn: new THREE.Vector3(0, 0, 0), heroes: [], fields: [], extra: {} };
  const tick = f => W.ticks.push(f);

  if (kind === 'salt') {
    // داخل علبة الملح: غطاء معدني مثقوب في السماء وأشعة ذهبية تنزل من الثقوب على جبال من المكعبات
    W.env = { fog: ['#9fc0d8', 22, 95], hemi: ['#e4f2ff', '#3f5f7c', 0.95], sun: ['#fff0d2', 3.0], bg: '#9fc0d8' };
    g.add(sky('#29506f', '#8db7d4', '#d7e9f4'));
    g.add(bokeh(18, ['#fff1c9', '#ffffff', '#d9ecff'], 0.15));
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(70, 70, 2, 64), std('#6f7c86', { metalness: 0.85, roughness: 0.32 })); lid.position.y = 46; g.add(lid);
    const holes = [[0, 0], ...Array.from({ length: 6 }, (_, i) => [Math.cos(i * TAU / 6) * 16, Math.sin(i * TAU / 6) * 16]), ...Array.from({ length: 9 }, (_, i) => [Math.cos(i * TAU / 9 + 0.3) * 32, Math.sin(i * TAU / 9 + 0.3) * 32])];
    holes.forEach(([x, z]) => {
      const h = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32), new THREE.MeshBasicMaterial({ color: '#fff8dc', fog: false })); h.rotation.x = Math.PI / 2; h.position.set(x, 44.9, z); g.add(h);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 6, 40, 24, 1, true), new THREE.MeshBasicMaterial({ map: beamTex(), color: '#ffe7a6', transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      beam.position.set(x * 0.95, 25, z * 0.95); beam.rotation.set(z * 0.003, 0, -x * 0.003); g.add(beam);
    });
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(78, 78, 90, 64, 1, true), new THREE.MeshPhysicalMaterial({ color: '#cfe6f6', transparent: true, opacity: 0.16, roughness: 0.05, side: THREE.BackSide, depthWrite: false, fog: false })); wall.position.y = 10; g.add(wall);
    const hAt = hAtMound(1.2, 900, 1.2, 2); W.groundAt = hAt;
    const base = groundPlane('#c4d6e3'); base.position.y = -0.35; g.add(base);
    const near = scatter({ geo: new RoundedBoxGeometry(1, 1, 1, 2, 0.05), mat: crystalMat(), n: 280, rMin: 7, rMax: 20, size: [1.4, 2.6], hAt, colors: ['#ffffff', '#eef5fb', '#dfeaf4', '#f7fbff'] });
    const far = scatter({ geo: new THREE.BoxGeometry(1, 1, 1), mat: crystalMat(), n: 900, rMin: 18, rMax: 58, size: [1.8, 3.4], hAt, colors: ['#ffffff', '#e9f1f8', '#dbe6f0'] });
    const bits = scatter({ geo: new RoundedBoxGeometry(1, 1, 1, 1, 0.08), mat: crystalMat(), n: 160, rMin: 1.6, rMax: 7.5, size: [0.22, 0.5], hAt, colors: ['#ffffff', '#e6eff7'], sink: 0.3 });
    g.add(near, far, bits); W.fields.push(near, far, bits);
    [[2.6, -3.0, 2.2], [-3.6, -3.4, 1.8], [-0.4, -6.2, 2.6]].forEach(([x, z, sc]) => {
      const c = new THREE.Mesh(new RoundedBoxGeometry(1, 1, 1, 3, 0.04), glassyMat()); c.position.set(x, hAt(x, z) + sc * 0.38, z); c.rotation.set(rnd(-0.3, 0.3), rnd(0, TAU), rnd(-0.3, 0.3)); c.scale.setScalar(sc); c.castShadow = true; g.add(c); W.heroes.push(c);
    });
    W.solid = true; W.spawn.set(0, hAt(0, 0) + 0.62, 0.6);
    W.dissolves = true;
  }

  else if (kind === 'sugar') {
    // داخل وعاء السكر: حافة خزفية وردية وملعقة شاي عملاقة في السماء، وبلورات طويلة لامعة
    W.env = { fog: ['#f4c9c6', 24, 100], hemi: ['#fff1ec', '#a2606f', 0.95], sun: ['#fff0dc', 3.0], bg: '#f4c9c6' };
    g.add(sky('#d9708a', '#f7c4bd', '#fde9e0'));
    g.add(bokeh(22, ['#ffe9c2', '#fff6e0', '#ffd0dc', '#e7f3ff']));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(62, 5, 20, 90), std('#f39ab2', { roughness: 0.25 })); rim.rotation.x = Math.PI / 2; rim.position.y = 26; g.add(rim);
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(64, 48, 24, 0, TAU, Math.PI / 2.6, Math.PI / 2), std('#fbd3df', { roughness: 0.3, side: THREE.BackSide })); bowl.position.y = 26; g.add(bowl);
    const spoon = new THREE.Group();
    const bowlS = new THREE.Mesh(new THREE.SphereGeometry(9, 32, 16), std('#d9dde1', { metalness: 0.9, roughness: 0.18 })); bowlS.scale.set(1, 0.25, 1.45); spoon.add(bowlS);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.7, 40), bowlS.material); handle.position.z = 30; spoon.add(handle);
    spoon.position.set(-16, 34, -30); spoon.rotation.set(0.25, 0.6, 0.15); g.add(spoon); W.extra.spoon = spoon;
    const hAt = hAtMound(1.1, 900, 1.1, 5); W.groundAt = hAt;
    const base = groundPlane('#eadfe0'); base.position.y = -0.4; g.add(base);
    const prism = new THREE.CylinderGeometry(0.42, 0.42, 1.25, 6, 1); prism.rotateZ(Math.PI / 2);
    const near = scatter({ geo: prism, mat: crystalMat('#f3f0f2'), n: 240, rMin: 7.5, rMax: 20, size: [2.2, 3.4], hAt, colors: ['#ffffff', '#f5f3f6', '#fff3ef'] });
    const far = scatter({ geo: prism, mat: crystalMat('#f3f0f2'), n: 800, rMin: 18, rMax: 58, size: [2.6, 4.0], hAt, colors: ['#ffffff', '#f0eef3', '#ffeeea'] });
    const bits = scatter({ geo: prism, mat: crystalMat('#f3f0f2'), n: 120, rMin: 1.8, rMax: 8, size: [0.3, 0.6], hAt, colors: ['#ffffff', '#f3eef0'], sink: 0.3 });
    g.add(near, far, bits); W.fields.push(near, far, bits);
    const sp = sparkleField(70, 18, hAt, 1.8); g.add(sp); tick(sp.userData.tick);
    [[2.8, -3.2, 2.4], [-3.8, -2.8, 2.1], [0.2, -6.4, 2.8]].forEach(([x, z, sc]) => {
      const c = new THREE.Mesh(prism, glassyMat('#ffffff', '#fff2ea')); c.position.set(x, hAt(x, z) + sc * 0.3, z); c.rotation.set(rnd(-0.25, 0.25), rnd(0, TAU), rnd(-0.25, 0.25)); c.scale.setScalar(sc); c.castShadow = true; g.add(c); W.heroes.push(c);
    });
    W.solid = true; W.spawn.set(0, hAt(0, 0) + 0.62, 0.6); W.dissolves = true;
  }

  else if (kind === 'sand') {
    // في صحن الرمل: صخور خشنة ضخمة مختلفة الألوان تحت شمس ذهبية
    W.env = { fog: ['#efc994', 24, 100], hemi: ['#fff0d8', '#6e4a28', 0.9], sun: ['#ffe2b0', 3.2], bg: '#efc994' };
    g.add(sky('#d98a3f', '#f6d39c', '#f7e6c9'));
    g.add(bokeh(18, ['#ffe2b0', '#fff2d6', '#ffd3a0'], 0.2));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(64, 4, 20, 90), std('#2f6f8f', { roughness: 0.3 })); rim.rotation.x = Math.PI / 2; rim.position.y = 20; g.add(rim);
    const hAt = hAtMound(1.0, 900, 1.3, 9); W.groundAt = hAt;
    const base = groundPlane('#c39a62', { dark: true }); base.position.y = -0.35; g.add(base);
    const cols = ['#d9a95f', '#c58a46', '#e8c48a', '#a8743f', '#9d9690', '#e6d2ad', '#8a6440', '#cf9a5e', '#b7b0a6'];
    for (let v = 0; v < 4; v++) {
      const geo = rockGeo(v + 1, 2, 0.36, [1, rnd(0.7, 0.85), rnd(0.85, 1)]);
      const n = scatter({ geo, mat: std('#ffffff', { roughness: 0.95, flatShading: v % 2 === 0 }), n: 75, rMin: 7, rMax: 20, size: [1.4, 2.5], hAt, colors: cols, sink: 0.3 });
      const d = scatter({ geo, mat: std('#ffffff', { roughness: 0.95, flatShading: true }), n: 45, rMin: 1.6, rMax: 7.5, size: [0.22, 0.5], hAt, colors: cols, sink: 0.3 });
      g.add(d); W.fields.push(d);
      const f = scatter({ geo, mat: std('#ffffff', { roughness: 0.95 }), n: 230, rMin: 18, rMax: 58, size: [1.6, 3.0], hAt, colors: cols, sink: 0.3 });
      g.add(n, f); W.fields.push(n, f);
    }
    const quartz = scatter({ geo: rockGeo(9, 1, 0.25), mat: new THREE.MeshPhysicalMaterial({ color: '#f3eee4', roughness: 0.2, transparent: true, opacity: 0.85, clearcoat: 1 }), n: 22, rMin: 7, rMax: 18, size: [1.1, 1.7], hAt });
    g.add(quartz); W.fields.push(quartz);
    W.heroRock = new THREE.Mesh(rockGeo(4, 3, 0.36), std('#c99a5e', { roughness: 0.95 })); W.heroRock.position.set(2.6, hAt(2.6, -2.6) + 0.75, -2.6); W.heroRock.scale.setScalar(1.35); W.heroRock.castShadow = W.heroRock.receiveShadow = true; g.add(W.heroRock);
    W.solid = true; W.spawn.set(0, hAt(0, 0) + 0.62, 0.6);
  }

  else if (kind === 'water') {
    // داخل كأس الماء: بحر صافٍ نرى قاعه، وتحت القاع الزجاجي خشب الطاولة
    W.env = { fog: ['#bfe3f6', 30, 120], hemi: ['#f0faff', '#3f86b0', 1.0], sun: ['#fff6e6', 2.6], bg: '#bfe3f6' };
    g.add(sky('#2d86c6', '#a6daf4', '#eaf8ff'));
    g.add(bokeh(20, ['#fff3d6', '#ffffff', '#ffe0b8'], 0.3));
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(70, 70, 120, 72, 1, true), new THREE.MeshPhysicalMaterial({ color: '#d8efff', transparent: true, opacity: 0.2, roughness: 0.02, side: THREE.BackSide, depthWrite: false, fog: false })); wall.position.y = 20; g.add(wall);
    const floor = tableFloor(-9); g.add(floor); tick(floor.userData.tick);
    const liq = new Liquid({ color: '#2a9bd9', opacity: 0.46, amp: 0.16 }); g.add(liq.mesh); W.liquid = liq;
    // فقاعات صغيرة تحت السطح
    const bub = new THREE.Group();
    for (let i = 0; i < 46; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(rnd(0.06, 0.2), 10, 8), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, roughness: 0, clearcoat: 1, depthWrite: false })); b.position.set(rnd(-12, 12), rnd(-8, -0.6), rnd(-12, 6)); b.userData.v = rnd(0.2, 0.6); bub.add(b); }
    g.add(bub); tick((t, dt) => bub.children.forEach(b => { b.position.y += b.userData.v * dt; if (b.position.y > -0.4) b.position.y = -8.5; }));
    W.spawn.set(0, 0, 0.6);
  }

  else if (kind === 'oil') {
    // في وعاء الزيت: بحيرة ذهبية لزجة بطيئة الأمواج
    W.env = { fog: ['#e2ad4e', 26, 110], hemi: ['#fff0cc', '#6b440c', 0.9], sun: ['#fff0cc', 3.0], bg: '#e2ad4e' };
    g.add(sky('#7a4a0e', '#e7b456', '#fff0c8'));
    g.add(bokeh(20, ['#ffe7b0', '#fff4da', '#ffd08a'], 0.2));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(66, 4, 20, 90), std('#f7f2e8', { roughness: 0.25 })); rim.rotation.x = Math.PI / 2; rim.position.y = 16; g.add(rim);
    const floor = causticFloor(-12, '#b98d45'); floor.material.emissiveIntensity = 0.25; g.add(floor); tick(floor.userData.tick);
    const liq = new Liquid({ color: '#d99a00', opacity: 0.8, amp: 0.2, speed: 0.22, rough: 0.03, emissive: '#5a3300', ei: 0.3 }); g.add(liq.mesh); W.liquid = liq;
    W.spawn.set(0, 0, 0.6); W.viscous = true;
  }

  else if (kind === 'sizes') {
    // وادي الأحجام: سهل الدقيق الناعم، ثم صخور الرمل، ثم جبال الحصى
    W.env = { fog: ['#efe4d4', 22, 110], hemi: ['#fff6ea', '#a08a6e', 1.1], sun: ['#fff1dc', 2.5] };
    g.add(sky('#fff9f0', '#efe2cf', '#c8b499'));
    g.add(bokeh(24, ['#ffe7c2', '#fff6e2', '#e6f2ff']));
    const hAt = (x, z) => (fbm(x * 0.1, 1, z * 0.1) - 0.5) * 0.6; W.groundAt = hAt;
    const base = groundPlane('#d7c3a4', { dark: true }); base.position.y = -0.3; g.add(base);
    // الدقيق: أرض بيضاء ناعمة وغبار دقيق جدًا
    const flourG = new THREE.Mesh(new THREE.CircleGeometry(11, 48), std('#fbf8f1', { roughness: 1 })); flourG.rotation.x = -Math.PI / 2; flourG.position.set(-14, -0.05, 0); flourG.receiveShadow = true; g.add(flourG);
    const flourBits = scatter({ geo: new THREE.IcosahedronGeometry(1, 0), mat: std('#ffffff', { roughness: 1 }), n: 5000, rMin: 0, rMax: 10, size: [0.07, 0.16], hAt: () => 0, colors: ['#ffffff', '#f6f1e6', '#efe8da'], sink: 0.2 });
    flourBits.position.x = -14; flourBits.castShadow = false; g.add(flourBits);
    const air = new THREE.BufferGeometry(), ap = [];
    for (let i = 0; i < 700; i++) ap.push(-14 + rnd(-8, 8), rnd(0.1, 2.5), rnd(-7, 7));
    air.setAttribute('position', new THREE.Float32BufferAttribute(ap, 3));
    const airP = new THREE.Points(air, new THREE.PointsMaterial({ color: '#ffffff', size: 0.05, transparent: true, opacity: 0.8, depthWrite: false })); g.add(airP);
    tick(t => { airP.rotation.y = t * 0.03; });
    // الرمل في الوسط
    const cols = ['#d9b47c', '#c79858', '#e6c897', '#b98a55', '#a59d93'];
    const sandField = scatter({ geo: rockGeo(3, 2, 0.34), mat: std('#ffffff', { roughness: 0.93 }), n: 70, rMin: 0, rMax: 7, size: [1.2, 2.0], hAt: (x, z) => hAt(x, z) - 0.05, colors: cols, sink: 0.35 });
    sandField.position.x = 2; g.add(sandField);
    // حبة رمل مرجعية أمام الحقل (قطرها نحو ثلاثة أطوال مركبة) وحصاة مرجعية (نحو خمسة عشر طولًا)
    const heroSand = new THREE.Mesh(rockGeo(31, 3, 0.2, [1, 0.8, 0.9]), std('#d4a564', { roughness: 0.92 })); heroSand.scale.setScalar(1.5); heroSand.position.set(2.6, 1.0, 5.2); heroSand.castShadow = heroSand.receiveShadow = true; g.add(heroSand);
    W.ref = { sand: { c: heroSand.position.clone(), r: 1.5 } };
    // جبال الحصى
    const gcols = ['#8d8a86', '#a39b8f', '#6f6b66', '#b4a58e', '#7f7569'];
    [[23, -3, 7.5], [31, 8, 10], [29, -13, 8.5], [39, -2, 11], [21, 9, 5], [21, -12, 5.5]].forEach(([x, z, s], i) => {
      const r = new THREE.Mesh(rockGeo(20 + i, 3, 0.3, [1, 0.75, 0.95]), std(gcols[i % gcols.length], { roughness: 0.9 })); r.position.set(x, s * 0.55, z); r.scale.setScalar(s); r.castShadow = r.receiveShadow = true; g.add(r);
    });
    W.ref.gravel = { c: new THREE.Vector3(23, 0, -3), r: 7.5 };
    W.stops = { flour: new THREE.Vector3(-13, 0.62, 2.5), sand: new THREE.Vector3(0.2, 0.62, 8.4), gravel: new THREE.Vector3(14.5, 0.62, 6.5) };
    W.spawn.copy(W.stops.flour); W.solid = true;
  }

  else if (kind === 'bay') {
    // حجرة العينات داخل المركبة الأم: كبسولتان زجاجيتان للمقارنة
    W.env = { fog: ['#0c2f3b', 10, 40], hemi: ['#bff6ff', '#08222c', 0.9], sun: ['#e8fbff', 1.6] };
    const room = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 9, 48, 1, true), std('#123f4e', { roughness: 0.6, side: THREE.BackSide })); room.position.y = 3.5; g.add(room);
    const ceil = new THREE.Mesh(new THREE.CircleGeometry(11, 48), std('#0e3441', { roughness: 0.7 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = 8; g.add(ceil);
    const ftex = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#0f3a48'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(95,242,255,.25)'; c.lineWidth = 3; for (let i = 0; i <= w; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } });
    ftex.wrapS = ftex.wrapT = THREE.RepeatWrapping; ftex.repeat.set(4, 4);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(11, 48), std('#ffffff', { map: ftex, roughness: 0.5, metalness: 0.2 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
    [1.2, 5.6].forEach(y => { const r = new THREE.Mesh(new THREE.TorusGeometry(10.9, 0.06, 8, 80), new THREE.MeshBasicMaterial({ color: '#5ff2ff' })); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); });
    for (let i = 0; i < 12; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.5), new THREE.MeshBasicMaterial({ color: i % 3 ? '#2a7f93' : '#ffc531', transparent: true, opacity: 0.6 })); const a = i / 12 * TAU; p.position.set(Math.sin(a) * 10.8, 3.2, Math.cos(a) * 10.8); p.lookAt(0, 3.2, 0); g.add(p); }
    W.pods = [-1.7, 1.7].map(x => {
      const pod = new THREE.Group(); pod.position.set(x, 0, -1); g.add(pod);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.25, 0.8, 32), std('#e8eef2', { metalness: 0.4, roughness: 0.35 })); ped.position.y = 0.4; pod.add(ped);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.05, 8, 40), new THREE.MeshBasicMaterial({ color: '#5ff2ff' })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.82; pod.add(ring);
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 2.6, 40, 1, true), new THREE.MeshPhysicalMaterial({ color: '#d9f6ff', transparent: true, opacity: 0.2, roughness: 0.02, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide })); glass.position.y = 2.1; pod.add(glass);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.25, 32), ped.material); cap.position.y = 3.5; pod.add(cap);
      const lt = new THREE.PointLight('#bff6ff', 6, 5, 1.6); lt.position.set(0, 3, 0.6); pod.add(lt);
      const slot = new THREE.Group(); slot.position.y = 2.0; pod.add(slot);
      return { pod, slot };
    });
    tick((t, dt) => W.pods.forEach((p, i) => { p.slot.rotation.y += dt * 0.5; p.slot.position.y = 2.0 + Math.sin(t * 1.5 + i) * 0.08; }));
    W.spawn.set(0, 0, 3);
  }

  g.children.forEach(c => { if (c.userData.isSky) W.skyMat = c.material; if (c.userData.isBokeh) W.bokeh = c; });
  // سطح ماء احتياطي للعوالم الصلبة (يظهر عند سقوط القطرة العملاقة)
  if (W.solid && kind !== 'sizes') {
    const liq = new Liquid({ color: '#4fb0e6', opacity: 0.5, amp: 0.1 }); liq.level = -2; liq.mesh.visible = false; g.add(liq.mesh); W.flood = liq;
  }
  return W;
}

// عيّنة لحجرة المقارنة
export function specimen(kind) {
  const g = new THREE.Group();
  if (kind === 'salt') { const m = crystalMat('#f4f8fc'); m.emissive = new THREE.Color('#8fb3cc'); m.emissiveIntensity = 0.25; [[0, 0, 0, 0.62], [0.42, -0.34, 0.2, 0.34], [-0.4, -0.38, -0.1, 0.3]].forEach(([x, y, z, sc], i) => { const c = new THREE.Mesh(new RoundedBoxGeometry(1, 1, 1, 3, 0.05), m); c.position.set(x, y, z); c.scale.setScalar(sc); c.rotation.set(0.5 + i, 0.6 + i * 0.7, 0.2); g.add(c); }); }
  else if (kind === 'sugar') { const m = crystalMat('#f8f5f6'); m.emissive = new THREE.Color('#c79aa8'); m.emissiveIntensity = 0.22; const p = new THREE.CylinderGeometry(0.42, 0.42, 1.25, 6); [[0, 0, 0, 1.15, 1.2], [0.25, -0.55, 0.2, 0.6, -0.4]].forEach(([x, y, z, sc, rz]) => { const c = new THREE.Mesh(p, m); c.position.set(x, y, z); c.scale.setScalar(sc); c.rotation.set(0.3, 0.4, rz); g.add(c); }); }
  else if (kind === 'water' || kind === 'oil') {
    const col = kind === 'water' ? '#5ab8ec' : '#f2b100';
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.85, 40, 28), new THREE.MeshPhysicalMaterial({ color: col, transparent: true, opacity: kind === 'water' ? 0.55 : 0.9, roughness: 0.03, clearcoat: 1, emissive: kind === 'oil' ? '#5a3800' : '#000000', emissiveIntensity: 0.3, depthWrite: false }));
    g.add(m); g.userData.tick = t => { m.scale.set(1 + Math.sin(t * (kind === 'oil' ? 1.2 : 3)) * 0.05, 1 - Math.sin(t * (kind === 'oil' ? 1.2 : 3)) * 0.05, 1); };
  }
  else if (kind === 'sand') { const r = new THREE.Mesh(rockGeo(4, 3, 0.36), std('#c99a5e', { roughness: 0.95 })); r.scale.setScalar(0.8); g.add(r); }
  return g;
}

export { makeLabel };
