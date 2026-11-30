"use client";

import { useState } from "react";
import { importBooks } from "./actions";
import { SECTIONS } from "@/lib/sections";
import SectionPicker from "../SectionPicker";

const input = "w-full rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm text-black";

async function prepareImage(file) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(2, Math.max(0.5, 2600 / Math.max(bmp.width, bmp.height)));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bmp, 0, 0, w, h);
  return new Promise((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error("Could not process the image"))), "image/jpeg", 0.88)
  );
}

function parseLine(raw, authorFirst) {
  let line = raw.trim();
  let accession = "";
  const acc = line.match(/^([A-Za-z]{0,3}[-.]?\d{1,7})[\s.,:)\-]+(?=\S)/);
  if (acc && /\d/.test(acc[1])) {
    accession = acc[1];
    line = line.slice(acc[0].length);
  }

  let year = "";
  const ys = [...line.matchAll(/\b(1[5-9]\d\d|20\d\d)\b/g)];
  if (ys.length) {
    const y = ys[ys.length - 1];
    year = y[1];
    line = (line.slice(0, y.index) + " " + line.slice(y.index + 4)).trim();
  }

  let title = "";
  let author = "";
  const by = line.split(/\s+by\s+/i);
  if (by.length >= 2) {
    title = by[0];
    author = by.slice(1).join(" ");
  } else {
    const parts = line.split(/\t|\||;|\s{2,}|\s+[-–—]\s+|,\s*/).map((p) => p.trim()).filter(Boolean);
    if (parts.length >= 2) {
      if (authorFirst) {
        author = parts[0];
        title = parts.slice(1).join(" ");
      } else {
        title = parts[0];
        author = parts.slice(1).join(" ");
      }
    } else {
      const words = line.split(/\s+/).filter(Boolean);
      if (words.length >= 3) {
        if (authorFirst) {
          author = words.slice(0, 2).join(" ");
          title = words.slice(2).join(" ");
        } else {
          title = words.slice(0, -2).join(" ");
          author = words.slice(-2).join(" ");
        }
      } else {
        title = line;
      }
    }
  }

  const tidy = (s) => s.replace(/^[\s.,;:\-]+|[\s.,;:\-]+$/g, "");
  return { accession, title: tidy(title), author: tidy(author), year };
}

function parseLines(text, authorFirst) {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length >= 5)
    .map((l) => parseLine(l, authorFirst));
}

