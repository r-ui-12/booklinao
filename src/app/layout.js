import "./globals.css";
import SiteExtras from "@/components/SiteExtras";

export const metadata = {
  title: "BookLinao — Bolinao Municipal Library",
  description: "Search the Bolinao Municipal Library catalog.",
};

// Runs before the page paints so there is no flash of the wrong theme.
const themeScript = `try{var t=localStorage.getItem('bl-theme');document.documentElement.dataset.theme=t==='dark'?'dark':'light'}catch(e){document.documentElement.dataset.theme='light'}`;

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
        <SiteExtras />
      </body>
    </html>
  );
}