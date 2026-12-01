"use dom";
import { useEffect, useRef, useState } from "react";
import { pagesIn } from "../../../shared/pricing";
import { openPdf, type Pdf } from "../lib/open-pdf";
import { domScreen, pill, type DomColors } from "./dom-style";

type Props = {
  data: string; selected: number[]; colors: DomColors;
  onChange: (pages: number[], total: number) => Promise<void>;
  dom?: import("expo/dom").DOMProps;
};

// Every page of the document, tapped to include or leave out of the print.
export default function PdfPages({ data, selected, colors, onChange }: Props) {
  const [pdf, setPdf] = useState<Pdf>();
  const [failed, setFailed] = useState(false);
  const [picked, setPicked] = useState(() => new Set(selected));
  const [large, setLarge] = useState(0);
  const [range, setRange] = useState("");
  const [badRange, setBadRange] = useState(false);

  useEffect(() => {
    let live = true;
    const task = openPdf(data);
    task.promise.then((doc) => {
      if (!live) return;
      // No saved choice means every page.
      const start = selected.length ? selected.filter((p) => p <= doc.numPages) : Array.from({ length: doc.numPages }, (_, i) => i + 1);
      setPicked(new Set(start));
      setPdf(doc);
      onChange(start, doc.numPages);
    }, () => { if (live) setFailed(true); });
    return () => {
      live = false;
      task.destroy();
    };
  }, [data]);

  const total = pdf?.numPages ?? 0;
  const choose = (next: Set<number>) => {
    setPicked(next);
    onChange([...next].sort((a, b) => a - b), total);
  };
  const toggle = (page: number) => {
    const next = new Set(picked);
    if (!next.delete(page)) next.add(page);
    choose(next);
  };

  const applyRange = () => {
    const wanted = range.trim() ? pagesIn(range, total) : [];
    setBadRange(!wanted.length);
    if (wanted.length) choose(new Set(wanted));
  };

  const screen = domScreen(colors);

  if (failed) return <div style={screen}><p style={{ textAlign: "center", padding: 32 }}>This PDF could not be opened. It may be damaged or locked with a password.</p></div>;
  if (!pdf) return <div style={screen}><p style={{ textAlign: "center", padding: 32, color: colors.muted }}>Opening your document</p></div>;

  const pages = Array.from({ length: pdf.numPages }, (_, i) => i + 1);
  return (
    <div style={{ position: "absolute", inset: 0, fontFamily: "system-ui, sans-serif" }}>
      <div style={screen}>
        <div style={{ display: "flex", justifyContent: "center", gap: 8, padding: "4px 16px 12px" }}>
          <button style={pill(colors)} onClick={() => choose(new Set(pages))}>Select all</button>
          <button style={pill(colors)} onClick={() => choose(new Set())}>Clear</button>
        </div>
        <form style={{ display: "flex", justifyContent: "center", gap: 8, padding: "0 16px 12px" }} onSubmit={(e) => { e.preventDefault(); applyRange(); }}>
          <input aria-label="Page range" placeholder="Range, like 2-5, 8" value={range} onChange={(e) => { setRange(e.target.value); setBadRange(false); }}
            style={{ ...pill(colors), flex: 1, minWidth: 0, maxWidth: 220, fontWeight: 400, cursor: "text" }} />
          <button type="submit" style={{ ...pill(colors), whiteSpace: "nowrap" }}>Select range</button>
        </form>
        {badRange && <p style={{ textAlign: "center", margin: "0 16px 12px", fontSize: 13 }}>Enter pages between 1 and {total}.</p>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 16, padding: "0 16px 24px" }}>
          {pages.map((page) => {
            const on = picked.has(page);
            return (
              <div key={page} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <button aria-label={`Page ${page}`} aria-pressed={on} onClick={() => toggle(page)}
                  style={{ position: "relative", padding: 0, borderRadius: 12, overflow: "hidden", cursor: "pointer", background: "#fff",
                    border: `3px solid ${on ? colors.primary : colors.border}` }}>
                  <div style={{ opacity: on ? 1 : 0.35 }}><Page pdf={pdf} number={page} /></div>
                  <span style={{ position: "absolute", top: 8, right: 8, width: 26, height: 26, borderRadius: 999, display: "grid", placeItems: "center",
                    background: on ? colors.primary : "#fff", border: `2px solid ${on ? colors.primary : "#94a3b8"}` }}>
                    {on && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={colors.onPrimary} strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>}
                  </span>
                </button>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, color: colors.muted }}>
                  <span>Page {page}</span>
                  <button style={{ ...pill(colors), fontSize: 12, padding: "5px 12px" }} onClick={() => setLarge(page)}>Enlarge</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {large > 0 && (
        <div role="dialog" aria-label={`Page ${large}`} style={{ ...screen, display: "flex", flexDirection: "column" }}>
          <div style={{ flex: 1, overflow: "auto", padding: 12 }}>
            <div style={{ borderRadius: 12, overflow: "hidden", background: "#fff", border: `1px solid ${colors.border}` }}>
              <Page key={large} pdf={pdf} number={large} />
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 8, padding: 12 }}>
            <button style={{ ...pill(colors), opacity: large === 1 ? 0.4 : 1 }} disabled={large === 1} onClick={() => setLarge(large - 1)}>Previous</button>
            <button style={pill(colors, picked.has(large))} onClick={() => toggle(large)}>{picked.has(large) ? "Selected" : "Select"}</button>
            <button style={{ ...pill(colors), opacity: large === pdf.numPages ? 0.4 : 1 }} disabled={large === pdf.numPages} onClick={() => setLarge(large + 1)}>Next</button>
            <button style={pill(colors)} onClick={() => setLarge(0)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

// One page, drawn only when it is about to come into view.
function Page({ pdf, number }: { pdf: Pdf; number: number }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const page = await pdf.getPage(number);
      const target = canvas.current;
      if (!live || !target) return;
      const base = page.getViewport({ scale: 1 });
      const width = box.current!.clientWidth * Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: width / base.width });
      target.width = viewport.width;
      target.height = viewport.height;
      target.style.aspectRatio = `${viewport.width} / ${viewport.height}`;
      await page.render({ canvasContext: target.getContext("2d")!, viewport }).promise.catch(() => {});
    }, { rootMargin: "300px" });
    observer.observe(box.current!);
    return () => {
      live = false;
      observer.disconnect();
    };
  }, [pdf, number]);
  return (
    <div ref={box}>
      <canvas ref={canvas} style={{ display: "block", width: "100%", aspectRatio: "595 / 842" }} />
    </div>
  );
}
