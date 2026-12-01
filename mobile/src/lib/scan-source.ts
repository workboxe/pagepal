import { ImageManipulator, SaveFormat } from "expo-image-manipulator";

const longest = 1800;

// A photo as a data URL, no longer than the working size on its longest side.
export async function toSource(uri: string) {
  const first = await ImageManipulator.manipulate(uri).renderAsync();
  const size = Math.max(first.width, first.height);
  const image = size > longest
    ? await ImageManipulator.manipulate(uri).resize(first.width >= first.height ? { width: longest } : { height: longest }).renderAsync()
    : first;
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.92, base64: true });
  return `data:image/jpeg;base64,${saved.base64}`;
}
