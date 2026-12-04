"use client";

import { useEffect, useRef, useState } from "react";

export default function Combobox({ label, placeholder, type, selected, onSelect, onClear }) {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef(null);

  async function fetchItems(q) {
    const res = await fetch(`/api/admin/search?type=${type}&q=${encodeURIComponent(q)}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.items ?? [];
  }

  useEffect(() => {
    if (selected) return;
    const q = query.trim();
    if (q.length < 2) {
      setItems([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const found = await fetchItems(q);
        if (!cancelled) {
          setItems(found);
          setActive(0);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, type, selected]);

  useEffect(() => {
    const onDoc = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const choose = (item) => {
    onSelect(item);
    setQuery("");
    setItems([]);
    setOpen(false);
  };

  const onKeyDown = async (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, items.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (items[active]) return choose(items[active]);
      // A barcode scanner types fast and presses Enter before the dropdown loads.
      const q = query.trim();
      if (q.length >= 2) {
        const found = await fetchItems(q);
        if (found[0]) choose(found[0]);
      }
    }
  };

  return (
    <div ref={boxRef} className="relative">
      {label ? <label className="mb-1 block text-sm font-semibold">{label}</label> : null}

      {selected ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-black">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{selected.title}</p>
            <p className="truncate text-xs text-gray-500">{selected.sub}</p>
          </div>
          <button type="button" onClick={onClear} className="shrink-0 text-sm underline">
            Change
          </button>
        </div>
      ) : (
        <>
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            autoComplete="off"
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-black focus:outline-none focus:ring-2 focus:ring-cyan-400"
          />
          {open && query.trim().length >= 2 && (
            <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-gray-200 bg-white text-black shadow-lg">
              {items.length === 0 && !loading && (
                <p className="px-4 py-3 text-sm text-gray-500">No matches.</p>
              )}
              {items.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(item)}
                  className={`block w-full px-4 py-2.5 text-left ${i === active ? "bg-gray-100" : ""}`}
                >
                  <span className="block text-sm font-semibold">{item.title}</span>
                  <span className="block text-xs text-gray-500">{item.sub}</span>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}