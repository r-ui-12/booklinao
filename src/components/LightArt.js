export default function LightArt() {
  return (
    <div className="bl-lightart" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="la-a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity=".55" />
            <stop offset="1" stopColor="#60a5fa" stopOpacity=".12" />
          </linearGradient>
          <linearGradient id="la-b" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3b82f6" stopOpacity=".3" />
            <stop offset="1" stopColor="#818cf8" stopOpacity=".05" />
          </linearGradient>
          <pattern id="la-dots" width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.3" fill="#2563eb" fillOpacity=".2" />
          </pattern>
        </defs>

        {/* soft blobs */}
        <path className="la-float" fill="url(#la-a)" d="M-80 120 C 120 -40, 420 40, 520 220 S 420 520, 180 520 S -160 300, -80 120Z" />
        <path className="la-float-2" fill="url(#la-b)" d="M1000 640 C 1160 520, 1420 560, 1520 700 S 1440 960, 1180 960 S 860 760, 1000 640Z" />

        {/* concentric rings, top right */}
        <g fill="none" stroke="#ffffff" strokeOpacity=".5" strokeWidth="1.4">
          <circle cx="1230" cy="150" r="120" />
          <circle cx="1230" cy="150" r="190" />
          <circle cx="1230" cy="150" r="270" />
          <circle cx="1230" cy="150" r="360" />
        </g>

        {/* flowing contour lines */}
        <g fill="none" strokeLinecap="round" strokeWidth="1.4">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path
              key={i}
              d={`M-60 ${560 + i * 26} C 240 ${470 + i * 30}, 480 ${700 + i * 14}, 760 ${590 + i * 24} S 1260 ${470 + i * 26}, 1520 ${600 + i * 22}`}
              stroke={i % 2 ? "#ffffff" : "#3b82f6"}
              strokeOpacity={i % 2 ? 0.5 : 0.18}
            />
          ))}
        </g>

        {/* fine diagonal lines, top left */}
        <g stroke="#ffffff" strokeOpacity=".35" strokeWidth="1">
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={i} x1={40 + i * 26} y1="0" x2={-160 + i * 26} y2="260" />
          ))}
        </g>

        {/* dotted patch + small accents */}
        <rect x="40" y="650" width="300" height="190" fill="url(#la-dots)" />
        <g stroke="#2563eb" strokeOpacity=".28" strokeWidth="1.6" strokeLinecap="round">
          <path d="M700 90v18M691 99h18" />
          <path d="M980 300v18M971 309h18" />
          <path d="M360 400v18M351 409h18" />
        </g>
      </svg>
    </div>
  );
}