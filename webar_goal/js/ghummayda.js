/* ===== بطولة الغمّيضة الكبرى: من يختبئ في الماء؟ =====
   نشاط الهدف التعليمي بالواقع المعزّز — العلوم، الصف الثالث، الدرس ٥-١ التغيرات الفيزيائية
   الهدف: يميّز التلميذ المحلول من المخلوط غير المتجانس في ستة خلائط، مستندًا إلى دليل من ملاحظته.
   كل الرسوم والأصوات مصنوعة بالشيفرة داخل هذا الملف (لا ملفات خارجية). */
var CFG = {
  scale: 0.08,           /* متر لكل وحدة: الحلبة نحو ١٫٢ م، والكأس العملاقة نحو ٢٥ سم */
  key: 'ghummayda_ar_v1'
};

/* المتسابقون الستة بترتيب البطولة. type: sol = محلول، het = مخلوط غير متجانس */
var R = [
  { id: 'sand', name: 'رملو', mix: 'ماء مع رمل', type: 'het', col: '#E9C27A', c3: 0xE9C27A, vessel: 'cup', where: 'bottom', shape: 'mound',
    boast: 'أنا رملو! سأغطس في الماء وأختفي فيه، ولن تجدني أبدًا!',
    pred: 'هل سيختفي رملو في الماء؟',
    found: 'آه! وجدتني! أنا هنا في القاع…',
    vHint: 'تمعّن في قاع الكأس: هل ما زلت ترى حبيبات الرمل؟ ما نراه بأعيننا لم يذب.',
    ev: [['أرى حبيبات الرمل مترسّبة في قاع الكأس', 1, ''],
         ['ذاب الرمل في الماء واختفى', 0, 'انظر إلى القاع جيدًا: هل اختفى الرمل حقًا؟ ما زالت حبيباته ظاهرة.'],
         ['طفا الرمل فوق الماء طبقةً منفصلة', 0, 'انظر من الجانب: أين تجمّعت حبيبات الرمل؟ في أعلى الكأس أم في قاعها؟']],
    reveal: 'انكشفتُ! ترسّبتُ في القاع وما زلت تراني. أنا لا أذوب في الماء، فنحن «مخلوط غير متجانس».' },
  { id: 'salt', name: 'ملحو', mix: 'ماء مع ملح', type: 'sol', col: '#F4F7FF', c3: 0xF4F7FF, vessel: 'cup', where: 'none', shape: 'cube',
    boast: 'أنا ملحو، ملك الاختباء! راقبني جيدًا… سأختفي أمام عينيك!',
    pred: 'هل سيختفي ملحو في الماء؟',
    vHint: 'ابحث جيدًا: هل ترى حبيبة ملح واحدة في أي مكان؟ الماء صافٍ ولونه واحد من كل الجهات.',
    ev: [['ذاب الملح فلم أعد أراه، والماء صافٍ بلون واحد', 1, ''],
         ['أرى حبيبات الملح في قاع الكأس', 0, 'انظر إلى القاع مرة أخرى: هل بقيت فيه حبيبة ملح واحدة؟'],
         ['اختفى الملح لأنه لم يعد موجودًا في الكأس', 0, 'انتبه! الملح لم يخرج من الكأس. ذاب وانتشر في الماء، لكننا لا نراه.']],
    reveal: 'أنا هنا! لم أخرج من الكأس… ذبتُ وانتشرتُ في كل الماء فلا تراني. نحن «محلول»!' },
  { id: 'oil', name: 'زيّوت', mix: 'ماء مع زيت', type: 'het', col: '#FFC21A', c3: 0xFFC21A, vessel: 'cup', where: 'top', shape: 'drop',
    boast: 'أنا زيّوت، قطرة الزيت الذهبية! سأغوص في الماء وأذوب فيه، لن تراني!',
    pred: 'هل سيختفي زيّوت في الماء؟',
    found: 'أوه! كشفتني! صعدتُ إلى الأعلى رغمًا عني…',
    vHint: 'انظر إلى أعلى الكأس: هل ترى طبقة ذهبية؟ الزيت لم يذب؛ بقي ظاهرًا ومنفصلًا عن الماء.',
    ev: [['أرى طبقة الزيت منفصلة فوق الماء', 1, ''],
         ['ذاب الزيت في الماء واختفى', 0, 'هل اختفى الزيت حقًا؟ انظر إلى أعلى الكأس من الجانب.'],
         ['ترسّب الزيت في قاع الكأس', 0, 'انظر من الجانب: الطبقة الذهبية في الأعلى أم في القاع؟']],
    reveal: 'انكشفتُ! طفوتُ فوق الماء طبقةً منفصلة تراها بعينك. نحن «مخلوط غير متجانس».' },
  { id: 'sugar', name: 'سكّورة', mix: 'ماء مع سكر', type: 'sol', col: '#FFE3EE', c3: 0xFFF6EE, vessel: 'cup', where: 'none', shape: 'cube2',
    boast: 'وأنا سكّورة، مكعّب السكر الحلو! أراهن أنك لن تجدني بعد أن أغطس!',
    pred: 'هل ستختفي سكّورة في الماء؟',
    vHint: 'ابحث في القاع والوسط والأعلى: هل ترى قطعة سكر؟ الماء صافٍ لا نميّز فيه السكر بأعيننا.',
    ev: [['ذاب السكر واختفى، ولا أميّزه بعيني في الماء', 1, ''],
         ['أرى مكعّبات السكر طافية فوق الماء', 0, 'انظر إلى سطح الماء: هل بقي مكعّب سكر واحد؟'],
         ['صار السكر طبقة بيضاء في القاع', 0, 'انظر إلى القاع جيدًا: هل ترى طبقة بيضاء؟']],
    reveal: 'ما زلتُ هنا، ذائبةً في كل قطرة! لا تميّزني بعينك، فنحن «محلول».' },
  { id: 'pebble', name: 'حصحوص', mix: 'ماء مع حصى', type: 'het', col: '#A9B4C8', c3: 0x9FAABD, vessel: 'cup', where: 'bottom', shape: 'stone',
    boast: 'أنا حصحوص وإخوتي الحصى! سنغطس معًا ونختفي في الماء. هيّا جرّب أن تجدنا!',
    pred: 'هل سيختفي حصحوص وإخوته في الماء؟',
    found: 'ووه! وجدتنا! نحن نائمون في القاع…',
    vHint: 'انظر إلى قاع الكأس: هل ترى الحصى؟ الحصى لا يذوب، وما زلنا نراه.',
    ev: [['أرى الحصى في قاع الكأس، ولم يذب', 1, ''],
         ['ذاب الحصى وصار الماء صافيًا', 0, 'انظر إلى القاع: هل اختفى الحصى؟'],
         ['طفا الحصى فوق الماء', 0, 'انظر من الجانب: هل الحصى في الأعلى أم في القاع؟']],
    reveal: 'انكشفنا! ما زلنا في القاع كما نحن، لم نذب. نحن «مخلوط غير متجانس».' },
  { id: 'salad', name: 'فريق السلطة', mix: 'سلطة خضار', type: 'het', col: '#7CD957', c3: 0x7CD957, vessel: 'bowl', where: 'all', shape: 'salad',
    boast: 'نحن فريق السلطة: طماطم وخيار وخسّ وجزر! سنختلط معًا في الطبق حتى لا تميّز أحدًا منّا!',
    pred: 'هل ستختفي الخضار إذا اختلطت معًا؟',
    found: 'هههه! عرفتنا! هذه طماطم وهذا خيار…',
    vHint: 'انظر إلى الطبق: هل تميّز الطماطم من الخيار والخسّ والجزر؟ ما نميّز مكوّناته بأعيننا مخلوط غير متجانس.',
    ev: [['أميّز كل نوع من الخضار بعيني', 1, ''],
         ['اختلطت الخضار فصارت شيئًا واحدًا لا أميّزه', 0, 'انظر جيدًا: هل ترى قطع الطماطم الحمراء والخيار الأخضر؟'],
         ['ذابت الخضار في الطبق واختفت', 0, 'هل اختفت قطع الخضار؟ انظر إلى الطبق من الجانب ومن الأعلى.']],
    reveal: 'انكشفنا! تميّز كل واحد منّا بعينك: طماطم وخيار وخسّ وجزر. نحن «مخلوط غير متجانس».' }
];

var HOST = 'قطّور';
var MSG = {
  welcome: 'أهلًا بك في «بطولة الغمّيضة الكبرى»! أنا قطّور، قطرة الماء ومقدّم البطولة.',
  intro: 'ستّة متسابقين سيحاولون الاختباء. بعضهم يذوب في الماء فلا تراه عينك، وبعضهم يبقى ظاهرًا مهما حاول!',
  role: 'وأنت «الكاشف»! ابحث عن كل متسابق من كل الجهات، ثم احكم: هل الخليط محلول أم مخلوط غير متجانس؟ وبرّر حكمك بدليل رأيته بعينك.',
  stir: 'حرّك الماء جيدًا! ارسم دوائر بإصبعك على الشاشة.',
  stirSalad: 'قلّب السلطة جيدًا! ارسم دوائر بإصبعك على الشاشة.',
  settle: 'الآن دَع الماء يهدأ…',
  settleSalad: 'الآن دَع الطبق يهدأ…',
  seek: 'ابحث عن {n}! تحرّك حول الكأس بهاتفك، أو اسحبها لتدور، وانظر إليها من الجهات الأربع.',
  seekBowl: 'ابحث عن {n}! تحرّك حول الطبق بهاتفك، أو اسحبه ليدور، وانظر إليه من الجهات الأربع.',
  seekDone: 'رائع! فحصتَ الخليط من الجهات الأربع. الآن احكم يا كاشف!',
  verdict: 'احكم يا كاشف: ما نوع خليط «{m}»؟',
  evidence: 'أحسنت! والآن ما دليلك؟ اختر ما رأيته بعينك:',
  solNote: 'انتبه: {n} لم يخرج من الكأس! ذاب وانتشر في الماء كله، فصار الخليط شيئًا واحدًا لا نميّز مكوّناته.',
  predOk: 'وكان توقّعك صحيحًا! 👏',
  predNo: 'توقّعتَ غير ذلك، والملاحظة الدقيقة هي التي تحسم! 🔍',
  next: 'استعدّوا للمتسابق التالي…',
  finale: 'انتهت البطولة! بطلا الاختفاء ملحو وسكّورة: ذابا في الماء فصار كلٌّ منهما «محلولًا». أما رملو وزيّوت وحصحوص وفريق السلطة فانكشفوا، لأننا نراهم بأعيننا: «مخاليط غير متجانسة».'
};
var TIERS = [
  { min: 5, stars: 3, title: 'الكاشف الذهبي', medal: '🥇', text: 'مبروك! حققت الهدف. أنت تميّز المحلول من المخلوط غير المتجانس بالدليل.' },
  { min: 3, stars: 2, title: 'الكاشف الفضي', medal: '🥈', text: 'اقتربت من الهدف! ارجع إلى الخليط الذي أخطأت فيه واسأل: هل ما زلت أرى المادة؟' },
  { min: 0, stars: 1, title: 'الكاشف المتدرّب', medal: '🥉', text: 'ارجع إلى مسارك وراجع الملاحظة، ثم أعد البطولة بمساعدة معلمك.' }
];
var LEARN = [
  '<b style="color:#5CE1FF">المحلول:</b> تذوب المادة في الماء فلا نراها، لكنها ما زالت موجودة، ويبدو الخليط شيئًا واحدًا.',
  '<b style="color:#FFA43A">المخلوط غير المتجانس:</b> نرى مكوّناته بأعيننا: تترسّب في القاع، أو تطفو فوق الماء، أو تبقى قطعًا منفصلة.'
];
var CREDITS = 'كل الرسوم ثلاثية الأبعاد والأصوات والموسيقى مصنوعة بالشيفرة داخل التجربة. الخطوط: Lalezar وCairo من Google Fonts (رخصة OFL). المحرّك: three.js (رخصة MIT).';

/* ---------- الحالة والأدوات ---------- */
var SELF = null, ROOT = null, READY = false, T = 0, PAUSED = false;
var CAM = null, CANVAS = null, RAY = null, TAPS = [];
var S = null, O = {}, TW = [], CH = [], VS = [];
var UI = null, MUTED = false, LASTMSG = '', LIS = null;
var AC = null, NOISE = null, MASTER = null, SFX = null, MUS = null;
var PH = 'idle', CUR = -1, RD = null, V = null;
var V3 = THREE.Vector3, PI = Math.PI;

function loadS() { try { var j = JSON.parse(localStorage.getItem(CFG.key)); if (j && j.v === 1) return j; } catch (e) {} return newS(); }
function newS() { return { v: 1, started: 0, i: 0, res: [], done: 0 }; }
function saveS() { try { localStorage.setItem(CFG.key, JSON.stringify(S)); } catch (e) {} }
function lerp(a, b, k) { return a + (b - a) * k; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function ease(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
function eOut(k) { return 1 - Math.pow(1 - k, 3); }
function eIn(k) { return k * k * k; }
function eBack(k) { var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); }
function eElastic(k) { if (k <= 0) return 0; if (k >= 1) return 1; return Math.pow(2, -10 * k) * Math.sin((k * 10 - 0.75) * (2 * PI / 3)) + 1; }
function rnd(a, b) { return a + Math.random() * (b - a); }
function tween(d, fn, done, delay) { var w = { t: -(delay || 0), d: d, fn: fn, done: done }; TW.push(w); return w; }
function later(s, fn) { return tween(0.001, function () {}, fn, s); }
function killTweens() { TW.length = 0; }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
function camPos(out) { out = out || new V3(); var c = getCam(); if (c) { c.updateMatrixWorld(); out.setFromMatrixPosition(c.matrixWorld); } return out; }
function getCam() { var c = CAM; try { if (!c && typeof camera !== 'undefined') c = camera; } catch (x) {} return c; }
/* اجعل الكائن يلتفت حول المحور الرأسي نحو الكاميرا */
var _v1 = new V3(), _v2 = new V3();
function faceCam(o, k) {
  var c = getCam(); if (!c || !o.parent) return; camPos(_v1); o.parent.worldToLocal(_v1);
  var a = Math.atan2(_v1.x - o.position.x, _v1.z - o.position.z), d = a - o.rotation.y;
  while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; o.rotation.y += d * (k === undefined ? 1 : k);
}

/* ---------- المواد والقوام ---------- */
var GRAD = null, OUTM = null, GLOWT = null, ENVT = null;
function grad() { if (GRAD) return GRAD; GRAD = new THREE.DataTexture(new Uint8Array([95, 95, 95, 255, 175, 175, 175, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat); GRAD.minFilter = THREE.NearestFilter; GRAD.magFilter = THREE.NearestFilter; GRAD.generateMipmaps = false; GRAD.needsUpdate = true; return GRAD; }
var MATS = [], COLS = [];
function linearize() { MATS.forEach(function (m) { if (m.color) m.color.convertSRGBToLinear(); if (m.emissive) m.emissive.convertSRGBToLinear(); }); COLS.forEach(function (c) { c.convertSRGBToLinear(); }); O.lin = 1; }
function M(c, o) { var p = { color: c, gradientMap: grad() }; if (o) for (var k in o) p[k] = o[k]; var m = new THREE.MeshToonMaterial(p); MATS.push(m); return m; }
function MB(c, o) { var p = { color: c }; if (o) for (var k in o) p[k] = o[k]; var m = new THREE.MeshBasicMaterial(p); MATS.push(m); return m; }
function MS(c, mt, rg, o) { var p = { color: c, metalness: mt, roughness: rg, envMap: envTex(), envMapIntensity: 1.2 }; if (o) for (var k in o) p[k] = o[k]; var m = new THREE.MeshStandardMaterial(p); MATS.push(m); return m; }
function GLOWM(c, op) { var m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op === undefined ? 1 : op, blending: THREE.AdditiveBlending, depthWrite: false }); MATS.push(m); return m; }
function ol(m, k) { if (!OUTM) OUTM = new THREE.MeshBasicMaterial({ color: 0x1d1035, side: THREE.BackSide }); var o = new THREE.Mesh(m.geometry, OUTM); o.scale.setScalar(k); o.raycast = function () {}; o.userData.noOl = 1; m.add(o); return o; }
function outlineAll(root, w) {
  var L = []; root.traverse(function (o) { if (o.isMesh && !o.isInstancedMesh && !o.userData.noOl && o.material && o.material.isMeshToonMaterial && !o.material.transparent && o.material.side !== THREE.DoubleSide) L.push(o); });
  L.forEach(function (m) { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); var r = m.geometry.boundingSphere.radius * Math.max(m.scale.x, m.scale.y, m.scale.z); ol(m, 1 + Math.min(0.16, (w || 0.035) / Math.max(r, 0.03))); });
}
function cvs(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function ctex(c) { var t = new THREE.CanvasTexture(c); try { t.encoding = THREE.sRGBEncoding; } catch (e) {} return t; }
function glowTex() {
  if (GLOWT) return GLOWT; var c = cvs(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,0.85)'); g.addColorStop(0.45, 'rgba(255,255,255,0.25)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); GLOWT = new THREE.CanvasTexture(c); return GLOWT;
}
function envTex() {
  if (ENVT) return ENVT; var c = cvs(256, 128), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#cfe9ff'); g.addColorStop(0.5, '#7a6bff'); g.addColorStop(0.65, '#2a1a4a'); g.addColorStop(1, '#120a22');
  x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  for (var i = 0; i < 6; i++) { var gx = 20 + i * 42, rg = x.createRadialGradient(gx, 34, 0, gx, 34, 16); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = rg; x.fillRect(gx - 18, 16, 36, 36); }
  ENVT = new THREE.CanvasTexture(c); ENVT.mapping = THREE.EquirectangularReflectionMapping; try { ENVT.encoding = THREE.sRGBEncoding; } catch (e) {} return ENVT;
}
function glow(c, s, op) { var m = new THREE.SpriteMaterial({ map: glowTex(), color: c, transparent: true, opacity: op === undefined ? 1 : op, blending: THREE.AdditiveBlending, depthWrite: false }); MATS.push(m); var sp = new THREE.Sprite(m); sp.scale.set(s, s, 1); sp.raycast = function () {}; return sp; }
function at(o, x, y, z) { o.position.set(x, y, z); return o; }
function box(w, h, d, m) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); }
function cyl(a, b, h, m, s, open) { return new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, s || 18, 1, !!open), m); }
function sph(r, m, a, b) { return new THREE.Mesh(new THREE.SphereGeometry(r, a || 16, b || 12), m); }
function tor(r, t, m, a, b, arc) { return new THREE.Mesh(new THREE.TorusGeometry(r, t, a || 8, b || 24, arc || PI * 2), m); }
function cone(r, h, m, s) { return new THREE.Mesh(new THREE.ConeGeometry(r, h, s || 14), m); }
/* مكعّب بحواف مستديرة (لطيف للأطفال) */
function roundBoxGeo(w, h, d, r, seg) {
  var g = new THREE.BoxGeometry(w, h, d, seg || 5, seg || 5, seg || 5), p = g.attributes.position, v = new V3(), inner = new V3();
  var hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (var i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); inner.set(clamp(v.x, -hx, hx), clamp(v.y, -hy, hy), clamp(v.z, -hz, hz));
    v.sub(inner); if (v.lengthSq() > 1e-9) v.normalize().multiplyScalar(r); v.add(inner); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
}
/* شكل القطرة: مستديرة من الأسفل مدبّبة من الأعلى */
function dropGeo(R, H, seg) {
  var pts = [], n = 22;
  for (var i = 0; i <= n; i++) { var a = PI - (i / n) * PI; pts.push(new THREE.Vector2(Math.max(0.0001, R * Math.sin(a) * Math.pow(Math.sin(a / 2), 1.2)), H * 0.5 * (1 + Math.cos(a)))); }
  return new THREE.LatheGeometry(pts, seg || 28);
}
function tappable(obj, fn, geo) {
  var h = new THREE.Mesh(geo || new THREE.SphereGeometry(0.8, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  h.userData.tap = fn; h.userData.noOl = 1; obj.add(h); TAPS.push(h); return h;
}
function rr(x, X, Y, W, H, Rr) { x.beginPath(); x.moveTo(X + Rr, Y); x.lineTo(X + W - Rr, Y); x.quadraticCurveTo(X + W, Y, X + W, Y + Rr); x.lineTo(X + W, Y + H - Rr); x.quadraticCurveTo(X + W, Y + H, X + W - Rr, Y + H); x.lineTo(X + Rr, Y + H); x.quadraticCurveTo(X, Y + H, X, Y + H - Rr); x.lineTo(X, Y + Rr); x.quadraticCurveTo(X, Y, X + Rr, Y); x.closePath(); }
var FONT = 'Lalezar, Cairo, Tahoma, Arial, sans-serif';
/* لافتة نيون عربية مرسومة على قماش */
var LABELS = [];
function neonLabel(txt, w, col, opt) {
  opt = opt || {}; var CW = 640, CH2 = opt.h || 170, c = cvs(CW, CH2), x = c.getContext('2d'), tex = new THREE.CanvasTexture(c);
  var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: !opt.top, depthWrite: false }));
  s.renderOrder = opt.top ? 30 : 12; s.scale.set(w, w * CH2 / CW, 1); s.raycast = function () {};
  s.userData.txt = txt; s.userData.cc = col; s.userData.sub = opt.sub || '';
  s.userData.draw = function (t, cc) {
    if (t !== undefined) s.userData.txt = t; if (cc) s.userData.cc = cc; var colr = s.userData.cc, tt = s.userData.txt, sub = s.userData.sub;
    x.clearRect(0, 0, CW, CH2);
    x.fillStyle = 'rgba(16,10,40,0.86)'; rr(x, 12, 14, CW - 24, CH2 - 28, (CH2 - 28) / 2.2); x.fill();
    x.lineWidth = 8; x.strokeStyle = colr; x.shadowColor = colr; x.shadowBlur = 28; rr(x, 12, 14, CW - 24, CH2 - 28, (CH2 - 28) / 2.2); x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle'; try { x.direction = 'rtl'; } catch (e) {}
    var fs = opt.fs || 70; x.font = fs + 'px ' + FONT; while (x.measureText(tt).width > CW - 90 && fs > 26) { fs -= 3; x.font = fs + 'px ' + FONT; }
    var ty = sub ? CH2 * 0.42 : CH2 * 0.53;
    x.shadowBlur = 24; x.fillStyle = '#ffffff'; x.fillText(tt, CW / 2, ty);
    x.shadowBlur = 0; x.globalAlpha = 0.5; x.fillStyle = colr; x.fillText(tt, CW / 2, ty); x.globalAlpha = 1;
    if (sub) { x.font = Math.round(fs * 0.45) + 'px ' + FONT; x.fillStyle = colr; x.fillText(sub, CW / 2, CH2 * 0.74); }
    tex.needsUpdate = true;
  };
  s.userData.draw(); LABELS.push(s); return s;
}
function redrawLabels() { LABELS.forEach(function (s) { s.userData.draw(); }); }
/* نص مرسوم بلا إطار (علامة تعجب، عدّ تنازلي…) */
function bigGlyph(txt, w, col) {
  var c = cvs(256, 256), x = c.getContext('2d'), tex = new THREE.CanvasTexture(c);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '200px ' + FONT; x.lineWidth = 16; x.strokeStyle = '#1d1035'; x.strokeText(txt, 128, 140);
  x.shadowColor = col; x.shadowBlur = 30; x.fillStyle = col; x.fillText(txt, 128, 140);
  var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 31; s.scale.set(w, w, 1); s.raycast = function () {}; return s;
}

