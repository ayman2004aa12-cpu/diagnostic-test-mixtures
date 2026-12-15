// المطبخ بالحجم الطبيعي: الطاولة والعوالم الخمسة قبل التقلّص وبعد العودة
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TAU, rnd, std, canvasTex, makeLabel, glow, FONT, arNum, rr } from './gfx.js';

const glassM = (op = 0.16) => new THREE.MeshPhysicalMaterial({ color: '#eaf6ff', roughness: 0.03, transparent: true, opacity: op, clearcoat: 1, envMapIntensity: 1.3, side: THREE.DoubleSide, depthWrite: false });
function lathe(pts, mat, seg = 56) { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg), mat); m.castShadow = m.receiveShadow = true; return m; }
function dish(color, R = 0.34) { return lathe([[0, 0], [R * 0.72, 0], [R * 0.92, 0.035], [R, 0.085], [R * 0.95, 0.09], [R * 0.85, 0.045], [R * 0.68, 0.022], [0, 0.022]], std(color, { roughness: 0.28, side: THREE.DoubleSide })); }
function pile(n, geom, mat, R, H, colors, y0 = 0.022, jit = 0.35) {
  const im = new THREE.InstancedMesh(geom, mat, n), d = new THREE.Object3D(), col = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const r = R * Math.sqrt(Math.random()), a = Math.random() * TAU, top = H * (1 - (r / R) ** 1.4);
    d.position.set(Math.cos(a) * r, y0 + top * Math.random() ** 0.3, Math.sin(a) * r); d.rotation.set(rnd(0, TAU), rnd(0, TAU), rnd(0, TAU)); d.scale.setScalar(1 + rnd(-jit, jit)); d.updateMatrix();
    im.setMatrixAt(i, d.matrix); if (colors) { col.set(colors[i % colors.length]); im.setColorAt(i, col); }
  }
  im.castShadow = im.receiveShadow = true; return im;
}

