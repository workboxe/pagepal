// Phones keep scan photos and the finished PDF as files inside the app.
import { Directory, File, Paths } from "expo-file-system";

export const keepsScans = true;

const folder = () => {
  const directory = new Directory(Paths.document, "scans");
  directory.create({ idempotent: true, intermediates: true });
  return directory;
};

export async function saveCapture(id: string, uri: string) {
  const file = new File(folder(), `${id}.jpg`);
  await new File(uri).copy(file);
  return file.uri;
}

export async function savePdf(id: string, base64: string) {
  // A new name each time, so an earlier preview is never shown again.
  const file = new File(folder(), `${id}-${Date.now()}.pdf`);
  file.create();
  file.write(base64, { encoding: "base64" });
  return { uri: file.uri, sizeBytes: file.size };
}

export function removeFiles(uris: string[]) {
  for (const uri of uris) {
    const file = new File(uri);
    if (file.exists) file.delete();
  }
}

// Copies a chosen PDF into the app, so it is still there after the picker's copy is cleared.
export async function saveUpload(id: string, uri: string) {
  const file = new File(folder(), `${id}.pdf`);
  await new File(uri).copy(file);
  return file.uri;
}
