export default function LightArt() {
  return (
    <div className="bl-lightart" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="la-a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity=".9" />
            <stop offset="1" stopColor="#38bdf8" stopOpacity=".45" />
          </linearGradient>
          <linearGradient id="la-b" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6366f1" stopOpacity=".65" />
            <stop offset="1" stopColor="#22d3ee" stopOpacity=".25" />
          </linearGradient>
          <linearGradient id="la-c" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#3b82f6" stopOpacity=".55" />
            <stop offset="1" stopColor="#a78bfa" stopOpacity=".2" />
          </linearGradient>
          <pattern id="la-dots" width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.5" fill="#2563eb" fillOpacity=".45" />
          </pattern>
        </defs>

        {/* big glowing blobs */}
        <path className="la-float" fill="url(#la-a)" d="M-80 120 C 120 -40, 420 40, 520 220 S 420 520, 180 520 S -160 300, -80 120Z" />
        <path className="la-float-2" fill="url(#la-b)" d="M1000 640 C 1160 520, 1420 560, 1520 700 S 1440 960, 1180 960 S 860 760, 1000 640Z" />
        <circle className="la-float" cx="1180" cy="170" r="150" fill="url(#la-c)" />
        <circle className="la-float-2" cx="300" cy="760" r="120" fill="url(#la-b)" />

        {/* glowing rings */}
        <g fill="none" stroke="#38bdf8" strokeOpacity=".75" strokeWidth="2.4">
          <circle cx="1230" cy="150" r="120" />
          <circle cx="1230" cy="150" r="190" />
          <circle cx="1230" cy="150" r="270" />
          <circle cx="1230" cy="150" r="360" />
        </g>

        {/* flowing contour lines */}
        <g fill="none" strokeLinecap="round" strokeWidth="2.2">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path
              key={i}
              d={`M-60 ${560 + i * 26} C 240 ${470 + i * 30}, 480 ${700 + i * 14}, 760 ${590 + i * 24} S 1260 ${470 + i * 26}, 1520 ${600 + i * 22}`}
              stroke={["#3b82f6", "#a5f3fc", "#6366f1", "#ffffff"][i % 4]}
              strokeOpacity={0.75}
            />
          ))}
        </g>

        {/* diagonal lines, top left */}
        <g stroke="#ffffff" strokeOpacity=".7" strokeWidth="1.6">
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={i} x1={40 + i * 26} y1="0" x2={-160 + i * 26} y2="260" />
          ))}
        </g>

        {/* dotted patch + small accents */}
        <rect x="40" y="650" width="300" height="190" fill="url(#la-dots)" />
        <g stroke="#2563eb" strokeOpacity=".6" strokeWidth="2.2" strokeLinecap="round">
          <path d="M700 90v18M691 99h18" />
          <path d="M980 300v18M971 309h18" />
          <path d="M360 400v18M351 409h18" />
        </g>
      </svg>
    </div>
  );
}