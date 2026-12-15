// المؤثرات الصوتية (مولّدة بالكامل عبر Web Audio) وصوت الروبوت «رَصَد» (Web Speech)
let ctx = null, master = null;
export const prefs = { sfx: true, voice: true };

function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
export function unlock() { ac(); }

function tone(f, t0, dur, { type = 'sine', vol = 0.3, f2 = null, attack = 0.01 } = {}) {
  const c = ac(); if (!c || !prefs.sfx) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, c.currentTime + t0);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, c.currentTime + t0 + dur);
  g.gain.setValueAtTime(0.0001, c.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
  o.connect(g); g.connect(master);
  o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + 0.05);
}
let noiseBuf = null;
function noise(t0, dur, { vol = 0.25, freq = 1200, q = 1, type = 'bandpass', f2 = null } = {}) {
  const c = ac(); if (!c || !prefs.sfx) return;
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
  s.buffer = noiseBuf; fl.type = type; fl.Q.value = q;
  fl.frequency.setValueAtTime(freq, c.currentTime + t0);
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, c.currentTime + t0 + dur);
  g.gain.setValueAtTime(0.0001, c.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
  s.connect(fl); fl.connect(g); g.connect(master);
  s.start(c.currentTime + t0); s.stop(c.currentTime + t0 + dur + 0.05);
}

export const sfx = {
  tap() { tone(660, 0, 0.08, { type: 'triangle', vol: 0.15 }); },
  ok() { [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.25, { type: 'triangle', vol: 0.22 })); tone(1568, 0.27, 0.35, { vol: 0.08 }); },
  no() { tone(330, 0, 0.18, { type: 'sine', vol: 0.2, f2: 250 }); tone(260, 0.16, 0.25, { type: 'sine', vol: 0.16, f2: 200 }); },
  warn() { tone(880, 0, 0.12, { type: 'square', vol: 0.08 }); tone(660, 0.14, 0.18, { type: 'square', vol: 0.08 }); },
  clue() { tone(988, 0, 0.12, { vol: 0.12 }); tone(1319, 0.08, 0.2, { vol: 0.1 }); },
  open() { noise(0, 0.35, { vol: 0.12, freq: 500, f2: 2400, q: 2 }); [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.2 + i * 0.07, 0.4, { vol: 0.12 })); },
  whoosh() { noise(0, 0.45, { vol: 0.18, freq: 300, f2: 3000, q: 0.8 }); },
  plop() { tone(900, 0, 0.12, { vol: 0.2, f2: 250 }); tone(500, 0.05, 0.1, { vol: 0.1, f2: 1200 }); },
  pour() { noise(0, 1.6, { vol: 0.12, freq: 900, q: 0.6, type: 'lowpass', f2: 500 }); },
  fizz() { noise(0, 2.2, { vol: 0.07, freq: 5000, q: 0.5, type: 'highpass', f2: 7000 }); },
  stir() { for (let i = 0; i < 6; i++) tone(1400 + (i % 2) * 300, i * 0.22, 0.06, { type: 'triangle', vol: 0.05 }); noise(0, 1.4, { vol: 0.05, freq: 700, q: 1 }); },
  grit() { for (let i = 0; i < 9; i++) noise(i * 0.07, 0.05, { vol: 0.2, freq: 2600 + Math.random() * 1500, q: 3 }); },
  squish() { tone(140, 0, 0.35, { type: 'sine', vol: 0.25, f2: 90 }); noise(0.05, 0.3, { vol: 0.08, freq: 400, q: 4, type: 'lowpass' }); },
  click() { tone(1800, 0, 0.03, { type: 'square', vol: 0.05 }); },
  light() { tone(440, 0, 0.6, { vol: 0.08, f2: 880 }); tone(1320, 0.2, 0.5, { vol: 0.05 }); },
  star() { [880, 1109, 1319, 1760].forEach((f, i) => tone(f, i * 0.06, 0.3, { type: 'triangle', vol: 0.14 })); },
  alarm() { for (let i = 0; i < 3; i++) { tone(988, i * 0.34, 0.16, { type: 'square', vol: 0.09 }); tone(740, i * 0.34 + 0.17, 0.16, { type: 'square', vol: 0.09 }); } },
  splash() { noise(0, 0.7, { vol: 0.25, freq: 1800, q: 0.7, f2: 300 }); tone(420, 0, 0.25, { vol: 0.12, f2: 140 }); for (let i = 0; i < 5; i++) tone(900 + Math.random() * 900, 0.15 + i * 0.07, 0.08, { vol: 0.05, f2: 400 }); },
  scan() { tone(300, 0, 1.2, { type: 'sawtooth', vol: 0.035, f2: 1200 }); for (let i = 0; i < 8; i++) tone(1500 + (i % 3) * 200, 0.1 + i * 0.13, 0.05, { type: 'square', vol: 0.03 }); },
  servo() { tone(180, 0, 0.5, { type: 'sawtooth', vol: 0.04, f2: 320 }); noise(0, 0.5, { vol: 0.04, freq: 900, q: 6 }); },
  inflate() { noise(0, 0.9, { vol: 0.12, freq: 600, q: 1.2, f2: 2200 }); tone(200, 0.75, 0.2, { vol: 0.12, f2: 420 }); },
  thrust() { noise(0, 1.4, { vol: 0.14, freq: 220, q: 0.6, type: 'lowpass', f2: 120 }); },
  land() { tone(90, 0, 0.35, { vol: 0.3, f2: 45 }); noise(0, 0.4, { vol: 0.12, freq: 300, q: 0.7, type: 'lowpass' }); },
  bump() { tone(150, 0, 0.12, { type: 'square', vol: 0.12, f2: 80 }); tone(120, 0.16, 0.12, { type: 'square', vol: 0.1, f2: 70 }); },
  shrink() { tone(1400, 0, 1.6, { vol: 0.09, f2: 120 }); noise(0, 1.6, { vol: 0.1, freq: 4000, q: 0.6, f2: 200 }); [1568, 1319, 1047, 784].forEach((f, i) => tone(f, 0.2 + i * 0.25, 0.3, { type: 'triangle', vol: 0.06 })); },
  grow() { tone(120, 0, 1.6, { vol: 0.09, f2: 1400 }); noise(0, 1.6, { vol: 0.1, freq: 200, q: 0.6, f2: 4000 }); [784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.2 + i * 0.25, 0.3, { type: 'triangle', vol: 0.06 })); },
  drip() { tone(1200, 0, 0.18, { vol: 0.18, f2: 400 }); tone(700, 0.12, 0.1, { vol: 0.08, f2: 1400 }); },
  bubbles() { for (let i = 0; i < 10; i++) tone(500 + Math.random() * 900, i * 0.12 + Math.random() * 0.05, 0.07, { vol: 0.05, f2: 1500 }); },
  beep() { tone(1046, 0, 0.07, { type: 'square', vol: 0.05 }); tone(1568, 0.08, 0.09, { type: 'square', vol: 0.05 }); },
  steps() { for (let i = 0; i < 8; i++) tone(110 + (i % 2) * 30, i * 0.18, 0.08, { type: 'triangle', vol: 0.1, f2: 70 }); },
  hum() { tone(220, 0, 0.9, { type: 'sine', vol: 0.05, f2: 260 }); tone(330, 0, 0.9, { type: 'sine', vol: 0.03 }); },
  fanfare() {
    const n = [523, 659, 784, 1047, 784, 1047, 1319];
    n.forEach((f, i) => tone(f, i * 0.13, i === n.length - 1 ? 0.8 : 0.2, { type: 'triangle', vol: 0.2 }));
    noise(0.9, 0.6, { vol: 0.06, freq: 6000, q: 0.5, type: 'highpass' });
  },
};