/* ---------- نظام الجسيمات المتوهّجة ---------- */
function makePool(n, size) {
  var pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (var i = 0; i < n; i++) pos[i * 3 + 1] = -999;
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  var m = new THREE.PointsMaterial({ size: size * CFG.scale, map: glowTex(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  var p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 15; ROOT.add(p);
  return { pts: p, mat: m, size: size, pos: pos, col: col, vel: new Float32Array(n * 3), base: new Float32Array(n * 3), life: new Float32Array(n), max: new Float32Array(n), grav: new Float32Array(n), drag: new Float32Array(n), n: n, next: 0, alive: 0 };
}
var _c = new THREE.Color();
function emit(P, x, y, z, vx, vy, vz, c, life, grav, drag) {
  var i = P.next; P.next = (i + 1) % P.n; var k = i * 3;
  P.pos[k] = x; P.pos[k + 1] = y; P.pos[k + 2] = z; P.vel[k] = vx; P.vel[k + 1] = vy; P.vel[k + 2] = vz;
  _c.set(c); if (O.lin) _c.convertSRGBToLinear(); P.base[k] = _c.r; P.base[k + 1] = _c.g; P.base[k + 2] = _c.b;
  P.life[i] = life; P.max[i] = life; P.grav[i] = grav || 0; P.drag[i] = drag || 0;
}
function stepPool(P, dt) {
  var any = false;
  for (var i = 0; i < P.n; i++) {
    if (P.life[i] <= 0) continue; any = true; var k = i * 3;
    P.life[i] -= dt;
    if (P.life[i] <= 0) { P.pos[k + 1] = -999; P.col[k] = P.col[k + 1] = P.col[k + 2] = 0; continue; }
    var d = 1 - P.drag[i] * dt; P.vel[k] *= d; P.vel[k + 1] = P.vel[k + 1] * d - P.grav[i] * dt; P.vel[k + 2] *= d;
    P.pos[k] += P.vel[k] * dt; P.pos[k + 1] += P.vel[k + 1] * dt; P.pos[k + 2] += P.vel[k + 2] * dt;
    var f = P.life[i] / P.max[i]; f = f * (0.75 + 0.25 * Math.random());
    P.col[k] = P.base[k] * f; P.col[k + 1] = P.base[k + 1] * f; P.col[k + 2] = P.base[k + 2] * f;
  }
  if (any || P.alive) { P.pts.geometry.attributes.position.needsUpdate = true; P.pts.geometry.attributes.color.needsUpdate = true; }
  P.alive = any;
}
var NEON = [0xFFE14D, 0x5CE1FF, 0xFF5FA2, 0x7CFF6B, 0xFFA43A, 0xB28CFF];
function burst(p, n, cols, sp, life, grav, drag, P) {
  P = P || O.sp; cols = [].concat(cols);
  for (var i = 0; i < n; i++) {
    var th = Math.random() * 6.283, ph = Math.acos(2 * Math.random() - 1), s = sp * (0.35 + Math.random() * 0.65);
    emit(P, p.x, p.y, p.z, s * Math.sin(ph) * Math.cos(th), s * Math.cos(ph) * 0.9 + sp * 0.15, s * Math.sin(ph) * Math.sin(th), cols[i % cols.length], life * (0.6 + Math.random() * 0.6), grav, drag);
  }
}
/* انفجار ألعاب نارية: كرة منتظمة من لون واحد أو ألوان متعددة */
function firework(p, cols, n, sp, P) {
  P = P || O.big; cols = [].concat(cols);
  for (var i = 0; i < n; i++) {
    var th = (i / n) * 6.283 * 7.3, ph = Math.acos(1 - 2 * (i + 0.5) / n), s = sp * rnd(0.92, 1.05);
    emit(P, p.x, p.y, p.z, s * Math.sin(ph) * Math.cos(th), s * Math.cos(ph), s * Math.sin(ph) * Math.sin(th), cols[i % cols.length], rnd(1.1, 1.6), 1.6, 1.2);
  }
}
/* حلقة متموّجة تتسع وتتلاشى */
var RINGS = [];
function ripple(parent, x, y, z, col, r0, r1, dur, flat) {
  var m = GLOWM(col, 0.9), g = tor(1, 0.06, m, 6, 40); g.raycast = function () {}; if (flat !== false) g.rotation.x = -PI / 2; g.position.set(x, y, z); parent.add(g);
  tween(dur || 0.9, function (k) { var s = lerp(r0, r1, eOut(k)); g.scale.set(s, s, 1); m.opacity = 0.9 * (1 - k); }, function () { parent.remove(g); g.geometry.dispose(); });
  return g;
}

/* ---------- بناء الحلبة ---------- */
var FLOOR_Y = 0.3, PLAT_Y = 0.6;
var PED = [], POD = {};
function buildLights() {
  O.hemi = new THREE.HemisphereLight(0xeef3ff, 0x4a3570, 0.95); ROOT.add(O.hemi);
  O.dir = new THREE.DirectionalLight(0xffffff, 0.85); O.dir.position.set(3, 9, 7); ROOT.add(O.dir); ROOT.add(O.dir.target);
  O.dir2 = new THREE.DirectionalLight(0xb9a6ff, 0.3); O.dir2.position.set(-6, 4, -5); ROOT.add(O.dir2); ROOT.add(O.dir2.target);
}
function floorTex() {
  var c = cvs(1024, 1024), x = c.getContext('2d'), g = x.createRadialGradient(512, 512, 40, 512, 512, 512);
  g.addColorStop(0, '#4b2c94'); g.addColorStop(0.55, '#2c1866'); g.addColorStop(1, '#170c3c'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
  x.translate(512, 512);
  for (var i = 0; i < 24; i++) { x.save(); x.rotate(i * PI / 12); x.fillStyle = i % 2 ? 'rgba(255,255,255,0.035)' : 'rgba(92,225,255,0.06)'; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 512, -PI / 24, PI / 24); x.closePath(); x.fill(); x.restore(); }
  [[480, '#5CE1FF', 10], [430, '#FF5FA2', 5], [345, '#FFE14D', 4], [205, '#B28CFF', 5]].forEach(function (r) { x.beginPath(); x.arc(0, 0, r[0], 0, 2 * PI); x.strokeStyle = r[1]; x.lineWidth = r[2]; x.shadowColor = r[1]; x.shadowBlur = 22; x.stroke(); });
  x.shadowBlur = 0;
  for (var j = 0; j < 60; j++) { var a = j / 60 * 2 * PI; x.fillStyle = ['#FFE14D', '#5CE1FF', '#FF5FA2'][j % 3]; x.beginPath(); x.arc(Math.cos(a) * 455, Math.sin(a) * 455, 5, 0, 2 * PI); x.fill(); }
  for (var k = 0; k < 90; k++) { var rr2 = rnd(220, 420), a2 = rnd(0, 2 * PI); x.fillStyle = 'rgba(255,255,255,' + rnd(0.15, 0.6) + ')'; x.beginPath(); x.arc(Math.cos(a2) * rr2, Math.sin(a2) * rr2, rnd(1, 3.2), 0, 2 * PI); x.fill(); }
  return ctex(c);
}
function buildStage() {
  var st = new THREE.Group(); ROOT.add(st); O.stage = st;
  var base = cyl(7.2, 7.45, FLOOR_Y, M(0x2a1a5e), 64); base.position.y = FLOOR_Y / 2; st.add(base);
  var top = new THREE.Mesh(new THREE.CircleGeometry(7.15, 64), M(0xffffff, { map: floorTex() })); top.rotation.x = -PI / 2; top.position.y = FLOOR_Y + 0.004; top.userData.noOl = 1; st.add(top);
  O.rim = tor(7.2, 0.09, GLOWM(0x5CE1FF, 0.85), 8, 96); O.rim.rotation.x = -PI / 2; O.rim.position.y = FLOOR_Y; st.add(O.rim);
  O.leds = [];
  for (var i = 0; i < 40; i++) { var a = i / 40 * 2 * PI, g = glow(NEON[i % 6], 0.55, 0.9); g.position.set(Math.cos(a) * 7.33, FLOOR_Y * 0.55, Math.sin(a) * 7.33); st.add(g); O.leds.push(g); }
  outlineAll(base, 0.05);
}
/* المنصّة الدوّارة في الوسط: عليها تُفحص الكأس العملاقة */
function buildTurntable() {
  var tt = new THREE.Group(); ROOT.add(tt); O.tt = tt;
  var b = cyl(2.45, 2.6, PLAT_Y - FLOOR_Y, M(0x3d2a86), 48); b.position.y = (PLAT_Y + FLOOR_Y) / 2; tt.add(b); outlineAll(b, 0.05);
  O.ttRing = tor(2.47, 0.07, GLOWM(0xFF5FA2, 0.9), 8, 72); O.ttRing.rotation.x = -PI / 2; O.ttRing.position.y = PLAT_Y; tt.add(O.ttRing);
  var plat = new THREE.Group(); plat.position.y = PLAT_Y; tt.add(plat); O.plat = plat;
  var c = cvs(512, 512), x = c.getContext('2d'); x.fillStyle = '#5a46b8'; x.fillRect(0, 0, 512, 512); x.translate(256, 256);
  for (var i = 0; i < 16; i++) { x.save(); x.rotate(i * PI / 8); x.fillStyle = i % 2 ? '#6b57cc' : '#5a46b8'; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 256, 0, PI / 8); x.closePath(); x.fill(); x.restore(); }
  x.beginPath(); x.arc(0, 0, 120, 0, 2 * PI); x.fillStyle = '#4433a0'; x.fill(); x.strokeStyle = '#FFE14D'; x.lineWidth = 6; x.stroke();
  var disc = new THREE.Mesh(new THREE.CircleGeometry(2.3, 48), M(0xffffff, { map: ctex(c) })); disc.rotation.x = -PI / 2; disc.position.y = 0.006; disc.userData.noOl = 1; plat.add(disc);
  /* أقواس الجهات الأربع (عين الكاشف) */
  O.sec = []; var L = PI / 2 - 0.34;
  for (var k = 0; k < 4; k++) {
    var pv = new THREE.Group(); pv.rotation.y = k * PI / 2 - PI / 2 - L / 2; pv.position.y = 0.03; plat.add(pv);
    var m = GLOWM(0x6c6cae, 0.55), a = tor(2.08, 0.09, m, 6, 24, L); a.rotation.x = -PI / 2; a.raycast = function () {}; pv.add(a);
    var eye = glow(0xffffff, 0.5, 0); var mid = k * PI / 2; eye.position.set(Math.sin(mid) * 2.08, 0.12, Math.cos(mid) * 2.08); plat.add(eye);
    O.sec.push({ m: m, eye: eye, t: 0, on: 0 });
  }
  setSectorsVisible(false);
  /* أسهم الدوران */
  O.arrows = new THREE.Group(); O.arrows.position.y = 0.05; plat.parent.add(O.arrows); O.arrows.position.y = PLAT_Y + 0.05;
  for (var j = 0; j < 2; j++) {
    var g = new THREE.Group(); g.rotation.y = j * PI; O.arrows.add(g);
    var am = GLOWM(0xFFE14D, 0.9), arc = tor(2.85, 0.07, am, 6, 20, PI * 0.55); arc.rotation.x = -PI / 2; g.add(arc);
    var hd = cone(0.17, 0.4, am, 10); hd.position.set(Math.cos(PI * 0.55) * 2.85, 0, -Math.sin(PI * 0.55) * 2.85); hd.rotation.set(0, PI * 0.55, -PI / 2); hd.rotation.order = 'YXZ'; g.add(hd);
  }
  O.arrows.visible = false;
  /* زرّ البداية */
  var st = new THREE.Group(); st.position.y = 0.02; plat.add(st); O.startBtn = st;
  var bb = cyl(0.95, 1.05, 0.28, M(0xFF5FA2, { emissive: 0xFF5FA2, emissiveIntensity: 0.35 }), 32); bb.position.y = 0.14; st.add(bb); outlineAll(st, 0.05);
  O.startGlow = glow(0xFF5FA2, 3.2, 0.6); O.startGlow.position.y = 0.4; st.add(O.startGlow);
  O.startLbl = neonLabel('ابدأ البطولة!', 3.8, '#FFE14D', { top: 1 }); O.startLbl.position.y = 1.5; st.add(O.startLbl);
  tappable(st, function () { onStart(); }, new THREE.CylinderGeometry(1.2, 1.2, 1.6, 12));
}
function setSectorsVisible(v) { if (!O.sec) return; O.sec.forEach(function (s) { s.m.opacity = v ? 0.55 : 0; s.eye.material.opacity = 0; s.on = 0; s.t = 0; s.m.color.set(0x6c6cae); if (O.lin) s.m.color.convertSRGBToLinear(); }); }
/* قواعد المتسابقين الست في قوس خلف المنصّة */
function buildPedestals() {
  for (var i = 0; i < 6; i++) {
    var a = (-62 + i * 24.8) * PI / 180, x = 5.5 * Math.sin(a), z = -5.5 * Math.cos(a);
    var g = new THREE.Group(); g.position.set(x, FLOOR_Y, z); ROOT.add(g);
    var col = new THREE.Color(R[i].c3);
    var p = cyl(0.78, 0.9, 0.85, M(0x34206e), 6); p.position.y = 0.425; g.add(p);
    var cap = cyl(0.82, 0.82, 0.1, M(0x4b34a0), 6); cap.position.y = 0.9; g.add(cap);
    outlineAll(g, 0.05);
    var trim = tor(0.8, 0.05, GLOWM(R[i].c3, 0.9), 6, 6); trim.rotation.x = -PI / 2; trim.rotation.z = PI / 6; trim.position.y = 0.96; g.add(trim);
    var num = bigGlyph(ar(i + 1), 0.7, R[i].col); num.position.set(0, 0.45, 0.85); num.material.depthTest = true; num.renderOrder = 12; g.add(num);
    var lbl = neonLabel(R[i].name, 2.2, R[i].col); lbl.position.set(0, 2.65, 0); g.add(lbl);
    PED.push({ g: g, a: a, x: x, z: z, top: FLOOR_Y + 0.95, lbl: lbl, trim: trim, num: num, cx: 4.25 * Math.sin(a), cz: -4.25 * Math.cos(a) });
  }
}
/* منصّتا التتويج: المحاليل (يمين) والمخاليط غير المتجانسة (يسار) */
function buildPodium(key, x, z, col, css, txt, sub) {
  var g = new THREE.Group(); g.position.set(x, FLOOR_Y, z); ROOT.add(g);
  var yaw = Math.atan2(0 - x, 9 - z); g.rotation.y = yaw;
  var b1 = cyl(1.6, 1.7, 0.32, M(0x34206e), 40); b1.position.y = 0.16; g.add(b1);
  var b2 = cyl(1.35, 1.45, 0.3, M(0x4b34a0), 40); b2.position.y = 0.47; g.add(b2);
  outlineAll(g, 0.05);
  var ring = tor(1.4, 0.07, GLOWM(col, 0.9), 6, 48); ring.rotation.x = -PI / 2; ring.position.y = 0.63; g.add(ring);
  var arch = tor(1.8, 0.1, M(0x2a1a5e), 8, 40, PI); arch.position.set(0, 0.6, -1.2); g.add(arch); outlineAll(arch, 0.04);
  var bulbs = [];
  for (var i = 0; i <= 12; i++) { var a = i / 12 * PI, bl = glow(i % 2 ? col : 0xffffff, 0.5, 0.9); bl.position.set(Math.cos(a) * 1.8, 0.6 + Math.sin(a) * 1.8, -1.05); g.add(bl); bulbs.push(bl); }
  var lbl = neonLabel(txt, 3.4, css, { sub: sub }); lbl.position.set(0, 3.05, -1.2); g.add(lbl);
  var slots = []; var sa = [0, 0.95, -0.95, 1.9, -1.9, PI];
  for (var k = 0; k < 6; k++) slots.push(new V3(Math.sin(sa[k]) * 0.92, 0.63, Math.cos(sa[k]) * 0.92 - 0.1));
  POD[key] = { g: g, ring: ring, bulbs: bulbs, lbl: lbl, slots: slots, n: 0, col: col, css: css, flash: 0 };
}
/* أعمدة الأضواء الكاشفة */
function beamTex() {
  var c = cvs(8, 128), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.6, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,1)');
  x.fillStyle = g; x.fillRect(0, 0, 8, 128); return new THREE.CanvasTexture(c);
}
function buildSpots() {
  O.spots = []; var bt = beamTex();
  for (var i = 0; i < 4; i++) {
    var a = [118, 152, 208, 242][i] * PI / 180, x = Math.sin(a) * 6.9, z = Math.cos(a) * 6.9;
    var g = new THREE.Group(); g.position.set(x, FLOOR_Y, z); ROOT.add(g);
    var pole = cyl(0.09, 0.12, 4.6, M(0x2a1a5e), 8); pole.position.y = 2.3; g.add(pole);
    var foot = cyl(0.35, 0.45, 0.2, M(0x3d2a86), 16); foot.position.y = 0.1; g.add(foot);
    var head = new THREE.Group(); head.position.y = 4.7; g.add(head);
    var hb = cyl(0.3, 0.22, 0.55, M(0x1f1446), 16); hb.rotation.x = PI / 2; head.add(hb);
    outlineAll(g, 0.04);
    var lens = glow(NEON[i], 1.4, 0.95); head.add(lens);
    var L = 6.5, geo = new THREE.ConeGeometry(1.15, L, 24, 1, true); geo.translate(0, -L / 2, 0);
    var bm = new THREE.MeshBasicMaterial({ color: NEON[i], map: bt, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); MATS.push(bm);
    var beam = new THREE.Mesh(geo, bm); beam.raycast = function () {}; beam.renderOrder = 14; g.add(beam); beam.position.y = 4.7;
    O.spots.push({ g: g, head: head, beam: beam, bm: bm, lens: lens, ph: i * 1.7, tgt: new V3(), cur: new V3(rnd(-3, 3), 0, rnd(-3, 3)), mode: 'sweep' });
  }
}
var _q = new THREE.Quaternion(), _down = new V3(0, -1, 0);
function aimSpot(s, dt) {
  var w = s.mode === 'focus' ? 6 : 2.2;
  if (s.mode === 'sweep') s.tgt.set(Math.sin(T * 0.55 + s.ph) * 3.6, FLOOR_Y, Math.cos(T * 0.43 + s.ph * 1.3) * 3.6);
  else if (s.mode === 'party') s.tgt.set(Math.sin(T * 2.1 + s.ph) * 5, FLOOR_Y + 2 + Math.sin(T * 1.3 + s.ph) * 2, Math.cos(T * 1.7 + s.ph * 1.3) * 5);
  s.cur.lerp(s.tgt, Math.min(1, dt * w));
  _v2.copy(s.cur).sub(s.g.position); _v2.y -= 4.7; _v2.normalize(); _q.setFromUnitVectors(_down, _v2); s.beam.quaternion.copy(_q); s.head.quaternion.copy(_q);
}
function spotsFocus(p, mode) { O.spots.forEach(function (s, i) { s.mode = mode || 'focus'; if (p) s.tgt.copy(p); }); }
function buildTitle() {
  O.title = neonLabel('بطولة الغمّيضة الكبرى', 7.4, '#FF5FA2', { sub: 'من يختبئ في الماء؟', h: 230, fs: 82 });
  O.title.position.set(0, 7.2, -6.2); ROOT.add(O.title);
  O.titleGlow = glow(0xFF5FA2, 9, 0.25); O.titleGlow.position.set(0, 7.2, -6.4); ROOT.add(O.titleGlow);
}

/* ---------- الشخصيات الكرتونية ---------- */
var INK = 0x1d1035;
function addFace(g, y, z, s, opt) {
  opt = opt || {}; var F = new THREE.Group(); F.position.set(0, y, z); g.add(F);
  var eyes = [], gap = (opt.gap || 0.19) * s;
  for (var sd = -1; sd <= 1; sd += 2) {
    var e = new THREE.Group(); e.position.set(sd * gap, 0, 0); F.add(e);
    var w = sph(0.13 * s, M(0xffffff), 14, 10); w.scale.z = 0.55; e.add(w);
    var p = sph(0.085 * s, M(INK), 12, 8); p.position.set(0, -0.01 * s, 0.055 * s); p.scale.z = 0.45; e.add(p);
    var sh = sph(0.03 * s, MB(0xffffff), 6, 4); sh.position.set(0.035 * s, 0.035 * s, 0.1 * s); sh.userData.noOl = 1; e.add(sh);
    eyes.push(e);
  }
  var mouth = new THREE.Group(); mouth.position.set(0, -0.17 * s, 0.01 * s); F.add(mouth);
  var smile = tor(0.085 * s, 0.024 * s, M(0x7a1840), 6, 14, PI); smile.rotation.z = PI; mouth.add(smile);
  var open = sph(0.075 * s, M(0x7a1840), 12, 8); open.scale.set(1, 0.85, 0.35); open.visible = false; mouth.add(open);
  var ck = [];
  for (var sd2 = -1; sd2 <= 1; sd2 += 2) { var c = glow(0xFF6FA8, 0.22 * s, 0.75); c.position.set(sd2 * gap * 1.65, -0.11 * s, 0.03 * s); F.add(c); ck.push(c); }
  g.userData.eyes = eyes; g.userData.smile = smile; g.userData.open = open; g.userData.cheeks = ck; g.userData.face = F;
  return F;
}
function feet(g, col, w) {
  w = w || 0.22;
  for (var sd = -1; sd <= 1; sd += 2) { var f = sph(0.13, M(col), 12, 8); f.scale.set(1, 0.6, 1.3); f.position.set(sd * w, 0.07, 0.06); g.add(f); (g.userData.feet = g.userData.feet || []).push(f); }
}
function speckTex(base, dots) {
  var c = cvs(256, 128), x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 256, 128);
  for (var i = 0; i < 420; i++) { x.fillStyle = dots[i % dots.length]; x.beginPath(); x.arc(rnd(0, 256), rnd(0, 128), rnd(0.8, 2.6), 0, 2 * PI); x.fill(); }
  return ctex(c);
}
function crownMesh(s) {
  var g = new THREE.Group(), gold = MS(0xFFD23A, 0.9, 0.25, { emissive: 0x6a4a00, emissiveIntensity: 0.4 });
  var band = cyl(0.42 * s, 0.38 * s, 0.22 * s, gold, 24, true); band.material.side = THREE.DoubleSide; g.add(band);
  for (var i = 0; i < 6; i++) { var a = i / 6 * 2 * PI, sp = cone(0.09 * s, 0.3 * s, gold, 6); sp.position.set(Math.cos(a) * 0.4 * s, 0.24 * s, Math.sin(a) * 0.4 * s); g.add(sp);
    var gm = sph(0.045 * s, M(NEON[i % 3 + 1], { emissive: NEON[i % 3 + 1], emissiveIntensity: 0.6 }), 8, 6); gm.position.set(Math.cos(a) * 0.42 * s, 0.37 * s, Math.sin(a) * 0.42 * s); g.add(gm); }
  return g;
}
function makeChar(i) {
  var r = R[i], g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.userData.body = body; g.userData.i = i;
  if (r.shape === 'mound') {
    var b = sph(0.62, M(0xffffff, { map: speckTex('#E9C27A', ['#c99a4c', '#f6dca0', '#b78640', '#fff1c8']) }), 22, 16); b.scale.set(1, 0.82, 1); b.position.y = 0.56; body.add(b);
    var top = sph(0.2, M(0xE9C27A), 10, 8); top.position.set(0.18, 1.02, 0); top.scale.y = 0.7; body.add(top);
    addFace(body, 0.6, 0.5, 1); feet(body, 0xC99A4C);
  } else if (r.shape === 'cube' || r.shape === 'cube2') {
    var big = r.shape === 'cube', sz = big ? 0.95 : 0.86, cb = new THREE.Mesh(roundBoxGeo(sz, sz, sz, 0.17, 5), M(big ? 0xF4F7FF : 0xFFF6EE)); cb.position.y = sz / 2 + 0.12; body.add(cb);
    addFace(body, sz / 2 + 0.15, sz / 2 + 0.005, 1); feet(body, big ? 0xC9D6F0 : 0xF5C9D8);
    if (big) { var cr = crownMesh(0.75); cr.position.y = sz + 0.2; cr.rotation.z = 0.18; body.add(cr); }
    else { var bm = M(0xFF5FA2); var k1 = cone(0.13, 0.28, bm, 8), k2 = cone(0.13, 0.28, bm, 8), kn = sph(0.08, bm, 8, 6); k1.rotation.z = PI / 2; k2.rotation.z = -PI / 2; k1.position.set(0.18, sz + 0.2, 0); k2.position.set(-0.18, sz + 0.2, 0); kn.position.set(0, sz + 0.2, 0); body.add(k1); body.add(k2); body.add(kn); }
  } else if (r.shape === 'drop') {
    var d = new THREE.Mesh(dropGeo(0.62, 1.4), M(0xFFC21A, { emissive: 0x7a4a00, emissiveIntensity: 0.25 })); body.add(d);
    var hl = glow(0xffffff, 0.35, 0.85); hl.position.set(-0.25, 0.85, 0.45); body.add(hl);
    addFace(body, 0.5, 0.56, 1);
  } else if (r.shape === 'stone') {
    var gm = new THREE.IcosahedronGeometry(0.56, 1), st = new THREE.Mesh(gm, M(0x9FAABD, { flatShading: true })); st.scale.set(1.12, 0.82, 1); st.position.y = 0.5; body.add(st);
    addFace(body, 0.55, 0.5, 0.95); feet(body, 0x7d889c);
    [[-0.78, 0.26, 0.2, 0x8a7f74], [0.8, 0.24, 0.25, 0xa58f7a]].forEach(function (q) {
      var mg = new THREE.Group(); mg.position.set(q[0], q[1] * 0.8, q[2]); mg.userData.y0 = q[1] * 0.8; body.add(mg);
      var ss = new THREE.Mesh(new THREE.IcosahedronGeometry(q[1], 1), M(q[3], { flatShading: true })); ss.scale.set(1.1, 0.8, 1); mg.add(ss);
      addFace(mg, 0.03, q[1] * 0.85, 0.45); (g.userData.minis = g.userData.minis || []).push(mg); });
  } else if (r.shape === 'salad') {
    var mk = function (x, fn) { var m = new THREE.Group(); m.position.x = x; m.userData.y0 = 0; body.add(m); fn(m); (g.userData.minis = g.userData.minis || []).push(m); return m; };
    mk(-0.95, function (m) { var t = sph(0.38, M(0xFF4D4D), 18, 14); t.scale.y = 0.88; t.position.y = 0.4; m.add(t); for (var k = 0; k < 5; k++) { var lf = cone(0.07, 0.26, M(0x2E9E3E), 5); var a = k / 5 * 2 * PI; lf.position.set(Math.cos(a) * 0.1, 0.74, Math.sin(a) * 0.1); lf.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1); m.add(lf); } addFace(m, 0.42, 0.36, 0.62); });
    mk(-0.32, function (m) { var c = cyl(0.27, 0.27, 0.62, M(0x2F8F3A), 18); c.position.y = 0.36; m.add(c); var fc = new THREE.Mesh(new THREE.CircleGeometry(0.22, 18), M(0xCFF29A)); fc.rotation.x = -PI / 2; fc.position.y = 0.675; fc.userData.noOl = 1; m.add(fc); addFace(m, 0.38, 0.27, 0.6); });
    mk(0.32, function (m) { var l = sph(0.36, M(0x9BE15D), 16, 12); l.scale.set(1.05, 0.9, 1); l.position.y = 0.38; m.add(l); var rf = tor(0.33, 0.08, M(0x7CCB45), 6, 18); rf.rotation.x = PI / 2; rf.position.y = 0.52; m.add(rf); addFace(m, 0.4, 0.34, 0.6); });
    mk(0.95, function (m) { var cr = cone(0.22, 0.85, M(0xFF8C1A), 14); cr.rotation.x = PI; cr.position.y = 0.45; m.add(cr); var tp = cone(0.12, 0.3, M(0x3FAE45), 6); tp.position.y = 1.0; m.add(tp); addFace(m, 0.55, 0.16, 0.55, { gap: 0.15 }); });
    g.userData.salad = 1;
  }
  outlineAll(g); g.userData.blink = rnd(1, 3); g.userData.talk = 0; g.userData.mood = 'happy';
  return g;
}
function makeHost() {
  var g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.userData.body = body;
  var d = new THREE.Mesh(dropGeo(0.95, 2.0), M(0x6FD6FF, { emissive: 0x1a6a9a, emissiveIntensity: 0.25 })); body.add(d);
  var hl = glow(0xffffff, 0.55, 0.9); hl.position.set(-0.38, 1.2, 0.62); body.add(hl);
  addFace(body, 0.78, 0.86, 1.35);
  var bt = M(0xFF5FA2), k1 = cone(0.16, 0.34, bt, 8), k2 = cone(0.16, 0.34, bt, 8), kn = sph(0.1, bt, 8, 6);
  k1.rotation.z = PI / 2; k2.rotation.z = -PI / 2; k1.position.set(0.2, 0.32, 0.86); k2.position.set(-0.2, 0.32, 0.86); kn.position.set(0, 0.32, 0.9); body.add(k1); body.add(k2); body.add(kn);
  var armM = M(0x6FD6FF);
  var aL = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.45, 4, 8), armM); aL.position.set(0.88, 0.55, 0.2); aL.rotation.z = -0.9; body.add(aL);
  var aR = new THREE.Group(); aR.position.set(-0.82, 0.62, 0.3); body.add(aR); g.userData.armR = aR;
  var aRm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.45, 4, 8), armM); aRm.position.set(-0.15, 0.2, 0.1); aRm.rotation.z = 0.7; aR.add(aRm);
  var mic = new THREE.Group(); mic.position.set(-0.32, 0.5, 0.25); aR.add(mic);
  var mh = cyl(0.05, 0.04, 0.42, M(0x2a2a3a), 10); mh.rotation.x = 0.5; mic.add(mh);
  var mb = sph(0.12, MS(0xc8ccd8, 0.8, 0.3), 12, 10); mb.position.set(0, 0.22, 0.1); mic.add(mb);
  outlineAll(g);
  var halo = glow(0x5CE1FF, 3.4, 0.35); halo.position.y = 0.9; g.add(halo); g.userData.halo = halo;
  var shadow = new THREE.Mesh(new THREE.CircleGeometry(0.8, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false })); shadow.rotation.x = -PI / 2; g.add(shadow); g.userData.shadow = shadow;
  g.userData.blink = 2; g.userData.talk = 0; g.userData.mood = 'happy';
  return g;
}
function makeSpoon() {
  var g = new THREE.Group(), mt = MS(0xdfe6f2, 0.85, 0.22);
  var h = cyl(0.07, 0.09, 3.4, mt, 10); h.position.y = 1.9; g.add(h);
  var grip = cyl(0.13, 0.13, 0.9, M(0xFF5FA2), 12); grip.position.y = 3.25; g.add(grip);
  var b = sph(0.32, mt, 16, 10); b.scale.set(1, 0.22, 0.7); b.position.y = 0.15; g.add(b);
  outlineAll(g, 0.03); return g;
}
/* تحديث تعابير الوجه والحركة الخفيفة */
function collectFaces(g) { var L = []; g.traverse(function (o) { if (o.userData && o.userData.eyes) { o.userData.ck0 = o.userData.cheeks[0].scale.x; L.push(o.userData); } }); g.userData.faces = L; }
function animFace(f, u, bl) {
  var ey = u.mood === 'wow' ? 1.25 : 1; f.eyes.forEach(function (e) { e.scale.set(ey, bl * ey, 1); });
  if (u.talk > 0) { var o = Math.abs(Math.sin(T * 17)); f.smile.visible = false; f.open.visible = true; f.open.scale.set(1, 0.35 + o * 0.9, 0.35); }
  else if (u.mood === 'wow') { f.smile.visible = false; f.open.visible = true; f.open.scale.set(0.8, 1.1, 0.35); }
  else { f.smile.visible = true; f.open.visible = false; f.smile.rotation.z = u.mood === 'sad' ? 0 : PI; }
  var bs = u.mood === 'blush'; f.cheeks.forEach(function (c) { c.material.opacity = bs ? 0.95 : 0.55; c.scale.setScalar(f.ck0 * (bs ? 1.5 : 1)); });
}
function animChar(g, dt, idle) {
  var u = g.userData; if (!u.faces) collectFaces(g);
  u.blink -= dt; var bl = 1; if (u.blink < 0) { bl = 0.12; if (u.blink < -0.12) u.blink = rnd(2, 4.2); }
  if (u.talk > 0) u.talk -= dt;
  for (var i = 0; i < u.faces.length; i++) animFace(u.faces[i], u, bl);
  if (u.minis) u.minis.forEach(function (m, k) { m.position.y = (m.userData.y0 || 0) + Math.abs(Math.sin(T * 5 + k * 1.3)) * 0.06 * (idle ? 1 : 2.5); });
  if (idle && u.body) { u.body.position.y = Math.abs(Math.sin(T * 3 + (u.i || 0))) * 0.06; u.body.scale.set(1, 1 + Math.sin(T * 6 + (u.i || 0)) * 0.02, 1); }
}
function talk(g, s) { if (g) g.userData.talk = s || 1.6; }
function mood(g, m, dur) { if (!g) return; g.userData.mood = m; if (dur) later(dur, function () { if (g.userData.mood === m) g.userData.mood = 'happy'; }); }
/* قفزة على قوس من نقطة إلى نقطة (إحداثيات الأب نفسه) */
function hop(g, to, h, d, done, spin) {
  var from = g.position.clone(); boing();
  tween(d, function (k) { var e = ease(k); g.position.lerpVectors(from, to, e); g.position.y += Math.sin(PI * k) * h; if (spin) g.rotation.x = -spin * eOut(k); var sq = 1 + Math.sin(PI * k) * 0.12; g.scale.set(g.userData.sc / sq, g.userData.sc * sq, g.userData.sc / sq); }, function () { g.scale.setScalar(g.userData.sc); if (done) done(); });
}

