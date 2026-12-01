import QRCode from "qrcode";

// Styled QR: rounded dots, gradient ink, rounded finder eyes. Stays high-contrast so phones read it easily.
export function qrSvg(text) {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = qr.modules.size;
  const data = qr.modules.data;
  const m = 1.5; // quiet zone in modules
  const inFinder = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);

  let dots = "";
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (data[y * n + x] && !inFinder(x, y)) {
        dots += `<rect x="${x + 0.06}" y="${y + 0.06}" width="0.88" height="0.88" rx="0.32"/>`;
      }
    }
  }
  const eye = (cx, cy) =>
    `<rect x="${cx + 0.5}" y="${cy + 0.5}" width="6" height="6" rx="1.9" fill="none" stroke="url(#g)" stroke-width="1"/>` +
    `<rect x="${cx + 2}" y="${cy + 2}" width="3" height="3" rx="1.1"/>`;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-m} ${-m} ${n + 2 * m} ${n + 2 * m}">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1f4a"/><stop offset="0.55" stop-color="#1d4ed8"/><stop offset="1" stop-color="#0e7490"/></linearGradient></defs>` +
    `<g fill="url(#g)">${dots}${eye(0, 0)}${eye(n - 7, 0)}${eye(0, n - 7)}</g></svg>`
  );
}