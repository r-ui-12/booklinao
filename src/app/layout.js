import "./globals.css";
import SiteExtras from "@/components/SiteExtras";

export const metadata = {
  title: "BookLinao — Bolinao Municipal Library",
  description: "Search the Bolinao Municipal Library catalog.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Orbitron:wght@700;800&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700&family=Inter:wght@400;500;600&family=Noto+Sans+Tagalog&display=swap"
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