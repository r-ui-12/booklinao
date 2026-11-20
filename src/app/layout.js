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

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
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