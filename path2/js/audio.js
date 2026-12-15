// الأصوات: مؤثرات مولّدة بـ Web Audio، وموسيقى الفيلم، وصوت «كلاكيت»، وتسجيل صوت المخرج
'use strict';
window.P2 = window.P2 || {};
(function (P2) {
  let ctx = null, master = null, musicBus = null, recDest = null;
  const prefs = { sfx: true, voice: true };

  function ac() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { ctx = new C(); } catch (e) { return null; }
      master = ctx.createGain(); master.gain.value = 0.6; master.connect(ctx.destination);
      musicBus = ctx.createGain(); musicBus.gain.value = 0.0; musicBus.connect(master);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function unlock() { ac(); }

  function tone(f, t0, dur, { type = 'sine', vol = 0.3, f2 = null, attack = 0.01, bus = null } = {}) {
    const c = ac(); if (!c || (!prefs.sfx && !bus)) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; const T = c.currentTime + t0;
    o.frequency.setValueAtTime(f, T);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, T + dur);
    g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(vol, T + attack); g.gain.exponentialRampToValueAtTime(0.0001, T + dur);
    o.connect(g); g.connect(bus || master); o.start(T); o.stop(T + dur + 0.05);
  }
  let nb = null;
  function noise(t0, dur, { vol = 0.25, freq = 1200, q = 1, type = 'bandpass', f2 = null, bus = null } = {}) {
    const c = ac(); if (!c || (!prefs.sfx && !bus)) return;
    if (!nb) { nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); const T = c.currentTime + t0;
    s.buffer = nb; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(freq, T);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, T + dur);
    g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(vol, T + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, T + dur);
    s.connect(fl); fl.connect(g); g.connect(bus || master); s.start(T, Math.random()); s.stop(T + dur + 0.05);
  }

  const sfx = {
    tap() { tone(700, 0, 0.07, { type: 'triangle', vol: 0.12 }); },
    ok() { [523, 659, 784].forEach((f, i) => tone(f, i * 0.08, 0.25, { type: 'triangle', vol: 0.2 })); tone(1568, 0.24, 0.35, { vol: 0.07 }); },
    no() { tone(330, 0, 0.18, { vol: 0.18, f2: 250 }); tone(260, 0.15, 0.25, { vol: 0.14, f2: 200 }); },
    clap() { noise(0, 0.09, { vol: 0.9, freq: 2500, q: 0.6, type: 'highpass' }); tone(140, 0, 0.12, { type: 'sine', vol: 0.5, f2: 60 }); },
    shutter() { noise(0, 0.04, { vol: 0.6, freq: 4000, q: 1 }); noise(0.07, 0.05, { vol: 0.5, freq: 2500, q: 1 }); tone(1800, 0.0, 0.03, { type: 'square', vol: 0.04 }); },
    rec() { tone(1320, 0, 0.1, { type: 'sine', vol: 0.12 }); tone(1320, 0.16, 0.1, { type: 'sine', vol: 0.12 }); },
    whoosh() { noise(0, 0.5, { vol: 0.16, freq: 300, f2: 3000, q: 0.8 }); },
    plop() { tone(900, 0, 0.12, { vol: 0.18, f2: 250 }); tone(500, 0.05, 0.1, { vol: 0.08, f2: 1200 }); },
    pour() { noise(0, 1.4, { vol: 0.1, freq: 900, q: 0.6, type: 'lowpass', f2: 500 }); },
    swish() { noise(0, 0.22, { vol: 0.06, freq: 1400, q: 1.2, f2: 700 }); },
    buzz() { tone(220, 0, 0.32, { type: 'sawtooth', vol: 0.12 }); tone(233, 0, 0.32, { type: 'sawtooth', vol: 0.1 }); },
    alarm() { [0, 0.22, 0.44].forEach((t) => { tone(880, t, 0.16, { type: 'square', vol: 0.07 }); tone(660, t + 0.1, 0.1, { type: 'square', vol: 0.06 }); }); },
    rewind() { tone(900, 0, 0.35, { type: 'sawtooth', vol: 0.05, f2: 300 }); noise(0, 0.35, { vol: 0.06, freq: 2000, f2: 600 }); },
    sparkle() { [1319, 1568, 1976, 2637].forEach((f, i) => tone(f, i * 0.06, 0.3, { vol: 0.06 })); },
    drumroll(d = 1.6) { for (let t = 0; t < d; t += 0.05) noise(t, 0.05, { vol: 0.06 + (t / d) * 0.12, freq: 180, q: 0.7, type: 'lowpass' }); tone(98, d, 0.5, { vol: 0.35, f2: 60 }); noise(d, 0.6, { vol: 0.25, freq: 5000, q: 0.4, type: 'highpass' }); },
    applause(d = 2.4) { for (let i = 0; i < 70; i++) { const t = Math.random() * d; noise(t, 0.03 + Math.random() * 0.04, { vol: 0.05 + Math.random() * 0.08, freq: 1200 + Math.random() * 2400, q: 1.5 }); } },
    fanfare() { const n = [523, 659, 784, 1047]; n.forEach((f, i) => tone(f, i * 0.12, 0.5, { type: 'triangle', vol: 0.16 })); [523, 659, 784].forEach((f) => tone(f * 2, 0.55, 0.9, { type: 'triangle', vol: 0.1 })); },
  };

  // ———— موسيقى الفيلم (تُولَّد وتُسجَّل مع الفيديو) ————
  let musicTimer = null, musicT0 = 0, nextBar = 0;
  const CHORDS = [[261.6, 329.6, 392, 493.9], [220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 392]];
  function scheduleBar(i, T) {
    const c = ctx, ch = CHORDS[i % 4], bar = 2.4;
    ch.forEach((f) => { // وسادة ناعمة
      const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
      o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = f / 2; o2.frequency.value = f / 2 * 1.004;
      lp.type = 'lowpass'; lp.frequency.value = 1200;
      g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(0.05, T + 0.5); g.gain.linearRampToValueAtTime(0.04, T + bar - 0.3); g.gain.linearRampToValueAtTime(0.0001, T + bar + 0.2);
      o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(musicBus); o.start(T); o2.start(T); o.stop(T + bar + 0.3); o2.stop(T + bar + 0.3);
    });
    const arp = [ch[0] * 2, ch[1] * 2, ch[2] * 2, ch[3] * 2, ch[2] * 2, ch[1] * 2];
    arp.forEach((f, k) => { // نقرات لامعة
      const t = T + k * (bar / 6);
      const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.045, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 0.55);
    });
    // نبض خفيف
    [0, 1.2].forEach((d) => { const t = T + d; const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.25); g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 0.32); });
  }
  function musicStart(vol = 0.9) {
    const c = ac(); if (!c) return;
    musicStop(true);
    musicBus.gain.cancelScheduledValues(c.currentTime); musicBus.gain.setValueAtTime(0.0001, c.currentTime); musicBus.gain.linearRampToValueAtTime(vol, c.currentTime + 1.2);
    musicT0 = c.currentTime + 0.05; nextBar = 0;
    const tick = () => { while (musicT0 + nextBar * 2.4 < c.currentTime + 1.0) { scheduleBar(nextBar, musicT0 + nextBar * 2.4); nextBar++; } };
    tick(); musicTimer = setInterval(tick, 250);
  }
  function musicStop(now) {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    if (ctx && musicBus) { const T = ctx.currentTime; musicBus.gain.cancelScheduledValues(T); musicBus.gain.setValueAtTime(musicBus.gain.value, T); musicBus.gain.linearRampToValueAtTime(0.0001, T + (now ? 0.05 : 1.0)); }
  }
  function musicDuck(v) { if (ctx && musicBus) { const T = ctx.currentTime; musicBus.gain.cancelScheduledValues(T); musicBus.gain.setValueAtTime(musicBus.gain.value, T); musicBus.gain.linearRampToValueAtTime(v, T + 0.4); } }

  // مسار للتسجيل في الفيديو
  function recordStream() {
    const c = ac(); if (!c || !c.createMediaStreamDestination) return null;
    if (!recDest) { recDest = c.createMediaStreamDestination(); master.connect(recDest); }
    return recDest.stream;
  }

  // تشغيل تسجيل صوتي (AudioBuffer)
  function playBuffer(buf, when = 0, vol = 1.4) {
    const c = ac(); if (!c || !buf) return null;
    const s = c.createBufferSource(), g = c.createGain(); g.gain.value = vol;
    s.buffer = buf; s.connect(g); g.connect(master); s.start(c.currentTime + when); return s;
  }

  // ———— صوت «كلاكيت» (قراءة آلية بالعربية إن توفرت) ————
  let arVoice = null, voicesReady = false;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices(); if (!vs.length) return;
    voicesReady = true;
    arVoice = vs.find((v) => /^ar(-|_|$)/i.test(v.lang) && /female|zeina|hoda|salma|laila|mariam|amira/i.test(v.name)) || vs.find((v) => /^ar(-|_|$)/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  let speakTimer = null;
  function speak(text, onend) {
    if (speakTimer) { clearTimeout(speakTimer); speakTimer = null; }
    const plain = String(text).replace(/<[^>]+>/g, '').replace(/[«»]/g, '');
    const fallback = () => { speakTimer = setTimeout(() => { onend && onend(); }, Math.min(6000, 600 + plain.length * 55)); };
    if (!prefs.voice || !('speechSynthesis' in window)) { fallback(); return false; }
    if (!voicesReady) pickVoice();
    if (!arVoice) { fallback(); return false; }
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(plain);
      u.voice = arVoice; u.lang = arVoice.lang; u.rate = 0.95; u.pitch = 1.3;
      let done = false; const fin = () => { if (!done) { done = true; onend && onend(); } };
      u.onend = fin; u.onerror = fin;
      speechSynthesis.speak(u);
      speakTimer = setTimeout(fin, 1500 + plain.length * 110);
      return true;
    } catch (e) { fallback(); return false; }
  }
  function hush() { try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { /* */ } if (speakTimer) { clearTimeout(speakTimer); speakTimer = null; } }
  function hasVoice() { if (!voicesReady) pickVoice(); return !!arVoice; }

  // ———— تسجيل صوت المخرج ————
  const mic = {
    supported() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder); },
    async start(onLevel) {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const types = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg'];
      const mt = types.find((t) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
      const rec = new MediaRecorder(stream, mt ? { mimeType: mt } : undefined);
      const chunks = []; rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      let raf = 0, an = null;
      const c = ac();
      if (c && onLevel) {
        try {
          const src = c.createMediaStreamSource(stream); an = c.createAnalyser(); an.fftSize = 512; src.connect(an);
          const d = new Uint8Array(an.fftSize);
          const loop = () => { an.getByteTimeDomainData(d); let m = 0; for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i] - 128)); onLevel(m / 128); raf = requestAnimationFrame(loop); };
          loop();
        } catch (e) { /* */ }
      }
      rec.start();
      return {
        stop: () => new Promise((res) => {
          rec.onstop = async () => {
            cancelAnimationFrame(raf); stream.getTracks().forEach((t) => t.stop());
            const blob = new Blob(chunks, { type: rec.mimeType || mt || 'audio/webm' });
            let buf = null;
            try { const ab = await blob.arrayBuffer(); buf = await new Promise((ok, no) => { const p = ac().decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); }); } catch (e) { buf = null; }
            res({ blob, url: URL.createObjectURL(blob), buf, dur: buf ? buf.duration : 0 });
          };
          try { rec.stop(); } catch (e) { res(null); }
        }),
      };
    },
  };

  P2.audio = { prefs, unlock, sfx, musicStart, musicStop, musicDuck, recordStream, playBuffer, speak, hush, hasVoice, mic, ctx: () => ac() };
})(window.P2);
