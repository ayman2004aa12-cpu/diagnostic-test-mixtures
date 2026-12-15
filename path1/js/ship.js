// المركبة المجهرية وروبوتها «رَصَد»، والقطّارة العملاقة، والنملة
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TAU, std, glow, canvasTex } from './gfx.js';

const phys = o => new THREE.MeshPhysicalMaterial({ roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.15, ...o });

export function makeShip() {
  const ship = new THREE.Group(); ship.name = 'ship';
  const body = new THREE.Group(); ship.add(body);
  const white = phys({ color: '#f5f7f9' }), teal = phys({ color: '#13a3a6', roughness: 0.35 }), coral = phys({ color: '#ff6a45', roughness: 0.35 });
  const metal = std('#5b6b75', { metalness: 0.7, roughness: 0.35 }), dark = std('#22313a', { roughness: 0.5 });

  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.55, 10, 28), white); hull.rotation.x = Math.PI / 2; body.add(hull);
  [-0.13, 0.13].forEach(z => { const s = new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.028, 10, 40), teal); s.position.z = z; body.add(s); });
  const nose = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 10, 36), coral); nose.position.z = -0.43; body.add(nose);
  // القبة الزجاجية والروبوت داخلها
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.205, 32, 16, 0, TAU, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#cfefff', roughness: 0.04, transparent: true, opacity: 0.28, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false }));
  dome.position.set(0, 0.17, -0.1); body.add(dome);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.02, 8, 40), metal); ring.rotation.x = Math.PI / 2; ring.position.set(0, 0.17, -0.1); body.add(ring);
  const bot = new THREE.Group(); bot.position.set(0, 0.25, -0.12); body.add(bot);
  const head = new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.13, 0.13, 3, 0.035), white); bot.add(head);
  const screen = new THREE.Mesh(new RoundedBoxGeometry(0.135, 0.09, 0.01, 2, 0.02), std('#0b2530', { roughness: 0.2 })); screen.position.z = -0.066; bot.add(screen);
  const eyeM = new THREE.MeshBasicMaterial({ color: '#5ff2ff' });
  const eyes = [-0.032, 0.032].map(x => { const e = new THREE.Mesh(new RoundedBoxGeometry(0.026, 0.036, 0.004, 2, 0.01), eyeM); e.position.set(x, 0.004, -0.073); bot.add(e); return e; });
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.06), metal); ant.position.y = 0.095; bot.add(ant);
  const antTip = new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffc531' })); antTip.position.y = 0.13; bot.add(antTip);
  // الزعانف والمحركات
  const fin = new THREE.Mesh(new RoundedBoxGeometry(0.035, 0.2, 0.2, 2, 0.015), coral); fin.position.set(0, 0.27, 0.3); fin.rotation.x = -0.35; body.add(fin);
  [-1, 1].forEach(sd => { const f = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.03, 0.16, 2, 0.012), coral); f.position.set(sd * 0.3, 0.02, 0.3); f.rotation.z = sd * -0.25; body.add(f); });
  const thrustGlows = [];
  [-0.12, 0.12].forEach(x => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.14, 20), metal); t.rotation.x = Math.PI / 2; t.position.set(x, -0.03, 0.43); body.add(t);
    const inner = new THREE.Mesh(new THREE.CircleGeometry(0.05, 20), new THREE.MeshBasicMaterial({ color: '#7fe9ff' })); inner.position.set(x, -0.03, 0.502); body.add(inner);
    const g = glow('#4fd8ff', 0.5, 0.9); g.position.set(x, -0.03, 0.56); body.add(g); thrustGlows.push(g);
  });
  // المصباح الأمامي
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 20), new THREE.MeshStandardMaterial({ color: '#fff6d8', emissive: '#ffe9a8', emissiveIntensity: 0.6 })); lamp.rotation.x = Math.PI / 2; lamp.position.set(0, -0.08, -0.47); body.add(lamp);
  const lampGlow = glow('#fff1b8', 0.35, 0.7); lampGlow.position.set(0, -0.08, -0.52); body.add(lampGlow);
  // الهوائي والطبق الماسح
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16), metal); mast.position.set(0, 0.33, 0.12); body.add(mast);
  const dish = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.04, 20, 1, true), std('#e7eef2', { side: THREE.DoubleSide, metalness: 0.3, roughness: 0.3 })); dish.position.set(0, 0.42, 0.12); dish.rotation.x = Math.PI; body.add(dish);
  const blink = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff3b3b' })); blink.position.set(0, 0.45, 0.12); body.add(blink);
  // الأرجل (للهبوط على الأرض الصلبة)
  const legs = [];
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const piv = new THREE.Group(); piv.position.set(sx * 0.17, -0.14, sz * 0.2); body.add(piv);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.26, 10), metal); leg.position.y = -0.13; piv.add(leg);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.02, 16), dark); pad.position.y = -0.265; piv.add(pad);
    piv.userData = { sx }; legs.push(piv);
  });
  // العوّامات (للطفو فوق السوائل)
  const pontoons = [];
  [-1, 1].forEach(sx => {
    const g = new THREE.Group(); g.position.set(sx * 0.37, -0.16, 0); body.add(g);
    const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.5, 8, 20), phys({ color: '#ffc531', roughness: 0.4 })); p.rotation.x = Math.PI / 2; g.add(p);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.097, 0.012, 6, 24), coral); g.add(band);
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.05), metal); strut.position.x = -sx * 0.1; strut.position.y = 0.06; g.add(strut);
    pontoons.push(g);
  });
  // الذراع الآلية بقفاز
  const shoulder = new THREE.Group(); shoulder.position.set(0.17, -0.14, -0.28); body.add(shoulder);
  const up = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 10), metal); up.position.y = -0.12; shoulder.add(up);
  const elbow = new THREE.Group(); elbow.position.y = -0.24; shoulder.add(elbow);
  const joint = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), teal); elbow.add(joint);
  const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 10), metal); fore.position.y = -0.11; elbow.add(fore);
  const hand = new THREE.Group(); hand.position.y = -0.24; elbow.add(hand);
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), phys({ color: '#7b5cd6', roughness: 0.6 })); palm.scale.set(1, 0.8, 1.15); hand.add(palm);
  for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.04, 4, 8), palm.material); f.position.set((i - 1) * 0.022, -0.05, -0.01); hand.add(f); }
  shoulder.rotation.set(-1.45, 0, 0); elbow.rotation.x = 2.6;
  // شعاع المسح وشعاع المصباح
  const beamScan = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.6, 40, 1, true), new THREE.MeshBasicMaterial({ color: '#5ff2ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  beamScan.position.y = -1.45; body.add(beamScan);
  const beamLight = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.45, 3.2, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  beamLight.rotation.x = Math.PI / 2; beamLight.position.set(0, -0.08, -2.1); body.add(beamLight);
  const spot = new THREE.SpotLight('#fff2c8', 0, 9, 0.32, 0.45, 1.2); spot.position.set(0, -0.08, -0.5); spot.target.position.set(0, -0.6, -4); body.add(spot, spot.target);

  ship.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = true; });
  const U = ship.userData;
  Object.assign(U, { body, legs, pontoons, shoulder, elbow, hand, eyes, blink, antTip, thrustGlows, beamScan, beamLight, spot, lamp, lampGlow, dish, bot, legK: 0, ponK: 0, armK: 0, thrust: 1, mood: 'ok' });
  U.setLegs = k => { U.legK = k; legs.forEach(l => { l.rotation.z = l.userData.sx * (1.35 - 1.0 * k); l.scale.setScalar(0.4 + 0.6 * k); }); };
  U.setPontoons = k => { U.ponK = k; pontoons.forEach(p => { p.visible = k > 0.02; p.scale.set(0.25 + 0.75 * k, 0.25 + 0.75 * k, 0.55 + 0.45 * k); }); };
  U.setArm = k => { U.armK = k; shoulder.rotation.x = -1.45 + 1.0 * k; elbow.rotation.x = 2.6 - 2.2 * k; };
  U.setMood = m => { U.mood = m; eyeM.color.set(m === 'alarm' ? '#ff4d4d' : m === 'happy' ? '#7dffb0' : '#5ff2ff'); };
  U.setLegs(0); U.setPontoons(0); U.setArm(0);
  U.tick = (t, dt) => {
    const blinkOn = (t % 3.4) < 0.12; eyes.forEach(e => (e.scale.y = blinkOn ? 0.15 : 1));
    blink.material.color.set(Math.sin(t * 6) > 0 ? '#ff3b3b' : '#5a1010');
    dish.rotation.y += dt * 2.2;
    thrustGlows.forEach((g, i) => g.scale.setScalar((0.35 + 0.25 * U.thrust) * (0.9 + 0.12 * Math.sin(t * 30 + i))));
    bot.rotation.y = Math.sin(t * 0.7) * 0.35;
  };
  return ship;
}