/* ---------- الكؤوس والطبق ومحاكاة المحتوى ---------- */
var RI = 1.15, BOT = 0.17, WTOP = 2.35, CUPH = 3.0;
var INST = [];
function applyInstColors(set) { if (!set.cols) return; for (var i = 0; i < set.n; i++) { _c.set(set.cols[i]); if (O.lin) _c.convertSRGBToLinear(); set.im.setColorAt(i, _c); } if (set.im.instanceColor) set.im.instanceColor.needsUpdate = true; }
function glassMat(op) { return M(0xdff6ff, { transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false }); }
function buildCup(v) {
  var g = v.g;
  var gl = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.18, CUPH, 48, 1, true), glassMat(0.16)); gl.position.y = CUPH / 2; gl.renderOrder = 4; g.add(gl);
  var base = cyl(1.18, 1.2, 0.16, M(0xcdeeff, { transparent: true, opacity: 0.5, depthWrite: false }), 40); base.position.y = 0.08; base.renderOrder = 4; g.add(base);
  var rim = tor(1.3, 0.055, MB(0xffffff, { transparent: true, opacity: 0.9 }), 8, 64); rim.rotation.x = -PI / 2; rim.position.y = CUPH; g.add(rim);
  var rimInk = tor(1.335, 0.03, MB(INK), 6, 64); rimInk.rotation.x = -PI / 2; rimInk.position.y = CUPH; g.add(rimInk);
  var botInk = tor(1.2, 0.04, MB(INK), 6, 64); botInk.rotation.x = -PI / 2; botInk.position.y = 0.01; g.add(botInk);
  /* حواف وانعكاسات تلتفت دائمًا نحو الكاميرا */
  var bb = new THREE.Group(); g.add(bb); v.bb = bb;
  for (var sd = -1; sd <= 1; sd += 2) { var e = box(0.05, CUPH, 0.02, MB(INK)); e.position.set(sd * 1.245, CUPH / 2, 0); e.rotation.z = sd * 0.04; bb.add(e); }
  var hm = GLOWM(0xffffff, 0.32);
  var h1 = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 2.5), hm); h1.position.set(-0.78, 1.6, 0.98); bb.add(h1);
  var h2 = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 2.1), hm); h2.position.set(-0.52, 1.55, 1.12); bb.add(h2);
  var h3 = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 1.6), GLOWM(0xffffff, 0.2)); h3.position.set(0.98, 1.45, 0.75); bb.add(h3);
  bb.children.forEach(function (c) { c.raycast = function () {}; c.renderOrder = 6; });
  /* الماء */
  v.waterM = M(0x86dcff, { transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }); v.wc0 = new THREE.Color(0x86dcff); COLS.push(v.wc0);
  var w = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.1, WTOP - BOT, 48, 1, true), v.waterM); w.position.y = (WTOP + BOT) / 2; w.renderOrder = 2; g.add(w); v.water = w;
  var wb = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), v.waterM); wb.rotation.x = -PI / 2; wb.position.y = BOT + 0.004; wb.renderOrder = 2; g.add(wb);
  var sg = new THREE.RingGeometry(0.001, 1.16, 40, 6); v.sBase = sg.attributes.position.array.slice(0);
  v.surfM = M(0xbff2ff, { transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false });
  var sf = new THREE.Mesh(sg, v.surfM); sf.rotation.x = -PI / 2; sf.position.y = WTOP; sf.renderOrder = 3; g.add(sf); v.surf = sf;
  var men = tor(1.15, 0.025, MB(0xffffff, { transparent: true, opacity: 0.75 }), 6, 48); men.rotation.x = -PI / 2; men.position.y = WTOP; g.add(men); v.men = men;
  v.rip = 0; v.ripT = 0; v.vort = 0;
  /* هدف اللمس أثناء البحث */
  v.hit = tappable(g, function (pt) { onVesselTap(v, pt); }, new THREE.CylinderGeometry(1.3, 1.2, CUPH, 16));
  v.hit.position.y = CUPH / 2;
}
function bowlY(r) { return 0.12 + 0.42 * Math.pow(r / 1.05, 2); }
function buildBowl(v) {
  var g = v.g, pts = [];
  [[0.001, 0.02], [0.75, 0.02], [1.0, 0.1], [1.32, 0.45], [1.55, 0.95], [1.68, 1.4]].forEach(function (p) { pts.push(new THREE.Vector2(p[0], p[1])); });
  var gl = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), glassMat(0.2)); gl.renderOrder = 4; g.add(gl);
  var rim = tor(1.68, 0.06, MB(0xffffff, { transparent: true, opacity: 0.9 }), 8, 64); rim.rotation.x = -PI / 2; rim.position.y = 1.4; g.add(rim);
  var rimInk = tor(1.72, 0.03, MB(INK), 6, 64); rimInk.rotation.x = -PI / 2; rimInk.position.y = 1.4; g.add(rimInk);
  var foot = tor(0.75, 0.05, MB(INK), 6, 48); foot.rotation.x = -PI / 2; foot.position.y = 0.02; g.add(foot);
  var bb = new THREE.Group(); g.add(bb); v.bb = bb;
  var h1 = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.9), GLOWM(0xffffff, 0.3)); h1.position.set(-1.05, 0.75, 1.1); h1.rotation.z = -0.5; bb.add(h1);
  bb.children.forEach(function (c) { c.raycast = function () {}; c.renderOrder = 6; });
  v.hit = tappable(g, function (pt) { onVesselTap(v, pt); }, new THREE.CylinderGeometry(1.7, 0.9, 1.5, 16)); v.hit.position.y = 0.75;
}
function makeVessel(i) {
  var r = R[i], v = { i: i, r: r, g: new THREE.Group(), bowl: r.vessel === 'bowl', ph: 'empty', dis: 0, cloud: 0, L: 0, settled: 0, STI: 0, found: 0 };
  if (v.bowl) buildBowl(v); else buildCup(v);
  v.cont = new THREE.Group(); v.g.add(v.cont);
  buildContents(v);
  return v;
}
function instSet(v, n, geo, mat, cols) {
  var im = new THREE.InstancedMesh(geo, mat, n); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.raycast = function () {};
  var set = { im: im, n: n, cols: cols, p: new Float32Array(n * 3), rest: new Float32Array(n * 3), vy: new Float32Array(n), s: new Float32Array(n), s0: new Float32Array(n), q: new Float32Array(n), h: new Float32Array(n), rot: new Float32Array(n * 3), on: new Uint8Array(n) };
  for (var i = 0; i < n; i++) { set.q[i] = Math.random(); set.h[i] = Math.random(); set.rot[i * 3] = rnd(0, 6); set.rot[i * 3 + 1] = rnd(0, 6); set.rot[i * 3 + 2] = rnd(0, 6); }
  applyInstColors(set); INST.push(set); v.cont.add(im); hideSet(set); return set;
}
var _d = new THREE.Object3D();
function hideSet(set) { _d.position.set(0, -50, 0); _d.scale.setScalar(0.0001); _d.updateMatrix(); for (var i = 0; i < set.n; i++) set.im.setMatrixAt(i, _d.matrix); set.im.instanceMatrix.needsUpdate = true; }
function writeSet(set) {
  for (var i = 0; i < set.n; i++) {
    var s = set.s[i], k = i * 3; if (s <= 0.0005) { _d.position.set(0, -50, 0); _d.scale.setScalar(0.0001); }
    else { _d.position.set(set.p[k], set.p[k + 1], set.p[k + 2]); _d.rotation.set(set.rot[k], set.rot[k + 1], set.rot[k + 2]); _d.scale.setScalar(s); }
    _d.updateMatrix(); set.im.setMatrixAt(i, _d.matrix);
  }
  set.im.instanceMatrix.needsUpdate = true;
}
function buildContents(v) {
  var id = v.r.id, c = v.c = { id: id };
  if (id === 'salt' || id === 'sugar') {
    var sz = id === 'salt' ? 0.13 : 0.18, n = id === 'salt' ? 70 : 46, cols = [];
    for (var i = 0; i < n; i++) cols.push(id === 'salt' ? ['#ffffff', '#eef6ff', '#f7fbff'][i % 3] : ['#fffaf0', '#fff3e6', '#ffffff'][i % 3]);
    c.set = instSet(v, n, roundBoxGeo(1, 1, 1, id === 'salt' ? 0.18 : 0.12, 2), M(0xffffff, { emissive: 0x334466, emissiveIntensity: 0.15 }), cols);
    for (var j = 0; j < n; j++) c.set.s0[j] = sz * rnd(0.75, 1.15);
  } else if (id === 'sand') {
    var ns = 240, cs = [];
    for (var a = 0; a < ns; a++) cs.push(['#D9963F', '#B9772E', '#E8B060', '#A8692A', '#CC8A3A'][a % 5]);
    c.set = instSet(v, ns, new THREE.IcosahedronGeometry(1, 0), M(0xffffff), cs);
    for (var b = 0; b < ns; b++) c.set.s0[b] = rnd(0.045, 0.085);
    c.bedM = M(0xC98A3C, { transparent: true, opacity: 0 }); c.bed = cyl(1.1, 1.1, 1, c.bedM, 40); c.bed.position.y = BOT; c.bed.scale.y = 0.001; c.bed.raycast = function () {}; v.cont.add(c.bed);
  } else if (id === 'oil') {
    var no = 28, co = [];
    for (var o = 0; o < no; o++) co.push(['#FFC21A', '#FFD34D', '#F5A800'][o % 3]);
    c.set = instSet(v, no, new THREE.SphereGeometry(1, 14, 10), M(0xffffff, { emissive: 0x6a4000, emissiveIntensity: 0.3 }), co);
    for (var q = 0; q < no; q++) c.set.s0[q] = rnd(0.09, 0.2);
    c.layM = M(0xFFC21A, { transparent: true, opacity: 0.93, emissive: 0x8a5a00, emissiveIntensity: 0.55, depthWrite: false });
    c.lay = cyl(1.15, 1.15, 1, c.layM, 48); c.lay.visible = false; c.lay.renderOrder = 3; c.lay.raycast = function () {}; v.cont.add(c.lay);
    c.layHi = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.95, 40, 1, 0.3, 1.4), GLOWM(0xffffff, 0.0)); c.layHi.rotation.x = -PI / 2; c.layHi.raycast = function () {}; v.cont.add(c.layHi);
  } else if (id === 'pebble') {
    c.rocks = [];
    var pc = [0x9FAABD, 0x8a7f74, 0xa58f7a, 0x7d889c, 0xb7b0a4, 0x6f7a8c, 0xc2a88a];
    for (var p = 0; p < 7; p++) {
      var rs = rnd(0.2, 0.33), m = new THREE.Mesh(new THREE.IcosahedronGeometry(rs, 1), M(pc[p], { flatShading: true })); m.scale.set(1.15, 0.78, 1); m.visible = false;
      ol(m, 1.08); v.cont.add(m); var ra = p / 7 * 2 * PI + rnd(-0.3, 0.3), rr3 = p === 0 ? 0 : rnd(0.45, 0.85);
      c.rocks.push({ m: m, r: rs, rest: new V3(Math.cos(ra) * rr3, BOT + rs * 0.72, Math.sin(ra) * rr3), vy: 0, spin: new V3(rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)), landed: 0 });
    }
  } else if (id === 'salad') {
    c.pcs = [];
    var mk = function (mesh, kind) { mesh.visible = false; mesh.scale.multiplyScalar(1.45); v.cont.add(mesh); var rr4 = Math.sqrt(Math.random()) * 1.0, aa = rnd(0, 2 * PI); c.pcs.push({ m: mesh, kind: kind, rest: new V3(Math.cos(aa) * rr4, 0, Math.sin(aa) * rr4), rr: new V3(rnd(-0.6, 0.6), rnd(0, 6), rnd(-0.6, 0.6)), vel: new V3(), h: Math.random() }); };
    var red = M(0xFF4D4D), redIn = M(0xFF8A7A), cuS = M(0x2F8F3A), cuF = M(0xCFF29A), let1 = M(0x9BE15D, { side: THREE.DoubleSide }), let2 = M(0x7CCB45, { side: THREE.DoubleSide }), car = M(0xFF8C1A);
    for (var t1 = 0; t1 < 7; t1++) { var tw = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8, 0, PI), [red]); var cap = new THREE.Mesh(new THREE.CircleGeometry(0.2, 12), redIn); cap.rotation.y = PI / 2; cap.position.x = 0; tw.add(cap); tw.rotation.order = 'YXZ'; ol(tw, 1.08); mk(tw, 'tom'); }
    for (var t2 = 0; t2 < 8; t2++) { var cs2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 16), [cuS, cuF, cuF]); ol(cs2, 1.1); mk(cs2, 'cuc'); }
    for (var t3 = 0; t3 < 8; t3++) { var lf = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 6, 0, PI * 1.3, 0, PI / 3.2), t3 % 2 ? let1 : let2); lf.scale.y = 0.6; mk(lf, 'let'); }
    for (var t4 = 0; t4 < 7; t4++) { var cr = t4 % 2 ? new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.42), car) : new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 12), car); ol(cr, 1.12); mk(cr, 'car'); }
    c.pcs.forEach(function (pc2, k) { pc2.rest.y = bowlY(Math.hypot(pc2.rest.x, pc2.rest.z)) + 0.08 + (k % 4) * 0.09; });
  }
}
/* بدء الغطسة: تظهر المكوّنات من نقطة الرذاذ */
function contDrop(v) {
  var c = v.c, id = c.id; v.ph = 'drop';
  if (c.set) {
    var st = c.set;
    for (var i = 0; i < st.n; i++) {
      var k = i * 3; st.p[k] = rnd(-0.25, 0.25); st.p[k + 1] = WTOP + rnd(0.1, 0.6); st.p[k + 2] = rnd(-0.25, 0.25); st.vy[i] = -rnd(1.2, 2.6); st.s[i] = st.s0[i]; st.on[i] = 1;
      var r2, a2 = rnd(0, 2 * PI);
      if (id === 'sand') { r2 = 1.05 * Math.pow(Math.random(), 0.75); st.rest[k + 1] = BOT + 0.03 + (1 - r2 / 1.1) * 0.24 * Math.random() + Math.random() * 0.02; }
      else if (id === 'oil') { r2 = rnd(0, 0.6); st.rest[k + 1] = rnd(0.8, 1.6); }
      else { r2 = 0.55 * Math.sqrt(Math.random()); st.rest[k + 1] = BOT + st.s0[i] * 0.5 + (0.55 - r2) * 0.35 * Math.random(); }
      st.rest[k] = Math.cos(a2) * r2; st.rest[k + 2] = Math.sin(a2) * r2;
    }
    if (id === 'oil') { c.L = 0; v.L = 0; }
  }
  if (c.rocks) c.rocks.forEach(function (rk, j) { rk.m.visible = true; rk.m.position.set(rnd(-0.3, 0.3), WTOP + 0.3 + j * 0.12, rnd(-0.3, 0.3)); rk.vy = -rnd(1.5, 2.5); rk.landed = 0; });
  if (c.pcs) c.pcs.forEach(function (pc, j) { pc.m.visible = true; pc.m.position.set(rnd(-0.6, 0.6), 1.6 + rnd(0, 0.8), rnd(-0.6, 0.6)); pc.vel.set(rnd(-1, 1), rnd(0.5, 2), rnd(-1, 1)); });
}
var _wp = new V3();
function contUpdate(v, dt) {
  var c = v.c; if (!c || v.ph === 'empty') return;
  var id = c.id, STI = v.STI, om = 4.6 * STI; v.spin = (v.spin || 0) + om * dt;
  if (c.set) {
    var st = c.set, n = st.n, sus = 0, set0 = 0;
    for (var i = 0; i < n; i++) {
      var k = i * 3; if (!st.on[i]) continue;
      var x = st.p[k], y = st.p[k + 1], z = st.p[k + 2];
      if (STI > 0.02 && y < WTOP + 0.05) { var r = Math.hypot(x, z), th = Math.atan2(z, x); th += om * dt * (0.55 + 0.45 * r / RI); if (id !== 'oil' || st.s[i] > 0) { var rt = Math.max(0.15, Math.hypot(st.rest[k], st.rest[k + 2])) * (id === 'sand' ? 1.05 : 1.4); r += (Math.min(1.02, rt) - r) * dt * 1.2 * STI; } x = Math.cos(th) * r; z = Math.sin(th) * r; }
      if (id === 'sand') {
        if (STI > 0.05) { var ty = BOT + 0.1 + st.h[i] * 1.9 * STI; y += (ty - y) * dt * 2.2 * STI; st.vy[i] = 0; }
        else { var ry = st.rest[k + 1]; if (y > ry) { st.vy[i] = Math.max(st.vy[i] - 2.5 * dt, -(0.55 + st.h[i] * 0.55)); y = Math.max(ry, y + st.vy[i] * dt); } x += (st.rest[k] - x) * dt * 0.6; z += (st.rest[k + 2] - z) * dt * 0.6; }
        if (y > st.rest[k + 1] + 0.15) sus++; else set0++;
        st.rot[k] += dt * STI * 6;
      } else if (id === 'oil') {
        if (st.s[i] <= 0) { if (STI > 0.35 && Math.random() < dt * 3 && c.L > 0.02) { st.s[i] = st.s0[i] * rnd(0.5, 0.8); x = rnd(-0.8, 0.8); z = rnd(-0.8, 0.8); y = WTOP - 0.1; c.L = Math.max(0, c.L - 1 / n); } else { st.p[k] = x; st.p[k + 1] = y; st.p[k + 2] = z; continue; } }
        if (STI > 0.05) { var ty2 = BOT + 0.35 + st.h[i] * 1.5; y += (ty2 - y) * dt * 1.6 * STI + (1 - STI) * dt * 0.4; }
        else { var up = 0.35 + st.s[i] * 2.6; if (v.ph === 'drop' && st.vy[i] < 0) { st.vy[i] += 3.2 * dt; y += st.vy[i] * dt; } else y += up * dt; }
        if (y >= WTOP - st.s[i] * 0.6 && STI < 0.2) { st.s[i] = Math.max(0, st.s[i] - dt * 0.9); y = WTOP - st.s[i] * 0.6; if (st.s[i] <= 0.01) { st.s[i] = 0; c.L = Math.min(1, c.L + 1 / n); } }
      } else {
        /* ملح أو سكر: يذوب تدريجيًا كلما حرّكنا */
        if (STI > 0.05) { var ty3 = BOT + 0.25 + st.h[i] * 1.6; y += (ty3 - y) * dt * 1.6 * STI; st.vy[i] = 0; }
        else { var ry2 = st.rest[k + 1]; if (y > ry2) { st.vy[i] = Math.max(st.vy[i] - 3 * dt, -1.4); y = Math.max(ry2, y + st.vy[i] * dt); } }
        var thr = st.q[i] * 0.85, sv = st.s0[i] * clamp((thr + 0.15 - v.dis) / 0.15, 0, 1);
        if (sv <= 0 && st.s[i] > 0) { _wp.set(x, y, z); v.cont.localToWorld(_wp); ROOT.worldToLocal(_wp); emit(O.sp, _wp.x, _wp.y, _wp.z, rnd(-0.3, 0.3), rnd(0.2, 0.6), rnd(-0.3, 0.3), id === 'salt' ? 0xBFF4FF : 0xFFD6EC, 0.7, 0, 1); }
        st.s[i] = sv; st.rot[k] += dt * STI * 4; st.rot[k + 1] += dt * STI * 3;
      }
      st.p[k] = x; st.p[k + 1] = y; st.p[k + 2] = z;
    }
    writeSet(st);
    if (id === 'sand') {
      c.cloud = lerp(c.cloud || 0, sus / n, Math.min(1, dt * 3)); v.cloud = c.cloud;
      var sf = clamp((set0 / n - 0.2) / 0.8, 0, 1); c.bed.scale.y = 0.001 + 0.09 * sf; c.bed.position.y = BOT + c.bed.scale.y / 2; c.bedM.opacity = 0.95 * sf; v.settled = set0 / n;
    }
    if (id === 'oil') {
      var th2 = 0.06 + 0.4 * c.L; c.lay.visible = c.L > 0.01; c.lay.scale.y = th2; c.lay.position.y = WTOP + th2 / 2; c.layHi.position.y = WTOP + th2 + 0.005; c.layHi.material.opacity = 0.5 * c.L; v.L = c.L;
      c.layHi.rotation.z = T * 0.2;
    }
  }
  if (c.rocks) c.rocks.forEach(function (rk) {
    var p = rk.m.position;
    if (p.y > rk.rest.y + 0.001) { rk.vy = Math.max(rk.vy - 9 * dt, -3.2); if (p.y < WTOP) rk.vy *= (1 - dt * 2); p.y = Math.max(rk.rest.y, p.y + rk.vy * dt); p.x += (rk.rest.x - p.x) * dt * 2.5; p.z += (rk.rest.z - p.z) * dt * 2.5; rk.m.rotation.x += rk.spin.x * dt; rk.m.rotation.z += rk.spin.z * dt; if (p.y <= rk.rest.y + 0.001 && !rk.landed) { rk.landed = 1; clunk(); } }
    if (STI > 0.05) { var r = Math.hypot(p.x, p.z), th = Math.atan2(p.z, p.x) + om * dt * 0.12; p.x = Math.cos(th) * r; p.z = Math.sin(th) * r; rk.m.rotation.y += dt * STI; rk.rest.set(p.x, rk.rest.y, p.z); }
  });
  if (c.pcs) c.pcs.forEach(function (pc) {
    var p = pc.m.position;
    if (STI > 0.05) { var r = Math.hypot(p.x, p.z), th = Math.atan2(p.z, p.x) + om * dt * 0.8; var tr = Math.hypot(pc.rest.x, pc.rest.z); r += (tr - r) * dt; p.x = Math.cos(th) * r; p.z = Math.sin(th) * r; var ty = pc.rest.y + 0.25 + pc.h * 0.9 * STI + Math.sin(T * 6 + pc.h * 9) * 0.15 * STI; p.y += (ty - p.y) * dt * 3; pc.m.rotation.x += dt * 5 * STI; pc.m.rotation.z += dt * 4 * STI; pc.vel.set(0, 0, 0); var nt = Math.atan2(p.z, p.x); pc.rest.x = Math.cos(nt) * tr; pc.rest.z = Math.sin(nt) * tr; }
    else { pc.vel.y -= 7 * dt; p.addScaledVector(pc.vel, dt); pc.vel.x *= (1 - dt * 3); pc.vel.z *= (1 - dt * 3); p.x += (pc.rest.x - p.x) * dt * 2; p.z += (pc.rest.z - p.z) * dt * 2; if (p.y <= pc.rest.y) { p.y = pc.rest.y; pc.vel.set(0, 0, 0); pc.m.rotation.x += (pc.rr.x - pc.m.rotation.x) * dt * 4; pc.m.rotation.z += (pc.rr.z - pc.m.rotation.z) * dt * 4; } }
  });
}
/* سطح الماء: تموّجات ودوامة */
function waterUpdate(v, dt) {
  if (v.bowl || !v.surf) return;
  v.ripT += dt; v.rip = Math.max(0, v.rip - dt * 0.5); v.vort = lerp(v.vort, v.STI, Math.min(1, dt * 3));
  var a = v.surf.geometry.attributes.position, arr = a.array, b = v.sBase;
  for (var i = 0; i < a.count; i++) {
    var x = b[i * 3], y = b[i * 3 + 1], r = Math.hypot(x, y) / 1.16;
    arr[i * 3 + 2] = v.rip * Math.sin(r * 14 - v.ripT * 12) * Math.exp(-r * 1.2) * 0.12 - v.vort * 0.42 * (1 - r * r) + Math.sin(T * 2 + x * 3 + y * 2) * 0.012;
  }
  a.needsUpdate = true;
  var cl = v.cloud || 0; v.waterM.color.copy(v.wc0).lerp(O.sandC, Math.min(0.8, cl * 1.2)); v.waterM.opacity = 0.2 + 0.55 * cl;
  if (v.bb) faceCam(v.bb);
}

