export default function Loading() {
  return (
    <div className="bl-page">
      <div className="bl-detail">
        <div className="bl-detail-cover bl-skel" />
        <div style={{ display: "grid", gap: 14, alignContent: "start" }}>
          <div className="bl-skel" style={{ height: 36, width: "70%" }} />
          <div className="bl-skel" style={{ height: 20, width: "40%" }} />
          <div className="bl-skel" style={{ height: 90 }} />
          <div className="bl-skel" style={{ height: 140 }} />
        </div>
      </div>
    </div>
  );
}