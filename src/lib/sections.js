export const SECTIONS = [
  "General circulation",
  "Reference",
  "Fiction",
  "Gender and Development",
  "Children / Young Adult",
  "Serials",
  "Filipiniana",
  "Thesis and Dissertation",
  "Multimedia",
  "Special Collection",
  "NLP Electronic Resources",
];

export function cleanSections(list) {
  const arr = (Array.isArray(list) ? list : []).filter((s) => SECTIONS.includes(s));
  return arr.length ? [...new Set(arr)] : ["General circulation"];
}