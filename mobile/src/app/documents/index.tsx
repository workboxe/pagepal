import { router } from "expo-router";
import { FileText, FileUp, LoaderCircle, ScanLine, Upload } from "lucide-react-native";
import { useState } from "react";
import { app } from "@/data/app";
import { fileSize, plural } from "@/data/format";
import { useAccount } from "@/data/store";
import type { Doc } from "@/data/types";
import { useUpload } from "@/lib/use-upload";
import { Box, Icon, Press, T } from "@/ui/base";
import { Chip, EmptyState, SearchField } from "@/ui/kit";
import { Header, Screen } from "@/ui/screen";

const tabs = [{ key: "all", label: "All" }, { key: "scan", label: "Scanned" }, { key: "upload", label: "Uploaded" }];

export default function Documents() {
  const { documents, setDraft } = useAccount();
  const { upload, uploading } = useUpload();
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const shown = documents
    .filter((d) => tab === "all" || d.kind === tab)
    .filter((d) => d.name.toLowerCase().includes(search.trim().toLowerCase()));

  const print = (doc: Doc) => {
    setDraft({ documents: [{ id: doc.id, name: doc.name, pages: doc.pages }] });
    router.push("/print/documents");
  };

  return (
    <Screen header={
      <Header title="Documents" subtitle={`Stored privately on ${app.name}`}
        right={
          <Press c="flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2" disabled={uploading} onPress={upload} style={uploading ? { opacity: 0.6 } : undefined}>
            <Icon as={uploading ? LoaderCircle : Upload} c="h-3.5 w-3.5 text-primary-foreground" />
            <T c="text-[11.5px] font-semibold text-primary-foreground">{uploading ? "Uploading" : "Upload"}</T>
          </Press>
        } />
    }>
      <SearchField value={search} onChangeText={setSearch} placeholder="Search your documents" />
      <Box c="mt-3 flex gap-2">
        {tabs.map((item) => <Chip key={item.key} label={item.label} selected={tab === item.key} onPress={() => setTab(item.key)} />)}
      </Box>
      <Box c="mt-4 gap-2.5">
        {shown.length === 0 && (
          <EmptyState icon={FileUp} title={documents.length ? "Nothing matches" : "No documents yet"}
            body={documents.length ? "Try another search or tab." : "Scan a handout with your camera or upload a PDF to start an order."}>
            <Box c="flex gap-2">
              <Press c="rounded-xl bg-primary px-4 py-2" onPress={() => router.push("/scan")}>
                <T c="text-xs font-semibold text-primary-foreground">Scan document</T>
              </Press>
              <Press c="rounded-xl border border-border px-4 py-2" onPress={upload}>
                <T c="text-xs font-semibold text-slate-600">Upload PDF</T>
              </Press>
            </Box>
          </EmptyState>
        )}
        {shown.map((doc) => (
          <Box key={doc.id} c="flex items-center gap-3 rounded-2xl border border-border/80 bg-white p-3">
            <Press c="flex min-w-0 flex-1 items-center gap-3" onPress={() => router.push(`/documents/${doc.id}`)}>
              <Box c="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/8">
                <Icon as={doc.kind === "scan" ? ScanLine : FileText} c="h-[18px] w-[18px] text-primary" />
              </Box>
              <Box c="min-w-0 flex-1">
                <T c="truncate text-[13px] font-semibold">{doc.name}</T>
                <T c="mt-0.5 text-[11px] text-muted-foreground">
                  {plural(doc.pages, "page")} · {fileSize(doc.size)} · {doc.kind === "scan" ? "Scanned" : "Uploaded"}
                </T>
              </Box>
            </Press>
            <Press c="shrink-0 rounded-xl bg-slate-900 px-3 py-2" onPress={() => print(doc)}>
              <T c="text-[11.5px] font-semibold text-white">Print</T>
            </Press>
          </Box>
        ))}
      </Box>
    </Screen>
  );
}