/* ---------- الصوت (مُركّب بالكامل بلا ملفات) ---------- */
function audioInit() {
  try {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
    var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    AC = new C(); MASTER = AC.createGain(); MASTER.gain.value = MUTED ? 0 : 1;
    var comp = AC.createDynamicsCompressor(); MASTER.connect(comp); comp.connect(AC.destination);
    SFX = AC.createGain(); SFX.gain.value = 0.9; SFX.connect(MASTER);
    MUS = AC.createGain(); MUS.gain.value = 0.0001; MUS.connect(MASTER);
    var len = AC.sampleRate * 2, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; NOISE = buf;
    if (MM.mode) musicMode(MM.mode);
  } catch (e) {}
}
function noise(dur, freq, vol, type, delay, f2, out) {
  if (!AC) return; try {
    var s = AC.createBufferSource(); s.buffer = NOISE; s.loop = true; var f = AC.createBiquadFilter(); f.type = type || 'lowpass';
    var g = AC.createGain(), t = AC.currentTime + (delay || 0); f.frequency.setValueAtTime(freq, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out || SFX); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  } catch (e) {}
}
function osc(type, f0, f1, dur, vol, delay, out) {
  if (!AC) return; try {
    var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + (delay || 0); o.type = type;
    o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.03, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out || SFX); o.start(t); o.stop(t + dur + 0.05);
  } catch (e) {}
}
function tone(fr, dur, vol, type, gap, delay) { for (var i = 0; i < fr.length; i++) osc(type || 'triangle', fr[i], fr[i], dur, vol, (delay || 0) + i * (gap || dur)); }
function pop() { osc('sine', 420, 1300, 0.1, 0.2); noise(0.05, 2200, 0.12, 'bandpass'); }
function boing() { osc('sine', 260, 720, 0.18, 0.14); osc('triangle', 520, 300, 0.22, 0.05, 0.12); }
function whoosh(d) { noise(d || 0.9, 300, 0.4, 'bandpass', 0, 2600); }
function splash() { noise(0.7, 2600, 0.55, 'bandpass', 0, 500); noise(0.35, 600, 0.5, 'lowpass'); for (var i = 0; i < 7; i++) osc('sine', rnd(500, 900), rnd(1200, 2200), 0.07, 0.06, 0.12 + i * 0.06); }
function bubbles(n) { for (var i = 0; i < (n || 6); i++) osc('sine', rnd(350, 600), rnd(900, 1500), 0.06, 0.05, i * rnd(0.06, 0.14)); }
function clunk() { osc('sine', 180, 70, 0.18, 0.25); noise(0.08, 900, 0.18, 'lowpass'); }
function tick() { osc('square', 1500, 1500, 0.04, 0.07); }
function beep(n) { osc('sine', 880 + (n || 0) * 220, 880 + (n || 0) * 220, 0.12, 0.12); osc('sine', 1760 + (n || 0) * 440, 0, 0.1, 0.04, 0.03); }
function chime() { tone([784, 988, 1175, 1568], 0.22, 0.17, 'triangle', 0.08); tone([1568, 1976], 0.4, 0.06, 'sine', 0.12); }
function sparkle() { for (var i = 0; i < 8; i++) osc('sine', 1700 + Math.random() * 1800, 0, 0.12, 0.05, i * 0.05); }
function buzz() { tone([220, 160], 0.18, 0.15, 'square', 0.14); }
function ding() { osc('triangle', 1320, 1320, 0.5, 0.18); osc('sine', 2640, 2640, 0.35, 0.06, 0.02); }
function magic() { tone([523, 659, 784, 1047, 1319, 1568, 2093], 0.2, 0.1, 'sine', 0.07); noise(1.4, 3000, 0.08, 'highpass', 0, 8000); }
function drumroll(d) { if (!AC) return; var n = Math.floor(d / 0.05); for (var i = 0; i < n; i++) noise(0.05, 1800, 0.08 + 0.25 * i / n, 'bandpass', i * 0.05); osc('sine', 90, 55, 0.5, 0.5, d); noise(0.6, 5000, 0.3, 'highpass', d); }
function cheer(d) { noise(d || 2, 1100, 0.22, 'bandpass', 0, 1500); noise(d || 2, 2400, 0.1, 'bandpass', 0.1); for (var i = 0; i < 10; i++) osc('triangle', rnd(700, 1300), rnd(900, 1700), 0.15, 0.025, rnd(0, (d || 2) * 0.7)); }
function fanfare() { tone([523, 659, 784], 0.15, 0.16, 'square', 0.12); tone([1047], 0.7, 0.18, 'triangle', 0, 0.38); tone([784, 1319], 0.7, 0.07, 'sine', 0, 0.38); }
function boom(v) { v = v || 1; osc('sine', 150, 30, 1.0, 0.7 * v); noise(1.2, 900, 0.5 * v, 'lowpass', 0, 90); }
function crackle(dl) { for (var i = 0; i < 10; i++) noise(0.04, 4000, 0.12, 'highpass', (dl || 0) + i * 0.05 + Math.random() * 0.04); }
function rocket() { osc('sawtooth', 300, 1500, 0.55, 0.04); noise(0.55, 1500, 0.15, 'bandpass', 0, 4000); }
function sad() { tone([392, 370, 349, 330], 0.22, 0.09, 'triangle', 0.18); }
/* صوت التحريك المستمر */
var STIRN = null;
function stirSound(on) {
  if (!AC) return;
  try {
    if (on && !STIRN) { var s = AC.createBufferSource(); s.buffer = NOISE; s.loop = true; var f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.2; var g = AC.createGain(); g.gain.value = 0.0001; s.connect(f); f.connect(g); g.connect(SFX); s.start(); STIRN = { s: s, f: f, g: g }; }
    if (!on && STIRN) { var n = STIRN; STIRN = null; n.g.gain.setTargetAtTime(0.0001, AC.currentTime, 0.1); setTimeout(function () { try { n.s.stop(); } catch (e) {} }, 500); }
  } catch (e) {}
}
function stirSoundLevel(k) { if (STIRN && AC) { try { STIRN.g.gain.setTargetAtTime(0.0001 + 0.35 * k, AC.currentTime, 0.05); STIRN.f.frequency.setTargetAtTime(600 + 900 * k, AC.currentTime, 0.05); } catch (e) {} } }
/* موسيقى: عرض مرح، وتسلّل خفيف أثناء البحث، واحتفال في الختام */
var MM = { mode: '', next: 0, step: 0 };
var SHOWM = [523, 659, 784, 880, 784, 659, 587, 659, 698, 880, 1047, 880, 784, 698, 659, 587];
var SHOWB = [131, 131, 165, 165, 175, 175, 196, 147];
var SNEAK = [196, 0, 233, 0, 262, 0, 233, 0, 196, 0, 175, 0, 196, 233, 262, 294];
function musicMode(m) {
  MM.mode = m; if (!AC) return; MM.next = AC.currentTime + 0.1; MM.step = 0;
  try { MUS.gain.setTargetAtTime(m ? (m === 'finale' ? 0.55 : m === 'sneak' ? 0.5 : 0.36) : 0.0001, AC.currentTime, 0.5); } catch (e) {}
}
function musicTick() {
  if (!AC || !MM.mode || MUTED) return;
  while (MM.next < AC.currentTime + 0.25) {
    var t = MM.next - AC.currentTime, s = MM.step;
    if (MM.mode === 'sneak') {
      var f = SNEAK[s % 16]; if (f) osc('triangle', f, 0, 0.12, 0.08, t, MUS);
      if (s % 4 === 0) osc('sine', 98, 0, 0.25, 0.12, t, MUS);
      if (s % 2 === 1) noise(0.03, 6000, 0.03, 'highpass', t, 0, MUS);
      MM.next += 0.19;
    } else if (MM.mode === 'finale') {
      osc('square', SHOWM[s % 16] * 1, 0, 0.12, 0.045, t, MUS); osc('triangle', SHOWM[(s + 4) % 16] * 0.5, 0, 0.14, 0.05, t, MUS);
      if (s % 2 === 0) osc('sine', SHOWB[(s / 2 | 0) % 8], 0, 0.22, 0.12, t, MUS);
      if (s % 4 === 0) osc('sine', 120, 40, 0.15, 0.22, t, MUS); if (s % 4 === 2) noise(0.08, 3000, 0.08, 'highpass', t, 0, MUS);
      MM.next += 0.15;
    } else {
      osc('triangle', SHOWM[s % 16], 0, 0.18, 0.06, t, MUS);
      if (s % 2 === 0) osc('sine', SHOWB[(s / 2 | 0) % 8], 0, 0.3, 0.09, t, MUS);
      if (s % 4 === 0) osc('sine', 110, 45, 0.12, 0.14, t, MUS); if (s % 2 === 1) noise(0.04, 7000, 0.025, 'highpass', t, 0, MUS);
      MM.next += 0.2;
    }
    MM.step++;
  }
}
function setMute(m) { MUTED = m; if (MASTER) MASTER.gain.value = m ? 0 : 1; if (m) { try { speechSynthesis.cancel(); } catch (e) {} } refreshHUD(); }

