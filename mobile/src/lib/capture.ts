import { Asset } from "expo-asset";
import * as DocumentPicker from "expo-document-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { addCapture } from "./scan-store";

const longest = 2000;

// Shrinks a photo to a size that is quick to edit and still prints clearly.
async function prepare(uri: string) {
  const original = await ImageManipulator.manipulate(uri).renderAsync();
  const { width, height } = original;
  const image = Math.max(width, height) > longest
    ? await ImageManipulator.manipulate(uri).resize(width > height ? { width: longest } : { height: longest }).renderAsync()
    : original;
  return (await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.85 })).uri;
}

export const addPhoto = async (scanId: string, uri: string, replaceId?: string) =>
  addCapture(scanId, await prepare(uri), replaceId);

// Pictures already on the device, for pages photographed earlier.
export async function importPhotos(scanId: string, replaceId?: string) {
  const result = await DocumentPicker.getDocumentAsync({ type: ["image/jpeg", "image/png"], multiple: !replaceId, copyToCacheDirectory: true });
  if (result.canceled) return false;
  for (const asset of result.assets) await addPhoto(scanId, asset.uri, replaceId);
  return true;
}

export async function addSamplePhoto(scanId: string) {
  const asset = await Asset.fromModule(require("../../assets/sample-scan.jpg")).downloadAsync();
  await addPhoto(scanId, asset.localUri ?? asset.uri);
}
