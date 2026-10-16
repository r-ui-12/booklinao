// Keeps digits and X. Barcodes with a price add-on (15 or 18 digits) are cut down to the 13-digit ISBN.
export function cleanIsbn(raw) {
  let s = (raw ?? "").toString().replace(/[^0-9Xx]/g, "").toUpperCase();
  if ((s.length === 15 || s.length === 18) && /^97[89]/.test(s)) s = s.slice(0, 13);
  return s;
}