/* ---------- الكلام: فقاعة مكتوبة + نطق عربي إن توفّر ---------- */
var VOICES = { host: { av: 'host', n: HOST, p: 0.9, r: 0.95 } };
function speakerOf(i) { return i < 0 ? VOICES.host : { av: R[i].id, n: R[i].name, p: 1.35, r: 1.02 }; }
function say(txt, who, noVoice) {
  var sp = speakerOf(who === undefined ? -1 : who); LASTMSG = { t: txt, w: who };
  showBubble(txt, sp);
  var g = (who === undefined || who < 0) ? O.host : (CH[who] && CH[who].visible ? CH[who] : (V && V.mini));
  talk(g, Math.min(4, 0.9 + txt.length * 0.045));
  if (noVoice) return;
  try {
    if (MUTED || !window.speechSynthesis) return;
    var vs = speechSynthesis.getVoices().filter(function (v) { return /^ar/i.test(v.lang); });
    if (!vs.length) return;
    speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(txt.replace(/[«»!؟]/g, ' ').replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, '')); u.lang = vs[0].lang; u.voice = vs[0]; u.rate = sp.r; u.pitch = sp.p; speechSynthesis.speak(u);
  } catch (e) {}
}

/* ---------- واجهة الشاشة (عربية من اليمين إلى اليسار) ---------- */
function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
var AVC = { host: '#6FD6FF', sand: '#E9C27A', salt: '#F4F7FF', oil: '#FFC21A', sugar: '#FFF3E6', pebble: '#A9B4C8', salad: '#7CD957' };
var AVS = { host: 'drop', oil: 'drop', salt: 'sq', sugar: 'sq bow', pebble: 'blob', sand: '', salad: 'sal' };
function avatar(id, small) { return '<span class="av ' + (AVS[id] || '') + (small ? ' sm' : '') + '" style="--c:' + AVC[id] + '"><b></b><b></b><i></i></span>'; }
var CSS = '#gh-ui{position:fixed;inset:0;pointer-events:none;z-index:2147483000;font-family:Cairo,Tahoma,Arial,sans-serif;direction:rtl;color:#F5F7FF;overflow:hidden;overflow:clip;-webkit-tap-highlight-color:transparent}' +
  '#gh-ui *{box-sizing:border-box}' +
  '#gh-ui .bar{position:absolute;top:max(8px,env(safe-area-inset-top));right:8px;left:8px;display:flex;gap:6px;align-items:center;flex-wrap:wrap}' +
  '#gh-ui .ttl{pointer-events:auto;font-family:Lalezar,Cairo,sans-serif;font-size:16px;padding:3px 12px;border-radius:999px;background:linear-gradient(135deg,#ff5fa2,#b28cff);color:#fff;box-shadow:0 0 14px rgba(255,95,162,.6);text-shadow:0 1px 0 #6a1b4a}' +
  '#gh-ui .pr{display:flex;gap:4px;align-items:center;background:rgba(14,10,40,.82);border:2px solid #5CE1FF;border-radius:999px;padding:3px 6px;box-shadow:0 0 10px rgba(92,225,255,.4)}' +
  '#gh-ui .pv{position:relative;display:inline-flex;border-radius:50%;padding:2px;border:2px solid transparent;transition:all .4s}' +
  '#gh-ui .pv.cur{border-color:#FFE14D;animation:ghp 1s infinite}' +
  '#gh-ui .pv.sol{border-color:#5CE1FF;box-shadow:0 0 10px #5CE1FF}#gh-ui .pv.het{border-color:#FFA43A;box-shadow:0 0 10px #FFA43A}' +
  '#gh-ui .pv.todo{opacity:.45}' +
  '#gh-ui .pv em{position:absolute;bottom:-6px;left:-4px;font-style:normal;font-size:11px}' +
  '@keyframes ghp{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}' +
  '#gh-ui .chip{pointer-events:auto;background:rgba(14,10,40,.85);border:2px solid #FFE14D;border-radius:999px;padding:2px 10px;font-weight:800;font-size:14px;box-shadow:0 0 10px rgba(255,225,77,.45)}' +
  '#gh-ui .chip.bump{animation:ghb .6s}@keyframes ghb{40%{transform:scale(1.35)}}' +
  '#gh-ui .ib{pointer-events:auto;background:rgba(14,10,40,.88);border:2px solid #FF5FA2;color:#fff;border-radius:12px;min-width:38px;height:34px;font-size:16px;font-family:inherit;box-shadow:0 0 10px rgba(255,95,162,.45);cursor:pointer}' +
  '#gh-ui .sp{flex:1}' +
  '#gh-ui .av{--c:#fff;position:relative;display:inline-block;flex:0 0 44px;width:44px;height:44px;border-radius:50%;background:var(--c);border:3px solid #1d1035;box-shadow:0 0 12px var(--c)}' +
  '#gh-ui .av.sm{flex-basis:24px;width:24px;height:24px;border-width:2px;box-shadow:none}' +
  '#gh-ui .av.sq{border-radius:28%}#gh-ui .av.drop{border-radius:50% 50% 46% 46%/64% 64% 36% 36%}#gh-ui .av.blob{border-radius:46% 54% 42% 58%/58% 46% 54% 42%}' +
  '#gh-ui .av.sal{background:radial-gradient(circle at 30% 70%,#FF4D4D 0 22%,transparent 23%),radial-gradient(circle at 75% 35%,#FF8C1A 0 16%,transparent 17%),var(--c)}' +
  '#gh-ui .av.bow:before{content:"";position:absolute;top:-6px;left:50%;width:16px;height:8px;margin-left:-8px;background:#FF5FA2;border-radius:50%}' +
  '#gh-ui .av b{position:absolute;top:36%;width:13%;height:19%;border-radius:50%;background:#1d1035}#gh-ui .av b:first-child{right:28%}#gh-ui .av b:nth-child(2){left:28%}' +
  '#gh-ui .av i{position:absolute;left:50%;top:58%;width:30%;height:16%;border:2px solid #1d1035;border-top:none;border-radius:0 0 99px 99px;transform:translateX(-50%)}' +
  '#gh-ui .av.sm b{top:34%}#gh-ui .av.sm i{border-width:1.5px}' +
  '#gh-ui .bub{position:absolute;bottom:max(12px,env(safe-area-inset-bottom));right:8px;left:8px;margin:auto;max-width:620px;pointer-events:auto;background:linear-gradient(135deg,rgba(40,22,96,.96),rgba(14,10,40,.96));border:2px solid #5CE1FF;border-radius:20px;padding:9px 11px;display:flex;gap:10px;align-items:flex-start;font-size:15.5px;line-height:1.75;box-shadow:0 0 22px rgba(92,225,255,.45);animation:ghin .45s cubic-bezier(.2,1.6,.4,1)}' +
  '#gh-ui .bub .nm{display:block;font-family:Lalezar,Cairo,sans-serif;font-size:14px;color:#FFE14D;line-height:1.2}' +
  '#gh-ui .bub .tx{flex:1;min-height:28px}' +
  '#gh-ui .bub .rp{background:none;border:none;color:#C9D3F2;font-size:17px;pointer-events:auto;cursor:pointer;padding:0 2px}' +
  '@keyframes ghin{0%{transform:scale(.6) translateY(30px);opacity:0}100%{transform:none;opacity:1}}' +
  '#gh-ui .hint{position:absolute;left:50%;top:calc(max(8px,env(safe-area-inset-top)) + 50px);transform:translateX(-50%);max-width:94vw;text-align:center;background:rgba(14,10,40,.9);border:2px solid #FFE14D;border-radius:16px;padding:7px 15px;font-weight:800;font-size:15px;color:#FFE14D;box-shadow:0 0 20px rgba(255,225,77,.55);animation:ghh 1.4s infinite;pointer-events:auto}' +
  '@keyframes ghh{0%,100%{box-shadow:0 0 10px rgba(255,225,77,.45)}50%{box-shadow:0 0 28px rgba(255,225,77,.95)}}' +
  '#gh-ui .sheet{position:absolute;bottom:max(10px,env(safe-area-inset-bottom));right:8px;left:8px;margin:auto;max-width:600px;max-height:62vh;overflow:auto;pointer-events:auto;background:linear-gradient(160deg,rgba(33,18,84,.97),rgba(12,10,40,.97));border:3px solid #FF5FA2;border-radius:22px;padding:12px 14px;box-shadow:0 0 34px rgba(255,95,162,.5);animation:ghup .45s cubic-bezier(.2,1.5,.4,1)}' +
  '@keyframes ghup{0%{transform:translateY(60px);opacity:0}100%{transform:none;opacity:1}}' +
  '#gh-ui .sheet.shk{animation:ghshk .45s}@keyframes ghshk{20%{transform:translateX(-10px)}40%{transform:translateX(10px)}60%{transform:translateX(-7px)}80%{transform:translateX(7px)}}' +
  '#gh-ui .sheet h3{margin:0 0 6px;display:flex;gap:8px;align-items:center;font-family:Lalezar,Cairo,sans-serif;font-weight:400;font-size:20px;color:#FFE14D;text-shadow:0 0 10px rgba(255,225,77,.6);line-height:1.3}' +
  '#gh-ui .sheet .q{font-size:15.5px;line-height:1.75;margin:2px 0 6px}' +
  '#gh-ui .opts{display:grid;gap:9px;margin-top:6px}#gh-ui .opts.two{grid-template-columns:1fr 1fr}' +
  '#gh-ui .btn{pointer-events:auto;display:block;width:100%;text-align:center;text-decoration:none;background:linear-gradient(135deg,#2c1f74,#1a1450);border:2px solid #5CE1FF;color:#fff;border-radius:16px;padding:11px 10px;font-size:15.5px;font-family:inherit;font-weight:800;line-height:1.5;cursor:pointer;box-shadow:0 0 10px rgba(92,225,255,.35);transition:transform .15s}' +
  '#gh-ui .btn:active{transform:scale(.95)}#gh-ui .btn .ic{display:block;font-size:30px;line-height:1.2}' +
  '#gh-ui .btn.sol{border-color:#5CE1FF;background:linear-gradient(160deg,#0f5a86,#1a1450);box-shadow:0 0 16px rgba(92,225,255,.6)}' +
  '#gh-ui .btn.het{border-color:#FFA43A;background:linear-gradient(160deg,#8a3d12,#1a1450);box-shadow:0 0 16px rgba(255,164,58,.6)}' +
  '#gh-ui .btn.go{background:linear-gradient(135deg,#FFB36B,#FF5FA2);border-color:#FFE14D;color:#1a0b2e;animation:ghg 1.4s infinite}' +
  '@keyframes ghg{0%,100%{box-shadow:0 0 10px rgba(255,95,162,.5)}50%{box-shadow:0 0 26px rgba(255,225,77,.95)}}' +
  '#gh-ui .btn.ok{border-color:#7CFF6B!important;background:linear-gradient(135deg,#1d7a3a,#123a2a)!important;box-shadow:0 0 22px rgba(124,255,107,.85)!important}' +
  '#gh-ui .btn.no{border-color:#FF4D5E!important;background:#4a1222!important;opacity:.75}' +
  '#gh-ui .fb{min-height:0;margin-top:8px;font-size:15px;line-height:1.75;border-radius:12px}#gh-ui .fb:not(:empty){padding:7px 10px;background:rgba(255,255,255,.07)}' +
  '#gh-ui .meter{position:absolute;left:50%;bottom:calc(max(12px,env(safe-area-inset-bottom)) + 110px);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:2px;pointer-events:none}' +
  '#gh-ui .meter svg{filter:drop-shadow(0 0 8px #5CE1FF)}#gh-ui .meter b{font-family:Lalezar,Cairo,sans-serif;font-size:17px;color:#fff;text-shadow:0 0 8px #000}' +
  '#gh-ui .cmp{position:absolute;left:50%;bottom:calc(max(12px,env(safe-area-inset-bottom)) + 112px);transform:translateX(-50%);width:150px;height:150px;pointer-events:none}' +
  '#gh-ui .cmp .ring{position:absolute;inset:28px;border-radius:50%;border:3px dashed rgba(255,255,255,.35)}' +
  '#gh-ui .cmp .ey{position:absolute;width:56px;height:28px;margin:-14px 0 0 -28px;border-radius:999px;background:rgba(14,10,40,.9);border:2px solid #6c6cae;font-size:12px;font-weight:800;text-align:center;line-height:24px;color:#aab;transition:all .3s}' +
  '#gh-ui .cmp .ey.on{border-color:#7CFF6B;color:#fff;background:#1d5a2a;box-shadow:0 0 14px #7CFF6B}' +
  '#gh-ui .cmp .md{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-family:Lalezar,Cairo,sans-serif;font-size:20px;text-shadow:0 0 8px #000}' +
  '#gh-ui .cd{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);font-family:Lalezar,Cairo,sans-serif;font-size:96px;color:#FFE14D;text-shadow:0 0 30px #FF5FA2,0 4px 0 #1d1035;animation:ghcd .9s ease-out forwards;pointer-events:none}' +
  '@keyframes ghcd{0%{transform:translate(-50%,-50%) scale(2.2);opacity:0}25%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) scale(.7)}}' +
  '#gh-ui .boom{position:absolute;left:50%;top:34%;transform:translate(-50%,-50%);font-family:Lalezar,Cairo,sans-serif;font-size:clamp(30px,10.5vw,58px);width:max-content;max-width:94vw;text-align:center;line-height:1.25;color:#fff;-webkit-text-stroke:2px #1d1035;text-shadow:0 0 24px var(--c),0 5px 0 #1d1035;animation:ghbm 1.6s cubic-bezier(.2,1.6,.4,1) forwards;pointer-events:none}' +
  '@keyframes ghbm{0%{transform:translate(-50%,-50%) scale(.2) rotate(-12deg);opacity:0}20%{transform:translate(-50%,-50%) scale(1.1) rotate(4deg);opacity:1}75%{opacity:1}100%{transform:translate(-50%,-70%) scale(1);opacity:0}}' +
  '#gh-ui .toast{position:absolute;left:50%;top:30%;transform:translateX(-50%);background:rgba(14,10,40,.92);border:2px solid var(--c,#5CE1FF);border-radius:14px;padding:7px 14px;font-weight:800;font-size:15px;max-width:88vw;text-align:center;box-shadow:0 0 18px var(--c,#5CE1FF);animation:ghin .35s, ghfo .5s 2.2s forwards;pointer-events:none}' +
  '@keyframes ghfo{to{opacity:0}}' +
  '#gh-ui .cf{position:absolute;top:-20px;width:9px;height:14px;border-radius:2px;animation:ghfall linear forwards}@keyframes ghfall{to{transform:translate(40px,96vh) rotate(720deg);opacity:.2}}' +
  '#gh-ui .menu{position:absolute;top:52px;left:8px;width:290px;max-width:86vw;pointer-events:auto;background:linear-gradient(160deg,rgba(29,16,72,.97),rgba(12,10,40,.97));border:2px solid #FF5FA2;border-radius:16px;padding:8px;display:flex;flex-direction:column;gap:6px;box-shadow:0 0 22px rgba(255,95,162,.45);animation:ghin .3s}' +
  '#gh-ui .menu .btn{font-size:14px;padding:8px}#gh-ui .cred{font-size:11.5px;color:#c9c2f0;line-height:1.7;padding:4px}' +
  '#gh-ui .defs{display:grid;gap:8px;margin:6px 0}#gh-ui .defs div{border-radius:14px;padding:8px 10px;font-size:14.5px;line-height:1.7;background:rgba(255,255,255,.06)}' +
  '#gh-ui .stars{font-size:40px;text-align:center;letter-spacing:6px;filter:drop-shadow(0 0 10px #FFE14D)}' +
  '#gh-ui .medal{text-align:center;font-family:Lalezar,Cairo,sans-serif;font-size:26px;color:#FFE14D;text-shadow:0 0 14px #FF5FA2}' +
  '#gh-ui table{width:100%;border-collapse:separate;border-spacing:0 5px;font-size:13.5px;line-height:1.5}#gh-ui td{padding:5px 6px;background:rgba(255,255,255,.06);vertical-align:middle}#gh-ui td:first-child{border-radius:0 10px 10px 0}#gh-ui td:last-child{border-radius:10px 0 0 10px}' +
  '#gh-ui .tg{display:inline-block;border-radius:99px;padding:1px 8px;font-weight:800;font-size:12.5px;white-space:nowrap}#gh-ui .tg.s{background:#0f5a86;border:1px solid #5CE1FF}#gh-ui .tg.h{background:#8a3d12;border:1px solid #FFA43A}' +
  '#gh-ui .tip{font-size:14px;line-height:1.7;margin-top:8px;padding:8px 10px;border-radius:12px;border:1px dashed #B28CFF;background:rgba(178,140,255,.1)}' +
  '@media (max-height:520px){#gh-ui .sheet{max-height:72vh;padding:8px 10px}#gh-ui .btn{padding:7px}#gh-ui .btn .ic{font-size:22px}#gh-ui .meter,#gh-ui .cmp{bottom:96px;transform:translateX(-50%) scale(.8)}}';
