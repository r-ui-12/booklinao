"use client";

export default function PrintButton() {
  return (
    <button onClick={() => window.print()} className="rounded-full border border-gray-300 px-5 py-2 text-sm font-semibold">
      Print / Save as PDF
    </button>
  );
}