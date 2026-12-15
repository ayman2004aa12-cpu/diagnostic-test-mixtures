// محرّك المشهد: المطبخ بالحجم الطبيعي، والعوالم المجهرية، والمركبة، والأحداث المرئية
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { TAU, rnd, easeIO, easeOut, easeIn, backOut, Particles, glow, makeLabel } from './gfx.js';
import { makeShip, makeDropper, makeAnt } from './ship.js';
import { buildWorld, shrinkInstances, specimen } from './worlds.js';
import { buildKitchen, setBeacon, SPOTS } from './kitchen.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SHIP_MACRO = 0.16;
const MICRO = {
  chase: { pos: [2.6, 1.6, 4.4], look: [0, 0.3, -0.6], w: 5.2 },
  high: { pos: [1, 10, 9], look: [0, 0, -1], w: 11 },
  scan: { pos: [3.0, 0.9, 2.0], look: [0, -0.25, -0.5], w: 3.8 },
  light: { pos: [4.6, 2.2, 3.2], look: [0, 0.5, -2.4], w: 8 },
  touch: { pos: [2.2, 0.75, 1.5], look: [0.2, -0.3, -0.6], w: 2.8 },
  drop: { pos: [7, 2.0, 12], look: [0.5, 7.5, -4], w: 24 },
  flood: { pos: [5, 3, 7.5], look: [0, 0.3, -2.2], w: 10 },
  under: { pos: [0.6, 3.2, 2.2], look: [0, -9, -5], w: 16 },
  tank: { pos: [3.6, 2.2, 6.2], look: [-2.2, 1.6, -3.2], w: 10 },
  ant: { pos: [3, 9, 9], look: [1, 1, -5], w: 24 },
};
const MACRO = {
  title: { pos: [0.4, 1.75, 3.9], look: [0, 0.25, -0.55], w: 5.0 },
  map: { pos: [0, 3.3, 3.1], look: [0, 0, -0.55], w: 5.6 },
  reveal: { pos: [0, 2.6, 3.6], look: [0, 0.1, -0.5], w: 5.6 },
};

