import { File } from "expo-file-system";

// A picked or sample file as base64 text, which is what the page reader takes.
export async function readBase64(uri: string) {
  if (uri.startsWith("data:")) return uri.slice(uri.indexOf(",") + 1);
  return new File(uri).base64();
}
