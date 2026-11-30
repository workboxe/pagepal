// A picked or sample file as base64 text, which is what the page reader takes.
export async function readBase64(uri: string) {
  if (uri.startsWith("data:")) return uri.slice(uri.indexOf(",") + 1);
  const blob = await (await fetch(uri)).blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
