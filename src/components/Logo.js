import Link from "next/link";

export default function Logo({ href = "/", sub = "Bolinao Municipal Library" }) {
  return (
    <Link href={href} className="bl-logo" aria-label="BookLinao home">
      <span className="bl-logo-mark">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </svg>
      </span>
      <span className="bl-logo-text">
        <span className="bl-logo-name">Book<b>Linao</b></span>
        {sub && <span className="bl-logo-sub">{sub}</span>}
      </span>
    </Link>
  );
}