function buildUI() {
  if (UI) return;
  if (!document.getElementById('gh-css')) {
    var st = el('style'); st.id = 'gh-css'; st.textContent = CSS; document.head.appendChild(st);
    var lk = el('link'); lk.rel = 'stylesheet'; lk.href = 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;800&family=Lalezar&display=swap'; document.head.appendChild(lk);
    try { if (document.fonts && document.fonts.load) { document.fonts.load('64px Lalezar').then(function () { redrawLabels(); }); setTimeout(redrawLabels, 2500); } } catch (e) {}
  }
  UI = el('div'); UI.id = 'gh-ui';
  var bar = el('div', 'bar');
  bar.appendChild(el('span', 'ttl', 'الغمّيضة الكبرى'));
  O.pr = el('span', 'pr'); O.pv = [];
  for (var i = 0; i < 6; i++) { var p = el('span', 'pv todo', avatar(R[i].id, 1) + '<em></em>'); O.pr.appendChild(p); O.pv.push(p); }
  bar.appendChild(O.pr);
  O.score = el('span', 'chip', '⭐ ٠'); bar.appendChild(O.score);
  bar.appendChild(el('span', 'sp'));
  var hb = el('button', 'ib', '❓'); hb.setAttribute('aria-label', 'القواعد'); hb.onclick = function () { audioInit(); rulesSheet(); }; bar.appendChild(hb);
  O.mute = el('button', 'ib', '🔊'); O.mute.setAttribute('aria-label', 'الصوت'); O.mute.onclick = function () { setMute(!MUTED); }; bar.appendChild(O.mute);
  var mb = el('button', 'ib', '☰'); mb.setAttribute('aria-label', 'القائمة'); mb.onclick = toggleMenu; bar.appendChild(mb);
  UI.appendChild(bar);
  O.bub = el('div', 'bub'); O.bub.style.display = 'none';
  O.bubAv = el('span', ''); O.bubBody = el('div', 'tx'); var rp = el('button', 'rp', '🔁'); rp.setAttribute('aria-label', 'أعد الكلام'); rp.onclick = function () { if (LASTMSG) say(LASTMSG.t, LASTMSG.w); };
  O.bub.appendChild(O.bubAv); O.bub.appendChild(O.bubBody); O.bub.appendChild(rp); UI.appendChild(O.bub);
  O.hint = el('div', 'hint'); O.hint.style.display = 'none'; O.hint.onclick = function () { if (O.hintFn) { audioInit(); O.hintFn(); } }; UI.appendChild(O.hint);
  UI.addEventListener('scroll', function () { UI.scrollTop = 0; UI.scrollLeft = 0; });
  document.body.appendChild(UI); refreshHUD();
}
var TYPE = null;
function showBubble(t, sp) {
  if (!UI) return; if (O.sheet) return;
  O.bub.style.display = 'none'; void O.bub.offsetWidth; O.bub.style.display = 'flex'; O.bub.style.borderColor = AVC[sp.av] || '#5CE1FF';
  O.bubAv.innerHTML = avatar(sp.av);
  O.bubBody.innerHTML = '<span class="nm">' + sp.n + '</span><span class="tt"></span>'; var tt = O.bubBody.querySelector('.tt');
  if (TYPE) clearInterval(TYPE); var n = 0;
  TYPE = setInterval(function () { n += 2; tt.textContent = t.slice(0, n); if (n >= t.length) { clearInterval(TYPE); TYPE = null; } }, 26);
}
function hideBubble() { if (O.bub) O.bub.style.display = 'none'; }
function hint(t, fn) { if (!UI) return; O.hintFn = fn || null; if (!t) { O.hint.style.display = 'none'; return; } O.hint.innerHTML = t; O.hint.style.display = 'block'; O.hint.style.cursor = fn ? 'pointer' : 'default'; }
function closeSheet() { if (O.sheet) { O.sheet.remove(); O.sheet = null; } }
function sheet(html, col) { closeSheet(); hideBubble(); O.sheet = el('div', 'sheet', html); if (col) { O.sheet.style.borderColor = col; } UI.appendChild(O.sheet); return O.sheet; }
function shakeSheet() { if (!O.sheet) return; O.sheet.classList.remove('shk'); void O.sheet.offsetWidth; O.sheet.classList.add('shk'); }
function toast(t, col) { if (!UI) return; [].forEach.call(UI.querySelectorAll('.toast'), function (x) { x.remove(); }); var e = el('div', 'toast', t); e.style.setProperty('--c', col || '#5CE1FF'); UI.appendChild(e); setTimeout(function () { e.remove(); }, 2900); }
function boomText(t, col) { if (!UI) return; [].forEach.call(UI.querySelectorAll('.boom'), function (x) { x.remove(); }); var e = el('div', 'boom', t); e.style.setProperty('--c', col || '#FF5FA2'); UI.appendChild(e); setTimeout(function () { e.remove(); }, 1700); }
function countText(t) { if (!UI) return; var e = el('div', 'cd', t); UI.appendChild(e); setTimeout(function () { e.remove(); }, 950); }
function confetti(n) {
  if (!UI) return; var cols = ['#FFE14D', '#5CE1FF', '#FF5FA2', '#7CFF6B', '#FFA43A', '#B28CFF'];
  for (var i = 0; i < (n || 70); i++) { var c = el('i', 'cf'); c.style.left = (Math.random() * 100) + 'vw'; c.style.background = cols[i % 6]; c.style.animationDuration = (1.8 + Math.random() * 2.2) + 's'; c.style.animationDelay = (Math.random() * 0.6) + 's'; UI.appendChild(c); (function (c) { setTimeout(function () { c.remove(); }, 4800); })(c); }
}
function bump(e) { if (!e) return; e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }
function score() { var n = 0; S.res.forEach(function (r) { if (r && r.ok) n++; }); return n; }
function refreshHUD() {
  if (!UI) return;
  for (var i = 0; i < 6; i++) {
    var p = O.pv[i], r = S.res[i], cls = 'pv';
    if (r) cls += R[i].type === 'sol' ? ' sol' : ' het'; else if (i === CUR && PH !== 'idle' && PH !== 'finale') cls += ' cur'; else cls += ' todo';
    p.className = cls; p.querySelector('em').textContent = r ? (r.ok ? '⭐' : '✔️') : '';
  }
  var sc = score(); if (O.score.textContent !== '⭐ ' + ar(sc)) { O.score.textContent = '⭐ ' + ar(sc); bump(O.score); }
  O.mute.textContent = MUTED ? '🔇' : '🔊';
}
/* مقياس التحريك الدائري */
function stirMeter(on) {
  if (O.meter) { O.meter.remove(); O.meter = null; } if (!on || !UI) return;
  O.meter = el('div', 'meter', '<svg width="96" height="96" viewBox="0 0 96 96"><circle cx="48" cy="48" r="40" fill="rgba(14,10,40,.8)" stroke="#2c2a55" stroke-width="9"/><circle id="ghSt" cx="48" cy="48" r="40" fill="none" stroke="#5CE1FF" stroke-width="9" stroke-linecap="round" stroke-dasharray="251.3" stroke-dashoffset="251.3" transform="rotate(-90 48 48)"/><text x="48" y="58" text-anchor="middle" font-size="30">🌀</text></svg><b>حرّك!</b>');
  UI.appendChild(O.meter);
}
function setStir(k) { if (!O.meter) return; var c = O.meter.querySelector('#ghSt'); c.setAttribute('stroke-dashoffset', String(251.3 * (1 - k))); c.setAttribute('stroke', k >= 1 ? '#7CFF6B' : '#5CE1FF'); O.meter.querySelector('b').textContent = k >= 1 ? 'ممتاز!' : 'حرّك! ' + ar(Math.round(k * 100)) + '٪'; }
/* بوصلة الجهات الأربع */
var SECN = ['الأمام', 'اليمين', 'الخلف', 'اليسار'];
function compass(on) {
  if (O.cmp) { O.cmp.remove(); O.cmp = null; } if (!on || !UI) return;
  O.cmp = el('div', 'cmp', '<div class="ring"></div><div class="md">👀</div>'); O.cmpE = [];
  var pos = [[50, 92], [92, 50], [50, 8], [8, 50]];
  for (var i = 0; i < 4; i++) { var e = el('div', 'ey', SECN[i]); e.style.left = pos[i][0] + '%'; e.style.top = pos[i][1] + '%'; O.cmp.appendChild(e); O.cmpE.push(e); }
  UI.appendChild(O.cmp);
}
function setCompass(i, on) { if (O.cmpE && O.cmpE[i]) O.cmpE[i].className = 'ey' + (on ? ' on' : ''); }
function toggleMenu() {
  audioInit();
  if (O.menu) { O.menu.remove(); O.menu = null; return; }
  O.menu = el('div', 'menu'); UI.appendChild(O.menu);
  function add(t, fn) { var b = el('button', 'btn', t); b.onclick = function () { if (O.menu) { O.menu.remove(); O.menu = null; } fn(); }; O.menu.appendChild(b); }
  add('❓ قواعد البطولة', rulesSheet);
  add('💬 ماذا أفعل الآن؟', function () { if (LASTMSG) say(LASTMSG.t, LASTMSG.w); else say(MSG.welcome); });
  add('↺ ابدأ البطولة من جديد', function () {
    var re = O.sheet ? O.restoreSheet : null;
    var c = sheet('<h3>البدء من جديد؟</h3><div class="q">ستُمحى نتائجك في هذا الجهاز وتبدأ البطولة من أولها.</div><div class="opts two"><button class="btn het" id="gy">نعم، من جديد</button><button class="btn" id="gn">إلغاء</button></div>');
    c.querySelector('#gy').onclick = function () { closeSheet(); resetAll(); };
    c.querySelector('#gn').onclick = function () { closeSheet(); if (re) re(); };
  });
  O.menu.appendChild(el('div', 'cred', CREDITS));
}
function rulesSheet() {
  var re = O.sheet ? O.restoreSheet : null;
  var c = sheet('<h3>' + avatar('host') + ' قواعد البطولة</h3><div class="q">ستّة متسابقين يحاولون الاختباء. أنت «الكاشف»: ابحث عن كل واحد من الجهات الأربع، ثم احكم وبرّر بدليل رأيته بعينك.</div><div class="defs"><div>' + LEARN[0] + '</div><div>' + LEARN[1] + '</div></div><div class="tip">🎯 النجاح: خمسة أحكام صحيحة مبرّرة من ستة على الأقل.</div><div class="opts" style="margin-top:10px"><button class="btn go" id="gk">فهمت! 👍</button></div>');
  c.querySelector('#gk').onclick = function () { closeSheet(); if (re) re(); else if (LASTMSG) showBubble(LASTMSG.t, speakerOf(LASTMSG.w)); };
}

/* ---------- بناء العالم ووضع كل شيء في مكانه ---------- */
var HOSTP = { x: 0, y: 4.5, z: -3.4 }, CS = 1.25;
function buildWorld() {
  O.sp = makePool(1400, 0.32); O.big = makePool(1200, 0.95);
  O.sandC = new THREE.Color(0xC9A46A); COLS.push(O.sandC);
  buildLights(); buildStage(); buildTurntable(); buildPedestals();
  buildPodium('sol', 5.4, 0.9, 0x5CE1FF, '#5CE1FF', 'المحاليل', 'ذابت فلا نراها');
  buildPodium('het', -5.4, 0.9, 0xFFA43A, '#FFA43A', 'المخاليط غير المتجانسة', 'نرى مكوّناتها بأعيننا');
  buildSpots(); buildTitle();
  O.host = makeHost(); O.host.userData.sc = 1; O.host.position.set(HOSTP.x, HOSTP.y, HOSTP.z); ROOT.add(O.host);
  for (var i = 0; i < 6; i++) {
    var c = makeChar(i); c.userData.sc = 0.78; c.scale.setScalar(0.78); ROOT.add(c); CH.push(c);
    var v = makeVessel(i); ROOT.add(v.g); VS.push(v);
  }
  O.spoon = makeSpoon(); O.spoon.visible = false;
}
function contReset(v) {
  v.ph = 'empty'; v.dis = 0; v.cloud = 0; v.L = 0; v.STI = 0; v.found = 0; v.rip = 0; v.vort = 0;
  var c = v.c; if (c.set) { c.set.on.fill(0); c.set.s.fill(0); hideSet(c.set); } c.L = 0; c.cloud = 0;
  if (c.bed) { c.bed.scale.y = 0.001; c.bedM.opacity = 0; } if (c.lay) { c.lay.visible = false; c.layHi.material.opacity = 0; }
  if (c.rocks) c.rocks.forEach(function (r) { r.m.visible = false; }); if (c.pcs) c.pcs.forEach(function (p) { p.m.visible = false; });
  ['mini', 'crown', 'twk', 'ghost', 'bang'].forEach(function (k) { if (v[k]) { v[k].parent && v[k].parent.remove(v[k]); v[k] = null; } });
  if (v.waterM) { v.waterM.color.copy(v.wc0); v.waterM.opacity = 0.2; }
}
/* الحالة النهائية لخليط صُنِّف من قبل (عند الاستئناف) */
function contFinal(v) {
  contDrop(v); var c = v.c, id = c.id;
  if (c.set) { var st = c.set; for (var i = 0; i < st.n; i++) { var k = i * 3; st.p[k] = st.rest[k]; st.p[k + 1] = st.rest[k + 1]; st.p[k + 2] = st.rest[k + 2]; if (id === 'salt' || id === 'sugar' || id === 'oil') st.s[i] = 0; } writeSet(st); }
  if (id === 'salt' || id === 'sugar') v.dis = 1;
  if (id === 'oil') { c.L = 1; v.L = 1; } if (id === 'sand') { c.bed.scale.y = 0.09; c.bed.position.y = BOT + 0.045; c.bedM.opacity = 0.95; }
  if (c.rocks) c.rocks.forEach(function (r) { r.m.position.copy(r.rest); r.landed = 1; });
  if (c.pcs) c.pcs.forEach(function (p) { p.m.position.copy(p.rest); p.m.rotation.set(p.rr.x, p.rr.y, p.rr.z); });
  v.ph = 'rest'; contUpdate(v, 0.016);
}
function podiumWorld(key, n) { var P = POD[key], w = P.slots[Math.min(n, 5)].clone(); P.g.localToWorld(w); ROOT.worldToLocal(w); return w; }
function layoutAll() {
  POD.sol.n = 0; POD.het.n = 0;
  for (var i = 0; i < 6; i++) {
    var v = VS[i], c = CH[i]; contReset(v); if (v.g.parent !== ROOT) ROOT.attach(v.g); v.g.rotation.set(0, 0, 0);
    if (S.res[i]) {
      var key = R[i].type, w = podiumWorld(key, POD[key].n++); v.g.position.copy(w); v.g.scale.setScalar(0.34); contFinal(v); decorate(v, true);
      c.visible = false; PED[i].lbl.material.opacity = 0.45;
    } else {
      v.g.position.set(PED[i].x, PED[i].top, PED[i].z); v.g.scale.setScalar(0.36);
      c.visible = true; c.position.set(PED[i].cx, FLOOR_Y, PED[i].cz); c.rotation.set(0, 0, 0); c.userData.sc = 0.78; c.scale.setScalar(0.78); c.userData.mood = 'happy'; PED[i].lbl.material.opacity = 1;
    }
  }
}
/* زينة بعد التصنيف: تاج للمحلول، وشخصية صغيرة تطلّ من الحافة للمخلوط غير المتجانس */
function decorate(v, quick) {
  if (v.r.type === 'sol') {
    var cr = crownMesh(1.35); cr.position.set(0, CUPH + 0.3, 0); v.g.add(cr); v.crown = cr; outlineAll(cr, 0.03);
    var cg = glow(0xFFE14D, 2.2, 0.55); cg.position.y = 0.2; cr.add(cg);
    addTwinkles(v, quick ? 0.4 : 0);
  } else {
    var m = makeChar(v.i); m.userData.sc = 0.55; m.scale.setScalar(0.55); m.userData.mood = 'blush';
    var ca = 0; if (!quick) { var cp = camPos(new V3()); v.g.worldToLocal(cp); ca = Math.atan2(cp.x, cp.z); }
    var rr5 = v.bowl ? 1.2 : 1.05; m.position.set(Math.sin(ca) * rr5, v.bowl ? 1.25 : CUPH - 0.35, Math.cos(ca) * rr5);
    v.g.add(m); v.mini = m;
  }
}
function addTwinkles(v, op) {
  var n = 170, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (var i = 0; i < n; i++) { var r = 1.02 * Math.sqrt(Math.random()), a = rnd(0, 2 * PI); pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = rnd(BOT + 0.12, WTOP - 0.08); pos[i * 3 + 2] = Math.sin(a) * r; }
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  var m = new THREE.PointsMaterial({ size: 0.16 * CFG.scale, map: glowTex(), vertexColors: true, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending });
  var p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 16; p.userData = { scan: op ? -1 : 99, lvl: op || 1, ph: new Float32Array(n).map(function () { return rnd(0, 6.28); }) }; v.cont.add(p); v.twk = p;
}
function twinkleUpdate(v) {
  var p = v.twk; if (!p) return; var u = p.userData, pos = p.geometry.attributes.position.array, col = p.geometry.attributes.color.array, n = pos.length / 3;
  for (var i = 0; i < n; i++) { var on = pos[i * 3 + 1] >= u.scan ? 1 : 0, f = on * u.lvl * (0.35 + 0.65 * Math.max(0, Math.sin(T * 3 + u.ph[i]))); col[i * 3] = 0.75 * f; col[i * 3 + 1] = 0.95 * f; col[i * 3 + 2] = f; }
  p.geometry.attributes.color.needsUpdate = true; p.material.size = 0.16 * CFG.scale * (v.g.scale.x < 0.5 ? 0.8 : 1);
}

