// Keeps digits and X. Barcodes with a price add-on (15 or 18 digits) are cut down to the 13-digit ISBN.
export function cleanIsbn(raw) {
  let s = (raw ?? "").toString().replace(/[^0-9Xx]/g, "").toUpperCase();
  if ((s.length === 15 || s.length === 18) && /^97[89]/.test(s)) s = s.slice(0, 13);
  return s;
}

export function isbn10to13(i10) {
  const core = "978" + i10.slice(0, 9);
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(core[i]) * (i % 2 ? 3 : 1);
  return core + ((10 - (sum % 10)) % 10);
}

export function isbn13to10(i13) {
  if (!i13.startsWith("978")) return null;
  const core = i13.slice(3, 12);
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += Number(core[i]) * (10 - i);
  const r = (11 - (sum % 11)) % 11;
  return core + (r === 10 ? "X" : String(r));
}

// The same book can be filed under either form, so try both.
export function isbnVariants(isbn) {
  const v = [isbn];
  if (isbn.length === 10 && /^\d{9}[\dX]$/.test(isbn)) v.push(isbn10to13(isbn));
  if (isbn.length === 13 && /^\d{13}$/.test(isbn)) {
    const t = isbn13to10(isbn);
    if (t) v.push(t);
  }
  return [...new Set(v)];
}