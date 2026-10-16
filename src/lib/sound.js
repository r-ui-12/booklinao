let ctx = null;
let roomIn = null;
let muted = false;
let loaded = false;

function loadPref() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    muted = localStorage.getItem("booklinao-muted") === "true";
  } catch {}
}

function getCtx() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();

    roomIn = ctx.createGain();
    roomIn.gain.value = 1;

    const wet = ctx.createGain();
    wet.gain.value = 0.4;
    wet.connect(ctx.destination);

    [[0.21, 500, 0.33], [0.34, 340, 0.28]].forEach(([time, cutoff, fbAmt]) => {
      const delay = ctx.createDelay(2);
      delay.delayTime.value = time;
      const darken = ctx.createBiquadFilter();
      darken.type = "lowpass";
      darken.frequency.value = cutoff;
      const fb = ctx.createGain();
      fb.gain.value = fbAmt;

      roomIn.connect(delay);
      delay.connect(darken);
      darken.connect(fb);
      fb.connect(delay);
      darken.connect(wet);
    });
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function pad(freq, duration, startGain = 0.28, detune = 2) {
  try {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime;

    [{ d: 0, g: 1 }, { d: detune, g: 0.5 }, { d: -detune, g: 0.5 }].forEach(({ d, g }) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      const filt = c.createBiquadFilter();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(d, now);

      filt.type = "lowpass";
      filt.frequency.value = 550;
      filt.Q.value = 0.3;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(startGain * g, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filt);
      filt.connect(gain);
      gain.connect(c.destination);
      gain.connect(roomIn);

      osc.start(now);
      osc.stop(now + duration + 0.6);
    });
  } catch {}
}

export const SoundFX = {
  click: () => { loadPref(); if (!muted) pad(261, 0.7, 0.28, 2); },
  hover: () => { loadPref(); if (!muted) pad(293.7, 0.55, 0.16, 2); },
  success: () => {
    loadPref();
    if (!muted) { pad(261, 0.8, 0.3); setTimeout(() => pad(392, 1.0, 0.28), 160); }
  },
  error: () => { loadPref(); if (!muted) pad(174.6, 0.8, 0.28); },
  isMuted: () => { loadPref(); return muted; },
  setMuted: (val) => {
    loadPref();
    muted = val;
    try { localStorage.setItem("booklinao-muted", String(val)); } catch {}
  },
};