import StarField from "./StarField";
import { LIBRARY } from "@/lib/library";

export default function EarthSection() {
  return (
    <div className="bl-earth">
      <StarField />
      <div className="bl-ring" />
      <div className="bl-globe">
        <div className="bl-land" style={{ top: 70, left: "calc(50% - 20px)" }} />
      </div>

      <div className="bl-earth-title">
        Visit the Library
        <span>LIVE LOCATION FEED</span>
      </div>

      <div className="bl-pin" style={{ top: 84, left: "50%" }}>
        <span className="bl-pulse" />
        <a href={LIBRARY.mapsUrl} target="_blank" rel="noopener noreferrer">📍 Open in Google Maps</a>
      </div>

      <div className="bl-hud bl-hud-left">
        <div className="bl-hud-label">HOURS</div>
        <ul>
          {LIBRARY.hours.map((h) => (
            <li key={h.day}>
              <span className="bl-day">{h.day}</span>
              <span className="bl-time">{h.time}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="bl-hud bl-hud-right">
        <div className="bl-hud-label">CONTACT</div>
        <ul>
          <li><span>📞 {LIBRARY.phone}</span></li>
          <li><span>✉️ {LIBRARY.email}</span></li>
          <li><span>📍 {LIBRARY.address}</span></li>
        </ul>
      </div>
    </div>
  );
}