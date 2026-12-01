"use dom";
import { useEffect, useRef, useState } from "react";
import { openPdf, type Pdf } from "../lib/open-pdf";

type Props = { data: string; dom?: import("expo/dom").DOMProps };

const message: React.CSSProperties = { height: "100%", display: "grid", placeItems: "center", font: "12px system-ui, sans-serif", color: "#94a3b8" };

// Shows a document's pages in a scrolling strip.
export default function PdfPreview({ data }: Props) {
  const [pdf, setPdf] = useState<Pdf>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    const task = openPdf(data);
    task.promise.then((doc) => live && setPdf(doc), () => live && setFailed(true));
    return () => {
      live = false;
      task.destroy();
    };
  }, [data]);

  if (failed) return <div style={message}>Preview unavailable</div>;
  if (!pdf) return <div style={message}>Opening document</div>;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "auto", padding: 12, display: "flex", flexDirection: "column", gap: 12, background: "#f1f5f9" }}>
      {Array.from({ length: pdf.numPages }, (_, i) => <Page key={i} pdf={pdf} number={i + 1} />)}
    </div>
  );
}

// One page, drawn only when it is about to come into view.
function Page({ pdf, number }: { pdf: Pdf; number: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    const target = canvas.current;
    if (!target) return;
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const page = await pdf.getPage(number);
      if (!live) return;
      const base = page.getViewport({ scale: 1 });
      const width = target.clientWidth * Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: width / base.width });
      target.width = viewport.width;
      target.height = viewport.height;
      target.style.aspectRatio = `${viewport.width} / ${viewport.height}`;
      await page.render({ canvasContext: target.getContext("2d")!, viewport }).promise.catch(() => {});
    }, { rootMargin: "300px" });
    observer.observe(target);
    return () => {
      live = false;
      observer.disconnect();
    };
  }, [pdf, number]);
  return <canvas ref={canvas} style={{ display: "block", flexShrink: 0, width: "100%", aspectRatio: "595 / 842", background: "#fff" }} />;
}