// القطّارة العملاقة التي تُسقط قطرة ماء أو زيت من السماء
export function makeDropper() {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 9, 32, 1, true), new THREE.MeshPhysicalMaterial({ color: '#e8f6ff', transparent: true, opacity: 0.28, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }));
  glass.position.y = 4.5; g.add(glass);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.35, 2.2, 32, 1, true), glass.material); tip.position.y = -1.1; g.add(tip);
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 6, 32), new THREE.MeshStandardMaterial({ color: '#58b9ea', transparent: true, opacity: 0.55, roughness: 0.1 })); liquid.position.y = 3; g.add(liquid);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(1.6, 32, 20), std('#ff6a45', { roughness: 0.6 })); bulb.scale.y = 1.4; bulb.position.y = 10.5; g.add(bulb);
  const drop = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), new THREE.MeshPhysicalMaterial({ color: '#9fdcff', transparent: true, opacity: 0.62, roughness: 0.02, clearcoat: 1, envMapIntensity: 1.8, depthWrite: false }));
  drop.visible = false; g.add(drop);
  g.userData = { liquid, drop };
  g.userData.setKind = kind => { const c = kind === 'oil' ? '#f5b400' : '#58b9ea'; liquid.material.color.set(c); drop.material.color.set(kind === 'oil' ? '#ffcf3a' : '#9fdcff'); drop.material.opacity = kind === 'oil' ? 0.85 : 0.62; };
  return g;
}

