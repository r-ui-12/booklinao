"use client";

import { useEffect } from "react";

const SELECTOR =
  "button, input[type='submit'], [role='button'], .bl-btn, .bl-cta, .bl-chip, .bl-icon-btn, .bl-userchip, .bl-search-go, .bl-tabbar a, .bl-tool svg";
const SKIP = ".bl-sb-thumb, .bl-tool";
const NS = "http://www.w3.org/2000/svg";

function parseRadius(v, w, h) {
  const n = parseFloat(v);
  if (Number.isNaN(n)) return 0;
  return String(v).trim().endsWith("%") ? (n / 100) * Math.min(w, h) : n;
}

// Displacement map: neutral (128,128) in the flat middle, pushing light inward along the rounded edge.
function makeMap(w, h, r, b) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const hx = w / 2, hy = h / 2, ix = hx - r, iy = hy - r;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - hx, py = y + 0.5 - hy;
      const qx = Math.abs(px) - ix, qy = Math.abs(py) - iy;
      const sdf = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      const depth = -sdf;
      let R = 128, G = 128;
      if (depth > 0 && depth < b) {
        const t = depth / b;
        const m = (1 - t) * (1 - t);
        let nx, ny;
        if (qx > 0 && qy > 0) {
          const l = Math.hypot(qx, qy) || 1;
          nx = (Math.sign(px) * qx) / l; ny = (Math.sign(py) * qy) / l;
        } else if (qx > qy) { nx = Math.sign(px); ny = 0; }
        else { nx = 0; ny = Math.sign(py); }
        R = 128 - nx * m * 127;
        G = 128 - ny * m * 127;
      }
      const i = (y * w + x) * 4;
      d[i] = R; d[i + 1] = G; d[i + 2] = 128; d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

export default function LiquidGlass() {
  useEffect(() => {
    // Only Chromium supports SVG filters inside backdrop-filter; others keep the CSS blur fallback.
    if (!window.chrome || !CSS.supports("backdrop-filter", "blur(1px)")) return;

    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "0");
    svg.setAttribute("height", "0");
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:fixed;left:0;top:0;pointer-events:none;";
    const defs = document.createElementNS(NS, "defs");
    svg.appendChild(defs);
    document.body.appendChild(svg);

    const seen = new WeakSet();
    const owners = new Map();
    let counter = 0, raf = 0;

    function apply(el) {
      if (!el.isConnected) return;
      const rect = el.getBoundingClientRect();
      const w = Math.round(rect.width), h = Math.round(rect.height);
      if (w < 16 || h < 16 || w > 720 || h > 420) return;
      const r = Math.min(parseRadius(getComputedStyle(el).borderTopLeftRadius, w, h), w / 2, h / 2);
      const key = `${w}x${h}x${Math.round(r)}`;
      if (el.__lgKey === key) return;
      el.__lgKey = key;

      const id = el.__lgId || (el.__lgId = "lg" + ++counter);
      const b = Math.max(6, Math.min(16, Math.min(w, h) * 0.34));
      let f = document.getElementById(id);
      if (!f) {
        f = document.createElementNS(NS, "filter");
        f.id = id;
        f.setAttribute("filterUnits", "userSpaceOnUse");
        f.setAttribute("color-interpolation-filters", "sRGB");
        const im = document.createElementNS(NS, "feImage");
        im.setAttribute("result", "map");
        im.setAttribute("preserveAspectRatio", "none");
        const dm = document.createElementNS(NS, "feDisplacementMap");
        dm.setAttribute("in", "SourceGraphic");
        dm.setAttribute("in2", "map");
        dm.setAttribute("xChannelSelector", "R");
        dm.setAttribute("yChannelSelector", "G");
        f.append(im, dm);
        defs.appendChild(f);
        owners.set(id, el);
      }
      f.setAttribute("x", "0"); f.setAttribute("y", "0");
      f.setAttribute("width", String(w)); f.setAttribute("height", String(h));
      const im = f.querySelector("feImage");
      im.setAttribute("x", "0"); im.setAttribute("y", "0");
      im.setAttribute("width", String(w)); im.setAttribute("height", String(h));
      im.setAttribute("href", makeMap(w, h, r, b));
      f.querySelector("feDisplacementMap").setAttribute("scale", String(Math.round(b * 1.6)));

      const val = `url(#${id}) blur(1.5px) saturate(1.7) brightness(1.06)`;
      el.style.setProperty("backdrop-filter", val);
      el.style.setProperty("-webkit-backdrop-filter", val);
    }

    const ro = new ResizeObserver((entries) => entries.forEach((e) => apply(e.target)));

    function scan() {
      raf = 0;
      document.querySelectorAll(SELECTOR).forEach((el) => {
        if (el.matches(SKIP) || el.closest(".bl-sb-track")) return;
        if (!seen.has(el)) { seen.add(el); ro.observe(el); }
      });
      owners.forEach((el, id) => {
        if (!el.isConnected) { document.getElementById(id)?.remove(); owners.delete(id); }
      });
    }
    const schedule = () => { if (!raf) raf = requestAnimationFrame(scan); };

    scan();
    const mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => { mo.disconnect(); ro.disconnect(); svg.remove(); };
  }, []);

  return null;
}