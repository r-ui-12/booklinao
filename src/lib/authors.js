// "Martin, Carl Shakespeare, William" -> "Carl Martin, William Shakespeare"
// Names already written "First Last, First Last" are left alone.
function formatOne(s) {
  if (!s.includes(",")) return s;
  const t = s.split(",").map((x) => x.trim()).filter(Boolean);
  if (t.every((x) => x.split(/\s+/).length >= 2)) return t.join(", "); // already First Last, First Last

  const out = [];
  let last = t[0];
  for (let i = 1; i < t.length; i++) {
    if (last === null) { last = t[i]; continue; }          // this token is a new surname
    const words = t[i].split(/\s+/);
    if (i === t.length - 1 || words.length < 2) {
      out.push(`${t[i]} ${last}`.trim());
      last = null;
    } else {
      const nextLast = words.pop();                          // "Carl Shakespeare" -> first "Carl", next surname "Shakespeare"
      out.push(`${words.join(" ")} ${last}`.trim());
      last = nextLast;
    }
  }
  return out.join(", ");
}

export function formatAuthors(raw) {
  const text = String(raw ?? "").trim();
  if (!text) return "";
  return text.split(/\s*(?:;|&|\band\b|\|)\s*/i).filter(Boolean).map(formatOne).join(", ");
}