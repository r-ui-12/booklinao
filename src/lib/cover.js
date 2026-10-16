const COLORS = ["#7C3AED", "#0D9488", "#DB2777", "#2563EB", "#EA580C", "#059669", "#C026D3", "#0891B2"];
const GLOWS = [
  "rgba(124,58,237,.55)", "rgba(13,148,136,.55)", "rgba(219,39,119,.55)", "rgba(37,99,235,.55)",
  "rgba(234,88,12,.55)", "rgba(5,150,105,.55)", "rgba(192,38,211,.55)", "rgba(8,145,178,.55)",
];

function index(seed = "") {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % COLORS.length;
}

export function coverColor(seed = "") {
  return COLORS[index(seed)];
}

export function coverGlow(seed = "") {
  return GLOWS[index(seed)];
}