/* ---------- تسلسل البطولة ---------- */
function vWorld(v, y) { var w = new V3(0, y || 0, 0); v.g.localToWorld(w); ROOT.worldToLocal(w); return w; }
function onStart() {
  if (PH !== 'idle') return; audioInit(); PH = 'intro'; pop();
  tween(0.5, function (k) { O.startBtn.scale.setScalar(1 - eIn(k)); }, function () { O.startBtn.visible = false; });
  hint(null); musicMode('show');
  if (S.done) { PH = 'finale'; spotsFocus(null, 'party'); resultsSheet(); return; }
  if (S.started && S.i > 0) { say('أهلًا بعودتك يا كاشف! لنكمل البطولة من حيث توقّفنا.'); later(2.2, function () { roundStart(S.i); }); return; }
  /* دخول المقدّم من السماء على نافورة ماء */
  var h = O.host, to = h.position.clone(); h.position.set(to.x, to.y + 7, to.z); drumroll(1.2);
  tween(1.3, function (k) { h.position.y = lerp(to.y + 7, to.y, eOut(k)); h.rotation.y = (1 - k) * 6.28 * 2; if (Math.random() < 0.7) emit(O.sp, h.position.x + rnd(-0.4, 0.4), h.position.y - 0.2, h.position.z + rnd(-0.4, 0.4), 0, -rnd(1, 3), 0, 0x5CE1FF, 0.8, 0, 0.5); }, function () {
    splash(); burst(new V3(to.x, to.y + 0.3, to.z), 70, [0x5CE1FF, 0xffffff, 0xB28CFF], 3.5, 1.2, 2, 1); ripple(ROOT, to.x, FLOOR_Y + 0.02, to.z, 0x5CE1FF, 0.3, 2.4, 1.1); cheer(1.8); confetti(50);
    S.started = 1; saveS();
    seq([[MSG.welcome], [MSG.intro], [MSG.role, 'هيّا نبدأ! 🎉']], function () { roundStart(0); });
  });
}
/* سلسلة جُمَل بزرّ «التالي» */
function seq(lines, done, k) {
  k = k || 0; var L = lines[k]; say(L[0], L[2]);
  var b = el('button', 'btn go', L[1] || 'التالي ◀'); b.style.marginTop = '6px'; b.style.padding = '6px'; b.style.fontSize = '14px';
  b.onclick = function () { audioInit(); pop(); if (k + 1 < lines.length) seq(lines, done, k + 1); else { hideBubble(); done(); } };
  setTimeout(function () { if (O.bubBody && LASTMSG && LASTMSG.t === L[0]) O.bubBody.appendChild(b); }, 350);
}
function roundStart(i) {
  CUR = i; RD = R[i]; V = VS[i]; PH = 'enter'; O.restoreSheet = null; refreshHUD(); musicMode('show');
  var c = CH[i], P = PED[i];
  spotsFocus(new V3(P.x, FLOOR_Y, P.z)); drumroll(1.0);
  say('المتسابق رقم ' + ar(i + 1) + ': «' + RD.name + '»!');
  later(1.1, function () {
    /* الكأس تطير إلى منصّة الفحص وتكبر */
    var from = V.g.position.clone(), to = new V3(0, PLAT_Y, 0); whoosh(1.2);
    tween(1.5, function (k) { var e = ease(k); V.g.position.lerpVectors(from, to, e); V.g.position.y += Math.sin(PI * k) * 2.2; V.g.scale.setScalar(lerp(0.36, CS, eOut(k))); V.g.rotation.y = (1 - e) * PI * 2; if (Math.random() < 0.6) { var w = V.g.position; emit(O.sp, w.x + rnd(-0.3, 0.3), w.y + 0.5, w.z + rnd(-0.3, 0.3), 0, 0.3, 0, NEON[(Math.random() * 6) | 0], 0.9, 0, 0.5); } },
      function () { O.plat.attach(V.g); clunk(); ripple(ROOT, 0, PLAT_Y + 0.03, 0, 0xFF5FA2, 0.8, 3.2, 0.8); spotsFocus(new V3(0, PLAT_Y, 0)); });
    /* المتسابق يقفز إلى أمام المنصّة */
    var cf = c.position.clone(), ct = new V3(0, PLAT_Y, 2.25);
    tween(1.4, function (k) { var e = ease(k); c.position.lerpVectors(cf, ct, e); c.position.y += Math.abs(Math.sin(PI * k * 3)) * 0.8 * (1 - k * 0.5); var s = lerp(0.78, 1.15, e); c.userData.sc = s; c.scale.setScalar(s); }, function () { boing(); mood(c, 'wow'); }, 0.25);
    later(1.9, function () {
      say(RD.boast, i); mood(c, 'happy');
      later(Math.min(3.2, 1 + RD.boast.length * 0.035), predictSheet);
    });
  });
}
function predictSheet() {
  PH = 'predict'; O.restoreSheet = predictSheet;
  var c = sheet('<h3>' + avatar(RD.id) + ' ماذا تتوقّع؟</h3><div class="q">' + RD.pred + '</div><div class="opts two"><button class="btn sol" data-p="0"><span class="ic">🫥</span>سيختفي فلن أراه</button><button class="btn het" data-p="1"><span class="ic">👀</span>سيبقى ظاهرًا وسأجده</button></div>', '#B28CFF');
  [].forEach.call(c.querySelectorAll('[data-p]'), function (b) { b.onclick = function () { audioInit(); pop(); O.pred = +b.getAttribute('data-p'); O.restoreSheet = null; closeSheet(); dive(); }; });
}
function dive() {
  PH = 'dive'; var c = CH[CUR], top = PLAT_Y + (V.bowl ? 1.4 : WTOP) * CS;
  say(V.bowl ? 'هيّا يا فريق السلطة، اقفزوا إلى الطبق!' : 'إلى الماء يا ' + RD.name + '!'); drumroll(0.9);
  var from = c.position.clone();
  tween(1.15, function (k) {
    var e = ease(k); c.position.set(lerp(from.x, 0, e), lerp(from.y, top, eIn(k)) + Math.sin(PI * Math.min(1, k * 1.15)) * 3.4, lerp(from.z, 0, e));
    c.rotation.x = -k * PI * 2; var s = lerp(1.15, V.bowl ? 0.8 : 0.6, eIn(k)); c.scale.setScalar(s);
  }, function () {
    c.visible = false; c.rotation.x = 0; splash(); bubbles(9); SHAKE = 0.7;
    var sp = new V3(0, top, 0);
    burst(sp, 90, V.bowl ? [0x7CD957, 0xFF4D4D, 0xFF8C1A, 0xffffff] : [0x9FE6FF, 0xffffff, 0x5CE1FF], 4, 1.1, 6, 0.6);
    ripple(ROOT, 0, top + 0.02, 0, 0x9FE6FF, 0.4, 2.6, 0.9); later(0.2, function () { ripple(ROOT, 0, top + 0.02, 0, 0xffffff, 0.3, 1.9, 0.8); });
    V.rip = 1; V.ripT = 0; contDrop(V);
    later(1.3, stirPhase);
  });
  boing();
}
var STIR = { p: 0, rate: 0 };
function stirPhase() {
  PH = 'stir'; STIR.p = 0; STIR.rate = 0; V.ph = 'stir';
  say(V.bowl ? MSG.stirSalad : MSG.stir); hint('🌀 ارسم دوائر بإصبعك على الشاشة', function () { addStir(0.08); });
  stirMeter(true); stirSound(true);
  V.g.add(O.spoon); O.spoon.visible = true; O.spoon.scale.setScalar(0.01); O.spoonA = 0;
  tween(0.4, function (k) { O.spoon.scale.setScalar(eBack(k) * (V.bowl ? 0.75 : 1)); });
}
function addStir(d) {
  if (PH !== 'stir') return; STIR.p = Math.min(1, STIR.p + d); STIR.rate = Math.min(1.6, STIR.rate + d * 9);
  setStir(STIR.p); if (V.c.id === 'salt' || V.c.id === 'sugar') V.dis = STIR.p;
  if (STIR.p >= 1) stirDone();
}
function stirDone() {
  PH = 'settle'; V.ph = 'settle'; chime(); boomText('ممتاز! 🌀', '#5CE1FF'); hint(null);
  later(0.6, function () { stirMeter(false); }); stirSound(false);
  tween(0.5, function (k) { O.spoon.scale.setScalar((1 - eIn(k)) * (V.bowl ? 0.75 : 1)); O.spoon.position.y += 0.05; }, function () { O.spoon.visible = false; if (O.spoon.parent) O.spoon.parent.remove(O.spoon); });
  say(V.bowl ? MSG.settleSalad : MSG.settle);
  [3, 2, 1].forEach(function (n, k) { later(0.9 + k * 1.0, function () { countText(ar(n)); tick(); }); });
  later(4.0, seekPhase);
}
function seekPhase() {
  PH = 'seek'; V.ph = 'rest'; musicMode('sneak'); V.found = 0;
  setSectorsVisible(true); compass(true); O.arrows.visible = true;
  say((V.bowl ? MSG.seekBowl : MSG.seek).replace('{n}', RD.name));
  hint('👀 تحرّك حول ' + (V.bowl ? 'الطبق' : 'الكأس') + ' أو اسحبها لتدور — والمس ما تراه!');
  spotsFocus(new V3(0, PLAT_Y + 1, 0));
}
/* عين الكاشف: نحسب الجهة التي تنظر منها الكاميرا إلى الكأس */
var _cl = new V3();
function seekTrack(dt) {
  if (PH !== 'seek' || !O.sec) return; var cam = getCam(); if (!cam) return;
  camPos(_cl); O.plat.worldToLocal(_cl);
  var a = Math.atan2(_cl.x, _cl.z), k = ((Math.round(a / (PI / 2)) % 4) + 4) % 4, s = O.sec[k];
  for (var i = 0; i < 4; i++) { var q = O.sec[i]; if (!q.on) q.m.opacity = 0.45 + (i === k ? 0.3 + 0.2 * Math.sin(T * 10) : 0); }
  if (!s.on) { s.t += dt; if (s.t > 0.45) lightSector(k); }
}
function lightSector(k) {
  var s = O.sec[k]; if (s.on) return; s.on = 1; s.m.color.set(0x7CFF6B); if (O.lin) s.m.color.convertSRGBToLinear(); s.m.opacity = 1; s.eye.material.opacity = 0.9; beep(cntOn()); setCompass(k, 1);
  var w = new V3(); s.eye.getWorldPosition(w); ROOT.worldToLocal(w); burst(w, 24, [0x7CFF6B, 0xffffff], 2, 0.7, 2, 1);
  if (cntOn() === 4) seekDone();
}
function cntOn() { var n = 0; O.sec.forEach(function (s) { n += s.on; }); return n; }
function seekDone() {
  PH = 'seekdone'; chime(); O.arrows.visible = false; hint(null); boomText('فحصتَ الجهات الأربع! 👀', '#7CFF6B');
  later(0.6, function () { compass(false); say(MSG.seekDone); });
  later(2.0, verdictSheet);
}
function onVesselTap(v, pt) {
  if (v !== V || ['seek', 'seekdone', 'verdict', 'evidence'].indexOf(PH) < 0) return;
  var lp = v.g.worldToLocal(pt.clone()), y = lp.y, reg = y < 0.85 ? 'bottom' : y > WTOP - 0.3 ? 'top' : 'mid';
  var w = pt.clone(); ROOT.worldToLocal(w);
  if (v.r.where === 'all' || v.r.where === reg) {
    ding(); burst(w, 40, [0xFFE14D, 0xffffff, NEON[2]], 2.6, 0.9, 2, 1); ripple(ROOT, w.x, w.y, w.z, 0xFFE14D, 0.2, 1.4, 0.7, false);
    if (!v.found) { v.found = 1; boomText('وجدتُك! 🔦', '#FFE14D'); later(0.5, function () { say(v.r.found, v.i); }); spotsFocus(w); }
    else toast('نعم، هنا! ' + (reg === 'bottom' ? 'في القاع' : reg === 'top' ? 'فوق الماء' : 'في الطبق') + ' 🔦', '#FFE14D');
  } else {
    bubbles(4); ripple(ROOT, w.x, w.y, w.z, 0x9FE6FF, 0.2, 1.2, 0.7, false);
    toast(v.r.type === 'sol' ? 'لا شيء هنا… الماء صافٍ بلون واحد 💧' : 'الماء صافٍ هنا… ابحث في مكان آخر! 🔍', '#9FE6FF');
  }
}
function verdictSheet() {
  PH = 'verdict'; O.restoreSheet = verdictSheet; if (O.vTry === undefined || O.vRound !== CUR) { O.vTry = 0; O.vRound = CUR; O.vBad = {}; }
  var c = sheet('<h3>' + avatar('host') + ' احكم يا كاشف!</h3><div class="q">' + MSG.verdict.replace('{m}', RD.mix) + '</div><div class="opts two"><button class="btn sol" data-t="sol"><span class="ic">💧</span>محلول</button><button class="btn het" data-t="het"><span class="ic">🧩</span>مخلوط غير متجانس</button></div><div class="fb"></div>');
  [].forEach.call(c.querySelectorAll('[data-t]'), function (b) {
    var t = b.getAttribute('data-t'); if (O.vBad[t]) { b.classList.add('no'); b.disabled = true; }
    b.onclick = function () {
      audioInit(); if (b.disabled) return;
      if (t === RD.type) {
        b.classList.add('ok'); chime(); boomText('حكم صحيح! ✅', '#7CFF6B'); O.vFirst = O.vTry === 0; burst(vWorld(V, 2), 60, [0x7CFF6B, 0xffffff, 0xFFE14D], 3.5, 1, 2, 1); mood(O.host, 'wow', 1.2); hostHop();
        [].forEach.call(c.querySelectorAll('[data-t]'), function (x) { x.disabled = true; });
        O.restoreSheet = null; later(1.2, evidenceSheet);
      } else {
        O.vTry++; O.vBad[t] = 1; b.classList.add('no'); b.disabled = true; buzz(); shakeSheet(); mood(O.host, 'sad', 1.6);
        c.querySelector('.fb').innerHTML = '🤔 ' + RD.vHint; talk(O.host, 2.5);
      }
    };
  });
  if (O.vTry > 0) c.querySelector('.fb').innerHTML = '🤔 ' + RD.vHint;
}
function evidenceSheet() {
  PH = 'evidence'; O.restoreSheet = evidenceSheet; if (O.eRound !== CUR) { O.eRound = CUR; O.eTry = 0; O.eBad = {}; O.eOrder = shuffle([0, 1, 2]); }
  var h = '<h3>' + avatar('host') + ' ما دليلك؟</h3><div class="q">' + MSG.evidence + '</div><div class="opts">';
  O.eOrder.forEach(function (k) { h += '<button class="btn" data-e="' + k + '">' + RD.ev[k][0] + '</button>'; });
  var c = sheet(h + '</div><div class="fb"></div>', '#FFE14D');
  [].forEach.call(c.querySelectorAll('[data-e]'), function (b) {
    var k = +b.getAttribute('data-e'), e = RD.ev[k]; if (O.eBad[k]) { b.classList.add('no'); b.disabled = true; }
    b.onclick = function () {
      audioInit(); if (b.disabled) return;
      if (e[1]) {
        b.classList.add('ok'); chime(); sparkle(); boomText('دليل مقنع! 🔍', '#FFE14D'); O.eFirst = O.eTry === 0; mood(O.host, 'wow', 1.2); hostHop();
        [].forEach.call(c.querySelectorAll('[data-e]'), function (x) { x.disabled = true; });
        O.restoreSheet = null; later(1.2, function () { closeSheet(); reveal(); });
      } else {
        O.eTry++; O.eBad[k] = 1; b.classList.add('no'); b.disabled = true; buzz(); shakeSheet(); mood(O.host, 'sad', 1.6);
        c.querySelector('.fb').innerHTML = '🤔 ' + e[2];
      }
    };
  });
}
function hostHop() { var h = O.host, y0 = HOSTP.y; tween(0.6, function (k) { h.position.y = y0 + Math.sin(PI * k) * 0.9; h.rotation.y += 0.25; }, function () { h.position.y = y0; }); boing(); }
function reveal() {
  PH = 'reveal'; hint(null); compass(false); setSectorsVisible(false); O.arrows.visible = false;
  if (RD.type === 'sol') {
    musicMode(''); magic(); spotsFocus(vWorld(V, 1.2));
    addTwinkles(V, 0); var tw = V.twk; tw.userData.scan = WTOP + 0.1;
    var disc = new THREE.Mesh(new THREE.CircleGeometry(1.12, 40), GLOWM(0x5CE1FF, 0.55)); disc.rotation.x = -PI / 2; disc.renderOrder = 17; V.cont.add(disc);
    tween(1.8, function (k) { var y = lerp(WTOP, BOT, ease(k)); disc.position.y = y; tw.userData.scan = y; disc.material.opacity = 0.55 * Math.sin(PI * Math.min(1, k * 1.1)); }, function () { V.cont.remove(disc); });
    var gh = ghostFace(); gh.position.set(0, 1.3, 0); gh.material.opacity = 0; V.cont.add(gh); V.ghost = gh;
    tween(0.8, function (k) { gh.material.opacity = 0.85 * k; gh.scale.setScalar(lerp(0.4, 1.5, eBack(k))); }, null, 1.4);
    tween(3.0, function (k) { gh.position.y = 1.3 + Math.sin(k * PI * 4) * 0.08; }, null, 2.2);
    later(1.6, function () { say(RD.reveal, CUR); sparkle(); });
    later(4.6, function () {
      tween(0.7, function (k) { gh.material.opacity = 0.9 * (1 - k); }, function () { if (V.ghost) { V.cont.remove(V.ghost); V.ghost = null; } });
      decorate(V); var cr = V.crown, y1 = cr.position.y; cr.position.y = y1 + 3; fanfare(); cheer(2.2); confetti(80);
      tween(0.9, function (k) { cr.position.y = lerp(y1 + 3, y1, eOut(k)); cr.rotation.y = k * 6; }, function () { burst(vWorld(V, CUPH + 0.75), 90, [0xFFE14D, 0xffffff, 0x5CE1FF], 4, 1.2, 2, 1); });
      tw.userData.lvl = 1; tween(2.5, function (k) { tw.userData.lvl = lerp(1, 0.4, k); });
      later(1.3, function () { say(MSG.solNote.replace('{n}', RD.id === 'salt' ? 'الملح' : 'السكر')); });
      later(1.3 + 4.4, predictFeedback);
    });
  } else {
    spotsFocus(vWorld(V, V.bowl ? 0.8 : RD.where === 'top' ? WTOP : 0.5)); drumroll(0.8);
    later(0.9, function () {
      var bang = bigGlyph('!', 1.6, '#FFE14D'); bang.position.set(0, (V.bowl ? 1.4 : CUPH) + 1.25, 0); V.g.add(bang); V.bang = bang;
      tween(0.5, function (k) { bang.scale.setScalar(1.6 * eBack(k)); });
      decorate(V); var m = V.mini, p1 = m.position.clone(); m.position.y -= 1.2; mood(m, 'blush');
      tween(0.7, function (k) { m.position.y = lerp(p1.y - 1.2, p1.y, eBack(k)); });
      pop(); boomText('انكشف! 🔦', '#FFA43A'); cheer(1.8); burst(vWorld(V, V.bowl ? 1.3 : CUPH), 70, [0xFFA43A, 0xFFE14D, 0xffffff], 3.5, 1, 3, 1);
      later(0.7, function () { say(RD.reveal, CUR); });
      later(2.6, function () { tween(0.4, function (k) { bang.material.opacity = 1 - k; }, function () { if (V.bang) { V.g.remove(V.bang); V.bang = null; } }); });
      later(0.9 + Math.min(4.2, 1.6 + RD.reveal.length * 0.035), predictFeedback);
    });
  }
}
function ghostFace(col) {
  var c = cvs(256, 256), x = c.getContext('2d');
  x.shadowColor = '#5CE1FF'; x.shadowBlur = 30; x.fillStyle = 'rgba(200,245,255,0.55)'; rr(x, 34, 40, 188, 176, 46); x.fill();
  x.shadowBlur = 0; x.lineWidth = 7; x.strokeStyle = 'rgba(29,16,53,0.85)'; rr(x, 34, 40, 188, 176, 46); x.stroke();
  [[96, 112], [160, 112]].forEach(function (e, k) { x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(e[0], e[1], 20, 25, 0, 0, 2 * PI); x.fill(); x.lineWidth = 5; x.strokeStyle = '#1d1035'; x.stroke();
    x.fillStyle = '#1d1035'; if (k === 1) { x.lineWidth = 8; x.beginPath(); x.moveTo(146, 114); x.quadraticCurveTo(160, 100, 174, 114); x.stroke(); } else { x.beginPath(); x.arc(e[0] + 3, e[1] + 4, 11, 0, 2 * PI); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(e[0] + 7, e[1], 4, 0, 2 * PI); x.fill(); } });
  x.lineWidth = 8; x.strokeStyle = '#7a1840'; x.lineCap = 'round'; x.beginPath(); x.arc(128, 150, 30, 0.15 * PI, 0.85 * PI); x.stroke();
  x.fillStyle = 'rgba(255,111,168,0.75)'; x.beginPath(); x.arc(68, 158, 15, 0, 2 * PI); x.fill(); x.beginPath(); x.arc(188, 158, 15, 0, 2 * PI); x.fill();
  var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 18; s.raycast = function () {}; return s;
}
function predictFeedback() {
  var ok = (O.pred === 0) === (RD.type === 'sol'); toast(ok ? MSG.predOk : MSG.predNo, ok ? '#7CFF6B' : '#B28CFF');
  later(1.4, flyToPodium);
}
function flyToPodium() {
  PH = 'fly'; var key = RD.type, P = POD[key], i = CUR, v = V;
  ROOT.attach(v.g); var from = v.g.position.clone(), to = podiumWorld(key, P.n++), s0 = v.g.scale.x, r0 = v.g.rotation.y; whoosh(1.3);
  var col = key === 'sol' ? [0x5CE1FF, 0xffffff, 0xB28CFF] : [0xFFA43A, 0xFFE14D, 0xFF5FA2];
  say(key === 'sol' ? 'إلى منصّة «المحاليل»!' : 'إلى منصّة «المخاليط غير المتجانسة»!');
  tween(1.7, function (k) { var e = ease(k); v.g.position.lerpVectors(from, to, e); v.g.position.y += Math.sin(PI * k) * 3.2; v.g.scale.setScalar(lerp(s0, 0.34, e)); v.g.rotation.y = lerp(r0, 0, e);
    for (var j = 0; j < 3; j++) emit(O.sp, v.g.position.x + rnd(-0.25, 0.25), v.g.position.y + rnd(0, 0.8), v.g.position.z + rnd(-0.25, 0.25), 0, -0.2, 0, col[j], 1.1, 0, 0.6); },
  function () {
    clunk(); pop(); cheer(1.5); P.flash = 1.5; ripple(ROOT, to.x, to.y + 0.02, to.z, P.col, 0.3, 1.6, 0.8); burst(new V3(to.x, to.y + 1, to.z), 70, col, 3.4, 1.1, 2, 1); confetti(40);
    S.res[i] = { ok: !!(O.vFirst && O.eFirst), v: !!O.vFirst, e: !!O.eFirst, p: O.pred }; S.i = i + 1; saveS();
    PED[i].lbl.material.opacity = 0.45; refreshHUD();
    if (S.res[i].ok) toast('⭐ حكم صحيح ودليل صحيح من المحاولة الأولى!', '#FFE14D');
    later(1.6, function () { if (i < 5) { say(MSG.next); later(1.4, function () { roundStart(i + 1); }); } else finale(); });
  });
}
function finale() {
  PH = 'finale'; CUR = -1; V = null; refreshHUD(); musicMode('finale'); spotsFocus(null, 'party'); fanfare(); cheer(3); confetti(120);
  /* المتسابقون يعودون ويرقصون أمام منصّتيهم */
  for (var i = 0; i < 6; i++) {
    var c = CH[i], key = R[i].type, P = POD[key], w = new V3(0, 0.63, 1.55 + (i % 3) * 0.1); var idx = 0; for (var j = 0; j < i; j++) if (R[j].type === key) idx++;
    w.x = (idx - (key === 'sol' ? 0.5 : 1.5)) * 0.9; P.g.localToWorld(w); ROOT.worldToLocal(w); w.y = FLOOR_Y;
    c.visible = true; c.rotation.set(0, 0, 0); c.position.set(w.x, FLOOR_Y + 6, w.z); c.userData.sc = 0.62; c.scale.setScalar(0.62); c.userData.dance = 1; c.userData.home = w;
    (function (c, w, d) { tween(0.9, function (k) { c.position.y = lerp(FLOOR_Y + 6, w.y, eOut(k)); }, function () { pop(); burst(new V3(w.x, w.y + 0.3, w.z), 20, NEON, 2, 0.8, 2, 1); }, d); })(c, w, i * 0.25);
  }
  say(MSG.finale);
  O.fw = 0; O.fwN = 0;
  later(7.5, resultsSheet);
}
function fireworksTick(dt) {
  if (PH !== 'finale' || O.fwN > 16) return; O.fw -= dt; if (O.fw > 0) return; O.fw = 0.45; O.fwN++;
  var sol = O.fwN % 2 === 0, P = POD[sol ? 'sol' : 'het'], base = new V3(0, 0, 0); P.g.localToWorld(base); ROOT.worldToLocal(base);
  var tgt = new V3(base.x * 0.7 + rnd(-1.2, 1.2), base.y + rnd(3.6, 5.2), base.z + rnd(-1.5, 0.5)); rocket();
  var st = base.clone(); st.y += 1;
  tween(0.6, function (k) { emit(O.sp, lerp(st.x, tgt.x, k), lerp(st.y, tgt.y, eOut(k)), lerp(st.z, tgt.z, k), rnd(-0.2, 0.2), -0.5, rnd(-0.2, 0.2), 0xFFE14D, 0.5, 0, 1); }, function () {
    boom(0.6); crackle(0.3);
    if (sol) firework(tgt, [[0x5CE1FF, 0xffffff, 0x7CFF6B, 0xB28CFF][(O.fwN / 2 | 0) % 4]], 110, 3.4);
    else firework(tgt, [0xFF5FA2, 0xFFE14D, 0x7CFF6B, 0xFFA43A, 0x5CE1FF, 0xB28CFF], 110, 3.4);
  });
}
function resultsSheet() {
  var sc = score(), tr = TIERS[sc >= 5 ? 0 : sc >= 3 ? 1 : 2]; S.done = 1; saveS(); PH = 'finale'; O.restoreSheet = resultsSheet;
  var rows = '';
  for (var i = 0; i < 6; i++) {
    var r = S.res[i] || {}, ev = R[i].ev.filter(function (e) { return e[1]; })[0][0];
    rows += '<tr><td style="white-space:nowrap">' + avatar(R[i].id, 1) + ' ' + R[i].mix + '</td><td><span class="tg ' + (R[i].type === 'sol' ? 's">محلول' : 'h">مخلوط غير متجانس') + '</span><br><small>' + ev + '</small></td><td style="text-align:center;font-size:18px">' + (r.ok ? '⭐' : '✔️') + '</td></tr>';
  }
  var c = sheet('<div class="medal">' + tr.medal + ' ' + tr.title + '</div><div class="stars">' + '★★★'.slice(0, tr.stars) + '<span style="opacity:.25">' + '★★★'.slice(tr.stars) + '</span></div>' +
    '<div class="q" style="text-align:center"><b>' + ar(sc) + ' من ٦</b> أحكام صحيحة مبرّرة من المحاولة الأولى.<br>' + tr.text + '</div>' +
    '<h3 style="font-size:17px">📋 بطاقة الكاشف</h3><table>' + rows + '</table><div style="font-size:12.5px;opacity:.8">⭐ = حكم ودليل صحيحان من المحاولة الأولى. ✔️ = صحّحته بعد التلميح.</div>' +
    '<h3 style="font-size:17px;margin-top:10px">💡 ماذا اكتشفنا؟</h3><div class="defs"><div>' + LEARN[0] + '</div><div>' + LEARN[1] + '</div></div>' +
    '<div class="tip">🤝 <b>فكّر – زاوج – شارك:</b> قارن بطاقتك مع زميلك. هل اتفقتما في كل حكم وكل دليل؟ اختر خليطًا واحدًا واشرح دليله لصفّك.</div>' +
    '<div class="opts two" style="margin-top:10px"><button class="btn go" id="gAgain">🔁 العب مرة أخرى</button><button class="btn" id="gBack">📖 عودة إلى الكتاب</button></div>', '#FFE14D');
  c.querySelector('#gAgain').onclick = function () { audioInit(); closeSheet(); resetAll(true); };
  c.querySelector('#gBack').onclick = function () { try { window.close(); } catch (e) {} setTimeout(function () { toast('أغلق هذه الصفحة لتعود إلى الكتاب التفاعلي 📖', '#FFE14D'); }, 300); };
  if (sc >= 5) { confetti(100); fanfare(); }
}
function resetAll(go) {
  killTweens(); closeSheet(); stirMeter(false); compass(false); hint(null); stirSound(false);
  S = newS(); saveS(); CUR = -1; V = null; RD = null; PH = 'idle'; O.vRound = O.eRound = -1;
  CH.forEach(function (c) { c.userData.dance = 0; });
  if (O.spoon.parent) O.spoon.parent.remove(O.spoon);
  layoutAll(); setSectorsVisible(false); O.arrows.visible = false; O.plat.rotation.y = 0; spotsFocus(null, 'sweep'); refreshHUD();
  O.host.position.set(HOSTP.x, HOSTP.y, HOSTP.z);
  if (go) { S.started = 1; saveS(); PH = 'intro'; musicMode('show'); say('بطولة جديدة! استعدّ يا كاشف…'); later(2, function () { roundStart(0); }); }
  else { O.startBtn.visible = true; O.startBtn.scale.setScalar(1); hint('✨ المس الزرّ المتوهّج «ابدأ البطولة!» أو المس هنا', onStart); musicMode(''); hideBubble(); }
}