export default function ImportTool() {
  const [preview, setPreview] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const [rows, setRows] = useState([]);
  const [result, setResult] = useState(null);
  const [authorFirst, setAuthorFirst] = useState(false);
  const [sections, setSections] = useState([SECTIONS[0]]);

  async function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setResult(null);
    setRows([]);
    setBusy(true);

    let blob;
    try {
      setStatus("Preparing image…");
      blob = await prepareImage(file);
      setPreview(URL.createObjectURL(blob));
    } catch {
      setStatus("Your browser can't open this image. Photos from iPhones are often HEIC. Save or export it as JPG or PNG and try again.");
      setBusy(false);
      return;
    }

    let aiNote = "";
    try {
      setStatus("Reading with AI…");
      const fd = new FormData();
      fd.append("image", blob, "page.jpg");
      const res = await fetch("/api/admin/ocr", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.rows?.length) {
        setRows(data.rows);
        setText(data.rows.map((r) => [r.accession, r.title, r.author, r.year].filter(Boolean).join(", ")).join("\n"));
        setStatus(`AI found ${data.rows.length} row(s). Check every one below before importing.`);
        setBusy(false);
        return;
      }
      aiNote = res.ok ? "AI found no rows. " : `AI reading failed (${data.error ?? res.status}). `;
    } catch (err) {
      aiNote = `AI reading failed (${err?.message ?? err}). `;
    }

    try {
      setStatus(`${aiNote}Using the basic reader instead…`);
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng", 1, {
        logger: (m) => {
          if (m.status === "recognizing text") setStatus(`${aiNote}Basic reader… ${Math.round(m.progress * 100)}%`);
        },
      });
      const { data } = await worker.recognize(blob);
      await worker.terminate();
      setText(data.text);
      setStatus(
        `${aiNote}${data.text.trim() ? "Basic reader finished. Fix the text, then press Make rows." : "No text was found. Try a sharper, well-lit, flat photo."}`
      );
    } catch (err) {
      setStatus(`${aiNote}Could not read the image: ${err?.message ?? err}`);
    } finally {
      setBusy(false);
    }
  }

  const edit = (i, field) => (e) =>
    setRows((rs) => rs.map((r, idx) => (idx === i ? { ...r, [field]: e.target.value } : r)));

  async function doImport() {
    setBusy(true);
    const res = await importBooks(rows, sections);
    setResult(res);
    if (res.ok) {
      setRows([]);
      setText("");
      setPreview("");
      setStatus("");
    }
    setBusy(false);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gray-200 p-4">
        <label className="mb-2 block text-sm font-semibold">1. Upload a photo or scan of the page (JPG or PNG)</label>
          <div className="flex flex-wrap gap-2">
          <label className="cursor-pointer rounded-full bg-black px-4 py-2 text-sm font-semibold text-white">
            📷 Take photo
            <input type="file" accept="image/*" capture="environment" onChange={onFile} disabled={busy} className="hidden" />
          </label>
          <label className="cursor-pointer rounded-full border border-gray-300 px-4 py-2 text-sm font-semibold">
            Choose file
            <input type="file" accept="image/*" onChange={onFile} disabled={busy} className="hidden" />
          </label>
        </div>
        {status && <p className="mt-2 text-sm text-gray-600">{status}</p>}
        {preview && <img src={preview} alt="Prepared page" className="mt-3 max-h-64 rounded-xl border" />}
      </div>

      <div className="rounded-2xl border border-gray-200 p-4">
        <label className="mb-2 block text-sm font-semibold">
          2. Text version (one book per line). You can also type or paste lines here.
        </label>
        <textarea
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className={input + " font-mono"}
          placeholder="1042, Noli Me Tangere, José Rizal, 1887"
        />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <select
            value={authorFirst ? "author" : "title"}
            onChange={(e) => setAuthorFirst(e.target.value === "author")}
            className="rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm text-black"
          >
            <option value="title">Each line: Accession, Title, Author, Year</option>
            <option value="author">Each line: Accession, Author, Title, Year</option>
          </select>
          <button
            onClick={() => setRows(parseLines(text, authorFirst))}
            disabled={!text.trim()}
            className="rounded-full bg-black px-5 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            Make rows
          </button>
        </div>
      </div>

      {rows.length > 0 && (
        <div className="rounded-2xl border border-gray-200 p-4">
          <p className="mb-2 text-sm font-semibold">3. Check each row, then import ({rows.length})</p>
          <div className="mb-3 text-sm">
            <p className="mb-1">Sections for all these books (tick all that apply):</p>
            <SectionPicker value={sections} onChange={setSections} />
          </div>
          <div className="overflow-x-auto">
                        <table className="w-full min-w-[1300px] text-left text-sm">
              <thead>
                <tr className="text-xs uppercase text-gray-500">
                  <th className="pr-2">Accession #</th>
                  <th className="pr-2">Date received</th>
                  <th className="pr-2">Class</th>
                  <th className="pr-2">Title</th>
                  <th className="pr-2">Author</th>
                  <th className="pr-2">Edition</th>
                  <th className="pr-2">Vol.</th>
                  <th className="pr-2">Pages</th>
                  <th className="pr-2">Source</th>
                  <th className="pr-2">Cost</th>
                  <th className="pr-2">Publisher</th>
                  <th className="pr-2">Year</th>
                  <th className="pr-2">Remarks</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td className="py-1 pr-2"><input className={input} value={r.accession ?? ""} onChange={edit(i, "accession")} /></td>
                    <td className="py-1 pr-2"><input className={input} placeholder="YYYY-MM-DD" value={r.date_received ?? ""} onChange={edit(i, "date_received")} /></td>
                    <td className="py-1 pr-2"><input className={input} value={r.call_class ?? ""} onChange={edit(i, "call_class")} /></td>
                    <td className="py-1 pr-2"><input className={input} value={r.title ?? ""} onChange={edit(i, "title")} /></td>
                    <td className="py-1 pr-2"><input className={input} value={r.author ?? ""} onChange={edit(i, "author")} /></td>
                    <td className="py-1 pr-2"><input className={input} value={r.edition ?? ""} onChange={edit(i, "edition")} /></td>
                    <td className="py-1 pr-2"><input className={input} value={r.volumes ?? ""} onChange={edit(i, "volumes")} /></td>
                    <td className="py-1 pr-2"><input className={input} value={r.pages ?? ""} onChange={edit(i, "pages")} /></td>
                    <td className="py-1 pr-2"><input className={input} value={r.source_of_fund ?? ""} onChange={edit(i, "source_of_fund")} /></td>
                    <td className="py-1 pr-2"><input className={input} value={r.cost_price ?? ""} onChange={edit(i, "cost_price")} /></td>
                    <td className="py-1 pr-2"><input className={input} value={r.publisher ?? ""} onChange={edit(i, "publisher")} /></td>
                    <td className="py-1 pr-2"><input className={input} value={r.year ?? ""} onChange={edit(i, "year")} /></td>
                    <td className="py-1 pr-2"><input className={input} value={r.remarks ?? ""} onChange={edit(i, "remarks")} /></td>
                    <td className="py-1">
                      <button onClick={() => setRows((rs) => rs.filter((_, idx) => idx !== i))} className="text-red-600 underline">
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            onClick={doImport}
            disabled={busy}
            className="mt-3 rounded-full bg-black px-5 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            {busy ? "Importing…" : "Import books"}
          </button>
        </div>
      )}

      {result && (
        <p className={`text-sm font-semibold ${result.ok ? "text-green-600" : "text-red-600"}`}>{result.message}</p>
      )}
    </div>
  );
}