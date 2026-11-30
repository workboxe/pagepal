import * as DocumentPicker from "expo-document-picker";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Pressable, View } from "react-native";
import { CameraIcon, DocumentTextIcon, PlusIcon, TrashIcon } from "react-native-heroicons/outline";
import { fileSize, uid } from "@shared/format";
import { defaultConfig, selectedPages } from "@shared/pricing";
import type { DocumentItem } from "@shared/types";
import { radius } from "@shared/theme";
import { Illustration } from "@/components/illustration";
import PdfCount from "@/components/pdf-count";
import { Button, Card, IconButton, Row, Screen, Stepper, Txt, useToast } from "@/components/ui";
import { canPreview, isImage, isPdf } from "@/lib/files";
import { readBase64 } from "@/lib/read-file";
import { samplePdf } from "@/lib/sample-pdf";
import { removeFiles } from "@/lib/scan-files";
import { removeScan, useScan } from "@/lib/scan-store";
import { useStore } from "@/store";
import { useTheme } from "@/theme";

const allowed = ["pdf", "doc", "docx", "ppt", "pptx", "jpg", "jpeg", "png"];
const samples = [["Course Assignment", 8], ["Lecture Notes", 14], ["Seminar Slides", 22]] as const;

export default function Upload() {
  const { state, dispatch } = useStore();
  const { colors } = useTheme();
  const toast = useToast();
  const { files } = state.draft;
  const limit = state.config.maxUploadMb * 1024 * 1024;

  const add = (items: DocumentItem[]) => dispatch({ type: "addFiles", files: items });

  const pick = async () => {
    const result = await DocumentPicker.getDocumentAsync({ multiple: true, copyToCacheDirectory: true });
    if (result.canceled) return;
    const accepted: DocumentItem[] = [];
    for (const asset of result.assets) {
      const ext = asset.name.split(".").pop()?.toLowerCase() ?? "";
      if (!allowed.includes(ext)) toast(`${asset.name} is not a supported type`);
      else if ((asset.size ?? 0) > limit) toast(`${asset.name} is over ${state.config.maxUploadMb} MB`);
      else accepted.push({ id: uid("doc"), name: asset.name, ext, sizeBytes: asset.size ?? 0, pages: 1, uri: asset.uri, config: defaultConfig });
    }
    if (accepted.length) add(accepted);
  };

  const sample = () => {
    const [title, pages] = samples[files.length % samples.length];
    add([{ id: uid("doc"), name: `${title}.pdf`, ext: "pdf", pages, counted: true, ...samplePdf(title, pages), config: defaultConfig }]);
  };
  // PDFs whose pages could not be counted fall back to entering the number.
  const [unread, setUnread] = useState<string[]>([]);
  const counting = files.some((f) => isPdf(f) && f.uri && !f.counted && !unread.includes(f.id));

  return (
    <Screen title="New print" center={!files.length} footer={files.length ? <Button label={counting ? "Counting pages" : "Continue to print settings"} variant="accent" disabled={counting} onPress={() => router.push("/print/settings")} /> : undefined}>
      <Pressable accessibilityRole="button" onPress={pick}
        style={({ pressed }) => ({ alignItems: "center", gap: 16, paddingHorizontal: 32, paddingVertical: files.length ? 24 : 48, borderRadius: radius.card, borderWidth: 1.5, borderStyle: "dashed", borderColor: colors.primary, backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 })}>
        {files.length ? <PlusIcon size={28} color={colors.primary} /> : <Illustration name="upload" />}
        <Txt size={17} weight="semibold" center>{files.length ? "Add another file" : "Choose files"}</Txt>
        <Txt size={13} muted center>PDF, Word, PowerPoint or images, up to {state.config.maxUploadMb} MB</Txt>
      </Pressable>
      <Button label="Scan paper pages" variant="outline" icon={(color) => <CameraIcon size={20} color={color} />}
        onPress={() => router.push({ pathname: "/print/scan", params: { id: uid("scan") } })} />
      <Button label="Use a sample file" variant="ghost" small onPress={sample} />

      {files.map((file) => (
        <FileCard key={file.id} file={file} failed={unread.includes(file.id)}
          onFail={() => setUnread((ids) => [...ids, file.id])} />
      ))}
      {!!files.length && <Txt size={13} muted center>Only you and the shop you choose can see your files.</Txt>}
    </Screen>
  );
}

function FileCard({ file, failed, onFail }: { file: DocumentItem; failed: boolean; onFail: () => void }) {
  const { dispatch } = useStore();
  const { colors } = useTheme();
  const waiting = isPdf(file) && !!file.uri && !file.counted && !failed;
  const [data, setData] = useState("");
  useEffect(() => {
    if (waiting) readBase64(file.uri!).then(setData, onFail);
  }, [waiting]);
  const chosen = selectedPages(file.config.pageRange, file.pages);
  const scanned = useScan(file.scanId ?? "");
  const remove = () => {
    dispatch({ type: "removeFile", id: file.id });
    if (file.scanId) {
      removeScan(file.scanId);
      if (file.uri) removeFiles([file.uri]);
    }
  };

  return (
    <Card>
      <Row>
        {file.uri && isImage(file)
          ? <Image source={{ uri: file.uri }} style={{ width: 48, height: 48, borderRadius: radius.inner }} />
          : <DocumentTextIcon size={32} color={colors.info} />}
        <View style={{ flex: 1 }}>
          <Txt weight="semibold" numberOfLines={1}>{file.name}</Txt>
          <Txt size={13} muted>{fileSize(file.sizeBytes)}</Txt>
        </View>
        <IconButton label={`Remove ${file.name}`} onPress={remove}><TrashIcon size={18} color={colors.danger} /></IconButton>
      </Row>
      {waiting && !!data && (
        <PdfCount data={data} dom={{ style: { height: 1, opacity: 0 } }}
          onCount={async (pages) => dispatch({ type: "updateFile", id: file.id, pages, counted: true, config: { pageRange: "" } })}
          onFail={async () => onFail()} />
      )}
      {waiting && <Txt size={13} muted center>Counting pages</Txt>}
      {isPdf(file) && file.counted && <Txt size={14} weight="medium" center>Printing {chosen} of {file.pages} pages</Txt>}
      {!isImage(file) && !waiting && !file.counted && (
        <>
          <Stepper label="Pages" value={file.pages} onChange={(pages) => dispatch({ type: "updateFile", id: file.id, pages, config: { pageRange: "" } })} />
          <Txt size={12} muted>{isPdf(file) ? "Check this matches your document." : "Check this matches your document. Save it as a PDF to preview and pick pages."}</Txt>
        </>
      )}
      {scanned.length > 0 && (
        <Button small variant="ghost" label="Edit scan"
          onPress={() => router.push({ pathname: "/print/scan", params: { id: file.scanId! } })} />
      )}
      {canPreview(file) && !waiting && !failed && (
        <Button small variant="outline" label={isPdf(file) ? "Preview and choose pages" : "Preview"}
          onPress={() => router.push({ pathname: "/print/preview", params: { id: file.id } })} />
      )}
    </Card>
  );
}
