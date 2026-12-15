// الواقع المعزز «بلّورة على طاولتي»: عيّنة مكبّرة ألف مرة بجانبها المركبة المجهرية
// WebXR حقيقي على أجهزة Android، ووضع الكاميرا الحية بديلًا على بقية الأجهزة
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeShip } from './ship.js';
import { specimen } from './worlds.js';
import { makeLabel } from './gfx.js';

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let active = null;

const KINDS = {
  salt: { name: 'بلّورة ملح', ic: 'm-salt', info: 'بلّورة ملح مكبّرة: مكعّب صغير شفاف، ومع بلّورات كثيرة نراه أبيض. يذوب في الماء.', real: 'ضع قليلًا من الملح على ورقة داكنة بجانب الجهاز، وانظر إليه بالعدسة المكبّرة: هل ترى مكعّبات صغيرة؟' },
  sugar: { name: 'بلّورة سكر', ic: 'm-sugar', info: 'بلّورة سكر مكبّرة: صلبة بيضاء لامعة، أطول وأكبر من بلّورة الملح، وتذوب في الماء.', real: 'ضع حبّات سكر بجانب حبّات الملح على ورقة داكنة، وقارن شكلها وحجمها بالعدسة المكبّرة.' },
  sand: { name: 'حبّة رمل', ic: 'm-sand', info: 'حبّة رمل مكبّرة: صلبة خشنة بنّية فاتحة، ولا تذوب في الماء.', real: 'ضع قليلًا من الرمل في كوب ماء وحرّكه، ثم انتظر: هل يذوب أم يبقى في القاع؟' },
  water: { name: 'قطرة ماء', ic: 'm-water', info: 'قطرة ماء مكبّرة: سائل شفاف بلا لون، يأخذ شكل الإناء.', real: 'اسكب قليلًا من الماء في كوب ثم في صحن، ولاحظ كيف يتغيّر شكله.' },
  oil: { name: 'قطرة زيت', ic: 'm-oil', info: 'قطرة زيت مكبّرة: سائل أصفر لزج، لا يختلط بالماء.', real: 'بمساعدة الكبار، ضع قطرة زيت في كوب ماء: هل تختلط أم تطفو فوقه؟' },
};

function content(kind) {
  const K = KINDS[kind], g = new THREE.Group();
  const s = specimen(kind); s.scale.setScalar(0.17); s.position.y = 0.2; g.add(s);
  if (s.userData.tick) g.userData.tick = s.userData.tick;
  const ship = makeShip(); ship.scale.setScalar(0.05); ship.position.set(-0.21, 0.2, 0.14); ship.rotation.y = 0.9; ship.userData.setPontoons(kind === 'water' || kind === 'oil' ? 1 : 0); g.add(ship);
  const lab = makeLabel(K.name, { bg: '#0b3b4a', size: 0.06 }); lab.position.y = 0.42; g.add(lab);
  const tick = g.userData.tick;
  g.userData.tick = t => { tick && tick(t); ship.userData.tick(t, 0.016); ship.position.y = 0.2 + Math.sin(t * 1.6) * 0.012; s.rotation.y = t * 0.3; };
  g.userData.kind = kind;
  return g;
}
function lights(scene, r) {
  scene.add(new THREE.HemisphereLight('#f4fbff', '#5a6e78', 1.3));
  const d = new THREE.DirectionalLight('#fff4e0', 2.4); d.position.set(0.8, 2, 1.2); d.castShadow = true;
  d.shadow.mapSize.set(1024, 1024); Object.assign(d.shadow.camera, { left: -0.8, right: 0.8, top: 0.8, bottom: -0.8, near: 0.1, far: 6 }); d.shadow.bias = -0.0005;
  scene.add(d);
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.7;
}
function catcher(size = 2) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShadowMaterial({ opacity: 0.3 }));
  p.rotation.x = -Math.PI / 2; p.receiveShadow = true; return p;
}
function shadows(g) { g.traverse(o => { if (o.isMesh && !(o.material.transparent && o.material.opacity < 0.6)) o.castShadow = true; }); }

