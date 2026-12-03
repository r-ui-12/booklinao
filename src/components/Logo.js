import Link from "next/link";

export default function Logo({ href = "/", sub = "Bolinao Municipal Library" }) {
  return (
    <Link href={href} className="bl-logo" aria-label="BookLinao home">
      <span className="bl-logo-mark">
        <svg viewBox="0 0 100 100" width="26" height="26" aria-hidden="true">
          <defs>
            <linearGradient id="bl-lp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#cfe6ff" /></linearGradient>
            <linearGradient id="bl-ls" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7ee7f5" /><stop offset="1" stopColor="#4f9bff" /></linearGradient>
          </defs>
          <path d="M31 20.15 C50 16.15 64.3 22.15 62.3 34.8 C60.3 45 50 49.9 31 49Z" fill="url(#bl-lp)" fillOpacity=".25" />
          <path d="M31 19.1 C50 15.1 68.2 21.1 66.2 34.2 C64.2 45 50 49.6 31 49Z" fill="url(#bl-lp)" fillOpacity=".45" />
          <path d="M31 18.05 C50 14.05 72.1 20.05 70.1 33.6 C68.1 45 50 49.3 31 49Z" fill="url(#bl-lp)" fillOpacity=".7" />
          <path d="M31 17 C50 13 76 19 74 33 C72 45 50 49 31 49Z" fill="url(#bl-lp)" />
          <path d="M31 56.15 C50 52.15 70.3 58.15 68.3 70.8 C66.3 81 50 85.9 31 85Z" fill="url(#bl-lp)" fillOpacity=".25" />
          <path d="M31 55.1 C50 51.1 74.2 57.1 72.2 70.2 C70.2 81 50 85.6 31 85Z" fill="url(#bl-lp)" fillOpacity=".45" />
          <path d="M31 54.05 C50 50.05 78.1 56.05 76.1 69.6 C74.1 81 50 85.3 31 85Z" fill="url(#bl-lp)" fillOpacity=".7" />
          <path d="M31 53 C50 49 82 55 80 69 C78 81 50 85 31 85Z" fill="url(#bl-lp)" />
          <path d="M33 15C22 34 22 66 33 87" fill="none" stroke="url(#bl-ls)" strokeWidth="7.5" strokeLinecap="round" />
        </svg>
      </span>
      <span className="bl-logo-text">
        <span className="bl-logo-name">Book<b>Linao</b></span>
        {sub && <span className="bl-logo-sub">{sub}</span>}
      </span>
    </Link>
  );
}