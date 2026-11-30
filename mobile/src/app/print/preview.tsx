import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Image, useWindowDimensions, View } from "react-native";
import { formatRange, pagesIn } from "@shared/pricing";
import { radius } from "@shared/theme";
import { Empty } from "@/components/blocks";
import { useAppWidth } from "@/components/frame";
import PdfPages from "@/components/pdf-pages";
import { Button, Screen, Txt } from "@/components/ui";
import { isImage, isPdf } from "@/lib/files";
import { readBase64 } from "@/lib/read-file";
import { useStore } from "@/store";
import { useTheme } from "@/theme";

export default function Preview() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const { colors } = useTheme();
  const width = useAppWidth();
  const { height } = useWindowDimensions();
  const file = state.draft.files.find((f) => f.id === id);
  const [data, setData] = useState("");
  const [missing, setMissing] = useState(false);
  const [saved] = useState(() => (file?.config.pageRange ? pagesIn(file.config.pageRange, file.pages) : []));
  const [choice, setChoice] = useState<{ pages: number[]; total: number }>();

  const uri = file && isPdf(file) ? file.uri : undefined;
  useEffect(() => {
    if (uri) readBase64(uri).then(setData, () => setMissing(true));
  }, [uri]);
  const onChange = useCallback(async (pages: number[], total: number) => setChoice({ pages, total }), []);

  // Kept the same between taps, so the whole document is not sent to the page view again.
  const viewer = useMemo(() => !!data && (
    <PdfPages data={data} selected={saved} onChange={onChange} dom={{ style: { flex: 1 } }}
      colors={{ background: colors.background, surface: colors.surface, border: colors.border, text: colors.text, muted: colors.textMuted, primary: colors.info, onPrimary: colors.surface }} />
  ), [data, colors]);

  if (!file) return <Redirect href="/new" />;

  if (isImage(file) && file.uri) {
    return (
      <Screen back title="Preview" center>
        <Image source={{ uri: file.uri }} resizeMode="contain" accessibilityLabel={file.name}
          style={{ width: width - 40, height: height * 0.6, borderRadius: radius.card, backgroundColor: colors.surface }} />
        <Txt muted center numberOfLines={1}>{file.name}</Txt>
      </Screen>
    );
  }
  if (!uri || missing) {
    return (
      <Screen back title="Preview" center>
        <Empty title={missing || isPdf(file) ? "Add this file again to preview it" : "Save this file as a PDF to preview its pages"} />
      </Screen>
    );
  }
  const count = choice?.pages.length ?? 0;
  return (
    <Screen back title="Choose pages" scroll={false} footer={
      <>
        <Txt size={14} muted center>{choice ? `${count} of ${choice.total} pages selected` : "Opening your document"}</Txt>
        <Button label={count ? `Print ${count} ${count === 1 ? "page" : "pages"}` : "Select at least one page"} variant="accent" disabled={!count}
          onPress={() => {
            if (!choice) return;
            dispatch({ type: "updateFile", id: file.id, pages: choice.total, counted: true, config: { pageRange: formatRange(choice.pages, choice.total) } });
            router.back();
          }} />
      </>
    }>
      <View style={{ flex: 1 }}>
        {viewer}
      </View>
    </Screen>
  );
}
