const PAIRS = [
  ["#6272e8", "#2b3a8c"], ["#38a8a8", "#175760"], ["#c9648f", "#6a2757"], ["#4f8fe0", "#213f7c"],
  ["#dc9356", "#8a4a1c"], ["#44a984", "#1c5a49"], ["#a274d8", "#4b2c84"], ["#46a6c8", "#195570"],
];
const GLOWS = [
  "rgba(98,114,232,.38)", "rgba(56,168,168,.38)", "rgba(201,100,143,.38)", "rgba(79,143,224,.38)",
  "rgba(220,147,86,.38)", "rgba(68,169,132,.38)", "rgba(162,116,216,.38)", "rgba(70,166,200,.38)",
];

function index(seed = "") {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % PAIRS.length;
}

export function coverColor(seed = "") {
  const [a, b] = PAIRS[index(seed)];
  return `linear-gradient(155deg, ${a}, ${b})`;
}

export function coverGlow(seed = "") {
  return GLOWS[index(seed)];
}