function item(kind) {
  const g = new THREE.Group(); let top = 0.3;
  if (kind === 'salt') {
    g.add(lathe([[0, 0], [0.13, 0], [0.135, 0.02], [0.135, 0.38], [0, 0.38]], glassM(0.22)));
    const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.122, 0.2, 40), std('#f7fafc', { roughness: 0.7 })); fill.position.y = 0.11; g.add(fill);
    g.add(Object.assign(pile(260, new THREE.BoxGeometry(0.012, 0.012, 0.012), std('#ffffff', { roughness: 0.4 }), 0.115, 0.03, ['#ffffff', '#eef4f9'], 0.21)));
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 40), std('#a9b3ba', { metalness: 0.85, roughness: 0.3 })); cap.position.y = 0.425; g.add(cap);
    const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.14, 32, 10, 0, TAU, 0, Math.PI / 2), cap.material); capTop.scale.y = 0.35; capTop.position.y = 0.47; g.add(capTop);
    for (let i = 0; i < 7; i++) { const h = new THREE.Mesh(new THREE.CircleGeometry(0.012, 12), std('#2b3236')); const a = i * TAU / 6, r = i ? 0.06 : 0; h.position.set(Math.cos(a) * r, 0.52, Math.sin(a) * r); h.rotation.x = -Math.PI / 2; g.add(h); }
    top = 0.56;
  } else if (kind === 'water') {
    g.add(lathe([[0, 0], [0.15, 0], [0.16, 0.01], [0.17, 0.42], [0.163, 0.42], [0.152, 0.015], [0, 0.015]], glassM(0.18)));
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.158, 0.149, 0.3, 48), new THREE.MeshStandardMaterial({ color: '#3aa6e8', transparent: true, opacity: 0.55, roughness: 0.05 })); w.position.y = 0.165; g.add(w);
    top = 0.44;
  } else if (kind === 'sand') {
    g.add(dish('#2f6f8f'));
    g.add(pile(2200, new THREE.IcosahedronGeometry(0.009, 0), std('#ffffff', { roughness: 0.95, flatShading: true }), 0.26, 0.12, ['#d9b37a', '#c79858', '#e8c993', '#b8894f', '#dcae6b']));
    top = 0.16;
  } else if (kind === 'oil') {
    g.add(lathe([[0, 0], [0.2, 0], [0.26, 0.04], [0.3, 0.13], [0.29, 0.135], [0.25, 0.05], [0.19, 0.016], [0, 0.016]], std('#f7f2e8', { roughness: 0.25, side: THREE.DoubleSide })));
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.21, 0.09, 48), new THREE.MeshStandardMaterial({ color: '#f2b100', roughness: 0.06, emissive: '#6a4200', emissiveIntensity: 0.3 })); l.position.y = 0.06; g.add(l);
    top = 0.16;
  } else if (kind === 'sugar') {
    g.add(lathe([[0, 0], [0.16, 0], [0.24, 0.06], [0.27, 0.2], [0.26, 0.205], [0.23, 0.07], [0.15, 0.016], [0, 0.016]], std('#f5b8c8', { roughness: 0.25, side: THREE.DoubleSide })));
    g.add(pile(700, new THREE.BoxGeometry(0.02, 0.014, 0.014), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.1, clearcoat: 1 }), 0.23, 0.1, ['#ffffff', '#fffaf0', '#f3f9ff'], 0.09));
    const spoon = new THREE.Group();
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 10), std('#d9dde1', { metalness: 0.9, roughness: 0.2 })); b.scale.set(1, 0.3, 1.4); spoon.add(b);
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.006, 0.26), b.material); h.position.z = 0.17; spoon.add(h);
    spoon.position.set(0.3, 0.01, 0.12); spoon.rotation.y = 0.7; g.add(spoon);
    top = 0.24;
  } else if (kind === 'flour') {
    g.add(dish('#c8673f', 0.26));
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.19, 40, 16, 0, TAU, 0, Math.PI / 2), std('#fbf8f1', { roughness: 1 })); m.scale.y = 0.45; m.position.y = 0.02; g.add(m);
    top = 0.12;
  } else if (kind === 'gravel') {
    g.add(dish('#4f7a55', 0.26));
    const cols = ['#8d8a86', '#a39b8f', '#6f6b66', '#b4a58e', '#7f7569'];
    for (let i = 0; i < 11; i++) { const s = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), std(cols[i % 5], { roughness: 0.85, flatShading: true })); const a = rnd(0, TAU), r = rnd(0, 0.15); s.scale.set(rnd(0.04, 0.06), rnd(0.03, 0.045), rnd(0.04, 0.055)); s.position.set(Math.cos(a) * r, 0.05 + (i > 8 ? 0.05 : 0), Math.sin(a) * r); s.rotation.set(rnd(0, 3), rnd(0, 3), rnd(0, 3)); s.castShadow = true; g.add(s); }
    top = 0.14;
  }
  g.userData.top = top; return g;
}

