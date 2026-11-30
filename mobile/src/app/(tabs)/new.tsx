import * as DocumentPicker from "expo-document-picker";
import { router } from "expo-router";
import { Image, Pressable, View } from "react-native";
import { DocumentTextIcon, PlusIcon, TrashIcon } from "react-native-heroicons/outline";
import { fileSize, uid } from "@shared/format";
import { defaultConfig } from "@shared/pricing";
import type { DocumentItem } from "@shared/types";
import { radius } from "@shared/theme";
import { Illustration } from "@/components/illustration";
import { Button, Card, IconButton, Row, Screen, Stepper, Txt, useToast } from "@/components/ui";
import { useStore } from "@/store";
import { useTheme } from "@/theme";

const allowed = ["pdf", "doc", "docx", "ppt", "pptx", "jpg", "jpeg", "png"];
const images = ["jpg", "jpeg", "png"];
const samples = [["Course Assignment.pdf", 8], ["Lecture Notes.docx", 14], ["Seminar Slides.pptx", 22]] as const;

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
    const [name, pages] = samples[files.length % samples.length];
    add([{ id: uid("doc"), name, ext: name.split(".").pop()!, sizeBytes: pages * 90_000, pages, config: defaultConfig }]);
  };

  return (
    <Screen title="New print" center={!files.length} footer={files.length ? <Button label="Continue to print settings" variant="accent" onPress={() => router.push("/print/settings")} /> : undefined}>
      <Pressable accessibilityRole="button" onPress={pick}
        style={({ pressed }) => ({ alignItems: "center", gap: 16, paddingHorizontal: 32, paddingVertical: files.length ? 24 : 48, borderRadius: radius.card, borderWidth: 1.5, borderStyle: "dashed", borderColor: colors.primary, backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 })}>
        {files.length ? <PlusIcon size={28} color={colors.primary} /> : <Illustration name="upload" />}
        <Txt size={17} weight="semibold" center>{files.length ? "Add another file" : "Choose files"}</Txt>
        <Txt size={13} muted center>PDF, Word, PowerPoint or images, up to {state.config.maxUploadMb} MB</Txt>
      </Pressable>
      <Button label="Use a sample file" variant="ghost" small onPress={sample} />

      {files.map((file) => (
        <Card key={file.id}>
          <Row>
            {file.uri && images.includes(file.ext)
              ? <Image source={{ uri: file.uri }} style={{ width: 48, height: 48, borderRadius: radius.inner }} />
              : <DocumentTextIcon size={32} color={colors.primary} />}
            <View style={{ flex: 1 }}>
              <Txt weight="semibold" numberOfLines={1}>{file.name}</Txt>
              <Txt size={13} muted>{fileSize(file.sizeBytes)}</Txt>
            </View>
            <IconButton label={`Remove ${file.name}`} onPress={() => dispatch({ type: "removeFile", id: file.id })}><TrashIcon size={18} color={colors.danger} /></IconButton>
          </Row>
          {!images.includes(file.ext) && (
            <>
              <Stepper label="Pages" value={file.pages} onChange={(pages) => dispatch({ type: "updateFile", id: file.id, pages, config: { pageRange: "" } })} />
              <Txt size={12} muted>Check this matches your document.</Txt>
            </>
          )}
        </Card>
      ))}
      {!!files.length && <Txt size={13} muted center>Only you and the shop you choose can see your files.</Txt>}
    </Screen>
  );
}
