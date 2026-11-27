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
:root { --spring: cubic-bezier(.34,1.56,.64,1);
  --glass: color-mix(in srgb, var(--surface) 62%, transparent);
  --glass-line: color-mix(in srgb, var(--text) 10%, transparent); }

/* frosted glass */
body :is(.bl-step, .bl-rules div, .bl-gchat, .bl-notice, .bl-avail, .bl-search, .bl-search-light, .bl-tabbar) {
  background: var(--glass);
  -webkit-backdrop-filter: blur(22px) saturate(180%); backdrop-filter: blur(22px) saturate(180%);
  border-color: var(--glass-line);
  box-shadow: 0 8px 30px rgba(0,0,0,.08), inset 0 1px 0 rgba(255,255,255,.3);
}
body .bl-tabbar { border-radius: 22px 22px 0 0; }
@media (max-width: 960px) {
  body .bl-pside { background: color-mix(in srgb, var(--side-bg, var(--surface)) 80%, transparent);
    -webkit-backdrop-filter: blur(24px) saturate(160%); backdrop-filter: blur(24px) saturate(160%); }
}

/* bouncy controls */
body :is(.bl-btn, .bl-cta, .bl-icon-btn, .bl-search button, .bl-search-light button, .bl-gchat-form button,
  .bl-gchat-chips button, .bl-greet-card, .bl-tabbar a, .bl-tabbar button, .bl-card, .bl-step, .bl-userchip, .bl-pager a) {
  transition: transform .45s var(--spring), box-shadow .3s ease, background .2s ease, border-color .2s ease;
  -webkit-tap-highlight-color: transparent;
}
body :is(.bl-btn, .bl-cta, .bl-icon-btn, .bl-search button, .bl-search-light button, .bl-gchat-form button,
  .bl-gchat-chips button, .bl-greet-card, .bl-tabbar a, .bl-tabbar button, .bl-card, .bl-userchip, .bl-pager a):active {
  transform: scale(.92); transition-duration: .12s;
}
@media (hover: hover) {
  body :is(.bl-btn, .bl-cta, .bl-search button, .bl-search-light button, .bl-gchat-form button, .bl-gchat-chips button):hover { transform: scale(1.06); }
  body .bl-card:hover { transform: translateY(-6px) scale(1.02); }
  body .bl-step:hover { transform: translateY(-4px); }
}

/* soft pop-in */
@keyframes bl-pop { from { opacity: 0; transform: scale(.94) translateY(10px); } to { opacity: 1; transform: none; } }
body :is(.bl-card, .bl-step, .bl-rules div) { animation: bl-pop .55s var(--spring) both; }
@media (prefers-reduced-motion: reduce) { body * { transition: none !important; animation: none !important; } }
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