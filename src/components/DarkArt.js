export default function DarkArt() {
  const stars = [[120,140],[260,90],[390,200],[520,120],[640,230],[780,150],[900,260],[1040,130],[1170,210],[1300,110]];
  return (
    <div className="bl-darkart" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="da-a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#22d3ee" stopOpacity=".55" />
            <stop offset="1" stopColor="#6366f1" stopOpacity=".3" />
          </linearGradient>
          <linearGradient id="da-b" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a855f7" stopOpacity=".55" />
            <stop offset="1" stopColor="#3b82f6" stopOpacity=".25" />
          </linearGradient>
          <linearGradient id="da-ring" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#22d3ee" />
            <stop offset=".5" stopColor="#6366f1" />
            <stop offset="1" stopColor="#c084fc" />
          </linearGradient>
        </defs>

        {/* nebula glows */}
        <circle className="da-glow la-float" cx="1180" cy="200" r="190" fill="url(#da-a)" />
        <circle className="da-glow la-float-2" cx="220" cy="760" r="210" fill="url(#da-b)" />
        <circle className="da-glow la-float" cx="760" cy="880" r="150" fill="url(#da-a)" />

        {/* glowing orbits */}
        <g className="da-orbit" fill="none" stroke="url(#da-ring)" strokeWidth="1.6">
          <ellipse cx="1180" cy="200" rx="330" ry="120" transform="rotate(-18 1180 200)" />
          <ellipse cx="1180" cy="200" rx="230" ry="82" transform="rotate(-18 1180 200)" />
          <ellipse cx="240" cy="740" rx="300" ry="100" transform="rotate(14 240 740)" />
        </g>

        {/* constellation */}
        <g className="da-const" stroke="#93c5fd" strokeWidth="1.1" fill="none">
          <polyline points={stars.map((s) => s.join(",")).join(" ")} />
        </g>
        <g className="da-stars" fill="#e0f2fe">
          {stars.map(([x, y], i) => (<circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 3.2 : 2.2} />))}
        </g>

        {/* sparkles */}
        <g fill="#a5f3fc">
          <path d="M600 330l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" />
          <path d="M1010 470l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
          <path d="M330 520l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
        </g>
      </svg>
    </div>
  );
}