// النملة الكرتونية العملاقة (في عالم السكر)
export function makeAnt() {
  const ant = new THREE.Group();
  const shell = new THREE.MeshPhysicalMaterial({ color: '#6b2c14', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.2 });
  const parts = [[0, 0.95, -2.3, 0.75, 0.65, 0.7], [0, 0.95, -0.9, 0.55, 0.5, 0.85], [0, 1.15, 0.9, 1.0, 0.85, 1.35]];
  parts.forEach(([x, y, z, sx, sy, sz]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), shell); m.position.set(x, y, z); m.scale.set(sx, sy, sz); ant.add(m); });
  const white = std('#ffffff', { roughness: 0.2 }), black = std('#101010', { roughness: 0.2 });
  [-1, 1].forEach(s => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14), white); e.position.set(s * 0.38, 1.25, -2.8); ant.add(e);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), black); p.position.set(s * 0.4, 1.27, -3.03); ant.add(p);
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.2, 1.5, -2.6), new THREE.Vector3(s * 0.5, 2.3, -3.0), new THREE.Vector3(s * 0.9, 2.4, -3.6)]);
    const a = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.045, 6), shell); ant.add(a);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), shell); tip.position.set(s * 0.9, 2.4, -3.6); ant.add(tip);
  });
  const legs = [];
  [-1, 0, 1].forEach((row, i) => [-1, 1].forEach(s => {
    const hip = new THREE.Group(); hip.position.set(s * 0.45, 0.8, -0.9 + row * 0.45); ant.add(hip);
    const l1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 8), shell); l1.rotation.z = s * 1.0; l1.position.set(s * 0.45, 0.25, 0); hip.add(l1);
    const l2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.035, 1.2, 8), shell); l2.position.set(s * 0.95, -0.25, 0); l2.rotation.z = s * -0.35; hip.add(l2);
    hip.userData = { ph: (i + (s > 0 ? 1 : 0)) % 2 ? Math.PI : 0, s }; legs.push(hip);
  }));
  const carry = new THREE.Group(); carry.position.set(0, 0.9, -3.4); ant.add(carry);
  ant.userData = { legs, carry, tick: t => legs.forEach(h => { h.rotation.y = Math.sin(t * 9 + h.userData.ph) * 0.35; h.rotation.x = Math.max(0, Math.sin(t * 9 + h.userData.ph)) * 0.25; }) };
  ant.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return ant;
}

// صورة مصغرة لوجه «رَصَد» على لوحة رسم (للشارة والشهادة)
export function rasadFaceTex() {
  return canvasTex(256, 256, g => {
    g.fillStyle = '#f5f7f9'; g.beginPath(); g.roundRect(28, 48, 200, 170, 46); g.fill();
    g.fillStyle = '#0b2530'; g.beginPath(); g.roundRect(52, 78, 152, 108, 30); g.fill();
    g.fillStyle = '#5ff2ff'; g.beginPath(); g.roundRect(86, 108, 26, 40, 10); g.roundRect(144, 108, 26, 40, 10); g.fill();
  });
}
