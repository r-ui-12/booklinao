export default function LightArt() {
  return (
    <div className="bl-lightart" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="la-a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity=".9" />
            <stop offset="1" stopColor="#38bdf8" stopOpacity=".55" />
          </linearGradient>
          <linearGradient id="la-b" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7c3aed" stopOpacity=".7" />
            <stop offset="1" stopColor="#06b6d4" stopOpacity=".35" />
          </linearGradient>
          <linearGradient id="la-c" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#2563eb" stopOpacity=".7" />
            <stop offset="1" stopColor="#a78bfa" stopOpacity=".3" />
          </linearGradient>
          <linearGradient id="la-d" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#06b6d4" />
            <stop offset=".5" stopColor="#3b82f6" />
            <stop offset="1" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>

        {/* soft glowing blobs: top and bottom */}
        <path className="la-float" fill="url(#la-a)" d="M-80 120 C 120 -40, 420 40, 520 220 S 420 520, 180 520 S -160 300, -80 120Z" />
        <path className="la-float-2" fill="url(#la-b)" d="M1000 640 C 1160 520, 1420 560, 1520 700 S 1440 960, 1180 960 S 860 760, 1000 640Z" />
        <circle className="la-float" cx="1180" cy="170" r="150" fill="url(#la-c)" />
        <circle className="la-float-2" cx="300" cy="780" r="150" fill="url(#la-b)" />
        <circle className="la-float" cx="720" cy="880" r="130" fill="url(#la-c)" />

        {/* wide blurred color streaks (bottom): soft, no edges */}
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            className="la-band"
            fill="none"
            stroke="url(#la-d)"
            strokeWidth={90 - i * 18}
            strokeLinecap="round"
            d={`M-80 ${640 + i * 70} C 260 ${540 + i * 50}, 520 ${780 + i * 20}, 820 ${660 + i * 50} S 1300 ${560 + i * 40}, 1540 ${690 + i * 40}`}
          />
        ))}

        {/* top: glowing rings, soft diagonals, small sparkles */}
        <g fill="none" stroke="#38bdf8" strokeOpacity=".75" strokeWidth="2.4">
          <circle cx="1230" cy="150" r="120" />
          <circle cx="1230" cy="150" r="190" />
          <circle cx="1230" cy="150" r="270" />
          <circle cx="1230" cy="150" r="360" />
        </g>
        <g stroke="#ffffff" strokeOpacity=".7" strokeWidth="1.6">
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={i} x1={40 + i * 26} y1="0" x2={-160 + i * 26} y2="260" />
          ))}
        </g>
        <g stroke="#2563eb" strokeOpacity=".6" strokeWidth="2.2" strokeLinecap="round">
          <path d="M700 90v18M691 99h18" />
          <path d="M980 300v18M971 309h18" />
          <path d="M360 400v18M351 409h18" />
        </g>
      </svg>
    </div>
  );
}