export class Engine {
  constructor(canvas) {
    this.ok = false; this.canvas = canvas; this.tw = []; this.safe = { l: 0, t: 0, r: 0, b: 0 };
    try { this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { console.warn('WebGL unavailable', e); return; }
    if (!this.r.getContext()) return;
    this.ok = true;
    const r = this.r;
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.95;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r); this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; this.scene.environmentIntensity = 0.6;
    this.cam = new THREE.PerspectiveCamera(42, 1, 0.03, 400);
    this.look = V(0, 0, 0);
    this.ctl = new OrbitControls(this.cam, canvas); this.ctl.enabled = false; this.ctl.enableDamping = true; this.ctl.enablePan = false; this.ctl.rotateSpeed = 0.6;
    this.hemi = new THREE.HemisphereLight('#fff', '#888', 1.1); this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight('#fff', 2.3); this.sun.castShadow = true; this.sun.shadow.mapSize.set(1536, 1536);
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.03; this.scene.add(this.sun, this.sun.target);
    this.clock = new THREE.Clock(); this.t = 0; this.mode = 'macro';
    this.K = buildKitchen(); this.scene.add(this.K.group);
    this.micro = new THREE.Group(); this.micro.visible = false; this.scene.add(this.micro);
    this.ship = makeShip(); this.scene.add(this.ship);
    this.fx = new Particles(this.scene, 900);
    this.dropper = makeDropper(); this.dropper.scale.setScalar(0.75); this.dropper.visible = false; this.micro.add(this.dropper);
    this.W = null; this.focus = V(0, 0, 0); this.floatOn = false; this.extras = [];
    this.raycaster = new THREE.Raycaster(); this.ptr = new THREE.Vector2(); this.pick = null;
    let down = null;
    canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
    canvas.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 8) this.tap(e); down = null; });
    this.layout(); addEventListener('resize', () => this.layout());
    document.addEventListener('visibilitychange', () => this.clock.getDelta());
    this.toMacro('title', true);
    r.setAnimationLoop(() => this.frame());
  }

  // ---------- الإضاءة والضباب ----------
  setEnv(env) {
    const s = this.scene;
    if (env.fog) { s.fog = new THREE.Fog(env.fog[0], env.fog[1], env.fog[2]); s.background = new THREE.Color(env.fog[0]); } else { s.fog = null; s.background = new THREE.Color(env.bg || '#f4e4c9'); }
    this.hemi.color.set(env.hemi[0]); this.hemi.groundColor.set(env.hemi[1]); this.hemi.intensity = env.hemi[2];
    this.sun.color.set(env.sun[0]); this.sun.intensity = env.sun[1];
    this.envBase = { hemi: env.hemi[2], sun: env.sun[1], fog: s.fog ? s.fog.color.clone() : null, bg: s.background.clone() }; this.dimK = 0;
  }
  // إطفاء الأنوار تدريجيًا (لاختبار الضوء): 0 = طبيعي، 1 = عتمة
  dim(k) {
    const B = this.envBase, dark = new THREE.Color('#0b1626'); this.dimK = k;
    this.hemi.intensity = B.hemi * (1 - 0.85 * k); this.sun.intensity = B.sun * (1 - 0.92 * k); this.scene.environmentIntensity = 0.6 * (1 - 0.8 * k);
    if (B.fog) this.scene.fog.color.copy(B.fog).lerp(dark, 0.85 * k); this.scene.background.copy(B.bg).lerp(dark, 0.85 * k);
    if (this.W && this.W.skyMat) this.W.skyMat.uniforms.dim.value = k;
    if (this.W && this.W.bokeh) this.W.bokeh.visible = k < 0.5;
  }
  sunAt(p, span) {
    this.sun.position.copy(p).add(V(span * 0.6, span * 1.4, span * 0.8)); this.sun.target.position.copy(p);
    Object.assign(this.sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 0.1, far: span * 5 }); this.sun.shadow.camera.updateProjectionMatrix();
  }

  // ---------- التخطيط والكاميرا ----------
  setSafe(s) { this.safe = s; this.layout(); }
  layout() {
    if (!this.ok) return;
    const W = innerWidth, H = innerHeight; this.r.setSize(W, H, false); this.cam.aspect = W / H;
    const s = this.safe, vw = Math.max(80, W - s.l - s.r), vh = Math.max(80, H - s.t - s.b), cx = s.l + vw / 2, cy = s.t + vh / 2;
    this.cam.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H); this.vis = { W, H, vw, vh }; this.cam.updateProjectionMatrix();
    if (this.rig) this.goal = this.goalFor(MICRO, this.rig.name, this.ship.position, this.rig.o);
    if (this.goal && !this.moving) this.place(this.goal, true);
  }
  // المسافة اللازمة ليظهر عرض w كاملًا داخل المنطقة الآمنة، ثم نسبتها إلى طول متجه الكاميرا
  fit(w, L = 1) { const { H, vw, vh } = this.vis, k = 2 * Math.tan(THREE.MathUtils.degToRad(this.cam.fov / 2)); return Math.max((w * H) / (k * vw), (0.62 * w * H) / (k * vh)) / L; }
  goalFor(set, name, base = V(0, 0, 0), o = {}) {
    const v = set[name], look = base.clone().add(V(...(o.look || v.look))), pos = base.clone().add(V(...(o.pos || v.pos)));
    return { look, pos, w: o.w || v.w };
  }
  place(goal, apply) {
    const off = goal.pos.clone().sub(goal.look), f = this.fit(goal.w, off.length()), p = goal.look.clone().add(off.multiplyScalar(f));
    if (apply) { this.cam.position.copy(p); this.look.copy(goal.look); this.cam.lookAt(this.look); if (this.ctl.enabled) { this.ctl.target.copy(this.look); this.ctl.update(); } }
    return p;
  }
  moveCam(goal, dur = 1200, ease = easeIO) {
    this.goal = goal; this.ctl.enabled = false; this.rig = null;
    const p0 = this.cam.position.clone(), l0 = this.look.clone(), p1 = this.place(goal, false);
    if (dur <= 0) { this.place(goal, true); return Promise.resolve(); }
    this.moving = true;
    return this.tween(dur, k => { this.cam.position.lerpVectors(p0, p1, k); this.look.lerpVectors(l0, goal.look, k); this.cam.lookAt(this.look); }, ease).then(() => { this.moving = false; });
  }
  orbit(on, range = 1.2) {
    this.ctl.target.copy(this.look);
    const d = this.cam.position.distanceTo(this.look);
    this.ctl.minDistance = d * 0.6; this.ctl.maxDistance = d * 1.5;
    this.ctl.minPolarAngle = 0.25; this.ctl.maxPolarAngle = this.mode === 'micro' ? 1.52 : 1.35;
    const az = Math.atan2(this.cam.position.x - this.look.x, this.cam.position.z - this.look.z);
    this.ctl.minAzimuthAngle = range > 3 ? -Infinity : az - range; this.ctl.maxAzimuthAngle = range > 3 ? Infinity : az + range;
    this.ctl.enabled = !!on; this.ctl.update();
  }
  // في العوالم المجهرية تتبع الكاميرا المركبة أينما تحركت (هبوط، طفو، فيضان)
  view(name, o = {}, dur = 1100) {
    if (this.mode !== 'micro') return this.moveCam(this.goalFor(MACRO, name, V(0, 0, 0), o), dur);
    const goal = () => this.goalFor(MICRO, name, this.ship.position, o);
    this.ctl.enabled = false; this.rig = { name, o }; this.goal = goal();
    if (dur <= 0) { this.place(this.goal, true); return Promise.resolve(); }
    const p0 = this.cam.position.clone(), l0 = this.look.clone(); this.moving = true;
    return this.tween(dur, k => { const G = goal(); this.cam.position.lerpVectors(p0, this.place(G, false), k); this.look.lerpVectors(l0, G.look, k); this.cam.lookAt(this.look); }).then(() => { this.moving = false; });
  }

  // ---------- الحركة ----------
  tween(dur, fn, ease = easeIO) { return new Promise(res => this.tw.push({ t0: performance.now(), dur, fn, ease, res })); }
  wait(ms) { return new Promise(r => setTimeout(r, ms)); }
  shake(amt = 0.05, dur = 400) { const p = this.cam.position.clone(); return this.tween(dur, k => { const a = amt * (1 - k); this.cam.position.set(p.x + rnd(-a, a), p.y + rnd(-a, a), p.z + rnd(-a, a)); }, t => t).then(() => this.cam.position.copy(p)); }
  frame() {
    const dt = Math.min(0.05, this.clock.getDelta()); this.t += dt; const t = this.t, now = performance.now();
    for (let i = this.tw.length - 1; i >= 0; i--) { const w = this.tw[i], k = Math.min(1, (now - w.t0) / w.dur); w.fn(w.ease(k)); if (k >= 1) { this.tw.splice(i, 1); w.res(); } }
    const S = this.ship.userData; S.tick(t, dt);
    if (this.mode === 'macro') {
      if (this.macroView === 'title' && !this.moving) {
        const a = Math.sin(t * 0.16) * 0.35, g = this.goalFor(MACRO, 'title'), off0 = g.pos.clone().sub(g.look);
        const off = off0.multiplyScalar(this.fit(g.w, off0.length())).applyAxisAngle(V(0, 1, 0), a);
        this.cam.position.copy(g.look).add(off); this.look.copy(g.look); this.cam.lookAt(this.look);
      }
      if (this.shipLoop) { const a = t * 0.5; this.ship.position.set(Math.cos(a) * 1.1, 0.55 + Math.sin(t * 1.3) * 0.06, -0.55 + Math.sin(a) * 0.6); this.ship.rotation.set(0, -a + Math.PI, Math.sin(a) * 0.25); }
      Object.values(this.K.beacons).forEach((b, i) => { const s = b.userData.sprite; if (s) s.position.y = b.userData.top + 0.3 + Math.sin(t * 2.2 + i) * 0.03; if (b.userData.beam) b.userData.beam.material.opacity = 0.16 + Math.sin(t * 3) * 0.08; });
    } else if (this.W) {
      this.W.ticks.forEach(f => f(t, dt));
      const L = this.W.liquid || (this.W.flood && this.W.flood.mesh.visible ? this.W.flood : null);
      if (L) L.update(t);
      if (this.floatOn && L) {
        const p = this.ship.position, h = L.heightAt(p.x, p.z, t), hx = L.heightAt(p.x + 0.4, p.z, t), hz = L.heightAt(p.x, p.z + 0.4, t);
        p.y = h + 0.17 + (this.sinkOff || 0); this.ship.rotation.z = (hx - h) * 1.2; this.ship.rotation.x = -(hz - h) * 1.2;
      }
      this.extras.forEach(e => e.userData.tick && e.userData.tick(t, dt));
      if (this.rig && !this.moving) {
        const G = this.goalFor(MICRO, this.rig.name, this.ship.position, this.rig.o);
        if (this.ctl.enabled) { const d = G.look.clone().sub(this.ctl.target); if (d.lengthSq() > 1e-8) { this.cam.position.add(d); this.ctl.target.add(d); this.look.copy(this.ctl.target); } }
        else { const k = 1 - Math.exp(-dt * 4); this.cam.position.lerp(this.place(G, false), k); this.look.lerp(G.look, k); this.cam.lookAt(this.look); }
      }
    }
    this.fx.update(dt);
    if (this.ctl.enabled) this.ctl.update(); else if (!this.moving && !(this.mode === 'macro' && this.macroView === 'title')) this.cam.lookAt(this.look);
    if (!document.hidden) this.r.render(this.scene, this.cam);
  }

  // ---------- المطبخ ----------
  toMacro(view = 'map', instant = false) {
    this.mode = 'macro'; this.macroView = view; this.floatOn = false;
    this.micro.visible = false; this.K.group.visible = true; this.setEnv(this.K.env); this.sunAt(V(0, 0, -0.4), 4);
    this.ship.scale.setScalar(SHIP_MACRO); this.ship.visible = true; this.shipLoop = view === 'title';
    const S = this.ship.userData; S.setLegs(0); S.setPontoons(0); S.setArm(0); S.setMood('ok'); S.beamScan.material.opacity = 0; S.beamLight.material.opacity = 0; S.spot.intensity = 0;
    if (view !== 'title') { this.ship.position.set(0, 0.55, 0.35); this.ship.rotation.set(0, 0, 0); }
    Object.values(this.K.beacons).forEach(b => { b.visible = true; });
    return this.moveCam(this.goalFor(MACRO, view), instant ? 0 : 1300).then(() => { if (view === 'map') this.orbit(true, 0.6); });
  }
  beacons(states) { Object.entries(states).forEach(([k, s]) => setBeacon(this.K, k, s.state, s.text, s.color)); }
  onPick(fn) { this.pick = fn; }
  tap(e) {
    if (!this.pick || this.mode !== 'macro' || this.macroView !== 'map') return;
    const rc = this.canvas.getBoundingClientRect();
    this.ptr.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
    this.raycaster.setFromCamera(this.ptr, this.cam);
    const objs = Object.values(this.K.items).concat(Object.values(this.K.beacons));
    const hit = this.raycaster.intersectObjects(objs, true)[0];
    if (!hit) return;
    let o = hit.object; while (o && !objs.includes(o)) o = o.parent;
    const key = Object.keys(this.K.items).find(k => this.K.items[k] === o) || Object.keys(this.K.beacons).find(k => this.K.beacons[k] === o);
    if (key) this.pick(key);
  }
  // الغوص: المركبة تطير إلى العالم ثم تتقلّص
  async dive(key) {
    const it = this.K.items[key]; if (!it) return;
    this.shipLoop = false; this.macroView = 'dive'; this.ctl.enabled = false;
    Object.values(this.K.beacons).forEach(b => { b.visible = false; });
    const p0 = this.ship.position.clone(), p1 = it.position.clone().add(V(0, it.userData.top + 0.12, 0.05));
    this.moveCam({ look: p1.clone(), pos: p1.clone().add(V(0.25, 0.35, 0.75)), w: 0.9 }, 1500);
    await this.tween(1500, k => { this.ship.position.lerpVectors(p0, p1, k); this.ship.position.y += Math.sin(k * Math.PI) * 0.35; this.ship.rotation.y = Math.atan2(p0.x - p1.x, p0.z - p1.z) * (1 - k); });
    await this.tween(1000, k => { this.ship.scale.setScalar(SHIP_MACRO * (1 - 0.97 * easeIn(k))); this.ship.rotation.y = k * TAU * 1.5; });
    this.fx.emit(p1.clone(), { n: 40, colors: ['#5ff2ff', '#ffffff', '#ffc531'], speed: 0.35, up: 0.3, size: 0.03, life: 0.9, grav: 0 });
    await this.wait(500);
  }

  // ---------- العوالم المجهرية ----------
  clearWorld() {
    if (!this.W) return;
    this.micro.remove(this.W.group);
    this.W.group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { m.map && m.map.dispose(); m.dispose(); }); });
    this.extras.forEach(e => this.micro.remove(e)); this.extras = [];
    this.W = null;
  }
  enterWorld(kind) {
    this.clearWorld();
    this.mode = 'micro'; this.K.group.visible = false; this.micro.visible = true; this.fx.clear();
    this.W = buildWorld(kind); this.micro.add(this.W.group); this.setEnv(this.W.env);
    this.floatOn = false; this.sinkOff = 0; this.dropper.visible = false;
    const S = this.ship.userData; this.ship.scale.setScalar(1); this.ship.rotation.set(0, 0, 0); S.setLegs(0); S.setPontoons(0); S.setArm(0); S.setMood('ok'); S.thrust = 1;
    S.beamScan.material.opacity = 0; S.beamLight.material.opacity = 0; S.spot.intensity = 0;
    const sp = this.W.spawn; this.ship.position.set(sp.x, sp.y + (kind === 'bay' ? 0 : 4.5), sp.z); this.rig = null;
    this.ship.visible = kind !== 'bay';
    this.sunAt(sp, 12);
    if (kind === 'bay') return this.moveCam({ look: V(0, 2.0, -1), pos: V(0, 3.0, 7.0), w: 7.2 }, 0);
    this.view('high', {}, 0);
    return this.view('chase', {}, 2400).then(() => this.orbit(true, 1.3));
  }
  // الهبوط أو الطفو: يعيد صحيحًا إذا كان الاختيار مناسبًا لطبيعة العالم
  async approach(mode) {
    const W = this.W, S = this.ship.userData, liquid = !!W.liquid, ok = (mode === 'land') === !liquid;
    this.ctl.enabled = false;
    const sp = W.spawn, top = this.ship.position.y;
    this.view('chase', {}, 1400);
    if (mode === 'land') {
      await this.tween(600, k => S.setLegs(k));
      if (!liquid) {
        await this.tween(1500, k => { this.ship.position.y = top + (sp.y - top) * k; S.thrust = 1 - 0.6 * k; }, easeOut);
        this.fx.emit(this.ship.position.clone().add(V(0, -0.4, 0)), { n: 50, colors: W.kind === 'sand' ? ['#d9b47c', '#c79858', '#e6c897'] : ['#ffffff', '#e8f4ff'], speed: 2.2, up: 1.4, size: 0.12, life: 1.1, grav: -3 });
        this.shake(0.04, 350); return { ok: true };
      }
      // أرجل فوق سائل: تغوص المركبة ثم تنفخ العوّامات تلقائيًا
      const lv = W.liquid.level;
      await this.tween(1300, k => { this.ship.position.y = top + (lv - 0.35 - top) * k; }, easeIn);
      this.splash(this.ship.position, W.kind === 'oil' ? 'oil' : 'water'); S.setMood('alarm');
      await this.wait(500);
      await this.tween(700, k => { S.setPontoons(k); S.setLegs(1 - k); this.ship.position.y = lv - 0.35 + (0.52) * k; }, backOut);
      this.floatOn = true; S.thrust = 0.3; S.setMood('ok');
      return { ok: false };
    }
    // اختيار الطفو
    await this.tween(700, k => S.setPontoons(k), backOut);
    if (liquid) {
      const lv = W.liquid.level;
      await this.tween(1500, k => { this.ship.position.y = top + (lv + 0.17 - top) * k; S.thrust = 1 - 0.7 * k; }, easeOut);
      this.splash(this.ship.position, W.kind === 'oil' ? 'oil' : 'water'); this.floatOn = true;
      return { ok: true };
    }
    // عوّامات فوق أرض صلبة: ارتطام ثم تبديل إلى الأرجل
    await this.tween(1200, k => { this.ship.position.y = top + (sp.y + 0.05 - top) * k; }, easeIn);
    this.shake(0.06, 300); this.fx.emit(this.ship.position.clone().add(V(0, -0.3, 0)), { n: 25, colors: ['#ffffff', '#dddddd'], speed: 1.5, up: 1, size: 0.1, life: 0.8 });
    S.setMood('alarm');
    await this.tween(260, k => { this.ship.position.y = sp.y + 0.05 + Math.sin(k * Math.PI) * 0.35; this.ship.rotation.z = Math.sin(k * Math.PI) * 0.25; });
    await this.tween(200, k => { this.ship.position.y = sp.y + 0.05 + Math.sin(k * Math.PI) * 0.12; this.ship.rotation.z = -Math.sin(k * Math.PI) * 0.1; });
    await this.wait(300);
    await this.tween(700, k => { S.setPontoons(1 - k); S.setLegs(k); this.ship.position.y = sp.y + 0.05 + (-0.05) * k; });
    S.setMood('ok');
    return { ok: false };
  }
  splash(at, kind = 'water') {
    const c = kind === 'oil' ? ['#ffd34d', '#f2b100', '#fff1b0'] : ['#ffffff', '#bfe8ff', '#7fcaf2'];
    this.fx.emit(at.clone().add(V(0, -0.1, 0)), { n: 70, colors: c, speed: 3, up: 3.2, size: 0.13, life: 1.3, grav: -7 });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.42, 40), new THREE.MeshBasicMaterial({ color: kind === 'oil' ? '#fff0b0' : '#ffffff', transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.copy(at); ring.position.y = (this.W.liquid || this.W.flood)?.level + 0.05 || at.y; this.micro.add(ring);
    this.tween(1400, k => { ring.scale.setScalar(1 + k * 9); ring.material.opacity = 0.8 * (1 - k); }, easeOut).then(() => { this.micro.remove(ring); ring.geometry.dispose(); ring.material.dispose(); });
  }

  // الماسح: شعاع يكشف اللون
  async scan() {
    const S = this.ship.userData; this.ctl.enabled = false;
    await this.view('scan', {}, 900);
    await this.tween(500, k => { S.beamScan.material.opacity = 0.32 * k; });
    await this.tween(1500, k => { S.beamScan.scale.set(1 + Math.sin(k * TAU * 2) * 0.25, 1, 1 + Math.sin(k * TAU * 2) * 0.25); S.beamScan.rotation.y = k * TAU; });
    this.fx.emit(this.ship.position.clone().add(V(0, -1.6, 0)), { n: 40, colors: ['#5ff2ff', '#bffbff'], speed: 1.2, up: 1.6, size: 0.1, life: 1.2, grav: 0.5 });
    await this.tween(400, k => { S.beamScan.material.opacity = 0.32 * (1 - k); });
    this.orbit(true, 1.2);
  }
  // اختبار الضوء: هل يمر ضوء المصباح عبر البلورة؟
  async lightTest() {
    const S = this.ship.userData, W = this.W, hero = W.heroes[0]; this.ctl.enabled = false;
    const yaw0 = this.ship.rotation.y, to = hero.position.clone().sub(this.ship.position), yaw = Math.atan2(-to.x, -to.z);
    await this.tween(700, k => { this.ship.rotation.y = yaw0 + (yaw - yaw0) * k; });
    this.view('light', { look: [to.x * 0.7, 0.2, to.z * 0.7] }, 1000);
    await this.wait(700);
    S.spot.intensity = 0; await this.tween(600, k => { S.beamLight.material.opacity = 0.35 * k; S.spot.intensity = 60 * k; S.lamp.material.emissiveIntensity = 0.6 + 2 * k; });
    // رصد يطفئ الأنوار أولًا ليظهر مسار الضوء
    await this.tween(900, k => this.dim(k));
    const behind = hero.position.clone().add(to.clone().setY(0).normalize().multiplyScalar(0.9 * hero.scale.x)).add(V(0, 0.1, 0));
    const halo = glow('#fff1b8', 0.1, 0.95); halo.position.copy(behind); this.micro.add(halo); this.extras.push(halo);
    const inner = glow('#ffffff', 0.1, 0.85); inner.position.copy(hero.position); this.micro.add(inner); this.extras.push(inner);
    const pl = new THREE.PointLight('#ffe9b0', 0, 10, 1.4); pl.position.copy(behind); this.micro.add(pl); this.extras.push(pl); this.heroLight = pl;
    await this.tween(1000, k => { halo.scale.setScalar(0.1 + 4.2 * k); inner.scale.setScalar(0.1 + 3.0 * k); pl.intensity = 40 * k; });
    this.orbit(true, 1.0);
  }
  lightOff() {
    const S = this.ship.userData, pl = this.heroLight, d0 = this.dimK || 0;
    return this.tween(800, k => { S.beamLight.material.opacity = 0.35 * (1 - k); S.spot.intensity = 60 * (1 - k); S.lamp.material.emissiveIntensity = 2.6 - 2 * k; this.dim(d0 * (1 - k)); if (pl) pl.intensity = 40 * (1 - k); this.extras.forEach(e => e.isSprite && e.material && (e.material.opacity *= 0.9)); })
      .then(() => { const gone = this.extras.filter(e => e.isSprite || e.isLight); gone.forEach(e => this.micro.remove(e)); this.extras = this.extras.filter(e => !gone.includes(e)); this.heroLight = null; });
  }
  // النظر إلى الأسفل عبر الماء الشفاف
  async lookDown() {
    const S = this.ship.userData; this.ctl.enabled = false;
    await this.view('under', {}, 1400);
    S.spot.target.position.set(0, -6, -2);
    await this.tween(600, k => { S.spot.intensity = 40 * k; });
    this.orbit(true, 0.8);
  }
  // ذراع اللمس
  async touch() {
    const S = this.ship.userData, W = this.W; this.ctl.enabled = false;
    await this.view('touch', {}, 900);
    await this.tween(900, k => S.setArm(k), easeOut);
    const hp = new THREE.Vector3(); S.hand.getWorldPosition(hp);
    if (W.kind === 'oil') {
      // الزيت لزج: خيط ذهبي يتمدد ثم ينقطع
      const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.05, 1, 12), new THREE.MeshStandardMaterial({ color: '#f2b100', roughness: 0.1, emissive: '#6a4200', emissiveIntensity: 0.3, transparent: true, opacity: 0.95 }));
      this.micro.add(strand);
      const lv = W.liquid.level;
      await this.tween(500, k => { this.splashSmall(hp, k); });
      await this.tween(1500, k => {
        S.setArm(1 - 0.55 * k); S.hand.getWorldPosition(hp);
        const L = Math.max(0.05, hp.y - lv); strand.scale.set(1 - 0.6 * k, L, 1 - 0.6 * k); strand.position.set(hp.x, lv + L / 2, hp.z);
      });
      this.micro.remove(strand); strand.geometry.dispose(); strand.material.dispose();
      this.fx.emit(hp.clone(), { n: 12, colors: ['#ffcf3a', '#f2b100'], speed: 0.2, up: 0, size: 0.09, life: 1, grav: -5 });
    } else {
      for (let i = 0; i < 4; i++) { await this.tween(150, k => S.setArm(1 - 0.08 * Math.sin(k * Math.PI))); this.fx.emit(hp.clone(), { n: 10, colors: W.kind === 'sand' ? ['#d9b47c', '#b98a55'] : ['#ffffff'], speed: 0.9, up: 0.8, size: 0.06, life: 0.7 }); }
    }
    await this.tween(700, k => S.setArm(Math.min(S.armK, 1 - k)));
    this.orbit(true, 1.0);
  }
  splashSmall(p) { if (Math.random() < 0.3) this.fx.emit(p.clone(), { n: 3, colors: ['#ffd34d'], speed: 0.4, up: 0.5, size: 0.06, life: 0.5 }); }

  // القطرة العملاقة من السماء
  async drop(kind = 'water') {
    const W = this.W, S = this.ship.userData, D = this.dropper, P = this.ship.position;
    this.ctl.enabled = false; D.userData.setKind(kind);
    const at = V(P.x + 0.6, 0, P.z - 3.6);
    D.position.set(at.x, 60, at.z); D.visible = true; D.userData.drop.visible = false;
    this.view('drop', {}, 1400);
    await this.tween(2000, k => { D.position.y = 60 - 53 * k; }, easeOut);
    const drop = D.userData.drop; drop.visible = true; drop.position.set(0, -2.4, 0);
    await this.tween(900, k => { drop.scale.setScalar(0.2 + 0.9 * k); drop.position.y = -2.2 - 0.9 * k; });
    // تسقط
    const wp = new THREE.Vector3(); drop.getWorldPosition(wp); const ws = drop.scale.x * D.scale.x; D.remove(drop); this.micro.add(drop); drop.position.copy(wp); drop.scale.setScalar(ws);
    sfxHook('drip');
    const surf = W.liquid ? W.liquid.level : W.groundAt ? W.groundAt(at.x, at.z) + 0.6 : 0;
    await this.tween(700, k => { drop.position.y = wp.y + (surf + 0.4 - wp.y) * k; drop.scale.set(ws * 0.92, ws * (1 + 0.25 * k), ws * 0.92); }, easeIn);
    this.splash(V(at.x, surf, at.z), kind); this.shake(0.08, 500); sfxHook('splash');
    D.userData.liquid.scale.y = 0.85;
    this.tween(2200, k => { D.position.y = 7 + 63 * k; }, easeIn).then(() => { D.visible = false; D.add(drop); drop.visible = false; });
    if (W.liquid && kind === 'water') {
      // ماء في زيت: تغوص القطرة ببطء إلى القاع
      drop.material.color.set('#2f8fe0'); drop.material.opacity = 0.92;
      this.view('flood', { look: [0.6, -3, -3.6], pos: [4.5, 1.6, 4.5] }, 1400);
      await this.tween(4200, k => { drop.position.y = surf + 0.4 - (surf + 7.4) * k; drop.scale.set(1, 1, 1); }, easeIO);
      this.extras.push(drop); this.micro.add(drop);
    } else if (W.liquid && kind === 'oil') {
      // زيت على ماء: تطفو القطرة وتنبسط عدسةً ذهبية
      await this.tween(1600, k => { drop.position.y = surf + 0.4 - 0.75 * k + 0.4 * k * k; drop.scale.set(1 + 1.8 * k, 1.1 - 0.85 * k, 1 + 1.8 * k); }, easeOut);
      drop.userData.tick = t => { drop.position.y = W.liquid.heightAt(drop.position.x, drop.position.z, t) + 0.02; };
      this.extras.push(drop); this.micro.add(drop);
    } else {
      // قطرة على عالم صلب: فيضان يغمر الحبيبات
      this.micro.remove(drop);
      const F = W.flood, lo = (W.groundAt ? W.groundAt(0, 0) : 0) - 1.2, hi = this.ship.position.y + 0.15;
      F.level = lo; F.mesh.visible = true;
      this.view('flood', {}, 1400);
      const dissolve = !!W.dissolves; let floated = false;
      sfxHook('fizz');
      await this.tween(5200, k => {
        F.level = lo + (hi - lo) * Math.min(1, k * 1.25);
        if (dissolve) { W.fields.forEach(f => shrinkInstances(f, k)); W.heroes.forEach(h => { const s = h.userData.s0 || (h.userData.s0 = h.scale.x); h.scale.setScalar(Math.max(0.001, s * (1 - Math.min(1, k * 1.4)))); }); }
        if (!floated && F.level > this.ship.position.y - 0.45) { floated = true; S.setLegs(0); this.tween(600, q => S.setPontoons(q), backOut); this.floatOn = true; this.W.liquid = null; }
        if (Math.random() < 0.35) this.fx.emit(V(this.ship.position.x + rnd(-6, 6), F.level - rnd(0.2, 2), this.ship.position.z + rnd(-8, 2)), { n: 2, colors: dissolve ? ['#ffffff', '#e6f6ff'] : ['#b9895a', '#a07447'], speed: 0.3, up: 0.6, size: dissolve ? 0.12 : 0.3, life: 1.6, grav: dissolve ? 0.6 : -0.2 });
      }, t => t);
      if (!dissolve) { W.fields.forEach(f => { if (f.material.color) f.material.color.multiplyScalar(0.82); }); }
      F.calm = 0.8;
    }
    this.orbit(true, 1.2);
  }

  // إزالة المؤثرات المؤقتة (الخزانات، القطرات، النملة)
  clearExtras() { this.extras.forEach(e => this.micro.remove(e)); this.extras = []; this.heroLight = null; if (this.ruler) { this.micro.remove(this.ruler); this.ruler = null; } }

  // الماء يأخذ شكل الإناء: خزان مكعب وخزان كروي
  async tanks() {
    this.ctl.enabled = false;
    const P = this.ship.position, g = new THREE.Group(); g.position.set(P.x - 2.4, 0, P.z - 3.2); g.scale.setScalar(1.7); this.micro.add(g); this.extras.push(g);
    const glassM = new THREE.MeshPhysicalMaterial({ color: '#eaf8ff', transparent: true, opacity: 0.22, roughness: 0.02, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
    const waterM = new THREE.MeshStandardMaterial({ color: '#3aa3e3', transparent: true, opacity: 0.7, roughness: 0.05 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), glassM), boxW = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.04, 1.04), waterM);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 20), glassM), ballW = new THREE.Mesh(new THREE.SphereGeometry(0.58, 32, 20), waterM);
    box.position.set(-0.9, 1.5, 0); boxW.position.copy(box.position); ball.position.set(0.9, 1.5, 0); ballW.position.copy(ball.position);
    boxW.scale.set(1, 0.001, 1); ballW.scale.setScalar(0.001); g.add(box, boxW, ball, ballW);
    const l1 = makeLabel('خزان مكعب', { size: 0.32 }), l2 = makeLabel('خزان كروي', { size: 0.32 }); l1.position.set(-0.9, 2.45, 0); l2.position.set(0.9, 2.45, 0); g.add(l1, l2);
    await this.view('tank', {}, 1200);
    await this.tween(700, k => { g.position.y = -1.5 + 1.5 * backOut(k); });
    const src = V(P.x - 2.4, 0.1, P.z - 3.2);
    await this.tween(2600, k => {
      boxW.scale.y = Math.max(0.001, k); boxW.position.y = 1.5 - 0.52 * (1 - k);
      ballW.scale.setScalar(Math.max(0.001, k));
      if (Math.random() < 0.6) this.fx.emit(src.clone().add(V(rnd(-1.6, 1.6), 0, 0)), { n: 2, colors: ['#bfe8ff', '#7fcaf2'], speed: 0.3, up: 2.2, size: 0.08, life: 0.7, grav: 0 });
    }, t => t);
    this.orbit(true, 1.0);
  }

  // النملة العملاقة تمر وتحمل بلورة سكر
  async ant() {
    const W = this.W, A = makeAnt(), P = this.ship.position; this.micro.add(A); this.extras.push(A);
    const prism = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.25, 6), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.1, clearcoat: 1 })); prism.rotation.z = Math.PI / 2; prism.scale.setScalar(1.4); prism.visible = false; A.userData.carry.add(prism); A.scale.setScalar(1.8);
    const a = V(P.x + 10, 0, P.z - 12), b = V(P.x + 3, 0, P.z - 5.5), c = V(P.x - 13, 0, P.z - 9);
    const gy = (x, z) => (W.groundAt ? W.groundAt(x, z) : 0) - 0.15;
    const walk = async (p0, p1, dur) => { const yaw = Math.atan2(p0.x - p1.x, p0.z - p1.z); A.rotation.y = yaw; await this.tween(dur, k => { A.position.lerpVectors(p0, p1, k); A.position.y = gy(A.position.x, A.position.z); }, t => t); };
    A.position.copy(a); A.position.y = gy(a.x, a.z);
    this.ctl.enabled = false; this.view('ant', {}, 1400);
    sfxHook('steps');
    await walk(a, b, 3600);
    await this.tween(600, k => { A.rotation.x = 0.25 * Math.sin(k * Math.PI); }); prism.visible = true; sfxHook('beep');
    await this.wait(400);
    sfxHook('steps');
    await walk(b, c, 4600);
    this.micro.remove(A); this.extras = this.extras.filter(e => e !== A);
    this.view('chase', {}, 1200).then(() => this.orbit(true, 1.2));
  }

  // وادي الأحجام: الطيران إلى محطة ومسطرة بطول المركبة
  async goStop(key) {
    const W = this.W, S = this.ship.userData, p1 = W.stops[key].clone(), p0 = this.ship.position.clone();
    this.ctl.enabled = false; if (this.ruler) { this.micro.remove(this.ruler); this.ruler = null; }
    S.setLegs(0);
    const cv = { flour: [V(-0.6, 0.1, -1.2), V(1.6, 1.6, 3.4), 4.2], sand: [V(1.4, 0.7, -2.4), V(1.2, 2.6, 6.5), 8], gravel: [V(5, 3, -5), V(-6, 5, 16), 26] }[key];
    this.moveCam({ look: p1.clone().add(cv[0]), pos: p1.clone().add(cv[1]), w: cv[2] }, 2400);
    await this.tween(2400, k => { this.ship.position.lerpVectors(p0, p1, k); this.ship.position.y += Math.sin(k * Math.PI) * 1.2; this.ship.rotation.y = -Math.PI / 2 * Math.sin(k * Math.PI) * 0.6; });
    await this.tween(500, k => S.setLegs(k));
    // المسطرة: قطع متناوبة طول كل منها طول المركبة، توضع تحت الحبة المرجعية
    const SEG = 1.07, n = { flour: 1, sand: 3, gravel: 15 }[key], g = new THREE.Group(), R = W.ref && W.ref[key];
    for (let i = 0; i < n; i++) { const seg = new THREE.Mesh(new THREE.BoxGeometry(SEG, 0.08, key === 'gravel' ? 0.4 : 0.14), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffffff' : '#ff6a45' })); seg.position.set((i + 0.5) * SEG, 0, 0); g.add(seg); }
    if (R) g.position.set(R.c.x - (n * SEG) / 2, 0.12, R.c.z + R.r * 0.95 + 0.4); else g.position.set(p1.x + 0.8, 0.12, p1.z + 0.7);
    this.micro.add(g); this.ruler = g;
    const txt = { flour: 'أصغر من المركبة', sand: '≈ ٣ مركبات', gravel: '≈ ١٥ مركبة' }[key];
    const lab = makeLabel(txt, { bg: '#ff6a45', size: key === 'gravel' ? 1.3 : key === 'sand' ? 0.42 : 0.3 }); lab.position.set((n * SEG) / 2, key === 'gravel' ? 1.6 : 0.55, 0); g.add(lab);
    this.orbit(true, 1.0);
  }

  // حجرة العينات
  async bay(a, b, names) {
    await this.enterWorld('bay');
    const W = this.W;
    [a, b].forEach((k, i) => {
      const s = specimen(k); W.pods[i].slot.add(s); if (s.userData.tick) W.ticks.push(s.userData.tick);
      const l = makeLabel(names[i], { bg: i ? '#7b5cd6' : '#13a3a6', size: 0.5 }); l.position.set(0, 1.0, 1.35); W.pods[i].pod.add(l);
    });
    this.orbit(true, 0.7);
  }

  // العودة إلى الحجم الطبيعي
  async grow(key) {
    this.clearWorld(); this.mode = 'macro'; this.macroView = 'reveal'; this.floatOn = false;
    this.micro.visible = false; this.K.group.visible = true; this.setEnv(this.K.env); this.sunAt(V(0, 0, -0.4), 4);
    const it = this.K.items[key] || this.K.items.sugar, p = it.position.clone().add(V(0, it.userData.top + 0.05, 0.05));
    const S = this.ship.userData; S.setLegs(0); S.setPontoons(0); S.setArm(0); this.ship.rotation.set(0, 0, 0);
    this.ship.position.copy(p); this.ship.scale.setScalar(0.004);
    this.place({ look: p.clone(), pos: p.clone().add(V(0.05, 0.08, 0.16)), w: 0.2 }, true);
    this.moveCam(this.goalFor(MACRO, 'reveal'), 3600, easeIO);
    await this.tween(3600, k => { this.ship.scale.setScalar(0.004 + (SHIP_MACRO - 0.004) * k); this.ship.position.y = p.y + 0.4 * k; this.ship.position.z = p.z + 0.5 * k; });
    this.orbit(true, 0.6);
  }
}

// ربط المؤثرات الصوتية من التطبيق دون استيراد دائري
let sfxHook = () => {};
export function setSfxHook(fn) { sfxHook = fn; }
export { SPOTS };
