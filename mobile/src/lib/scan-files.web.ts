// The browser keeps scans only while the page stays open: photos are too large to store.
export const keepsScans = false;

export async function saveCapture(_id: string, uri: string) {
  return uri;
}

export async function savePdf(_id: string, base64: string) {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return { uri: URL.createObjectURL(new Blob([bytes], { type: "application/pdf" })), sizeBytes: bytes.length };
}

export function removeFiles(uris: string[]) {
  for (const uri of uris) if (uri.startsWith("blob:")) URL.revokeObjectURL(uri);
}

export async function saveUpload(_id: string, uri: string) {
  return uri;
}
