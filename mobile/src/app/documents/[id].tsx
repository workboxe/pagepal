import { router, useLocalSearchParams } from "expo-router";
import * as Sharing from "expo-sharing";
import { Check, ExternalLink, FileText, Lock, Printer, Trash2 } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Linking, Platform } from "react-native";
import PdfPreview from "@/components/pdf-preview";
import { app } from "@/data/app";
import { fileSize, plural } from "@/data/format";
import { useAccount } from "@/data/store";
import { readBase64 } from "@/lib/read-file";
import { removeFiles } from "@/lib/scan-files";
import { Box, Icon, Input, Press, T } from "@/ui/base";
import { Button, Card, EmptyState } from "@/ui/kit";
import { Header, Screen } from "@/ui/screen";
import { useToast } from "@/ui/toast";

function useFileData(uri?: string) {
  const [result, setResult] = useState<{ uri: string; data?: string }>();
  useEffect(() => {
    if (!uri) return;
    let live = true;
    readBase64(uri).then(
      (data) => live && setResult({ uri, data }),
      () => live && setResult({ uri }),
    );
    return () => {
      live = false;
    };
  }, [uri]);
  const current = result?.uri === uri ? result : undefined;
  return { loading: !!uri && !current, data: current?.data };
}

export default function DocumentDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { documents, orders, dispatch, setDraft } = useAccount();
  const toast = useToast();
  const doc = documents.find((d) => d.id === id);
  const [name, setName] = useState<string>();
  const { loading, data } = useFileData(doc?.uri);

  if (!doc) {
    return (
      <Screen header={<Header title="Document" fallback="/documents" />}>
        <Box c="mt-4"><EmptyState icon={FileText} title="Document not found" body="It may have been deleted." /></Box>
      </Screen>
    );
  }

  const rename = () => {
    const next = name?.trim();
    if (!next) return;
    dispatch({ type: "renameDocument", id: doc.id, name: next });
    setName(undefined);
    toast("Renamed");
  };
  const open = () => (Platform.OS === "web" ? Linking.openURL(doc.uri) : Sharing.shareAsync(doc.uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf" }));
  const print = () => {
    setDraft({ documents: [{ id: doc.id, name: doc.name, pages: doc.pages }] });
    router.push("/print/documents");
  };
  const remove = () => {
    dispatch({ type: "deleteDocument", id: doc.id });
    // Orders keep their own copy of the link, so the file stays while an order still points to it.
    if (!orders.some((o) => o.documents.some((d) => d.id === doc.id))) removeFiles([doc.uri]);
    toast("Document deleted");
    router.dismissTo("/documents");
  };

  return (
    <Screen header={<Header title={doc.name} subtitle={`${plural(doc.pages, "page")} · ${fileSize(doc.size)}`} fallback="/documents" />}>
      <Card c="mt-4 overflow-hidden">
        <Box c="h-[420px] w-full bg-slate-100">
          {data ? (
            <PdfPreview data={data} dom={{ style: { height: 420 }, scrollEnabled: true, nestedScrollEnabled: true }} />
          ) : (
            <Box c="flex-1 items-center justify-center">
              <T c="text-xs text-slate-400">{loading ? "Opening document" : "Preview unavailable"}</T>
            </Box>
          )}
        </Box>
        {data && (
          <Press c="flex items-center justify-center gap-1.5 border-t border-border/70 py-2.5" onPress={open}>
            <T c="text-[11.5px] font-semibold text-primary">Open full document</T>
            <Icon as={ExternalLink} c="h-3 w-3 text-primary" />
          </Press>
        )}
      </Card>
      <Card>
        <T c="text-[11px] font-semibold uppercase tracking-wide text-slate-400">File name</T>
        <Box c="mt-1.5 flex items-center gap-2">
          <Input c="flex-1 rounded-xl border border-border bg-slate-50 px-3 py-2.5 text-[13px] font-medium" accessibilityLabel="File name"
            value={name ?? doc.name} onChangeText={setName} onFocus={() => setName((current) => current ?? doc.name)} onSubmitEditing={rename} />
          {name !== undefined && (
            <Press accessibilityLabel="Save name" c="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary" onPress={rename}>
              <Icon as={Check} c="h-4 w-4 text-primary-foreground" />
            </Press>
          )}
        </Box>
        <Box c="mt-3 flex items-center justify-between">
          <T c="text-[11.5px] text-muted-foreground">{doc.kind === "scan" ? `Scanned on ${app.name}` : "Uploaded PDF"}</T>
          <T c="text-[11.5px] text-muted-foreground">{plural(doc.pages, "page")}</T>
        </Box>
      </Card>
      <Box c="mt-4 flex gap-2">
        <Box c="flex-1"><Button icon={Printer} label="Print this document" onPress={print} /></Box>
        <Press accessibilityLabel="Delete document" c="flex h-[50px] w-[50px] items-center justify-center rounded-2xl border border-border bg-white" onPress={remove}>
          <Icon as={Trash2} c="h-[18px] w-[18px] text-rose-500" />
        </Press>
      </Box>
      <Box c="mt-4 flex items-center justify-center gap-1.5">
        <Icon as={Lock} c="h-3 w-3 text-slate-400" />
        <T c="flex-1 text-center text-[10.5px] text-slate-400">Stored privately. Only you and the shop printing it can open this file.</T>
      </Box>
    </Screen>
  );
}