function beaconTex(text, color) {
  return canvasTex(192, 192, g => {
    g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.arc(96, 100, 76, 0, TAU); g.fill();
    g.fillStyle = color; g.beginPath(); g.arc(96, 94, 76, 0, TAU); g.fill();
    g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke();
    g.fillStyle = '#ffffff'; g.font = `800 ${text.length > 1 ? 70 : 104}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
    g.fillText(text, 96, 100);
  });
}

export const SPOTS = {
  salt: [-1.45, -0.15], water: [-0.78, -0.72], sand: [0, -0.95], oil: [0.78, -0.72], sugar: [1.45, -0.15],
  flour: [-2.25, -1.05], gravel: [2.25, -1.05],
};

export function buildKitchen() {
  const g = new THREE.Group(); g.name = 'kitchen';
  const K = { group: g, items: {}, beacons: {}, env: { fog: null, bg: '#f4e4c9', hemi: ['#fff5e6', '#8a6a4c', 1.2], sun: ['#fff2d8', 2.4] } };
  // الطاولة
  const wood = canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#c08550'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { c.strokeStyle = `rgba(${90 + Math.random() * 40},${50 + Math.random() * 20},20,${0.12 + Math.random() * 0.15})`; c.lineWidth = rnd(1, 4); c.beginPath(); const y = Math.random() * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + rnd(-12, 12), w * 0.7, y + rnd(-12, 12), w, y + rnd(-8, 8)); c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,.16)'; for (let x = 128; x < w; x += 128) c.fillRect(x, 0, 3, h);
  });
  wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(2.4, 1.6);
  const table = new THREE.Mesh(new RoundedBoxGeometry(11, 0.22, 7.5, 3, 0.05), std('#ffffff', { map: wood, roughness: 0.6 })); table.position.set(0, -0.11, 1.2); table.receiveShadow = true; g.add(table);
  // جدار البلاط والنافذة
  const tiles = canvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = '#f7f1e6'; c.fillRect(0, 0, w, h);
    const s = 64; for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { c.fillStyle = (y / s) === 5 ? '#4fb3b5' : ((x + y) / s) % 7 === 0 ? '#f3e2c7' : '#fbf7f0'; c.fillRect(x + 2, y + 2, s - 4, s - 4); }
  });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(18, 8), std('#ffffff', { map: tiles, roughness: 0.4 })); wall.position.set(0, 2.6, -2.6); wall.receiveShadow = true; g.add(wall);
  const win = new THREE.Group(); win.position.set(-3.2, 2.7, -2.58); g.add(win);
  const skyT = canvasTex(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fd6ff'); gr.addColorStop(1, '#e8f6ff'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.85)'; [[60, 80, 30], [90, 70, 40], [130, 84, 28], [190, 150, 24], [215, 140, 32]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }); });
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.7), new THREE.MeshBasicMaterial({ map: skyT })); win.add(pane);
  const frameM = std('#ffffff', { roughness: 0.4 });
  [[0, 0.88, 2.4, 0.08], [0, -0.88, 2.4, 0.08], [1.14, 0, 0.08, 1.84], [-1.14, 0, 0.08, 1.84], [0, 0, 0.06, 1.7], [0, 0, 2.2, 0.06]].forEach(([x, y, w, h]) => { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), frameM); f.position.set(x, y, 0.03); win.add(f); });
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.07, 0.34), std('#a86c3c', { roughness: 0.6 })); shelf.position.set(3, 2.1, -2.42); shelf.castShadow = true; g.add(shelf);
  ['#ffc531', '#ff6a45', '#13a3a6', '#7b5cd6'].forEach((c, i) => { const j = lathe([[0, 0], [0.13, 0], [0.14, 0.02], [0.14, 0.3], [0.1, 0.34], [0, 0.34]], glassM(0.25)); j.position.set(2.1 + i * 0.6, 2.14, -2.42); g.add(j); const f = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.18, 24), std(c, { roughness: 0.8 })); f.position.set(2.1 + i * 0.6, 2.24, -2.42); g.add(f); });
  const plant = new THREE.Group(); plant.position.set(-4.2, 0, -1.6); g.add(plant);
  const pot = lathe([[0, 0], [0.22, 0], [0.28, 0.4], [0, 0.4]], std('#ff6a45', { roughness: 0.5 })); plant.add(pot);
  for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), std(i % 2 ? '#3aa55d' : '#2f8a4c', { roughness: 0.7 })); l.scale.set(0.6, 1.4, 0.35); l.position.set(rnd(-0.18, 0.18), 0.6 + rnd(0, 0.4), rnd(-0.18, 0.18)); l.rotation.set(rnd(-0.6, 0.6), rnd(0, 3), rnd(-0.6, 0.6)); plant.add(l); }
  // الأدوات على الطاولة
  Object.entries(SPOTS).forEach(([k, [x, z]]) => {
    const it = item(k); it.position.set(x, 0, z); g.add(it); K.items[k] = it;
  });
  return K;
}

// منارة فوق كل عالم: علامة استفهام أو رقم أو اسم بعد الاكتشاف
export function setBeacon(K, key, state, text, color = '#ff6a45') {
  const it = K.items[key]; if (!it) return;
  if (text == null) text = '؟';
  let b = K.beacons[key];
  if (b) { K.group.remove(b); b.traverse(o => { if (o.isSprite) { o.material.map?.dispose(); o.material.dispose(); } }); }
  if (state === 'none') { delete K.beacons[key]; return; }
  b = new THREE.Group(); b.position.copy(it.position); K.group.add(b); K.beacons[key] = b;
  const top = it.userData.top;
  if (state === 'name') {
    const l = makeLabel(text, { bg: color, size: 0.16 }); l.position.y = top + 0.22; b.add(l);
  } else {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: beaconTex(text, color), transparent: true, depthTest: false })); s.scale.setScalar(state === 'next' ? 0.32 : 0.24); s.position.y = top + 0.3; s.renderOrder = 25; b.add(s); b.userData.sprite = s;
    if (state === 'next') { const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.12, 0.7, 20, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); beam.position.y = top + 0.35; b.add(beam); b.userData.beam = beam; }
    b.userData.top = top; b.userData.state = state;
  }
}
