let ctx = null, muted = false, loaded = false;
function loadPref() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { muted = localStorage.getItem("booklinao-muted") === "true"; } catch {}
}
function getCtx() {
  if (typeof window === "undefined") return null;
  if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
// soft rounded tone: sine, low-passed, quick attack, smooth decay
function tone(freq, dur = 0.16, vol = 0.12, { to = null, delay = 0, cut = 900 } = {}) {
  try {
    const c = getCtx(); if (!c) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
    o.type = "sine"; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    f.type = "lowpass"; f.frequency.value = cut;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.05);
  } catch {}
}
const play = (fn) => { loadPref(); if (!muted) fn(); };

export const SoundFX = {
  tap:     () => play(() => tone(330, 0.12, 0.11, { to: 260 })),                    // soft pop
  nav:     () => play(() => { tone(262, 0.12, 0.09); tone(330, 0.14, 0.09, { delay: 0.07 }); }), // two-note step up
  primary: () => play(() => { tone(294, 0.16, 0.11); tone(440, 0.22, 0.10, { delay: 0.08 }); }), // gentle chime
  toggle:  () => play(() => tone(220, 0.1, 0.1, { to: 300 })),                      // low blip
  card:    () => play(() => tone(247, 0.18, 0.09, { to: 370 })),                    // rising bloop
  hover:   () => play(() => tone(392, 0.07, 0.035)),                                // barely there
  success: () => play(() => { tone(262, 0.18, 0.11); tone(330, 0.18, 0.1, { delay: 0.1 }); tone(392, 0.3, 0.1, { delay: 0.2 }); }),
  error:   () => play(() => tone(196, 0.28, 0.1, { to: 150 })),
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