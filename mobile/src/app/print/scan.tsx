import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { date, uid } from "@shared/format";
import { defaultConfig } from "@shared/pricing";
import { confirm } from "@/components/confirm";
import { Illustration } from "@/components/illustration";
import ScanPages from "@/components/scan-pages";
import { Button, Row, Screen, Txt, useToast } from "@/components/ui";
import { useDomColors } from "@/components/use-dom-colors";
import { addSamplePhoto, importPhotos } from "@/lib/capture";
import { readBase64 } from "@/lib/read-file";
import { removeFiles, savePdf } from "@/lib/scan-files";
import { movePage, removePage, useScan } from "@/lib/scan-store";
import { useStore } from "@/store";

export default function Scan() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const colors = useDomColors();
  const toast = useToast();
  const pages = useScan(id);
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [request, setRequest] = useState(0);
  const [making, setMaking] = useState(false);
  const [busy, setBusy] = useState(false);

  // Each photo is read once and kept while this screen is open.
  useEffect(() => {
    for (const page of pages) {
      if (page.uri in photos) continue;
      readBase64(page.uri).then((data) => setPhotos((all) => ({ ...all, [page.uri]: data })),
        () => toast("A page photo is missing. Scan it again."));
    }
  }, [pages]);

  const ready = pages.length > 0 && pages.every((page) => photos[page.uri]);
  const camera = (replace?: string) => router.push({ pathname: "/print/camera", params: replace ? { id, replace } : { id } });
  const add = async (task: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await task();
    } catch {
      toast("That picture could not be added");
    }
    setBusy(false);
  };

  const stop = (message: string) => {
    setMaking(false);
    setRequest(0);
    toast(message);
  };
  const finish = async (base64: string) => {
    const { uri, sizeBytes } = await savePdf(id, base64);
    if (sizeBytes > state.config.maxUploadMb * 1024 * 1024) {
      removeFiles([uri]);
      return stop(`This scan is over ${state.config.maxUploadMb} MB. Remove some pages.`);
    }
    // Making the PDF again replaces the earlier one and keeps its print settings.
    const old = state.draft.files.find((f) => f.scanId === id);
    if (old) {
      dispatch({ type: "removeFile", id: old.id });
      if (old.uri) removeFiles([old.uri]);
    }
    const file = {
      id: uid("doc"), name: old?.name ?? `Scan ${date(Date.now())}.pdf`, ext: "pdf", sizeBytes, pages: pages.length,
      counted: true, uri, scanId: id, config: { ...(old?.config ?? defaultConfig), pageRange: "" },
    };
    dispatch({ type: "addFiles", files: [file] });
    router.replace({ pathname: "/print/preview", params: { id: file.id } });
  };

  // Kept the same between renders, so photos are not sent to the page view again and again.
  const view = useMemo(() => ready && (
    <ScanPages colors={colors} request={request} dom={{ style: { flex: 1 } }}
      pages={pages.map((page) => ({ id: page.id, data: photos[page.uri], settings: page.settings }))}
      onEdit={async (page) => router.push({ pathname: "/print/scan-edit", params: { id, page } })}
      onRetake={async (page) => camera(page)}
      onMove={async (page, by) => movePage(id, page, by)}
      onRemove={async (page) => confirm({
        title: "Delete this page?", message: "The photo is removed from this scan.", cancel: "Keep", action: "Delete", destructive: true,
        onConfirm: () => removePage(id, page),
      })}
      onPdf={(base64) => finish(base64).catch(() => stop("The PDF could not be saved. Try again."))}
      onFail={async () => stop("The PDF could not be made. Try again.")} />
  ), [ready, pages, photos, request, colors, state.draft.files]);

  if (!pages.length) {
    return (
      <Screen back title="Scan a document" center>
        <View style={{ alignItems: "center", gap: 16 }}>
          <Illustration name="upload" />
          <Txt muted center>Lay each page flat on a darker surface, in good light.</Txt>
        </View>
        <Button label="Open camera" variant="accent" disabled={busy} onPress={() => camera()} />
        <Button label="Choose photos" variant="outline" disabled={busy} onPress={() => add(() => importPhotos(id))} />
        <Button label={busy ? "Adding the page" : "Use a sample page"} variant="ghost" small disabled={busy} onPress={() => add(() => addSamplePhoto(id))} />
      </Screen>
    );
  }
  return (
    <Screen back title={`${pages.length} ${pages.length === 1 ? "page" : "pages"}`} scroll={false} footer={
      <>
        <Row gap={10}>
          <Button label="Add page" variant="outline" small disabled={making || busy} onPress={() => camera()} style={{ flex: 1 }} />
          <Button label="Choose photos" variant="outline" small disabled={making || busy} onPress={() => add(() => importPhotos(id))} style={{ flex: 1 }} />
        </Row>
        <Button label={making ? "Making your PDF" : "Create PDF"} variant="accent" disabled={!ready || making || busy}
          onPress={() => {
            setMaking(true);
            setRequest((n) => n + 1);
          }} />
      </>
    }>
      <View style={{ flex: 1 }}>{view}</View>
    </Screen>
  );
}
