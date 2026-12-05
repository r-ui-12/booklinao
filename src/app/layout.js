import "./globals.css";
import SiteExtras from "@/components/SiteExtras";
import LiquidGlass from "@/components/LiquidGlass";
import LightArt from "@/components/LightArt";
import DarkArt from "@/components/DarkArt";
import SiteExtras from "@/components/SiteExtras";
import DialogHost from "@/components/DialogHost";
import Tooltips from "@/components/Tooltips";

export const metadata = {
  title: "BookLinao — Bolinao Municipal Library",
  description: "Search the Bolinao Municipal Library catalog.",
};

// Runs before the page paints so there is no flash of the wrong theme.
const themeScript = `try{var d=document.documentElement,m=window.matchMedia('(prefers-color-scheme: dark)'),p=localStorage.getItem('bl-theme')||'light';d.dataset.theme=(p==='dark'||(p==='system'&&m.matches))?'dark':'light';d.dataset.themePref=p;m.addEventListener('change',function(){if((localStorage.getItem('bl-theme')||'light')==='system'){d.dataset.theme=m.matches?'dark':'light'}})}catch(e){document.documentElement.dataset.theme='light'}`;

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const IOS_CSS = `
:root { --spring: cubic-bezier(.34,1.56,.64,1); }

/* Light: soft blue / lavender / rose gradient */
html:root:root {
  --bg: #e9f1ff; --surface: rgba(255,255,255,.62); --surface-2: rgba(255,255,255,.45);
  --line: rgba(40,80,160,.14);
  --text: #0b1f4a; --muted: #52668c;
  --primary: #1f63f0; --primary-hover: #154fd0; --primary-soft: rgba(31,99,240,.14); --on-primary: #fff;
  --accent: #22b8f0; --violet: #7c5cff;
  --glass: rgba(255,255,255,.55); --glass-border: rgba(255,255,255,.8);
  --glass-shadow: 0 10px 34px rgba(40,70,160,.14);
  --nav-glass: rgba(255,255,255,.55);
  --hero-bg: linear-gradient(135deg,#0a2a63 0%,#0f4fb0 48%,#1d86e0 100%); --hero-text: #fff; --hero-sub: rgba(255,255,255,.84);
  --earth-bg: linear-gradient(180deg,#0b2a66,#06163a);
  --side-bg: rgba(13,43,87,.84); --side-text: #eaf1ff; --side-muted: #b3c6ea;
  --side-hover: rgba(255,255,255,.10); --side-active: rgba(120,190,255,.24); --side-accent: #7dd3fc; --side-line: rgba(255,255,255,.14);
  --glow: rgba(47,107,255,.30);
}
/* Dark: starry deep-blue gradient */
html:root:root[data-theme="dark"] {
  --bg: #040a1c; --surface: rgba(16,30,70,.52); --surface-2: rgba(22,40,90,.45);
  --line: rgba(130,170,255,.16);
  --text: #eaf1ff; --muted: #9db0d8;
  --primary: #5aa9ff; --primary-hover: #8cc4ff; --primary-soft: rgba(90,169,255,.16); --on-primary: #04122b;
  --accent: #67e8f9; --violet: #8b9dff;
  --glass: rgba(18,34,80,.50); --glass-border: rgba(150,190,255,.22);
  --glass-shadow: 0 12px 36px rgba(0,0,0,.45);
  --nav-glass: rgba(6,14,38,.55);
  --hero-bg: transparent; --hero-text: #fff; --hero-sub: #aebfe3;
  --earth-bg: linear-gradient(180deg,#040a1c,#071a42);
  --side-bg: rgba(6,14,38,.62); --side-text: #eaf1ff; --side-muted: #93a6cf;
  --side-hover: rgba(255,255,255,.07); --side-active: rgba(90,169,255,.18); --side-accent: #7dd3fc; --side-line: rgba(130,170,255,.16);
  --glow: rgba(90,169,255,.32);
}

/* Page backdrop (fixed, works on iPhone too) */
html { background: var(--bg); }
body { background: transparent !important; }
body .bl-page, body .bl-admin, body .bl-main-col { background: transparent !important; }
body::before {
  content: ""; position: fixed; inset: 0; z-index: -2; pointer-events: none;
  background:
    radial-gradient(60% 50% at 8% 4%, rgba(37,99,235,.55), transparent 70%),
    radial-gradient(50% 45% at 96% 24%, rgba(14,165,233,.42), transparent 70%),
    radial-gradient(55% 50% at 72% 100%, rgba(59,130,246,.50), transparent 70%),
    linear-gradient(165deg,#d3e6ff 0%,#b3d1ff 50%,#98c1fb 100%);
}
html[data-theme="dark"] body::before {
  background:
    radial-gradient(60% 45% at 14% 4%, rgba(37,99,235,.50), transparent 70%),
    radial-gradient(48% 40% at 92% 28%, rgba(14,116,200,.32), transparent 70%),
    radial-gradient(55% 45% at 68% 100%, rgba(30,64,175,.42), transparent 70%),
    linear-gradient(180deg,#030816 0%,#06122d 52%,#0a1d45 100%);
}
html[data-theme="dark"] body::after {
  content: ""; position: fixed; inset: 0; z-index: -1; pointer-events: none;
  background-image:
    radial-gradient(1.6px 1.6px at 8% 14%, #fff, transparent 60%), radial-gradient(1px 1px at 18% 52%, #cfe3ff, transparent 60%),
    radial-gradient(1.4px 1.4px at 27% 80%, #fff, transparent 60%), radial-gradient(1px 1px at 37% 28%, #bcd6ff, transparent 60%),
    radial-gradient(1.8px 1.8px at 46% 66%, #fff, transparent 60%), radial-gradient(1px 1px at 56% 12%, #cfe3ff, transparent 60%),
    radial-gradient(1.4px 1.4px at 64% 44%, #fff, transparent 60%), radial-gradient(1px 1px at 73% 86%, #bcd6ff, transparent 60%),
    radial-gradient(1.6px 1.6px at 82% 22%, #fff, transparent 60%), radial-gradient(1px 1px at 91% 60%, #cfe3ff, transparent 60%),
    radial-gradient(1.2px 1.2px at 95% 92%, #fff, transparent 60%), radial-gradient(1px 1px at 3% 90%, #cfe3ff, transparent 60%);
  opacity: .85;
}
body .bl-greet {
  background:
    radial-gradient(60% 50% at 18% 18%, rgba(37,99,235,.40), transparent 70%),
    radial-gradient(50% 50% at 88% 78%, rgba(34,211,238,.18), transparent 70%),
    linear-gradient(180deg,#030816,#06122d 55%,#0a1f4a);
}
html[data-theme="dark"] .bl-hero-wrap::before, html[data-theme="dark"] .bl-earth::before { display: none; }

/* Frosted glass surfaces */
body :is(.bl-step, .bl-rules div, .bl-gchat, .bl-notice, .bl-avail, .bl-search, .bl-search-light, .bl-ptop-search,
  .bl-userchip, .bl-tabbar, .bl-greet-card, .bl-admin .overflow-x-auto, .bl-page .bg-white, .bl-admin .bg-white) {
  background: var(--glass);
  -webkit-backdrop-filter: blur(22px) saturate(185%); backdrop-filter: blur(22px) saturate(185%);
  border: 1px solid var(--glass-border);
  box-shadow: var(--glass-shadow), inset 0 1px 0 rgba(255,255,255,.35);
}
body .bl-card {
  background: var(--glass); border: 1px solid var(--glass-border); border-radius: 24px;
  box-shadow: var(--glass-shadow), inset 0 1px 0 rgba(255,255,255,.35);
}
body .bl-cover { border-radius: 0; }
body .bl-step { position: relative; overflow: hidden; border-radius: 24px; }

body :is(.bl-ptop, .bl-vtop, .bl-top) { border-bottom-color: var(--glass-border); }
body .bl-pside, body .bl-side {
  background: var(--side-bg);
  -webkit-backdrop-filter: blur(26px) saturate(170%); backdrop-filter: blur(26px) saturate(170%);
}

/* Glossy gradient buttons */
body :is(.bl-cta, .bl-btn-primary, .bl-gchat-form button, .bl-tabbar .bl-tab-cta svg) {
  background: linear-gradient(180deg, color-mix(in srgb, var(--primary) 78%, #fff) 0%, var(--primary) 52%, color-mix(in srgb, var(--primary) 84%, #000) 100%);
  color: var(--on-primary); border: 1px solid rgba(255,255,255,.35);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.6), inset 0 -2px 6px rgba(0,0,0,.14), 0 8px 20px color-mix(in srgb, var(--primary) 42%, transparent);
}
body :is(.bl-btn, .bl-icon-btn, .bl-gchat-chips button, .bl-pager a) {
  background: var(--glass); border: 1px solid var(--glass-border); color: var(--text);
  -webkit-backdrop-filter: blur(16px) saturate(170%); backdrop-filter: blur(16px) saturate(170%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.4), 0 4px 14px rgba(0,0,0,.08);
}

/* Bouncy */
body :is(.bl-btn, .bl-cta, .bl-icon-btn, .bl-search button, .bl-search-light button, .bl-gchat-form button, .bl-ptop-search button,
  .bl-gchat-chips button, .bl-greet-card, .bl-tabbar a, .bl-tabbar button, .bl-card, .bl-step, .bl-userchip, .bl-pager a, .bl-vnav a) {
  transition: transform .5s var(--spring), box-shadow .3s ease, background .25s ease, border-color .25s ease;
  -webkit-tap-highlight-color: transparent;
}
body :is(.bl-btn, .bl-cta, .bl-icon-btn, .bl-search button, .bl-search-light button, .bl-gchat-form button, .bl-ptop-search button,
  .bl-gchat-chips button, .bl-greet-card, .bl-tabbar a, .bl-tabbar button, .bl-card, .bl-userchip, .bl-pager a, .bl-vnav a):active {
  transform: scale(.91); transition-duration: .12s;
}
@media (hover: hover) {
  body :is(.bl-btn, .bl-cta, .bl-search button, .bl-search-light button, .bl-gchat-form button, .bl-ptop-search button, .bl-gchat-chips button, .bl-icon-btn):hover { transform: scale(1.07); }
  body .bl-card:hover { transform: translateY(-7px) scale(1.025); box-shadow: 0 22px 50px var(--glow), inset 0 1px 0 rgba(255,255,255,.4); }
  body .bl-step:hover, body .bl-greet-card:hover { transform: translateY(-5px) scale(1.015); }
}
@keyframes bl-pop { from { opacity: 0; transform: scale(.94) translateY(12px); } to { opacity: 1; transform: none; } }
body :is(.bl-card, .bl-step, .bl-rules div) { animation: bl-pop .6s var(--spring) backwards; }

/* Phones: floating glass tab bar */
@media (max-width: 960px) {
  body .bl-tabbar {
    left: 12px; right: 12px; bottom: calc(10px + env(safe-area-inset-bottom)); padding: 6px;
    border-radius: 28px; border: 1px solid var(--glass-border);
  }
  body .bl-tabbar :is(a, button) { border-radius: 20px; padding: 8px 2px 7px; }
  body .bl-tabbar a.active { background: var(--primary-soft); }
  body .bl-tabbar a.active::before { display: none; }
  body .bl-page:has(.bl-tabbar) { padding-bottom: calc(96px + env(safe-area-inset-bottom)); }
  body:has(.bl-tabbar) .bl-chat > button { bottom: 100px !important; }
  body:has(.bl-tabbar) .bl-chat > div { bottom: 160px !important; }
}
@media (prefers-reduced-motion: reduce) { body * { transition: none !important; animation: none !important; } }

/* light mode: glowing blue hero band */
html:not([data-theme="dark"]) .bl-hero-wrap::after {
  background: radial-gradient(60% 60% at 80% 25%, rgba(125,200,255,.40), transparent 70%);
}
html:not([data-theme="dark"]) .bl-hero-wrap { border-radius: 0 0 36px 36px; box-shadow: 0 18px 50px rgba(20,70,170,.25); }

/* frosted glass search buttons */
body :is(.bl-search button, .bl-search-light button, .bl-ptop-search button) {
  background: linear-gradient(180deg, color-mix(in srgb, var(--primary) 30%, transparent), color-mix(in srgb, var(--primary) 12%, transparent));
  color: var(--primary); font-weight: 700;
  -webkit-backdrop-filter: blur(14px) saturate(180%); backdrop-filter: blur(14px) saturate(180%);
  border: 1px solid rgba(255,255,255,.6);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.7), inset 0 -1px 0 rgba(255,255,255,.15), 0 4px 14px color-mix(in srgb, var(--primary) 18%, transparent);
}

html:root:root body .bl-card { transition: transform .35s cubic-bezier(.34,1.56,.64,1), box-shadow .35s ease; position: relative; }
@media (hover: hover) {
  html:root:root body .bl-card:hover { transform: translateY(-10px) scale(1.02); box-shadow: 0 0 40px var(--glow), 0 24px 54px var(--glow); z-index: 2; }
}
html:root:root body .bl-card:active { transform: translateY(-2px) scale(.99); }

/* ---- slim glass scrollbar for the catalog chips + page ---- */
html:root:root body .bl-chips {
  scrollbar-width: thin; scrollbar-color: color-mix(in srgb, var(--primary) 70%, transparent) transparent;
  padding-bottom: 14px; scroll-behavior: smooth; overscroll-behavior-x: contain;
  -webkit-mask-image: linear-gradient(90deg, #000 0, #000 calc(100% - 48px), transparent 100%);
  mask-image: linear-gradient(90deg, #000 0, #000 calc(100% - 48px), transparent 100%);
}
html:root:root body .bl-chips::-webkit-scrollbar { height: 8px; }
html:root:root body .bl-chips::-webkit-scrollbar-track {
  margin: 0 6px; border-radius: 999px; background: color-mix(in srgb, var(--text) 8%, transparent);
  box-shadow: inset 0 1px 2px rgba(0,0,0,.18);
}
html:root:root body .bl-chips::-webkit-scrollbar-thumb {
  border-radius: 999px; border: 1px solid rgba(255,255,255,.45);
  background: linear-gradient(180deg, rgba(255,255,255,.55), color-mix(in srgb, var(--primary) 75%, transparent));
  box-shadow: inset 0 1px 0 rgba(255,255,255,.6), 0 2px 8px color-mix(in srgb, var(--primary) 40%, transparent);
}
html:root:root body .bl-chips::-webkit-scrollbar-thumb:hover { background: linear-gradient(180deg, #fff, var(--primary)); }

html { scrollbar-width: thin; scrollbar-color: color-mix(in srgb, var(--primary) 55%, transparent) transparent; }
html::-webkit-scrollbar { width: 10px; }
html::-webkit-scrollbar-track { background: transparent; }
html::-webkit-scrollbar-thumb { border-radius: 999px; border: 2px solid transparent; background-clip: padding-box; background-color: color-mix(in srgb, var(--primary) 50%, transparent); }
html::-webkit-scrollbar-thumb:hover { background-color: var(--primary); }

/* ---- chips row: custom glossy bouncy scrollbar ---- */
.bl-chips-wrap { position: relative; margin: 0 0 12px; }
html:root:root:root body .bl-chips-wrap .bl-chips {
  margin: 0; padding: 4px 2px 12px; scrollbar-width: none; scroll-behavior: smooth;
  -webkit-mask-image: none; mask-image: none;
}
html:root:root:root body .bl-chips::-webkit-scrollbar { display: none; }
.bl-sb-track {
  position: relative; height: 14px; margin: 0 2px; border-radius: 999px; cursor: pointer;
  background: rgba(255,255,255,.07); border: 1px solid rgba(255,255,255,.14);
  box-shadow: inset 0 1px 3px rgba(0,0,0,.3);
  -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); transition: opacity .3s;
}
.bl-sb-thumb {
  position: absolute; top: -1px; bottom: -1px; border-radius: 999px; cursor: grab; touch-action: none; transform-origin: center;
  background:
    linear-gradient(180deg, rgba(255,255,255,.7), rgba(255,255,255,.14) 50%, rgba(255,255,255,0) 52%),
    linear-gradient(180deg, color-mix(in srgb, var(--primary) 80%, transparent), color-mix(in srgb, var(--primary) 45%, transparent));
  border: 1px solid rgba(255,255,255,.55);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.85), 0 4px 14px color-mix(in srgb, var(--primary) 50%, transparent);
  -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
  transition: transform .6s cubic-bezier(.34,1.8,.5,1), box-shadow .3s ease, filter .2s ease;
}
.bl-sb-thumb:hover { filter: brightness(1.12); transform: scale(1.03, 1.25); }
.bl-sb-thumb.grip { cursor: grabbing; transform: scale(1.05, 1.75); box-shadow: inset 0 1px 0 rgba(255,255,255,.9), 0 6px 22px var(--primary); }

/* ---- glossy glass section chips ---- */
html:root:root:root body .bl-chip {
  color: var(--text); border: 1px solid rgba(255,255,255,.28);
  background: linear-gradient(180deg, rgba(255,255,255,.2), rgba(255,255,255,.03));
  -webkit-backdrop-filter: blur(14px) saturate(190%); backdrop-filter: blur(14px) saturate(190%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.55), inset 0 -1px 0 rgba(255,255,255,.06), 0 6px 18px rgba(0,0,0,.14);
}
html:root:root:root body .bl-chip.on {
  color: #fff; border-color: rgba(255,255,255,.55);
  background:
    linear-gradient(180deg, rgba(255,255,255,.42), rgba(255,255,255,0) 55%),
    linear-gradient(180deg, color-mix(in srgb, var(--primary) 75%, transparent), color-mix(in srgb, var(--primary) 40%, transparent));
  box-shadow: inset 0 1px 0 rgba(255,255,255,.75), 0 8px 22px color-mix(in srgb, var(--primary) 45%, transparent);
}

/* ---- round glass search-icon buttons ---- */
html:root:root:root body :is(.bl-search, .bl-search-light, .bl-ptop-search) button.bl-search-go {
  width: 44px; height: 44px; padding: 0; display: grid; place-items: center; border-radius: 50%; color: #fff;
  border: 1px solid rgba(255,255,255,.5);
  background:
    linear-gradient(180deg, rgba(255,255,255,.5), rgba(255,255,255,0) 55%),
    linear-gradient(180deg, color-mix(in srgb, var(--primary) 75%, transparent), color-mix(in srgb, var(--primary) 45%, transparent));
  box-shadow: inset 0 1px 0 rgba(255,255,255,.8), 0 6px 18px color-mix(in srgb, var(--primary) 40%, transparent);
}
html:root:root:root body .bl-ptop-search button.bl-search-go { width: 34px; height: 34px; }
.bl-search-go svg { width: 20px; height: 20px; }

/* ---- loading skeleton ---- */
.bl-skel { border-radius: 18px; background: linear-gradient(90deg, rgba(255,255,255,.06), rgba(255,255,255,.16), rgba(255,255,255,.06)); background-size: 200% 100%; animation: bl-shimmer 1.2s linear infinite; }
@keyframes bl-shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }

/* ============ V3: calm palette (default theme = dusk blue) ============ */
html:root:root:root:not([data-theme="dark"]) {
  color-scheme: dark;
  --bg: #101b36; --surface: #18284a; --surface-2: #1f3156;
  --text: #edf2ff; --muted: #9db0d3; --line: rgba(255,255,255,.10);
  --primary: #8ab8ff; --primary-hover: #b3d2ff; --primary-soft: rgba(138,184,255,.14); --on-primary: #0b1530;
  --accent: #7fd6e6; --ok: #5fd4a2;
  --shadow: 0 24px 60px -12px rgba(2,8,24,.55), 0 8px 20px -8px rgba(2,8,24,.35);
  --shadow-sm: 0 10px 28px -10px rgba(2,8,24,.5);
  --nav-glass: rgba(16,27,54,.55);
  --hero-bg: transparent; --hero-text: #fff; --hero-sub: #b6c4e2;
  --earth-bg: linear-gradient(180deg, #0f2147, #0a1530);
  --glow: rgba(138,184,255,.28);
  --side-bg: #0c162f; --side-text: #eaf0ff; --side-muted: #93a6cc;
  --side-hover: rgba(255,255,255,.06); --side-active: rgba(138,184,255,.14);
  --side-accent: #8ab8ff; --side-line: rgba(255,255,255,.08);
}
/* dark theme: deep navy instead of black (keeps your existing stars/nebula) */
html:root:root:root[data-theme="dark"] {
  --bg: #060c20; --surface: #0c1735; --surface-2: #122046;
  --primary: #8ab8ff; --primary-soft: rgba(138,184,255,.14);
  --nav-glass: rgba(6,12,32,.5);
  --side-bg: #070e26;
}
html:root:root:root:not([data-theme="dark"]) {
  background-color: #0e1a36;
  background-image:
    radial-gradient(80% 50% at 12% 0%, rgba(54,92,170,.55), transparent 65%),
    radial-gradient(70% 50% at 100% 8%, rgba(36,86,160,.45), transparent 62%),
    linear-gradient(180deg, #14234a, #0e1a36 70%);
  background-attachment: fixed; background-repeat: no-repeat;
}
html:root:root:root:not([data-theme="dark"]) body,
html:root:root:root:not([data-theme="dark"]) .bl-page,
html:root:root:root:not([data-theme="dark"]) .bl-admin { background: transparent; }

/* ============ V3: typography (calmer, tighter, premium) ============ */
html body { letter-spacing: -.006em; line-height: 1.55; -webkit-font-smoothing: antialiased; }
html:root:root:root body .bl-hero h1 { font-weight: 700; letter-spacing: -.035em; line-height: 1.04; }
html:root:root:root body :is(.bl-title, h2) { font-weight: 700; letter-spacing: -.028em; }
html:root:root:root body .bl-card-title { font-weight: 600; letter-spacing: -.01em; }
html:root:root:root body .bl-lead { color: var(--hero-sub); font-size: 17px; max-width: 560px; }
html:root:root:root body .bl-eyebrow { letter-spacing: .12em; font-weight: 600; color: var(--muted); }

/* ============ V3: hero bleeds into the page (no hard rectangle) ============ */
html:root:root:root body .bl-hero-wrap {
  background: transparent; border: 0; border-radius: 0; box-shadow: none; padding-bottom: 72px;
  -webkit-mask-image: linear-gradient(180deg, #000 0%, #000 58%, transparent 100%), linear-gradient(90deg, transparent 0, #000 8%, #000 92%, transparent 100%);
  -webkit-mask-composite: source-in;
  mask-image: linear-gradient(180deg, #000 0%, #000 58%, transparent 100%), linear-gradient(90deg, transparent 0, #000 8%, #000 92%, transparent 100%);
  mask-composite: intersect;
}
html:root:root:root body .bl-hero-wrap::after {
  content: ""; display: block !important; position: absolute; inset: 0; z-index: 0; pointer-events: none;
  background: radial-gradient(60% 75% at 28% 18%, rgba(138,184,255,.20), transparent 70%),
              radial-gradient(45% 55% at 88% 28%, rgba(127,214,230,.10), transparent 70%) !important;
}
html:root:root:root:root body .bl-hero-wrap::before { opacity: .35; }

/* ============ V3: glass surfaces (cards, notices, search bars) ============ */
html:root:root:root body :is(.bl-card, .bl-notice, .bl-search, .bl-search-light, .bl-ptop-search, .bl-avail, .bl-step, .bl-auth-card, .bl-gchat, .bl-admin .overflow-x-auto) {
  background: linear-gradient(180deg, rgba(255,255,255,.09), rgba(255,255,255,.03));
  border: 0; border-radius: 22px;
  -webkit-backdrop-filter: blur(24px) saturate(170%); backdrop-filter: blur(24px) saturate(170%);
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.12), inset 0 1px 0 rgba(255,255,255,.28), var(--shadow-sm);
}
html:root:root:root body :is(.bl-search, .bl-search-light, .bl-ptop-search) { border-radius: 999px; }
html:root:root:root body :is(.bl-search, .bl-search-light, .bl-ptop-search) input { background: transparent; color: var(--text); box-shadow: none; }
html:root:root:root body :is(.bl-search, .bl-search-light, .bl-ptop-search) input::placeholder { color: var(--muted); }
html:root:root:root body .bl-card:hover { box-shadow: inset 0 0 0 1px rgba(255,255,255,.2), inset 0 1px 0 rgba(255,255,255,.4), 0 26px 50px -16px var(--glow); }
html:root:root:root body :is(.bl-pside, .bl-side) { background: color-mix(in srgb, var(--side-bg) 80%, transparent); -webkit-backdrop-filter: blur(26px) saturate(170%); backdrop-filter: blur(26px) saturate(170%); border-right: 0; box-shadow: inset -1px 0 0 rgba(255,255,255,.08); }
html:root:root:root body :is(.bl-ptop, .bl-vtop) { border-bottom: 0; box-shadow: inset 0 -1px 0 rgba(255,255,255,.09); }



/* ============ V3: spacing ============ */
html:root:root:root body .bl-cat-head { margin-bottom: 28px; }
html:root:root:root body .bl-search-light { margin: 0 0 24px; padding: 8px; gap: 10px; }
html:root:root:root body .bl-notice { margin: 22px 0 26px; }
html:root:root:root body .bl-chips-wrap { margin: 26px 0 20px; }
html:root:root:root body .bl-chips { gap: 12px; }
html:root:root:root body .bl-chip { padding: 9px 18px; }
html:root:root:root body .bl-grid { gap: 24px; }
html:root:root:root body .bl-actions { gap: 14px; }
@media (max-width: 760px) {
  html:root:root:root body .bl-ptop { gap: 10px; padding: 0 12px; }
  html:root:root:root body .bl-ptop-left { gap: 10px; min-width: 0; }
  html:root:root:root body .bl-ptop-search { min-width: 0; flex: 1; }
  html:root:root:root body .bl-userchip { padding: 4px; font-size: 0; gap: 0; }
  html:root:root:root body .bl-userchip .bl-avatar { font-size: 14px; }
  html:root:root:root body .bl-wrap { padding: 26px 16px 44px; }
  html:root:root:root body .bl-stats { gap: 24px; flex-wrap: wrap; }
  html:root:root:root body .bl-grid { gap: 16px; }
  html:root:root:root body .bl-tabbar { gap: 4px; padding: 8px 10px calc(8px + env(safe-area-inset-bottom)); }
  html:root:root:root body .bl-tabbar :is(a, button) { padding: 8px 6px; border-radius: 16px; }
}

/* ============ V4: LIQUID GLASS: no fill, thin rim, behaves like liquid ============ */
html:root:root:root:root body :is(button, input[type="submit"], [role="button"], .bl-btn, .bl-cta, .bl-btn-primary, .bl-chip, .bl-icon-btn, .bl-userchip, .bl-pager a, .bl-search-go, .bl-tabbar a, .bl-tool svg):not(.bl-sb-thumb, .bl-tool) {
  color: var(--text); background: transparent; border: 0;
  /* fallback for Safari/Firefox; Chrome upgrades this to real refraction via LiquidGlass.js */
  -webkit-backdrop-filter: blur(10px) saturate(170%); backdrop-filter: blur(10px) saturate(170%);
  box-shadow:
    inset 0 0 0 .75px rgba(255,255,255,.22),
    inset 1px 1.2px 1px -.4px rgba(255,255,255,.5),
    inset -1px -1.2px 1px -.6px rgba(255,255,255,.22),
    0 8px 22px -8px rgba(2,8,24,.45);
  text-shadow: 0 1px 2px rgba(2,8,24,.4);
  transition: transform .6s cubic-bezier(.34,1.8,.5,1), box-shadow .3s ease;
}
/* selected / primary: same glass, just a brighter rim (no color fill) */
html:root:root:root:root body :is(.bl-cta, .bl-btn-primary, .bl-chip.on, .bl-tabbar a.active) {
  font-weight: 700;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.55), inset 1px 1.4px 1px -.4px rgba(255,255,255,.8), inset -1px -1.4px 1px -.6px rgba(255,255,255,.35), 0 12px 30px -10px rgba(138,184,255,.4);
}
@media (hover: hover) {
  html:root:root:root:root body :is(button, input[type="submit"], [role="button"], .bl-btn, .bl-cta, .bl-chip, .bl-icon-btn, .bl-userchip, .bl-pager a, .bl-search-go):hover:not(:disabled) { transform: translateY(-1px) scale(1.06); }
}
/* liquid squish on press, springs back on release */
html:root:root:root:root body :is(button, input[type="submit"], [role="button"], .bl-btn, .bl-cta, .bl-chip, .bl-icon-btn, .bl-userchip, .bl-pager a, .bl-search-go, .bl-tabbar a):active:not(:disabled) { transform: scale(1.09, .88); transition-duration: .15s; }
html:root:root:root body button:disabled { opacity: .45; }

/* sidebar: flat rows again; only the circles behind the icons are liquid glass */
html:root:root:root body .bl-tool svg { transition: transform .6s cubic-bezier(.34,1.8,.5,1); }
html:root:root:root body .bl-tool:hover svg { transform: scale(1.12) rotate(-6deg); }
html:root:root:root body .bl-tool:active svg { transform: scale(1.08, .88); }
html:root:root:root:root body :is(.bl-pside, .bl-side) { -webkit-backdrop-filter: none; backdrop-filter: none; background: color-mix(in srgb, var(--side-bg) 92%, transparent); }

/* containers can't hold glass children (browsers can't nest refraction), so keep them clear */
html:root:root:root:root body :is(.bl-search, .bl-search-light, .bl-ptop-search) {
  -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(6,14,38,.30);
  box-shadow: inset 0 0 0 .75px rgba(255,255,255,.2), inset 0 1px 1px rgba(255,255,255,.25), 0 10px 26px -10px rgba(2,8,24,.5);
}
html:root:root:root:root body .bl-tabbar { -webkit-backdrop-filter: none; backdrop-filter: none; background: linear-gradient(180deg, transparent, rgba(6,12,32,.55)); box-shadow: none; border: 0; }

/* ============ V5 FIXES ============ */

/* (4) Light mode: replace the old light-blue page gradient with the dusk-navy one */
html:root:root:root:not([data-theme="dark"]) body::before {
  background:
    radial-gradient(60% 50% at 8% 4%, rgba(70,120,230,.34), transparent 70%),
    radial-gradient(50% 45% at 96% 24%, rgba(40,150,210,.20), transparent 70%),
    radial-gradient(55% 50% at 72% 100%, rgba(90,110,230,.26), transparent 70%),
    linear-gradient(165deg, #1a2d58 0%, #13244a 50%, #0e1b3a 100%);
}

/* (1) Main search bar: remove the harsh inner box and extra outlines */
html:root:root:root:root:root body :is(.bl-search, .bl-search-light, .bl-ptop-search) input {
  border: 0 !important; outline: none !important; box-shadow: none !important; background: transparent !important;
}
html:root:root:root:root:root body :is(.bl-search, .bl-search-light, .bl-ptop-search) {
  background: rgba(8,16,42,.22);
  box-shadow: inset 0 0 0 .5px rgba(255,255,255,.12), 0 14px 32px -16px rgba(2,8,24,.55);
}
html:root:root:root:root:root body :is(.bl-search, .bl-search-light, .bl-ptop-search):focus-within {
  box-shadow: inset 0 0 0 .75px rgba(255,255,255,.28), 0 0 0 4px rgba(138,184,255,.12), 0 14px 32px -16px rgba(2,8,24,.55);
}

/* (2) Chips scrollbar: translucent glass + bigger grab area */
html:root:root:root:root body .bl-sb-track {
  height: 12px; border: 0; background: rgba(255,255,255,.05);
  box-shadow: inset 0 0 0 .5px rgba(255,255,255,.12);
}
html:root:root:root:root body .bl-sb-thumb {
  top: -3px; bottom: -3px; border: 0; background: rgba(255,255,255,.10);
  -webkit-backdrop-filter: blur(6px) saturate(170%); backdrop-filter: blur(6px) saturate(170%);
  box-shadow: inset 0 0 0 .75px rgba(255,255,255,.35), inset 0 1px 1px rgba(255,255,255,.4), 0 4px 14px -4px rgba(2,8,24,.5);
}
html:root:root:root:root body .bl-sb-thumb::before { content: ""; position: absolute; inset: -10px 0; } /* invisible, makes it easy to grab */

/* (3) Mobile bottom nav: ONE floating rounded liquid-glass block */
@media (max-width: 760px) {
  html:root:root:root:root body .bl-tabbar {
    position: fixed; left: 12px; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom)); width: auto;
    padding: 8px; gap: 4px; border: 0; border-radius: 30px; background: transparent;
    -webkit-backdrop-filter: blur(10px) saturate(170%); backdrop-filter: blur(10px) saturate(170%);
    box-shadow: inset 0 0 0 .75px rgba(255,255,255,.22), inset 1px 1.4px 1px -.4px rgba(255,255,255,.5), inset -1px -1.4px 1px -.6px rgba(255,255,255,.22), 0 18px 40px -12px rgba(2,8,24,.6);
  }
  html:root:root:root:root:root body .bl-tabbar :is(a, button) {
    background: transparent; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none;
    border-radius: 22px; text-shadow: none;
  }
  html:root:root:root:root:root body .bl-tabbar a.active {
    background: rgba(255,255,255,.10); box-shadow: inset 0 0 0 .5px rgba(255,255,255,.28); font-weight: 700;
  }
}

/* ============ V6 ============ */

/* ---- LIGHT MODE: genuinely light, blue, gradient ---- */
html:root:root:root:root:root:not([data-theme="dark"]) {
  color-scheme: light;
  --bg: #dbe9ff; --surface: rgba(255,255,255,.62); --surface-2: rgba(255,255,255,.45);
  --text: #0f2347; --muted: #4b5f86; --line: rgba(37,99,235,.16);
  --primary: #2563eb; --primary-hover: #1d4ed8; --primary-soft: rgba(37,99,235,.12); --on-primary: #ffffff;
  --accent: #0ea5e9; --ok: #059669;
  --shadow: 0 24px 60px -20px rgba(30,64,140,.38); --shadow-sm: 0 10px 28px -12px rgba(30,64,140,.3);
  --nav-glass: rgba(226,237,255,.55);
  --hero-bg: transparent; --hero-text: #0f2347; --hero-sub: #44587f;
  --glow: rgba(37,99,235,.3);
  --side-bg: rgba(255,255,255,.4); --side-text: #12285a; --side-muted: #4a5f86;
  --side-hover: rgba(255,255,255,.55); --side-active: rgba(255,255,255,.75);
  --side-accent: #2563eb; --side-line: rgba(37,99,235,.14);
  background-color: #c9dcff; background-image: none;
}
html:root:root:root:root:root:not([data-theme="dark"]) body::before {
  background:
    radial-gradient(60% 50% at 8% 4%, rgba(255,255,255,.85), transparent 65%),
    radial-gradient(50% 45% at 96% 22%, rgba(96,165,250,.50), transparent 70%),
    radial-gradient(55% 55% at 70% 100%, rgba(129,140,248,.38), transparent 70%),
    linear-gradient(165deg, #e8f1ff 0%, #c6dcff 48%, #a4c4fb 100%);
}
html:root:root:root:root:root:not([data-theme="dark"]) body .bl-hero h1 {
  background: linear-gradient(180deg, #0f2347 20%, #1d4ed8 100%); -webkit-background-clip: text; background-clip: text;
}
/* light-mode glass: transparent fill, bright rim, soft blue shadow */
html:root:root:root:root:root:not([data-theme="dark"]) body :is(button, input[type="submit"], [role="button"], .bl-btn, .bl-cta, .bl-btn-primary, .bl-chip, .bl-icon-btn, .bl-userchip, .bl-pager a, .bl-search-go, .bl-tool svg):not(.bl-sb-thumb, .bl-tool, .bl-seg-btn) {
  color: var(--text); text-shadow: none; background: transparent;
  box-shadow: inset 0 0 0 .75px rgba(255,255,255,.9), inset 1px 1.4px 1px -.3px #fff, inset -1px -1.4px 1px -.4px rgba(37,99,235,.28), 0 10px 24px -10px rgba(30,64,140,.45);
}
html:root:root:root:root:root:not([data-theme="dark"]) body :is(.bl-cta, .bl-btn-primary, .bl-chip.on) {
  box-shadow: inset 0 0 0 1.25px rgba(37,99,235,.38), inset 1px 1.4px 1px -.3px #fff, inset -1px -1.4px 1px -.4px rgba(37,99,235,.3), 0 12px 28px -8px rgba(37,99,235,.5);
}
html:root:root:root:root:root:not([data-theme="dark"]) body :is(.bl-card, .bl-notice, .bl-avail, .bl-step, .bl-auth-card, .bl-gchat, .bl-admin .overflow-x-auto) {
  background: linear-gradient(180deg, rgba(255,255,255,.62), rgba(255,255,255,.34));
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.75), inset 0 1px 0 #fff, 0 18px 40px -18px rgba(37,99,235,.38);
}
html:root:root:root:root:root:not([data-theme="dark"]) body :is(.bl-search, .bl-search-light, .bl-ptop-search) {
  background: rgba(255,255,255,.35);
  box-shadow: inset 0 0 0 .5px rgba(255,255,255,.85), 0 14px 32px -16px rgba(37,99,235,.4);
}
@media (max-width: 760px) {
  html:root:root:root:root:root:not([data-theme="dark"]) body .bl-tabbar {
    box-shadow: inset 0 0 0 .75px rgba(255,255,255,.9), inset 1px 1.4px 1px -.3px #fff, inset -1px -1.4px 1px -.4px rgba(37,99,235,.25), 0 18px 40px -14px rgba(30,64,140,.5);
  }
}

/* ---- Patron side panel: floating rounded liquid-glass block ---- */
html:root:root:root:root:root body .bl-pside {
  left: 12px; top: 12px; bottom: 12px; width: 256px; border: 0; border-radius: 30px; padding: 20px 14px;
  background: linear-gradient(180deg, rgba(255,255,255,.14), rgba(255,255,255,.05));
  -webkit-backdrop-filter: blur(14px) saturate(180%); backdrop-filter: blur(14px) saturate(180%);
  box-shadow: inset 0 0 0 .75px rgba(255,255,255,.22), inset 1px 1.6px 1px -.4px rgba(255,255,255,.45), inset -1px -1.6px 1px -.6px rgba(255,255,255,.18), 0 24px 60px -20px rgba(2,8,24,.6);
}
html:root:root:root:root:root:not([data-theme="dark"]) body .bl-pside {
  background: linear-gradient(180deg, rgba(255,255,255,.55), rgba(255,255,255,.28));
  box-shadow: inset 0 0 0 .75px rgba(255,255,255,.9), inset 1px 1.6px 1px -.3px #fff, inset -1px -1.6px 1px -.4px rgba(37,99,235,.22), 0 24px 60px -20px rgba(30,64,140,.45);
}
html:root:root:root:root:root body .bl-pside .bl-side-nav a { border-radius: 16px; }
html:root:root:root:root:root body .bl-pside .bl-side-nav a.active { background: var(--side-active); box-shadow: none; color: var(--side-text); }
@media (max-width: 960px) {
  html:root:root:root:root:root body .bl-pside:not(.open) { transform: translateX(calc(-100% - 24px)); }
}

/* ---- Appearance switch (System / Light / Dark) ---- */
.bl-seg-wrap { padding-top: 14px; }
.bl-seg { display: flex; gap: 2px; padding: 4px; border-radius: 999px; background: rgba(255,255,255,.06); box-shadow: inset 0 0 0 .75px rgba(255,255,255,.25), inset 0 1px 3px rgba(0,0,0,.2); }
html:root:root:root:root:root:root body .bl-seg .bl-seg-btn {
  flex: 1; border: 0; background: transparent; box-shadow: none; text-shadow: none;
  -webkit-backdrop-filter: none; backdrop-filter: none;
  color: var(--side-muted); padding: 9px 6px; border-radius: 999px; font: inherit; font-size: 13.5px; font-weight: 600; cursor: pointer;
  transition: transform .5s cubic-bezier(.34,1.8,.5,1), background .3s ease, color .3s ease, box-shadow .3s ease;
}
html:root:root:root:root:root:root body .bl-seg .bl-seg-btn.on {
  color: var(--side-text); background: rgba(255,255,255,.14);
  box-shadow: inset 0 0 0 .75px rgba(255,255,255,.4), inset 0 1px 1px rgba(255,255,255,.5), 0 4px 12px -4px rgba(2,8,24,.4);
}
html:root:root:root:root:root:root:not([data-theme="dark"]) body .bl-seg .bl-seg-btn.on {
  background: rgba(255,255,255,.75);
  box-shadow: inset 0 0 0 .75px #fff, 0 4px 12px -4px rgba(37,99,235,.35);
}
html:root:root:root:root:root:root body .bl-seg .bl-seg-btn:active { transform: scale(1.06, .9); }


/* ---- softer glass outlines ---- */
html:root:root:root:root:root:root body :is(button, input[type="submit"], [role="button"], .bl-btn, .bl-cta, .bl-btn-primary, .bl-chip, .bl-icon-btn, .bl-userchip, .bl-pager a, .bl-tabbar a, .bl-tool svg):not(.bl-sb-thumb, .bl-tool, .bl-seg-btn) {
  box-shadow: inset 0 0 0 .5px rgba(255,255,255,.1), inset 1px 1.2px 1px -.5px rgba(255,255,255,.2), 0 8px 22px -10px rgba(2,8,24,.4);
}
html:root:root:root:root:root:root body :is(.bl-cta, .bl-btn-primary, .bl-chip.on, .bl-tabbar a.active) {
  box-shadow: inset 0 0 0 .75px rgba(255,255,255,.3), inset 1px 1.4px 1px -.5px rgba(255,255,255,.45), 0 12px 30px -12px rgba(138,184,255,.35);
}
html:root:root:root:root:root:root:root:root:not([data-theme="dark"]) body :is(button, input[type="submit"], [role="button"], .bl-btn, .bl-cta, .bl-btn-primary, .bl-chip, .bl-icon-btn, .bl-userchip, .bl-pager a, .bl-tool svg):not(.bl-sb-thumb, .bl-tool, .bl-seg-btn, .bl-search-go) {
  box-shadow: inset 0 0 0 .5px rgba(255,255,255,.4), inset 1px 1.4px 1px -.4px rgba(255,255,255,.7), inset -1px -1.4px 1px -.5px rgba(37,99,235,.1), 0 8px 20px -10px rgba(30,64,140,.3);
}
html:root:root:root:root:root:root:root:root:not([data-theme="dark"]) body :is(.bl-cta, .bl-btn-primary, .bl-chip.on) {
  box-shadow: inset 0 0 0 .75px rgba(37,99,235,.2), inset 1px 1.4px 1px -.4px rgba(255,255,255,.7), 0 12px 28px -12px rgba(37,99,235,.4);
}
html:root:root:root:root:root:root body .bl-pside {
  box-shadow: inset 0 0 0 .5px rgba(255,255,255,.07), inset 1px 1.6px 1px -.5px rgba(255,255,255,.13), 0 24px 60px -20px rgba(2,8,24,.6);
}
html:root:root:root:root:root:root:root:not([data-theme="dark"]) body .bl-pside {
  box-shadow: inset 0 0 0 .5px rgba(255,255,255,.5), inset 1px 1.6px 1px -.4px rgba(255,255,255,.7), inset -1px -1.6px 1px -.5px rgba(37,99,235,.08), 0 24px 60px -20px rgba(30,64,140,.35);
}

/* ---- appearance switch: clear liquid-glass pill, springy back-and-forth ---- */
html:root:root:root:root:root:root body .bl-seg {
  position: relative; background: transparent; box-shadow: inset 0 0 0 .5px rgba(255,255,255,.07);
}
.bl-seg .bl-seg-btn { position: relative; z-index: 1; }
.bl-seg-pill {
  position: absolute; top: 4px; bottom: 4px; left: 4px; width: calc((100% - 12px) / 3); border-radius: 999px; z-index: 0; pointer-events: none;
  background: transparent; -webkit-backdrop-filter: none; backdrop-filter: none;
  box-shadow: inset 0 1px 6px rgba(255,255,255,.07), 0 4px 10px -6px rgba(0,0,0,.2);
  transition: transform .5s cubic-bezier(.3,1.7,.5,1), scale .35s cubic-bezier(.34,1.8,.5,1);
}
/* real spring: overshoots, swings slightly back, then settles (browsers that support linear()) */
@supports (transition-timing-function: linear(0, 1)) {
  .bl-seg-pill {
    transition: transform .7s linear(0, 0.05, 0.181, 0.359, 0.558, 0.753, 0.926, 1.066, 1.167, 1.228, 1.253, 1.247, 1.219, 1.177, 1.127, 1.077, 1.031, 0.993, 0.964, 0.946, 0.937, 0.936, 0.942, 0.952, 0.964, 0.977, 0.989, 0.999, 1.007, 1.013, 1.016, 1.016, 1.015, 1.013, 1.01, 1.007, 1),
                scale .35s cubic-bezier(.34,1.8,.5,1);
  }
}
/* specular edge light: bright top-left and bottom-right, nearly invisible elsewhere */
.bl-seg-pill::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none;
  background: conic-gradient(rgba(255,255,255,.14) 0deg, rgba(255,255,255,.1) 90deg, rgba(255,255,255,.34) 135deg, rgba(255,255,255,.06) 200deg, rgba(255,255,255,.1) 270deg, rgba(255,255,255,.5) 315deg, rgba(255,255,255,.14) 360deg);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude;
}
html:root:root:root:root:root:root:not([data-theme="dark"]) body .bl-seg-pill::before {
  background: conic-gradient(rgba(15,35,71,.12) 0deg, rgba(15,35,71,.1) 90deg, rgba(15,35,71,.22) 135deg, rgba(15,35,71,.06) 200deg, rgba(255,255,255,.9) 270deg, rgba(255,255,255,1) 315deg, rgba(15,35,71,.12) 360deg);
}
html:root:root:root:root:root:root:not([data-theme="dark"]) body .bl-seg { box-shadow: inset 0 0 0 .5px rgba(15,35,71,.08); }
/* pressing the switch squashes the glass a little (interactive glass) */
.bl-seg:active .bl-seg-pill { scale: 1.07 .9; }
html:root:root:root:root:root:root:root:root body .bl-seg .bl-seg-btn.on,
html:root:root:root:root:root:root:root:root:not([data-theme="dark"]) body .bl-seg .bl-seg-btn.on { background: transparent; box-shadow: none; }
@media (prefers-reduced-motion: reduce) { .bl-seg-pill { transition: none !important; } }

/* ---- patron top bar: no panel, just floating controls ---- */
html:root:root:root:root:root:root body .bl-ptop {
  position: relative; height: auto; padding: 16px 28px 0; justify-content: flex-start;
  background: transparent; border: 0; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none;
}

/* ---- collapsible side panel (desktop) ---- */
@media (min-width: 961px) {
  html:root:root:root:root:root:root body .bl-pside { transition: transform .75s cubic-bezier(.34,1.45,.5,1), opacity .35s ease; }
  html.bl-side-off:root:root:root:root:root:root body .bl-pside { transform: translateX(calc(-100% - 24px)); opacity: 0; pointer-events: none; }
  html:root:root body .bl-page { transition: padding-left .75s cubic-bezier(.34,1.45,.5,1); }
  html.bl-side-off:root:root body .bl-page { padding-left: 0; }
}
@media (max-width: 960px) { .bl-pcollapse { display: none !important; } }


/* ---- admin: floating glass side panel + floating top controls ---- */
html:root:root:root:root:root:root body .bl-top {
  position: relative; background: transparent; border: 0; box-shadow: none;
  -webkit-backdrop-filter: none; backdrop-filter: none; padding: 16px 28px 0;
}
@media (min-width: 961px) {
  html:root:root:root:root:root:root body .bl-side {
    top: 12px; height: calc(100vh - 24px); width: 256px; margin: 12px 0 12px 12px; padding: 20px 14px; border: 0; border-radius: 30px;
    background: linear-gradient(180deg, rgba(255,255,255,.14), rgba(255,255,255,.05));
    -webkit-backdrop-filter: blur(14px) saturate(180%); backdrop-filter: blur(14px) saturate(180%);
    box-shadow: inset 0 0 0 .5px rgba(255,255,255,.07), inset 1px 1.6px 1px -.5px rgba(255,255,255,.13), 0 24px 60px -20px rgba(2,8,24,.6);
    transition: margin-left .75s cubic-bezier(.34,1.45,.5,1), opacity .35s ease;
  }
  html:root:root:root:root:root:root:root:not([data-theme="dark"]) body .bl-side {
    background: linear-gradient(180deg, rgba(255,255,255,.55), rgba(255,255,255,.28));
    box-shadow: inset 0 0 0 .5px rgba(255,255,255,.5), inset 1px 1.6px 1px -.4px rgba(255,255,255,.7), inset -1px -1.6px 1px -.5px rgba(37,99,235,.08), 0 24px 60px -20px rgba(30,64,140,.35);
  }
  html.bl-side-off:root:root:root:root:root:root body .bl-side { margin-left: -280px; opacity: 0; pointer-events: none; }
}


.bl-seg-pill.bl-seg-pill-init { transition: none !important; opacity: 0; }

/* ============ V7 ============ */

/* ---- Mobile tab bar: ONE curved liquid-glass block, no boxes around items ---- */
@media (max-width: 960px) {
  html:root:root:root:root body .bl-tabbar {
    position: fixed; left: 12px; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom)); width: auto;
    padding: 8px; gap: 2px; border: 0; border-radius: 30px; background: transparent;
    -webkit-backdrop-filter: blur(16px) saturate(170%); backdrop-filter: blur(16px) saturate(170%);
    box-shadow: inset 0 0 0 .75px rgba(255,255,255,.22), inset 1px 1.4px 1px -.4px rgba(255,255,255,.5), inset -1px -1.4px 1px -.6px rgba(255,255,255,.22), 0 18px 40px -12px rgba(2,8,24,.6);
  }
  html:root:root:root:root:root:not([data-theme="dark"]) body .bl-tabbar {
    box-shadow: inset 0 0 0 .75px rgba(255,255,255,.9), inset 1px 1.4px 1px -.3px #fff, inset -1px -1.4px 1px -.4px rgba(37,99,235,.25), 0 18px 40px -14px rgba(30,64,140,.5);
  }
  html:root:root:root:root:root:root:root body .bl-tabbar :is(a, button) {
    background: transparent !important; border: 0 !important; box-shadow: none !important;
    -webkit-backdrop-filter: none !important; backdrop-filter: none !important;
    text-shadow: none; border-radius: 22px; transform: none;
  }
  html:root:root:root:root:root:root:root body .bl-tabbar a.active { color: var(--primary); font-weight: 700; }
  html:root:root:root:root:root:root:root body .bl-tabbar :is(a, button):active { transform: scale(.9); }
  .bl-admin:has(.bl-tabbar) .bl-content { padding-bottom: calc(100px + env(safe-area-inset-bottom)); }
}

/* ---- Admin side panel: same floating liquid-glass block as patron ---- */
html:root:root:root:root:root body .bl-side {
  margin: 12px 0 12px 12px; top: 12px; height: calc(100vh - 24px); border: 0; border-radius: 30px;
  background: linear-gradient(180deg, rgba(255,255,255,.14), rgba(255,255,255,.05));
  -webkit-backdrop-filter: blur(16px) saturate(180%); backdrop-filter: blur(16px) saturate(180%);
  box-shadow: inset 0 0 0 .75px rgba(255,255,255,.22), inset 1px 1.6px 1px -.4px rgba(255,255,255,.45), inset -1px -1.6px 1px -.6px rgba(255,255,255,.18), 0 24px 60px -20px rgba(2,8,24,.6);
}
html:root:root:root:root:root body .bl-side .bl-side-nav a { border-radius: 16px; }
html:root:root:root:root:root body .bl-side .bl-side-nav a.active { background: var(--side-active); box-shadow: none; color: var(--side-text); }
/* light mode: panels are much more opaque so text behind can't show through */
html:root:root:root:root:root:not([data-theme="dark"]) body :is(.bl-side, .bl-pside) {
  background: linear-gradient(180deg, rgba(255,255,255,.80), rgba(255,255,255,.62));
  box-shadow: inset 0 0 0 .75px #fff, inset 1px 1.6px 1px -.3px #fff, inset -1px -1.6px 1px -.4px rgba(37,99,235,.22), 0 24px 60px -20px rgba(30,64,140,.45);
}
@media (max-width: 960px) {
  html:root:root:root:root:root body .bl-side { position: fixed; left: 12px; top: 12px; margin: 0; height: calc(100% - 24px); }
  html:root:root:root:root:root body .bl-side:not(.open) { transform: translateX(calc(-100% - 24px)); }
}

/* ---- Floating back button (phones/tablets): bottom-right, above the tab bar ---- */
.bl-back-float {
  position: fixed; right: 16px; bottom: calc(96px + env(safe-area-inset-bottom)); z-index: 70;
  width: 54px !important; height: 54px; padding: 0 !important; display: grid; place-items: center; border-radius: 50%; font-size: 22px;
}
.bl-back-float .bl-backbtn-label { display: none; }

/* ---- Blue aurora (dark / starry mode only) ---- */
html:root:root[data-theme="dark"]::after {
  content: ""; position: fixed; inset: -20% -10% auto -10%; height: 70vh; z-index: -1; pointer-events: none;
  opacity: .5; mix-blend-mode: screen; filter: blur(46px) saturate(1.3);
  background:
    radial-gradient(40% 60% at 25% 40%, rgba(56,189,248,.55), transparent 70%),
    radial-gradient(35% 55% at 55% 30%, rgba(99,102,241,.45), transparent 70%),
    radial-gradient(40% 60% at 80% 45%, rgba(45,212,191,.40), transparent 70%);
  -webkit-mask-image: linear-gradient(180deg, #000 0%, transparent 85%); mask-image: linear-gradient(180deg, #000 0%, transparent 85%);
  animation: bl-aurora 18s ease-in-out infinite alternate;
}
@keyframes bl-aurora {
  from { transform: translate3d(-4%, 0, 0) skewX(-6deg) scaleY(1); }
  to   { transform: translate3d(5%, 3%, 0) skewX(8deg) scaleY(1.15); }
}
@media (prefers-reduced-motion: reduce) { html:root:root[data-theme="dark"]::after { animation: none; } }

/* ============ V8 ============ */

/* ---- Menu buttons (patron + admin): bouncy, smooth selection ---- */
html:root:root:root:root:root body :is(.bl-pside, .bl-side) .bl-side-nav a {
  -webkit-tap-highlight-color: transparent;
  transition: transform .55s cubic-bezier(.34,1.8,.5,1), background .3s ease, color .25s ease, box-shadow .3s ease;
}
html:root:root:root:root:root body :is(.bl-pside, .bl-side) .bl-side-nav a:hover {
  transform: translateX(5px) scale(1.02); background: var(--side-hover);
}
html:root:root:root:root:root body :is(.bl-pside, .bl-side) .bl-side-nav a:active {
  transform: scale(.94) translateX(2px); transition-duration: .12s;
}
html:root:root:root:root:root body :is(.bl-pside, .bl-side) .bl-side-nav a.active {
  animation: bl-navpop .55s cubic-bezier(.34,1.8,.5,1);
}
html:root:root:root:root:root body :is(.bl-pside, .bl-side) .bl-side-nav a svg {
  transition: transform .55s cubic-bezier(.34,1.8,.5,1);
}
html:root:root:root:root:root body :is(.bl-pside, .bl-side) .bl-side-nav a:hover svg { transform: scale(1.15) rotate(-6deg); }
html:root:root:root:root:root body :is(.bl-pside, .bl-side) .bl-side-nav a.active svg { transform: scale(1.1); }
@keyframes bl-navpop { 0% { transform: scale(.94); } 60% { transform: scale(1.04); } 100% { transform: scale(1); } }

/* ---- LIGHT THEME: richer blues + vector art backdrop ---- */
html:root:root:root:root:root:root:not([data-theme="dark"]) {
  --muted: #3b5079; --hero-sub: #38507c;
}
html:root:root:root:root:root:root:not([data-theme="dark"]) body::before {
  background:
    radial-gradient(55% 45% at 6% 4%, rgba(255,255,255,.85), transparent 65%),
    radial-gradient(50% 45% at 96% 18%, rgba(56,150,255,.55), transparent 70%),
    radial-gradient(55% 50% at 4% 96%, rgba(99,102,241,.38), transparent 70%),
    radial-gradient(50% 45% at 92% 96%, rgba(34,211,238,.28), transparent 70%),
    linear-gradient(165deg, #dbeafe 0%, #a9c9ff 38%, #7aa8f5 72%, #6b8fe8 100%);
}
.bl-lightart { position: fixed; inset: 0; z-index: -1; pointer-events: none; display: none; overflow: hidden; }
html:root:root:root:root:root:not([data-theme="dark"]) .bl-lightart { display: block; }
.bl-lightart svg { width: 100%; height: 100%; }
.bl-lightart .la-float { animation: bl-drift 26s ease-in-out infinite alternate; }
.bl-lightart .la-float-2 { animation: bl-drift 34s ease-in-out infinite alternate-reverse; }
@keyframes bl-drift { from { transform: translate(0, 0); } to { transform: translate(24px, 18px); } }
@media (prefers-reduced-motion: reduce) { .bl-lightart .la-float, .bl-lightart .la-float-2 { animation: none; } }

/* ---- keep the flip card truly 3D: no glass filters on it ---- */
html:root:root:root:root:root:root:root body :is(.bl-flip, .bl-flip *) {
  -webkit-backdrop-filter: none !important; backdrop-filter: none !important; filter: none !important;
  text-shadow: none;
}
html:root:root:root:root:root:root:root body .bl-flip {
  background: transparent; box-shadow: none; border: 0;
}
html:root:root:root:root:root:root:root body .bl-flip:is(:hover, :active) { transform: none !important; }

/* ---- flip card: hide the turned-away face with opacity (fixes phone Safari) ---- */
html:root:root:root:root body .bl-flip-inner > * { transition: opacity 0s linear .13s; }
html:root:root:root:root body .bl-flip-inner.on > :first-child { opacity: 0; pointer-events: none; }
html:root:root:root:root body .bl-flip-inner:not(.on) > :last-child { opacity: 0; pointer-events: none; }

/* ============ V9 ============ */

/* ---- (3) Tool icon circles: subtle glass, never solid white ---- */
html:root:root:root:root:root:root body .bl-tool svg {
  background: rgba(255,255,255,.07) !important; border: 0 !important;
  box-shadow: inset 0 0 0 .75px rgba(255,255,255,.25), inset 0 1px 1px rgba(255,255,255,.35) !important;
}
html:root:root:root:root:root:root:not([data-theme="dark"]) body .bl-tool svg {
  background: rgba(37,99,235,.08) !important;
  box-shadow: inset 0 0 0 .75px rgba(37,99,235,.28), inset 0 1px 1px rgba(255,255,255,.8), 0 4px 10px -4px rgba(30,64,140,.3) !important;
}

/* ---- (4) Book detail covers: same 3:4 size for every book ---- */
.bl-detail-cover { flex: none; }
@media (max-width: 860px) {
  html:root:root:root:root body .bl-detail-cover { width: min(210px, 62vw); max-width: none; height: auto; aspect-ratio: 3 / 4; margin: 0 auto; }
}
@media (min-width: 861px) {
  html:root:root:root:root body .bl-detail-cover { width: 100%; max-width: 300px; height: auto; aspect-ratio: 3 / 4; }
}

/* ---- (5) Floating books: fly into place, then gently bob ---- */
@keyframes bl-flyin {
  from { translate: 0 90px; scale: .6; opacity: 0; filter: blur(6px); }
  to   { translate: 0 0;    scale: 1;  opacity: 1; filter: blur(0); }
}
@keyframes bl-bob { from { translate: 0 -5px; } to { translate: 0 6px; } }
html:root:root:root:root body .bl-float-slot {
  animation: bl-flyin 1s cubic-bezier(.34,1.56,.64,1) both;
  animation-delay: calc(var(--i, 0) * 110ms + 150ms);
}
html:root:root:root:root body .bl-float-book {
  animation: bl-bob 5s ease-in-out infinite alternate; animation-delay: calc(var(--i, 0) * -.9s);
}
@media (prefers-reduced-motion: reduce) {
  html:root:root:root:root body :is(.bl-float-slot, .bl-float-book) { animation: none; }
}
@media (max-width: 860px) {
  /* parallax stage sits ABOVE the greeting + search bar */
  html:root:root:root:root body .bl-float-stage { order: -1; height: 215px !important; margin: 0 0 6px !important; --s: .72; }
}

/* ---- Light theme art: soft, blurred, glowing, fading out ---- */
.bl-lightart {
  -webkit-mask-image: radial-gradient(120% 90% at 50% 50%, transparent 22%, #000 85%);
  mask-image: radial-gradient(120% 90% at 50% 50%, transparent 22%, #000 85%);
}
.bl-lightart path.la-float, .bl-lightart path.la-float-2 { filter: blur(34px); opacity: .75; }
.bl-lightart g { filter: blur(1.6px) drop-shadow(0 0 9px rgba(255,255,255,.7)); opacity: .5; }
.bl-lightart rect { filter: blur(1.2px); opacity: .45; }

/* ---- "Visit the library": one whole smooth sphere (no grid, no outer ring) ---- */
.bl-globe::after, .bl-ring { display: none !important; }
html:root:root:root:root body .bl-globe {
  background: radial-gradient(circle at 36% 30%, #1d7a99 0%, #0b4258 38%, #052533 70%, #020f16 100%);
  box-shadow: 0 0 80px rgba(34,211,238,.35), 0 0 200px rgba(34,211,238,.15), inset -40px -50px 110px rgba(0,0,0,.6), inset 20px 20px 80px rgba(120,230,255,.12);
}

/* ---- Desktop: hide the stray scrollbar on the side panels (still scrolls) ---- */
html:root:root:root:root body :is(.bl-pside, .bl-side) { scrollbar-width: none; }
html:root:root:root:root body :is(.bl-pside, .bl-side)::-webkit-scrollbar { display: none; }

/* ---- light art: soft, blurred, glowing, but visible ---- */
.bl-lightart {
  -webkit-mask-image: radial-gradient(130% 100% at 50% 50%, rgba(0,0,0,.3) 18%, #000 80%);
  mask-image: radial-gradient(130% 100% at 50% 50%, rgba(0,0,0,.3) 18%, #000 80%);
}
.bl-lightart path.la-float, .bl-lightart path.la-float-2, .bl-lightart circle.la-float, .bl-lightart circle.la-float-2 { filter: blur(20px); opacity: 1; }
.bl-lightart g { filter: blur(2.4px) drop-shadow(0 0 12px rgba(96,165,250,.9)); opacity: .9; }
.bl-lightart rect { filter: blur(1.6px); opacity: .85; }

/* ---- light mode: vibrant, soft, no hard edges ---- */
.bl-lightart path.la-float, .bl-lightart path.la-float-2, .bl-lightart circle.la-float, .bl-lightart circle.la-float-2 {
  filter: blur(26px) saturate(1.3); opacity: 1;
}
.bl-lightart path.la-band { filter: blur(20px) saturate(1.4); opacity: .65; }
.bl-lightart g { filter: blur(2.4px) drop-shadow(0 0 12px rgba(96,165,250,.9)); opacity: .9; }
.bl-lightart rect { display: none; }

html:root:root:root:root:root:root:root:not([data-theme="dark"]) body::before {
  background:
    radial-gradient(55% 45% at 6% 4%, rgba(255,255,255,.85), transparent 65%),
    radial-gradient(50% 45% at 96% 18%, rgba(40,140,255,.65), transparent 70%),
    radial-gradient(55% 50% at 4% 96%, rgba(124,58,237,.45), transparent 70%),
    radial-gradient(50% 45% at 92% 96%, rgba(6,182,212,.42), transparent 70%),
    linear-gradient(165deg, #dbeafe 0%, #9ec3ff 38%, #6fa0f8 72%, #6585ee 100%);
}

/* ---- Safari: force proper painting of the panel + tool circles ---- */
html:root:root:root:root:root:root:root body :is(.bl-pside, .bl-side) {
  isolation: isolate; -webkit-backface-visibility: hidden; backface-visibility: hidden;
}
html:root:root:root:root:root:root:root body :is(.bl-pside, .bl-side) .bl-tool svg {
  -webkit-backface-visibility: hidden; backface-visibility: hidden;
  background-color: transparent !important;
  background-image: linear-gradient(180deg, rgba(255,255,255,.10), rgba(255,255,255,.03)) !important;
  -webkit-backdrop-filter: none !important; backdrop-filter: none !important;
  color: var(--side-text) !important;
}
html:root:root:root:root:root:root:not([data-theme="dark"]) body :is(.bl-pside, .bl-side) .bl-tool svg {
  background-image: linear-gradient(180deg, rgba(37,99,235,.10), rgba(37,99,235,.04)) !important;
}

.bl-ptop-brand { display: none; }
@media (max-width: 960px) {
  html:root:root:root:root body .bl-ptop { height: auto !important; min-height: 56px; flex-wrap: wrap; row-gap: 8px; padding-top: 10px; padding-bottom: 10px; }
  html:root:root:root:root body .bl-ptop-brand { display: block; flex: 0 0 100%; }
}

/* ---- dark mode art: nebula glows, glowing orbits, constellation ---- */
.bl-darkart { position: fixed; inset: 0; z-index: -1; pointer-events: none; display: none; overflow: hidden; }
html:root:root[data-theme="dark"] .bl-darkart { display: block; }
.bl-darkart svg { width: 100%; height: 100%; }
.bl-darkart .da-glow { filter: blur(44px); opacity: .8; }
.bl-darkart .da-orbit { filter: blur(1.4px) drop-shadow(0 0 10px rgba(99,102,241,.9)); opacity: .55; }
.bl-darkart .da-const { opacity: .3; filter: drop-shadow(0 0 6px rgba(147,197,253,.8)); }
.bl-darkart .da-stars { filter: drop-shadow(0 0 7px rgba(186,230,253,.95)); animation: bl-twinkle 4s ease-in-out infinite alternate; }
@keyframes bl-twinkle { from { opacity: .45; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .bl-darkart .da-stars { animation: none; } }

@media (max-width: 860px) {
  html:root:root:root:root:root body .bl-float-stage { margin: 26px 0 6px !important; }
}

/* ---- phones: clearer liquid-glass search bar + slim top bar ---- */
@media (max-width: 960px) {
  html:root:root:root:root:root:root body :is(.bl-search, .bl-search-light, .bl-ptop-search) {
    background: linear-gradient(180deg, rgba(255,255,255,.18), rgba(255,255,255,.07));
    -webkit-backdrop-filter: blur(18px) saturate(190%); backdrop-filter: blur(18px) saturate(190%);
    box-shadow: inset 0 0 0 .75px rgba(255,255,255,.3), inset 1px 1.4px 1px -.4px rgba(255,255,255,.55), inset -1px -1.4px 1px -.6px rgba(255,255,255,.22), 0 14px 30px -12px rgba(2,8,24,.55);
  }
  html:root:root:root:root:root:root:not([data-theme="dark"]) body :is(.bl-search, .bl-search-light, .bl-ptop-search) {
    background: linear-gradient(180deg, rgba(255,255,255,.72), rgba(255,255,255,.45));
    box-shadow: inset 0 0 0 .75px #fff, inset 1px 1.4px 1px -.3px #fff, inset -1px -1.4px 1px -.4px rgba(37,99,235,.25), 0 14px 30px -12px rgba(30,64,140,.45);
  }

  /* patron top bar: logo left, profile right, one slim row */
  html:root:root:root:root:root body .bl-ptop {
    height: 52px !important; min-height: 0; flex-wrap: nowrap; row-gap: 0; padding: 0 14px !important; justify-content: space-between;
  }
  html:root:root:root:root:root body .bl-ptop-left { display: contents; }
  html:root:root:root:root:root body .bl-ptop-brand { order: 1; flex: 1 1 auto; display: block; }
  html:root:root:root:root:root body .bl-ptop .bl-userchip { order: 2; margin-left: auto; }
  html:root:root:root:root:root body :is(.bl-pcollapse, .bl-ptop-search) { display: none !important; }
}

/* ---- phones, light mode: dim the white glow behind the search bar + tint the glass ---- */
@media (max-width: 960px) {
  html:root:root:root:root:root:root:root:root:root:not([data-theme="dark"]) body::before {
    background:
      radial-gradient(55% 45% at 6% 4%, rgba(255,255,255,.28), transparent 65%),
      radial-gradient(50% 45% at 96% 18%, rgba(40,140,255,.65), transparent 70%),
      radial-gradient(55% 50% at 4% 96%, rgba(124,58,237,.45), transparent 70%),
      radial-gradient(50% 45% at 92% 96%, rgba(6,182,212,.42), transparent 70%),
      linear-gradient(165deg, #cfe0ff 0%, #9ec3ff 38%, #6fa0f8 72%, #6585ee 100%);
  }
  .bl-lightart path.la-float { opacity: .5; }

  html:root:root:root:root:root:root:root:root:root:not([data-theme="dark"]) body :is(.bl-search, .bl-search-light, .bl-ptop-search) {
    background: linear-gradient(180deg, rgba(30,80,200,.16), rgba(30,80,200,.06)) !important;
    box-shadow:
      inset 0 0 0 1px rgba(37,99,235,.38),
      inset 1px 1.4px 1px -.3px rgba(255,255,255,.75),
      inset -1px -1.4px 1px -.5px rgba(37,99,235,.3),
      0 14px 30px -14px rgba(30,64,140,.5);
  }
  html:root:root:root:root:root:root:root:root:root body :is(.bl-search, .bl-search-light, .bl-ptop-search) input {
    -webkit-appearance: none; appearance: none; background: transparent !important; box-shadow: none !important;
  }
}

/* ---- phones: truly clear liquid-glass search bar ---- */
@media (max-width: 960px) {
  html:root:root:root:root:root:root:root:root body :is(.bl-search, .bl-search-light, .bl-ptop-search) {
    background: linear-gradient(180deg, rgba(255,255,255,.14), rgba(255,255,255,.03)) !important;
    -webkit-backdrop-filter: blur(16px) saturate(190%); backdrop-filter: blur(16px) saturate(190%);
    box-shadow:
      inset 0 0 0 .75px rgba(255,255,255,.55),
      inset 1px 1.4px 1px -.3px rgba(255,255,255,.8),
      inset -1px -1.4px 1px -.5px rgba(255,255,255,.3),
      0 14px 30px -14px rgba(2,8,24,.5);
  }
  /* light mode: add a thin blue rim so the clear bar is still easy to see */
  html:root:root:root:root:root:root:root:root:not([data-theme="dark"]) body :is(.bl-search, .bl-search-light, .bl-ptop-search) {
    box-shadow:
      inset 0 0 0 1px rgba(37,99,235,.22),
      inset 1px 1.4px 1px -.3px rgba(255,255,255,.9),
      inset -1px -1.4px 1px -.5px rgba(37,99,235,.2),
      0 14px 30px -14px rgba(30,64,140,.45);
  }
}

/* ---- phones: tinted blue liquid-glass search bar (cannot read as white) ---- */
@media (max-width: 960px) {
  html:root:root:root:root:root:root:root:root:root:root body :is(.bl-search, .bl-search-light, .bl-ptop-search) {
    background: linear-gradient(180deg, rgba(25,65,160,.34), rgba(25,65,160,.18)) !important;
    border: 0 !important;
    -webkit-backdrop-filter: blur(16px) saturate(190%); backdrop-filter: blur(16px) saturate(190%);
    box-shadow:
      inset 0 0 0 1px rgba(255,255,255,.55),
      inset 0 1.5px 1px rgba(255,255,255,.7),
      inset 0 -2px 6px rgba(10,30,90,.25),
      0 14px 30px -14px rgba(20,50,130,.6) !important;
  }
  html:root:root:root:root:root:root:root:root:root:root body :is(.bl-search, .bl-search-light, .bl-ptop-search) input {
    color: #fff !important; -webkit-text-fill-color: #fff; background: transparent !important;
  }
  html:root:root:root:root:root:root:root:root:root:root body :is(.bl-search, .bl-search-light, .bl-ptop-search) input::placeholder {
    color: rgba(255,255,255,.8) !important; -webkit-text-fill-color: rgba(255,255,255,.8);
  }
}

html:root:root:root:root body .bl-top-title { font-size: 20px; font-weight: 700; letter-spacing: -.02em; margin: 0; }
html:root:root:root:root body .bl-top-right { display: flex; align-items: center; gap: 12px; margin-left: auto; }
.bl-side form { margin: 0; }
.bl-side form .bl-tool { width: 100%; }

`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <style dangerouslySetInnerHTML={{ __html: IOS_CSS }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Noto+Sans+Tagalog&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <LightArt />
        <DarkArt />
        <LiquidGlass />
        <SiteExtras />
        <DialogHost />
        <Tooltips />
      </body>
    </html>
  );
}