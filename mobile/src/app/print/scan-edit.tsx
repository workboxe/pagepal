import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import ScanEditor from "@/components/scan-editor";
import { Screen, useToast } from "@/components/ui";
import { useDomColors } from "@/components/use-dom-colors";
import { readBase64 } from "@/lib/read-file";
import { saveSettings, useScan } from "@/lib/scan-store";

export default function EditPage() {
  const { id, page: pageId } = useLocalSearchParams<{ id: string; page: string }>();
  const colors = useDomColors();
  const toast = useToast();
  const pages = useScan(id);
  const index = pages.findIndex((p) => p.id === pageId);
  const page = pages[index];
  const [data, setData] = useState("");

  const uri = page?.uri;
  useEffect(() => {
    if (uri) readBase64(uri).then(setData, () => toast("This photo is missing. Scan the page again."));
  }, [uri]);

  const editor = useMemo(() => !!data && !!page && (
    <ScanEditor data={data} settings={page.settings} colors={colors} dom={{ style: { flex: 1 }, scrollEnabled: true }}
      onSave={async (settings) => {
        saveSettings(id, pageId, settings);
        router.back();
      }} />
  ), [data, colors]);

  if (!page) return <Redirect href={{ pathname: "/print/scan", params: { id } }} />;
  return (
    <Screen back title={`Page ${index + 1}`} scroll={false}>
      <View style={{ flex: 1 }}>{editor}</View>
    </Screen>
  );
}
