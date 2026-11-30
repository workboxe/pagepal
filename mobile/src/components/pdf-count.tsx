"use dom";
import { useEffect } from "react";
import { openPdf } from "../lib/open-pdf";

// Reads how many pages a PDF has. It shows nothing.
export default function PdfCount({ data, onCount, onFail }: {
  data: string; onCount: (pages: number) => Promise<void>; onFail: () => Promise<void>;
  dom?: import("expo/dom").DOMProps;
}) {
  useEffect(() => {
    let live = true;
    const task = openPdf(data);
    task.promise.then((pdf) => { if (live) onCount(pdf.numPages); }, () => { if (live) onFail(); });
    return () => {
      live = false;
      task.destroy();
    };
  }, [data]);
  return null;
}
