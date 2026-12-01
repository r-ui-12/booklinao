"use client";

import { useState } from "react";

export default function FlipCard({ front, qr, number }) {
  const [on, setOn] = useState(false);
  const flip = () => setOn((v) => !v);
  return (
    <div
      className="bl-flip"
      tabIndex={0}
      aria-label={on ? "Library card back. Tap to flip to the front" : "Library card front. Tap to flip and show your QR"}
      onClick={flip}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } }}
    >
      <div className={"bl-flip-inner" + (on ? " on" : "")}>
        <div className="bl-flip-face">{front}</div>
        <div className="bl-flip-face bl-flip-back">
          <div className="bl-idcard bl-idcard-back">
            <div className="bl-qrtile" dangerouslySetInnerHTML={{ __html: qr }} />
            <div className="bl-qrinfo">
              <p className="bl-qrtitle">Scan at the desk</p>
              <p className="bl-qrsub">The librarian scans this to open your account.</p>
              <p className="bl-qrnum">{number}</p>
              <p className="bl-qrhint">Tap to flip back</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}