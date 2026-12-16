// الأصوات: كل مادة لها صوتها (الحديد جرس، والرمل خشخشة، والحصى طقطقة، والملح زجاج، والماء قطرات)
// فالوعاء النقي يُسمَع نغمة واحدة صافية، والمخلوط يُسمَع ضجيجًا. وموسيقى عود على مقام الحجاز تُولَّد بالشيفرة.
'use strict';
window.P3 = window.P3 || {};
(function (P3) {
  let ctx = null, master = null, musicBus = null, sfxBus = null, rev = null;
  const prefs = { sound: true, music: true, voice: true };

  function ac() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      try { ctx = new C(); } catch (e) { return null; }
      master = ctx.createGain(); master.gain.value = 0.7; master.connect(ctx.destination);
      sfxBus = ctx.createGain(); sfxBus.gain.value = 1; sfxBus.connect(master);
      musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
      // صدى خفيف كأنه داخل سوق مسقوف
      try {
        rev = ctx.createConvolver(); const len = ctx.sampleRate * 1.6, b = ctx.createBuffer(2, len, ctx.sampleRate);
        for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
        rev.buffer = b; const rg = ctx.createGain(); rg.gain.value = 0.22; rev.connect(rg); rg.connect(master);
      } catch (e) { rev = null; }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function out(bus) { return bus || sfxBus; }
  function tone(f, t0, dur, o = {}) {
    const c = ac(); if (!c || !prefs.sound && !o.music) return;
    const os = c.createOscillator(), g = c.createGain(); os.type = o.type || 'sine'; const T = c.currentTime + t0;
    os.frequency.setValueAtTime(f, T); if (o.f2) os.frequency.exponentialRampToValueAtTime(o.f2, T + dur);
    g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(o.vol || 0.2, T + (o.attack || 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, T + dur);
    os.connect(g); g.connect(out(o.bus)); if (o.wet && rev) g.connect(rev); os.start(T); os.stop(T + dur + 0.05);
  }
  let nbuf = null;
  function noise(t0, dur, o = {}) {
    const c = ac(); if (!c || !prefs.sound && !o.music) return;
    if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); const T = c.currentTime + t0;
    s.buffer = nbuf; fl.type = o.ft || 'bandpass'; fl.Q.value = o.q || 1; fl.frequency.setValueAtTime(o.f || 1200, T); if (o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2, T + dur);
    g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(o.vol || 0.2, T + (o.attack || 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, T + dur);
    s.connect(fl); fl.connect(g); g.connect(out(o.bus)); if (o.wet && rev) g.connect(rev); s.start(T, Math.random()); s.stop(T + dur + 0.05);
  }

  // ———— وتر العود (كاربلس–سترونغ) ————
  const ksCache = {};
  function ksBuffer(f) {
    const c = ac(); const key = Math.round(f);
    if (ksCache[key]) return ksCache[key];
    const sr = c.sampleRate, len = Math.floor(sr * 1.6), N = Math.max(2, Math.round(sr / f));
    const b = c.createBuffer(1, len, sr), d = b.getChannelData(0); const ring = new Float32Array(N);
    for (let i = 0; i < N; i++) ring[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(i / N * Math.PI));
    let p = 0;
    for (let i = 0; i < len; i++) { const a = ring[p], nb = ring[(p + 1) % N]; const v = (a + nb) * 0.5 * 0.996; ring[p] = v; d[i] = a; p = (p + 1) % N; }
    return (ksCache[key] = b);
  }
  function pluck(f, t0 = 0, vol = 0.25, bus) {
    const c = ac(); if (!c) return; if (bus === musicBus && !prefs.music) return; if (!bus && !prefs.sound) return;
    const s = c.createBufferSource(), g = c.createGain(), lp = c.createBiquadFilter(); const T = c.currentTime + t0;
    s.buffer = ksBuffer(f); lp.type = 'lowpass'; lp.frequency.value = Math.min(5200, f * 9);
    g.gain.setValueAtTime(vol, T); g.gain.exponentialRampToValueAtTime(0.0001, T + 1.5);
    s.connect(lp); lp.connect(g); g.connect(out(bus)); if (rev) g.connect(rev); s.start(T); s.stop(T + 1.6);
  }

  // مقام الحجاز على «ري»: ري، مي♭، فا♯، صول، لا، سي♭، دو، ري
  const D3 = 146.83; const HJ = [0, 1, 4, 5, 7, 8, 10, 12, 13, 16, 17, 19];
  const nf = (deg, oct = 0) => D3 * Math.pow(2, (HJ[((deg % 7) + 7) % 7] + 12 * (Math.floor(deg / 7) + oct)) / 12);

  // لكل مادة نغمة: الوعاء النقي يغنّي نغمته
  const NOTE = { iron: nf(7, 1), gravel: nf(0, 0), sand: nf(2, 1), salt: nf(4, 1), water: nf(4, 0), lentil: nf(3, 1), pebble: nf(1, 1), silt: nf(1, 0), rice: nf(5, 1), sugar: nf(6, 1), clip: nf(9, 1) };

  // أصوات اصطدام كل مادة (مُقيّدة العدد حتى لا تصير ضجيجًا)
  let budget = 0, lastT = 0;
  const HIT = {
    iron: (v) => { tone(2600 + Math.random() * 900, 0, 0.12, { vol: 0.03 * v, type: 'sine' }); tone(4100, 0, 0.06, { vol: 0.012 * v }); },
    sand: (v) => noise(0, 0.035, { vol: 0.035 * v, f: 6000, q: 0.8, ft: 'highpass' }),
    gravel: (v) => { tone(260 + Math.random() * 120, 0, 0.07, { vol: 0.09 * v, type: 'triangle', f2: 150 }); noise(0, 0.03, { vol: 0.04 * v, f: 1800, q: 2 }); },
    pebble: (v) => { tone(700 + Math.random() * 200, 0, 0.05, { vol: 0.06 * v, type: 'triangle', f2: 420 }); },
    lentil: (v) => tone(1300 + Math.random() * 300, 0, 0.035, { vol: 0.045 * v, type: 'triangle' }),
    rice: (v) => tone(1900 + Math.random() * 300, 0, 0.03, { vol: 0.035 * v, type: 'triangle' }),
    salt: (v) => tone(3200 + Math.random() * 800, 0, 0.08, { vol: 0.025 * v }),
    sugar: (v) => tone(2800 + Math.random() * 600, 0, 0.08, { vol: 0.025 * v }),
    clip: (v) => { tone(1800, 0, 0.2, { vol: 0.05 * v }); tone(2710, 0, 0.12, { vol: 0.02 * v }); },
    water: (v) => tone(900 + Math.random() * 500, 0, 0.07, { vol: 0.03 * v, f2: 400 }),
    silt: () => {},
  };
  function events(list) {
    const c = ac(); if (!c || !prefs.sound) return;
    const now = c.currentTime; budget = Math.min(10, budget + (now - lastT) * 26); lastT = now;
    for (const e of list) {
      if (budget < 1) break;
      const key = P3.MLIST[e.m] && P3.MLIST[e.m].key;
      if (e.t === 'hit' && HIT[key]) { HIT[key](Math.min(1.4, e.v / 4)); budget--; }
      else if (e.t === 'crystal') { tone(2093 * (1 + Math.floor(Math.random() * 3) * 0.25), 0, 0.5, { vol: 0.04, wet: true }); budget--; }
      else if (e.t === 'stick') { tone(3300 + Math.random() * 700, 0, 0.05, { vol: 0.025 }); budget -= 0.5; }
      else if (e.t === 'dissolve') { tone(1600, 0, 0.12, { vol: 0.012, f2: 2600 }); budget -= 0.5; }
    }
  }

  // يغنّي الوعاء: نقيّ = نغمة صافية، مخلوط = نغمتان متنافرتان
  function sing(key, pure, t0 = 0) {
    const f = NOTE[key] || 440;
    if (pure) { pluck(f, t0, 0.32); pluck(f * 2, t0 + 0.02, 0.1); tone(f, t0, 1.4, { vol: 0.05, attack: 0.05, wet: true }); }
    else { pluck(f, t0, 0.22); pluck(f * 1.059, t0 + 0.03, 0.2); pluck(f * 1.41, t0 + 0.06, 0.16); noise(t0, 0.5, { vol: 0.05, f: 700, q: 0.6 }); }
  }
  function chord(keys, t0 = 0) { keys.forEach((k, i) => sing(k, true, t0 + i * 0.16)); pluck(nf(0, -1), t0 + keys.length * 0.16, 0.3); pluck(nf(4, 0), t0 + keys.length * 0.16 + 0.03, 0.2); }

  // ———— موسيقى السوق: عود على الحجاز مع دفّ ————
  let mTimer = null, mStep = 0, mNext = 0;
  const MOTIF = [0, 1, 2, 1, 0, -1, 0, null, 2, 3, 4, 3, 2, 1, 2, null, 4, 5, 4, 3, 2, 1, 0, null, 2, 1, 0, -1, -2, -1, 0, null];
  function music(on) {
    const c = ac(); if (!c) return;
    musicBus.gain.cancelScheduledValues(c.currentTime); musicBus.gain.setTargetAtTime(on && prefs.music ? 0.5 : 0, c.currentTime, 0.4);
    if (on && !mTimer) {
      mNext = c.currentTime + 0.1;
      mTimer = setInterval(() => {
        const c2 = ac(); if (!c2) return; const beat = 0.34;
        while (mNext < c2.currentTime + 0.4) {
          const k = mStep % MOTIF.length, d = MOTIF[k], t = mNext - c2.currentTime;
          if (d != null && Math.random() > 0.08) pluck(nf(d + 7, -1), t, 0.16, musicBus);
          if (k % 8 === 0) pluck(nf(0, -1), t, 0.12, musicBus);
          // دفّ: دُم … تَك تَك
          const s = k % 8;
          if (s === 0 || s === 5) drum(t, true); else if (s === 3 || s === 6 || s === 7) drum(t, false);
          mNext += beat / 2; mStep++;
        }
      }, 120);
    } else if (!on && mTimer) { clearInterval(mTimer); mTimer = null; }
  }
  function drum(t, low) {
    const c = ac(); if (!c || !prefs.music) return;
    if (low) { tone(92, t, 0.32, { vol: 0.22, f2: 58, bus: musicBus, music: true }); }
    else { noise(t, 0.06, { vol: 0.07, f: 2600, q: 1.4, bus: musicBus, music: true }); tone(340, t, 0.05, { vol: 0.04, type: 'triangle', bus: musicBus, music: true }); }
  }

  // ———— مؤثرات ————
  let windNode = null;
  const sfx = {
    tap() { tone(820, 0, 0.06, { type: 'triangle', vol: 0.1 }); },
    ok() { [nf(0, 1), nf(2, 1), nf(4, 1)].forEach((f, i) => pluck(f, i * 0.09, 0.28)); tone(nf(7, 1), 0.27, 0.5, { vol: 0.05, wet: true }); },
    no() { tone(311, 0, 0.16, { vol: 0.14, f2: 240, type: 'triangle' }); tone(233, 0.13, 0.24, { vol: 0.12, f2: 180, type: 'triangle' }); },
    pick() { tone(1500, 0, 0.05, { vol: 0.08, type: 'triangle', f2: 2100 }); },
    drop() { tone(520, 0, 0.08, { vol: 0.1, type: 'triangle', f2: 300 }); },
    whoosh() { noise(0, 0.45, { vol: 0.12, f: 400, f2: 2800, q: 0.7 }); },
    pour() { noise(0, 1.2, { vol: 0.08, f: 1100, q: 0.5, ft: 'lowpass', f2: 500 }); },
    shake(v = 1) { noise(0, 0.06, { vol: 0.05 * v, f: 5200, q: 1, ft: 'highpass' }); },
    zap() { tone(180, 0, 0.18, { type: 'sawtooth', vol: 0.05, f2: 520 }); tone(2400, 0.02, 0.08, { vol: 0.03 }); },
    sizzle() { noise(0, 0.6, { vol: 0.03, f: 7000, q: 0.5, ft: 'highpass' }); },
    lever() { tone(120, 0, 0.18, { type: 'square', vol: 0.06, f2: 70 }); noise(0, 0.12, { vol: 0.12, f: 900, q: 1.5 }); tone(60, 0.12, 0.35, { vol: 0.25, f2: 40 }); },
    clunk() { tone(90, 0, 0.2, { vol: 0.25, f2: 50 }); noise(0, 0.08, { vol: 0.12, f: 1400, q: 2 }); },
    stamp() { tone(70, 0, 0.35, { vol: 0.45, f2: 40 }); noise(0, 0.1, { vol: 0.25, f: 500, q: 0.8, ft: 'lowpass' }); },
    flutter() { for (let i = 0; i < 9; i++) noise(i * 0.06, 0.05, { vol: 0.06, f: 900 + Math.random() * 600, q: 1.5 }); },
    paper() { noise(0, 0.18, { vol: 0.06, f: 3500, q: 0.6, f2: 1500 }); },
    lantern() { [nf(4, 1), nf(7, 1), nf(9, 1)].forEach((f, i) => tone(f, i * 0.07, 0.8, { vol: 0.05, wet: true })); },
    thunder() { noise(0, 2.4, { vol: 0.35, f: 160, q: 0.4, ft: 'lowpass', f2: 60, attack: 0.05 }); tone(48, 0, 1.6, { vol: 0.3, f2: 30 }); },
    fanfare() { const n = [nf(0, 1), nf(2, 1), nf(4, 1), nf(7, 1)]; n.forEach((f, i) => pluck(f, i * 0.12, 0.3)); n.forEach((f) => tone(f, 0.5, 1.2, { vol: 0.04, attack: 0.08, wet: true })); },
    hum(on) {
      const c = ac(); if (!c) return;
      if (on && !sfx._hum && prefs.sound) { const o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = 'sawtooth'; o.frequency.value = 55; l.frequency.value = 5; lg.gain.value = 4; l.connect(lg); lg.connect(o.frequency); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 300; g.gain.value = 0.0001; g.gain.setTargetAtTime(0.05, c.currentTime, 0.2); o.connect(f); f.connect(g); g.connect(sfxBus); o.start(); l.start(); sfx._hum = { o, l, g }; }
      else if (!on && sfx._hum) { const h = sfx._hum; h.g.gain.setTargetAtTime(0.0001, c.currentTime, 0.15); setTimeout(() => { try { h.o.stop(); h.l.stop(); } catch (e) { /* */ } }, 600); sfx._hum = null; }
    },
    wind(level) {
      const c = ac(); if (!c) return;
      if (level > 0 && !windNode && prefs.sound) {
        if (!nbuf) noise(0, 0.01, { vol: 0.0001 });
        const s = c.createBufferSource(); s.buffer = nbuf; s.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.7; f.frequency.value = 500; const g = c.createGain(); g.gain.value = 0.0001;
        s.connect(f); f.connect(g); g.connect(sfxBus); s.start(); windNode = { s, f, g };
      }
      if (windNode) { windNode.g.gain.setTargetAtTime(Math.max(0.0001, level * 0.22), c.currentTime, 0.25); windNode.f.frequency.setTargetAtTime(300 + level * 900, c.currentTime, 0.3); if (level <= 0) { const w = windNode; windNode = null; setTimeout(() => { try { w.s.stop(); } catch (e) { /* */ } }, 900); } }
    },
  };

  // ———— القراءة بالصوت (إن وُجد صوت عربي في الجهاز) ————
  let voice = null;
  function pickVoice() { try { const vs = speechSynthesis.getVoices() || []; voice = vs.find((v) => /^ar/i.test(v.lang)) || null; } catch (e) { voice = null; } }
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function canSpeak() { return !!voice; }
  function speak(text) {
    if (!voice || !prefs.voice) return false;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(text).replace(/[«»]/g, '')); u.voice = voice; u.lang = voice.lang; u.rate = 0.92; speechSynthesis.speak(u); return true; } catch (e) { return false; }
  }
  function hush() { try { speechSynthesis.cancel(); } catch (e) { /* */ } }

  P3.A = { ac, tone, noise, pluck, sing, chord, music, events, sfx, speak, hush, canSpeak, prefs, NOTE };
})(window.P3);
