"use dom";
import { useEffect, useState, type CSSProperties } from "react";
import { loadPhoto, renderPage } from "../lib/scan-canvas";
import type { ScanSettings } from "../lib/scan-image";
import { scanPdf, type ScanSheet } from "../lib/scan-pdf";
import { domScreen, pill, type DomColors } from "./dom-style";

export type LoadedPage = { id: string; data: string; settings: ScanSettings };

type Props = {
  pages: LoadedPage[]; colors: DomColors;
  // A number above zero asks for the PDF. Each new number asks again.
  request: number;
  onEdit: (id: string) => Promise<void>;
  onRetake: (id: string) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
  onMove: (id: string, by: -1 | 1) => Promise<void>;
  onPdf: (base64: string) => Promise<void>;
  onFail: () => Promise<void>;
  dom?: import("expo/dom").DOMProps;
};

// The finished look of every scanned page, in order.
export default function ScanPages({ pages, colors, request, onEdit, onRetake, onRemove, onMove, onPdf, onFail }: Props) {
  useEffect(() => {
    if (!request) return;
    let live = true;
    (async () => {
      const sheets: ScanSheet[] = [];
      for (const page of pages) {
        const image = await loadPhoto(page.data);
        // Let the screen update between pages.
        await new Promise((done) => setTimeout(done, 30));
        sheets.push(renderPage(image, page.settings, 1600));
      }
      if (live) await onPdf(scanPdf(sheets));
    })().catch(() => { if (live) onFail(); });
    return () => {
      live = false;
    };
  }, [request]);

  const small: CSSProperties = { ...pill(colors), fontSize: 12, padding: "7px 12px" };
  return (
    <div style={domScreen(colors)}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 16, padding: "4px 16px 24px" }}>
        {pages.map((page, i) => (
          <div key={page.id} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <button aria-label={`Edit page ${i + 1}`} onClick={() => onEdit(page.id)}
              style={{ padding: 0, aspectRatio: "595 / 842", display: "grid", placeItems: "center", overflow: "hidden", cursor: "pointer",
                background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 12 }}>
              <Thumbnail page={page} />
            </button>
            <div style={{ textAlign: "center", fontSize: 13, color: colors.muted }}>Page {i + 1}</div>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6 }}>
              <button style={small} onClick={() => onEdit(page.id)}>Edit</button>
              <button style={small} onClick={() => onRetake(page.id)}>Scan again</button>
              <button style={{ ...small, opacity: i === 0 ? 0.4 : 1 }} disabled={i === 0} onClick={() => onMove(page.id, -1)}>Move up</button>
              <button style={{ ...small, opacity: i === pages.length - 1 ? 0.4 : 1 }} disabled={i === pages.length - 1} onClick={() => onMove(page.id, 1)}>Move down</button>
              <button style={{ ...small, color: colors.danger }} onClick={() => onRemove(page.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Thumbnail({ page }: { page: LoadedPage }) {
  const [url, setUrl] = useState("");
  const look = JSON.stringify(page.settings);
  useEffect(() => {
    let live = true;
    loadPhoto(page.data).then((image) => { if (live) setUrl(renderPage(image, page.settings, 600).url); }, () => {});
    return () => {
      live = false;
    };
  }, [page.data, look]);
  return url ? <img src={url} alt="" style={{ maxWidth: "100%", maxHeight: "100%", display: "block" }} /> : null;
}