/* ---------- اللمس: نقر، رسم دوائر للتحريك، سحب لتدوير المنصّة ---------- */
var PD = null, PLATV = 0;
function inUI(e) { return e.target && e.target.closest && e.target.closest('#gh-ui') && e.target.closest('#gh-ui') !== e.target; }
function onDown(e) { if (inUI(e)) { PD = null; return; } PD = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: Date.now(), moved: 0 }; audioInit(); }
function onMove(e) {
  if (!PD) return; var dx = e.clientX - PD.lx, dy = e.clientY - PD.ly; PD.lx = e.clientX; PD.ly = e.clientY; var len = Math.hypot(dx, dy); PD.moved += len;
  if (PH === 'stir') { var sz = Math.min(window.innerWidth, window.innerHeight); addStir(len / (sz * 3.4)); }
  else if (['seek', 'seekdone', 'verdict', 'evidence', 'reveal'].indexOf(PH) >= 0 && V) { var d = dx * 0.012; O.plat.rotation.y += d; PLATV = d / 0.016; }
}
function onUp(e) {
  if (!PD) return; var p = PD; PD = null;
  if (p.moved > 22 || Date.now() - p.t > 900) return;
  if (PH === 'stir') { addStir(0.07); return; }
  var cam = getCam(); if (!cam) return;
  var r = CANVAS ? CANVAS.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
  var v = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  RAY.setFromCamera(v, cam);
  var hits = RAY.intersectObjects(TAPS, false);
  for (var i = 0; i < hits.length; i++) { var o = hits[i].object, vis = true, q = o; while (q) { if (!q.visible) { vis = false; break; } q = q.parent; } if (!vis) continue; var f = o.userData.tap; if (f) { f(hits[i].point); return; } }
}

/* ---------- دورة الحياة (واجهة MyWebAR) ---------- */
function tameLights() {
  try { var top = SELF; while (top.parent) top = top.parent;
    top.traverse(function (o) { if (!o.isLight) return; var p = o, ours = false; while (p) { if (p === ROOT) { ours = true; break; } p = p.parent; }
      if (ours) return; if (o.userData.ghOrig === undefined) o.userData.ghOrig = o.intensity; o.intensity = o.userData.ghOrig * 0.15; });
  } catch (e) {}
}
function fitScale() { var ps = (SELF && SELF.parent) ? SELF.parent.scale.x : 1; if (!(ps > 0)) ps = 1; var want = CFG.scale / ps; if (Math.abs(ROOT.scale.x - want) > 1e-9) ROOT.scale.setScalar(want); }
function init(json, init_callbacks) {
  SELF = this; S = loadS(); RAY = new THREE.Raycaster();
  ROOT = new THREE.Group(); ROOT.name = 'GH_ROOT'; ROOT.scale.setScalar(CFG.scale); SELF.add(ROOT);
  var hk = new THREE.Mesh(new THREE.PlaneGeometry(0.01, 0.01), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  hk.frustumCulled = false; hk.onBeforeRender = function (r, s, c) { CAM = c; CANVAS = r.domElement; if (!O.linDone) { O.linDone = 1; try { if (r.outputEncoding === THREE.sRGBEncoding) { linearize(); INST.forEach(applyInstColors); } } catch (e) {} } }; ROOT.add(hk);
  buildWorld(); fitScale(); layoutAll(); READY = true;
  try { window.__GH = {
    pause: function (v) { PAUSED = v; },
    step: function (n, ms) { for (var i = 0; i < n; i++) update({ delta: ms || 33, manual: 1 }); },
    S: function () { return S; }, ph: function () { return PH; }, O: O, V: function () { return V; }, VS: VS, CH: CH,
    call: function (n, a) { var F = { onStart: onStart, roundStart: roundStart, stirAll: function () { addStir(1); }, stir: function (a) { addStir(a); STIR.rate = 1.2; }, sectors: function () { for (var k = 0; k < 4; k++) lightSector(k); }, tap: function (y) { var p = new V3(0, y, 1.1); V.g.localToWorld(p); onVesselTap(V, p); }, resetAll: resetAll, finale: finale, resultsSheet: resultsSheet }; return F[n](a); }
  }; } catch (e) {}
  try { if (window.speechSynthesis) speechSynthesis.getVoices(); } catch (e) {}
}
function start() {
  if (!READY) return;
  buildUI(); tameLights();
  if (PH === 'idle') { hint(S.done ? '🏆 المس الزرّ المتوهّج لترى نتيجتك' : (S.started && S.i > 0 ? '✨ المس الزرّ المتوهّج لتكمل البطولة' : '✨ المس الزرّ المتوهّج لتبدأ البطولة'), onStart);
    if (S.started && S.i > 0 && !S.done) O.startLbl.userData.draw('تابع البطولة!'); }
  if (PH !== 'idle') restoreUI();
  if (!LIS) { LIS = true; window.addEventListener('pointerdown', onDown, true); window.addEventListener('pointermove', onMove, true); window.addEventListener('pointerup', onUp, true); }
  if (AC && AC.state === 'suspended') { try { AC.resume(); } catch (e) {} }
}
function restoreUI() {
  if (PH === 'stir') { stirMeter(true); setStir(STIR.p); hint('🌀 ارسم دوائر بإصبعك على الشاشة', function () { addStir(0.08); }); }
  else if (PH === 'seek') { compass(true); for (var i = 0; i < 4; i++) setCompass(i, O.sec[i].on); hint('👀 تحرّك حول ' + (V && V.bowl ? 'الطبق' : 'الكأس') + ' أو اسحبها لتدور — والمس ما تراه!'); }
  if (O.restoreSheet) O.restoreSheet(); else if (LASTMSG) showBubble(LASTMSG.t, speakerOf(LASTMSG.w));
}
function stop() {
  if (LIS) { window.removeEventListener('pointerdown', onDown, true); window.removeEventListener('pointermove', onMove, true); window.removeEventListener('pointerup', onUp, true); LIS = null; }
  if (UI) { UI.remove(); UI = null; O.sheet = null; O.menu = null; O.meter = null; O.cmp = null; }
  stirSound(false); try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
  if (AC) { try { AC.suspend(); } catch (e) {} }
}
function mywebar_destroy() { stop(); }
var SHAKE = 0, TAME = 0;
function update(event) {
  if (!READY) return; if (PAUSED && !(event && event.manual)) return;
  var m = event && event.time_multiplier ? event.time_multiplier : 1000;
  var dt = Math.min(0.05, ((event && event.delta) || 16) / m); T += dt;
  if (T - TAME > 2) { TAME = T; tameLights(); }
  fitScale();
  for (var i = TW.length - 1; i >= 0; i--) { var w = TW[i]; if (!w) continue; w.t += dt; if (w.t < 0) continue; var k = Math.min(1, w.t / w.d); w.fn(k); if (k >= 1) { var ix = TW.indexOf(w); if (ix >= 0) TW.splice(ix, 1); if (w.done) w.done(); } }
  if (SHAKE > 0) { SHAKE = Math.max(0, SHAKE - dt * 1.5); ROOT.position.set(rnd(-1, 1) * SHAKE * 0.01, rnd(-1, 1) * SHAKE * 0.006, rnd(-1, 1) * SHAKE * 0.01); } else ROOT.position.set(0, 0, 0);
  /* المقدّم */
  var h = O.host; animChar(h, dt, false); faceCam(h, Math.min(1, dt * 4)); h.userData.body.position.y = Math.sin(T * 2.2) * 0.12; h.userData.halo.material.opacity = 0.25 + 0.12 * Math.sin(T * 3);
  h.userData.shadow.position.y = FLOOR_Y + 0.02 - h.position.y; h.userData.armR.rotation.z = h.userData.talk > 0 ? Math.sin(T * 8) * 0.25 : 0;
  /* المتسابقون */
  for (var c = 0; c < CH.length; c++) { var g = CH[c]; if (!g.visible) continue; animChar(g, dt, PH === 'idle' || PH === 'intro' || c !== CUR || g.userData.dance); if (g.rotation.x === 0) faceCam(g, Math.min(1, dt * 5));
    if (g.userData.dance && g.userData.home && PH === 'finale') { g.position.y = g.userData.home.y + Math.abs(Math.sin(T * 6 + c)) * 0.6; g.rotation.y += Math.sin(T * 3 + c) * dt * 2; } }
  /* الأوعية */
  for (var vI = 0; vI < VS.length; vI++) { var v = VS[vI]; if (v.bb) faceCam(v.bb); if (v.mini) { animChar(v.mini, dt, true); faceCam(v.mini, 1); } if (v.crown) { v.crown.rotation.y += dt * 1.2; v.crown.position.y = CUPH + 0.3 + Math.sin(T * 2 + vI) * 0.1; } if (v.twk) twinkleUpdate(v); }
  if (V) {
    if (PH === 'stir') { STIR.rate = Math.max(0, STIR.rate - dt * 1.6); V.STI = lerp(V.STI, clamp(STIR.rate, 0.25, 1), Math.min(1, dt * 5)); stirSoundLevel(V.STI); }
    else V.STI = Math.max(0, V.STI - dt * 1.4);
    contUpdate(V, dt); waterUpdate(V, dt);
    if (O.spoon.visible && O.spoon.parent === V.g) { O.spoonA += dt * (2 + V.STI * 7); var rr = V.bowl ? 0.7 : 0.62; O.spoon.position.set(Math.cos(O.spoonA) * rr, V.bowl ? 0.35 : BOT + 0.05, Math.sin(O.spoonA) * rr); O.spoon.rotation.set(Math.sin(O.spoonA) * 0.35, 0, -Math.cos(O.spoonA) * 0.35); }
  }
  /* المنصّة: قصور ذاتي بعد السحب */
  if (!PD && Math.abs(PLATV) > 0.01) { O.plat.rotation.y += PLATV * dt; PLATV *= Math.pow(0.04, dt); }
  seekTrack(dt); fireworksTick(dt);
  if (O.arrows.visible) O.arrows.rotation.y = -T * 0.8;
  /* الأضواء والزينة */
  O.spots.forEach(function (s) { aimSpot(s, dt); s.bm.opacity = (s.mode === 'party' ? 0.3 : 0.2) + 0.05 * Math.sin(T * 4 + s.ph); });
  for (var l = 0; l < O.leds.length; l++) { var on = ((l + Math.floor(T * 10)) % 6) < 3; O.leds[l].material.opacity = on ? 0.95 : 0.25; }
  O.rim.material.opacity = 0.6 + 0.3 * Math.sin(T * 2.5); O.ttRing.material.opacity = 0.6 + 0.35 * Math.sin(T * 4);
  ['sol', 'het'].forEach(function (key) { var P = POD[key]; P.flash = Math.max(0, P.flash - dt); P.bulbs.forEach(function (b, j) { b.material.opacity = P.flash > 0 ? (((j + Math.floor(T * 14)) % 2) ? 1 : 0.2) : (0.55 + 0.35 * Math.sin(T * 3 + j)); }); P.ring.material.opacity = 0.6 + 0.3 * Math.sin(T * 3) + P.flash * 0.3; });
  O.title.position.y = 7.2 + Math.sin(T * 1.4) * 0.15; O.titleGlow.material.opacity = 0.2 + 0.1 * Math.sin(T * 2);
  if (O.startBtn.visible) { O.startGlow.material.opacity = 0.45 + 0.3 * Math.sin(T * 5); O.startLbl.position.y = 1.5 + Math.sin(T * 3) * 0.12; }
  stepPool(O.sp, dt); stepPool(O.big, dt);
  musicTick();
}
