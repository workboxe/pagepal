import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

// Makes a PDF and opens the share sheet. Returns false if the phone cannot share.
export async function saveReceipt(html: string) {
  const { uri } = await Print.printToFileAsync({ html });
  if (!(await Sharing.isAvailableAsync())) return false;
  await Sharing.shareAsync(uri, { mimeType: "application/pdf" });
  return true;
}