// شريط الأزرار السفلي مع اختيار العيّنة
function ui(o, holder, onClose, extra = []) {
  const kind = () => holder.g.userData.kind;
  $('#arBot').innerHTML = `<div class="arpick">${Object.entries(KINDS).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="${k === kind()}">${o.ico(v.ic, '')}${v.name}</button>`).join('')}</div>
    <div class="archip" id="arCap">${esc(KINDS[kind()].name)} مكبّرة، وبجانبها مركبتنا المجهرية للمقارنة.</div><div style="width:100%"></div>
    <button class="btn" type="button" id="arInfo">ما هذه؟</button><button class="btn teal" type="button" id="arReal">قارن بعيّنة حقيقية</button>${extra.map(([id, t]) => `<button class="btn ghost" type="button" id="${id}">${t}</button>`).join('')}`;
  $('#arBot').querySelectorAll('[data-k]').forEach(b => (b.onclick = () => { holder.swap(b.dataset.k); $('#arBot').querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#arCap').textContent = `${KINDS[b.dataset.k].name} مكبّرة، وبجانبها مركبتنا المجهرية للمقارنة.`; }));
  $('#arInfo').onclick = () => { const t = KINDS[kind()].info; $('#arCap').textContent = t; o.speak(t); };
  $('#arReal').onclick = () => { const t = KINDS[kind()].real; $('#arCap').textContent = t; o.speak(t); };
  $('#arClose').onclick = onClose;
}

export async function openAR(o) {
  if (active) return;
  if (o.inFrame) {
    await o.modal(`<h2 id="mTitle">بلّورة على طاولتي</h2><p>الواقع المعزز يستعمل كاميرا الجهاز، ولا يعمل داخل هذه المعاينة. افتح الرابط الكامل على جهاز لوحي أو هاتف، أو امسح الرمز بالكاميرا:</p><div class="qr">${o.qr}<code>${esc(o.url)}</code></div><div class="mbtns"><button class="btn" data-m="ok">حسنًا</button></div>`);
    return;
  }
  let xr = false;
  try { xr = !!(navigator.xr && await navigator.xr.isSessionSupported('immersive-ar')); } catch (e) { xr = false; }
  if (xr) { try { return await startXR(o); } catch (e) { console.warn('WebXR failed, falling back', e); cleanup(); } }
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) return startCam(o);
  await o.modal(`<h2 id="mTitle">لا توجد كاميرا</h2><p>هذا الجهاز لا يسمح باستعمال الكاميرا. افتح الرابط على جهاز لوحي أو هاتف:</p><div class="qr">${o.qr}<code>${esc(o.url)}</code></div><div class="mbtns"><button class="btn" data-m="ok">حسنًا</button></div>`);
}

function cleanup() {
  if (!active) return;
  const a = active; active = null;
  try { a.r && a.r.setAnimationLoop(null); } catch (e) { /* ignore */ }
  try { a.stream && a.stream.getTracks().forEach(t => t.stop()); } catch (e) { /* ignore */ }
  try { a.ctl && a.ctl.dispose(); } catch (e) { /* ignore */ }
  try { a.r && a.r.dispose(); } catch (e) { /* ignore */ }
  a.off && a.off();
  $('#arVid').srcObject = null; $('#sAR').hidden = true; $('#sAR').classList.remove('xr');
  a.done && a.done();
}
function holderFor(scene, parentFn, kind = 'salt', place) {
  const h = { g: null };
  h.swap = k => { const parent = parentFn(); if (h.g) parent.remove(h.g); h.g = content(k); shadows(h.g); if (place) place(h.g); parent.add(h.g); };
  h.swap(kind);
  return h;
}

// ---------- وضع الكاميرا الحية ----------
async function startCam(o) {
  const box = $('#sAR'), vid = $('#arVid'), can = $('#arCan');
  box.hidden = false; box.classList.remove('xr'); vid.hidden = false; can.hidden = false;
  $('#arMsg').textContent = 'اسمح للمتصفح باستعمال الكاميرا…';
  $('#arBot').innerHTML = '';
  $('#arClose').onclick = () => { box.hidden = true; };
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
  } catch (e) {
    box.hidden = true;
    await o.modal(`<h2 id="mTitle">لم نستطع فتح الكاميرا</h2><p>اسمح للمتصفح باستعمال الكاميرا من إعداداته، ثم حاول مرة أخرى. يعمل الواقع المعزز من الرابط الكامل على جهاز لوحي أو هاتف:</p><div class="qr">${o.qr}<code>${esc(o.url)}</code></div><div class="mbtns"><button class="btn" data-m="ok">حسنًا</button></div>`);
    return;
  }
  vid.srcObject = stream; try { await vid.play(); } catch (e) { /* autoplay muted */ }
  const r = new THREE.WebGLRenderer({ canvas: can, alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setClearColor(0x000000, 0);
  r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); lights(scene, r);
  const root = new THREE.Group(); scene.add(root); scene.add(catcher());
  const holder = holderFor(scene, () => root);
  const cam = new THREE.PerspectiveCamera(50, 1, 0.01, 20);
  const ctl = new OrbitControls(cam, can); ctl.enablePan = false; ctl.enableDamping = true; ctl.autoRotate = true; ctl.autoRotateSpeed = 1.2;
  ctl.minPolarAngle = 0.3; ctl.maxPolarAngle = 1.45;
  ctl.target.set(0, 0.2, 0); cam.position.set(0, 0.42, 0.75); ctl.minDistance = 0.35; ctl.maxDistance = 1.4;
  ctl.addEventListener('start', () => (ctl.autoRotate = false));
  // يبتعد المنظور في الشاشات الطولية حتى تظهر العيّنة والمركبة معًا فوق الأزرار
  const fit = () => {
    const w = innerWidth, h = innerHeight; r.setSize(w, h, false); cam.aspect = w / h;
    const top = ($('#arMsg').getBoundingClientRect().bottom || 0) + 8, bot = $('#arBot').getBoundingClientRect().top || h;
    const vh = Math.max(120, bot - top), cy = top + vh / 2;
    cam.setViewOffset(w, h, 0, h / 2 - cy, w, h);
    const k = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), d = Math.max(0.75, 0.34 / (k * cam.aspect), 0.5 * h / (k * vh));
    const dir = cam.position.clone().sub(ctl.target).normalize(); cam.position.copy(ctl.target).addScaledVector(dir, d);
    ctl.maxDistance = Math.max(1.4, d * 1.4); cam.updateProjectionMatrix();
  };
  fit(); addEventListener('resize', fit);
  const clock = new THREE.Clock(); let t = 0;
  r.setAnimationLoop(() => { t += clock.getDelta(); holder.g.userData.tick && holder.g.userData.tick(t); ctl.update(); r.render(scene, cam); });
  $('#arMsg').textContent = 'وجّه الكاميرا نحو طاولتك. أدِر العيّنة بإصبعك، وقرّبها بإصبعين.';
  return new Promise(done => {
    active = { r, stream, ctl, done, off: () => removeEventListener('resize', fit) };
    ui(o, holder, () => cleanup(), [['arShot', 'التقط صورة']]);
    requestAnimationFrame(fit);
    $('#arShot').onclick = () => {
      const c = document.createElement('canvas'), w = innerWidth, h = innerHeight; c.width = w; c.height = h; const x = c.getContext('2d');
      const vw = vid.videoWidth || w, vh = vid.videoHeight || h, s = Math.max(w / vw, h / vh);
      x.drawImage(vid, (w - vw * s) / 2, (h - vh * s) / 2, vw * s, vh * s); x.drawImage(can, 0, 0, w, h);
      const name = KINDS[holder.g.userData.kind].name;
      x.fillStyle = 'rgba(11,59,74,.88)'; x.fillRect(0, h - 54, w, 54); x.fillStyle = '#fff'; x.font = '700 26px "Baloo Bhaijaan 2", sans-serif'; x.textAlign = 'center'; x.direction = 'rtl';
      x.fillText(`بحجم حبة رمل · ${name}`, w / 2, h - 18);
      c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `صورتي-${name}.png`; document.body.appendChild(a); a.click(); a.remove(); });
    };
  });
}

// ---------- WebXR الحقيقي: العيّنة تثبت على سطح الطاولة ----------
async function startXR(o) {
  const box = $('#sAR'), can = $('#arCan');
  box.hidden = false; box.classList.add('xr'); $('#arVid').hidden = true;
  $('#arBot').innerHTML = '';
  const session = await navigator.xr.requestSession('immersive-ar', { requiredFeatures: ['hit-test'], optionalFeatures: ['dom-overlay'], domOverlay: { root: box } });
  const r = new THREE.WebGLRenderer({ canvas: can, alpha: true, antialias: true });
  r.setPixelRatio(devicePixelRatio || 1); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping;
  r.shadowMap.enabled = true; r.xr.enabled = true; r.xr.setReferenceSpaceType('local');
  const scene = new THREE.Scene(); lights(scene, r);
  const cam = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.01, 20);
  const anchor = new THREE.Group(); anchor.visible = false; anchor.add(catcher(1)); scene.add(anchor);
  const holder = holderFor(scene, () => anchor);
  const ret = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.065, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffc531' }));
  ret.matrixAutoUpdate = false; ret.visible = false; scene.add(ret);
  await r.xr.setSession(session);
  const viewer = await session.requestReferenceSpace('viewer');
  const hitSrc = await session.requestHitTestSource({ space: viewer });
  const ctrl = r.xr.getController(0); scene.add(ctrl);
  let placed = false;
  ctrl.addEventListener('select', () => {
    if (!ret.visible) return;
    anchor.position.setFromMatrixPosition(ret.matrix); anchor.visible = true; placed = true;
    $('#arMsg').textContent = 'رائع! تحرّك حولها وانظر إليها من كل جهة. اضغط على مكان آخر لنقلها.';
  });
  $('#arUI').addEventListener('beforexrselect', e => e.preventDefault());
  $('#arMsg').textContent = 'حرّك الجهاز ببطء فوق الطاولة حتى تظهر الدائرة الصفراء، ثم اضغط عليها.';
  const clock = new THREE.Clock(); let t = 0;
  r.setAnimationLoop((time, frame) => {
    t += clock.getDelta(); holder.g.userData.tick && holder.g.userData.tick(t);
    if (frame) {
      const hits = frame.getHitTestResults(hitSrc);
      if (hits.length) { const pose = hits[0].getPose(r.xr.getReferenceSpace()); ret.visible = true; ret.matrix.fromArray(pose.transform.matrix); }
      else ret.visible = false;
      if (!placed && ret.visible && $('#arMsg').dataset.s !== '1') { $('#arMsg').dataset.s = '1'; $('#arMsg').textContent = 'وجدنا سطحًا! اضغط على الشاشة لتضع العيّنة على الطاولة.'; }
    }
    r.render(scene, cam);
  });
  return new Promise(done => {
    active = { r, done, off: () => { try { hitSrc.cancel(); } catch (e) { /* ignore */ } } };
    session.addEventListener('end', () => { $('#arMsg').dataset.s = ''; cleanup(); });
    ui(o, holder, () => session.end().catch(() => cleanup()));
  });
}
