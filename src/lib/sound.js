let ctx = null, master = null, muted = false, loaded = false;
function loadPref() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { muted = localStorage.getItem("booklinao-muted") === "true"; } catch {}
}
function getCtx() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    master = ctx.createGain(); master.gain.value = 1.6;
    master.connect(comp); comp.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
// Browsers block audio until a user gesture: unlock on the first interaction.
if (typeof window !== "undefined") {
  const unlock = () => { getCtx(); };
  ["pointerdown", "keydown", "touchstart"].forEach((ev) => window.addEventListener(ev, unlock, { once: true, passive: true }));
}
function tone(freq, dur = 0.16, vol = 0.12, { to = null, delay = 0, cut = 2600, type = "triangle" } = {}) {
  try {
    const c = getCtx(); if (!c || !master) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    f.type = "lowpass"; f.frequency.value = cut;
    const peak = Math.min(vol * 3.2, 0.5);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  } catch {}
}
const play = (fn) => { loadPref(); if (!muted) fn(); };

export const SoundFX = {
  tap:     () => play(() => tone(520, 0.12, 0.11, { to: 400 })),
  nav:     () => play(() => { tone(440, 0.12, 0.09); tone(554, 0.14, 0.09, { delay: 0.07 }); }),
  primary: () => play(() => { tone(523, 0.16, 0.11); tone(784, 0.22, 0.10, { delay: 0.08 }); }),
  toggle:  () => play(() => tone(330, 0.1, 0.1, { to: 450 })),
  card:    () => play(() => tone(392, 0.18, 0.09, { to: 587 })),
  hover:   () => play(() => tone(660, 0.07, 0.04)),
  hoverBook: () => play(() => {
    const notes = [196, 220, 262, 294, 330]; // low, warm pentatonic notes
    const f = notes[Math.floor(Math.random() * notes.length)];
    tone(f, 0.42, 0.06, { cut: 1100, type: "sine" });
    tone(f * 2, 0.34, 0.02, { cut: 1300, type: "sine", delay: 0.004 });
    tone(f * 1.5, 0.3, 0.012, { cut: 1200, type: "sine", delay: 0.012 }); // soft fifth = resonance
  }),
  success: () => play(() => { tone(523, 0.18, 0.11); tone(659, 0.18, 0.1, { delay: 0.1 }); tone(784, 0.3, 0.1, { delay: 0.2 }); }),
  error:   () => play(() => tone(260, 0.28, 0.1, { to: 190 })),
  click() { this.tap(); },
  forElement(el) {
    if (el.matches('[type="submit"], .bl-cta, .bl-search button')) return this.primary();
    if (el.matches(".bl-icon-btn, .bl-fab, .bl-chip, [role='switch']")) return this.toggle();
    if (el.closest(".bl-card")) return this.card();
    if (el.tagName === "A") return this.nav();
    return this.tap();
  },
  isMuted: () => { loadPref(); return muted; },
  setMuted: (val) => {
    loadPref(); muted = val;
    try { localStorage.setItem("booklinao-muted", String(val)); } catch {}
  },
};