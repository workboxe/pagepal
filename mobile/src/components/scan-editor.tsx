"use dom";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { findCorners, loadPhoto, renderPage } from "../lib/scan-canvas";
import { fullPage, type Point, type Quad, type ScanMode, type ScanSettings } from "../lib/scan-image";
import { domScreen, pill, type DomColors } from "./dom-style";

type Props = {
  data: string; settings: ScanSettings; colors: DomColors;
  onSave: (settings: ScanSettings) => Promise<void>;
  dom?: import("expo/dom").DOMProps;
};

const modes: [ScanMode, string][] = [["colour", "Colour"], ["gray", "Grey"], ["bw", "Black and white"]];

// Crop the page by its corners, then adjust how it will print.
export default function ScanEditor({ data, settings, colors, onSave }: Props) {
  const [image, setImage] = useState<HTMLImageElement>();
  const [failed, setFailed] = useState(false);
  const [value, setValue] = useState(settings);
  const [tab, setTab] = useState<"crop" | "adjust">("crop");
  const [preview, setPreview] = useState("");
  const [found, setFound] = useState<Quad>();
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let live = true;
    loadPhoto(data).then((photo) => {
      if (!live) return;
      setFound(findCorners(photo));
      setImage(photo);
    }, () => { if (live) setFailed(true); });
    return () => {
      live = false;
    };
  }, [data]);

  const look = JSON.stringify(value);
  useEffect(() => {
    if (!image || tab !== "adjust") return;
    // A short wait keeps the sliders smooth.
    const timer = setTimeout(() => setPreview(renderPage(image, value, 900).url), 80);
    return () => clearTimeout(timer);
  }, [image, tab, look]);

  const change = (patch: Partial<ScanSettings>) => setValue((current) => ({ ...current, ...patch }));
  const quad = value.quad ?? found ?? fullPage;

  const drag = (index: number) => (event: PointerEvent<HTMLDivElement>) => {
    const box = frame.current?.getBoundingClientRect();
    if (!box || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const within = (n: number) => Math.min(1, Math.max(0, n));
    const point: Point = { x: within((event.clientX - box.left) / box.width), y: within((event.clientY - box.top) / box.height) };
    change({ quad: quad.map((p, i) => (i === index ? point : p)) as Quad });
  };

  if (failed || !image) {
    return <div style={domScreen(colors)}><p style={{ textAlign: "center", padding: 32, color: colors.muted }}>{failed ? "This photo could not be opened. Scan the page again." : "Opening the page"}</p></div>;
  }

  const row: CSSProperties = { display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 };
  const picture: CSSProperties = { display: "block", maxWidth: "100%", maxHeight: "52vh" };
  return (
    <div style={{ ...domScreen(colors), display: "flex", flexDirection: "column", gap: 14, padding: "0 16px 16px", boxSizing: "border-box" }}>
      <div style={row}>
        <button style={pill(colors, tab === "crop")} onClick={() => setTab("crop")}>Crop</button>
        <button style={pill(colors, tab === "adjust")} onClick={() => setTab("adjust")}>Adjust</button>
      </div>
      <div style={{ display: "grid", placeItems: "center", padding: 16 }}>
        {tab === "crop" ? (
          <div ref={frame} style={{ position: "relative" }}>
            <img src={image.src} alt="Scanned page" draggable={false} style={picture} />
            <svg viewBox="0 0 1 1" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", overflow: "visible" }}>
              <polygon points={quad.map((p) => `${p.x},${p.y}`).join(" ")} fill={colors.primary} fillOpacity="0.15" stroke={colors.primary} strokeWidth="3" vectorEffect="non-scaling-stroke" />
            </svg>
            {quad.map((point, i) => (
              <div key={i} role="slider" aria-label={`Corner ${i + 1}`} aria-valuenow={Math.round(point.x * 100)}
                onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={drag(i)}
                style={{ position: "absolute", left: `${point.x * 100}%`, top: `${point.y * 100}%`, width: 44, height: 44, margin: -22,
                  display: "grid", placeItems: "center", touchAction: "none", cursor: "grab" }}>
                <span style={{ width: 22, height: 22, borderRadius: 999, background: "#fff", border: `4px solid ${colors.primary}`, boxSizing: "border-box" }} />
              </div>
            ))}
          </div>
        ) : preview ? <img src={preview} alt="How the page will print" style={{ ...picture, border: `1px solid ${colors.border}` }} /> : null}
      </div>
      {tab === "crop" ? (
        <>
          <p style={{ margin: 0, textAlign: "center", fontSize: 13, color: colors.muted }}>
            {value.quad || found ? "Drag the corners onto the edges of your page." : "No page edges found. Drag the corners onto your page."}
          </p>
          <div style={row}>
            <button style={pill(colors)} onClick={() => change({ quad: undefined })}>Find edges</button>
            <button style={pill(colors)} onClick={() => change({ quad: fullPage })}>Whole photo</button>
          </div>
        </>
      ) : (
        <>
          <div style={row}>
            {modes.map(([mode, label]) => <button key={mode} style={pill(colors, value.mode === mode)} onClick={() => change({ mode })}>{label}</button>)}
          </div>
          <div style={row}>
            <button style={pill(colors, value.enhance)} aria-pressed={value.enhance} onClick={() => change({ enhance: !value.enhance })}>Clearer text</button>
            <button style={pill(colors)} onClick={() => change({ turn: ((value.turn + 1) % 4) as ScanSettings["turn"] })}>Rotate</button>
          </div>
          {(["brightness", "contrast"] as const).map((key) => (
            <label key={key} style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 14 }}>
              <span style={{ width: 80 }}>{key === "brightness" ? "Brightness" : "Contrast"}</span>
              <input type="range" min={-50} max={50} step={5} value={value[key]} onChange={(e) => change({ [key]: Number(e.target.value) })}
                style={{ flex: 1, accentColor: colors.primary }} />
            </label>
          ))}
        </>
      )}
      <button style={{ ...pill(colors), marginTop: "auto", flexShrink: 0, padding: 16, fontSize: 16, background: colors.accent, borderColor: colors.accent, color: colors.onAccent }}
        onClick={() => onSave(value)}>Save page</button>
    </div>
  );
}