export function vibrate(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* not supported */ } }

// ---------- السرد ----------
let voice = null, voicesReady = false;
const synth = window.speechSynthesis;
function pickVoice() {
  if (!synth) return;
  const vs = synth.getVoices() || [];
  const ar = vs.filter(v => /^ar/i.test(v.lang));
  const pref = ['ar-SA', 'ar-BH', 'ar-AE', 'ar-KW', 'ar-QA', 'ar-EG', 'ar'];
  ar.sort((a, b) => {
    const s = v => (v.localService ? 0 : 1) * 0 + (pref.findIndex(p => v.lang.startsWith(p)) + 1 || 9) - (/natural|online|premium|enhanced|google/i.test(v.name) ? 5 : 0);
    return s(a) - s(b);
  });
  voice = ar[0] || null;
  voicesReady = vs.length > 0;
}
if (synth) { pickVoice(); synth.onvoiceschanged = pickVoice; }
export const hasVoice = () => !!(synth && voice);
export const voiceChecked = () => voicesReady;

let onTalk = () => {};
export function setTalkHandler(fn) { onTalk = fn; }
let talkTimer = null;
export function say(text, { force = false } = {}) {
  stopSay();
  if (!text || !synth || !voice || (!prefs.voice && !force)) return Promise.resolve();
  return new Promise(res => {
    const u = new SpeechSynthesisUtterance(text.replace(/[«»]/g, ''));
    u.voice = voice; u.lang = voice.lang; u.rate = 0.9; u.pitch = 1.18;
    const done = () => { clearTimeout(talkTimer); onTalk(false); res(); };
    u.onstart = () => onTalk(true);
    u.onend = done; u.onerror = done;
    // بعض المتصفحات لا تطلق onend، فنضع حدًا زمنيًا احتياطيًا
    talkTimer = setTimeout(done, 1200 + text.length * 110);
    try { synth.speak(u); } catch (e) { done(); }
  });
}
export function stopSay() {
  clearTimeout(talkTimer);
  try { synth && synth.cancel(); } catch (e) { /* ignore */ }
  onTalk(false);
}
