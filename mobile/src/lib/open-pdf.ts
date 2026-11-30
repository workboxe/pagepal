// Used only inside DOM components, which run in a browser view on phones.
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
// @ts-expect-error the worker file ships without types
import * as worker from "pdfjs-dist/legacy/build/pdf.worker.mjs";

// Loading the worker on the page itself avoids serving it as a separate file.
(globalThis as { pdfjsWorker?: unknown }).pdfjsWorker = worker;

export function openPdf(base64: string) {
  const data = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return pdfjs.getDocument({ data, isEvalSupported: false });
}

export type Pdf = Awaited<ReturnType<typeof openPdf>["promise"]>;
