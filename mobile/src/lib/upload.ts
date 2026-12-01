import * as DocumentPicker from "expo-document-picker";
import { uid } from "@/data/rules";
import type { Doc } from "@/data/types";
import { readBase64 } from "./read-file";
import { saveUpload } from "./scan-files";

// The number of pages a PDF declares. Files that hide it count as one page, which can be corrected later.
async function countPages(uri: string) {
  try {
    return atob(await readBase64(uri)).match(/\/Type\s*\/Page[^s]/g)?.length ?? 1;
  } catch {
    return 1;
  }
}

// Opens the file picker and returns the chosen PDFs, plus the names of anything that was not one.
export async function pickPdfs() {
  const result = await DocumentPicker.getDocumentAsync({ type: "application/pdf", multiple: true, copyToCacheDirectory: true, base64: false });
  const documents: Omit<Doc, "userId">[] = [];
  const rejected: string[] = [];
  for (const asset of result.assets ?? []) {
    if (asset.mimeType !== "application/pdf" && !asset.name.toLowerCase().endsWith(".pdf")) {
      rejected.push(asset.name);
      continue;
    }
    const id = uid("doc");
    const uri = await saveUpload(id, asset.uri);
    documents.push({ id, uri, name: asset.name, size: asset.size ?? 0, pages: await countPages(uri), kind: "upload", createdAt: Date.now() });
  }
  return { documents, rejected };
}
