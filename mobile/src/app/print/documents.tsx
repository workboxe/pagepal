import { router } from "expo-router";
import { Check, FilePlus2, LoaderCircle, Minus, Plus, ScanLine, Upload } from "lucide-react-native";
import { fileSize, plural } from "@/data/format";
import { shops } from "@/data/seed";
import { useAccount } from "@/data/store";
import { useUpload } from "@/lib/use-upload";
import { Box, Icon, Input, Press, T } from "@/ui/base";
import { Button, EmptyState, Steps } from "@/ui/kit";
import { Header, Screen } from "@/ui/screen";

const small = "flex h-6 w-6 items-center justify-center rounded-md border border-border bg-white";

export default function OrderDocuments() {
  const { documents, draft, setDraft } = useAccount();
  const chosen = draft.documents;
  const { upload, uploading } = useUpload((added) =>
    setDraft({ documents: [...chosen, ...added.map((d) => ({ id: d.id, name: d.name, pages: d.pages }))] }));
  const pages = chosen.reduce((sum, d) => sum + d.pages, 0);
  const shop = shops.find((s) => s.id === draft.shopId);
  const setPages = (id: string, count: number) =>
    setDraft({ documents: chosen.map((d) => (d.id === id ? { ...d, pages: Math.max(1, Math.min(2000, count || 1)) } : d)) });
  const pick = "flex flex-1 items-center justify-center gap-2 rounded-2xl border border-border bg-white py-3";

  return (
    <Screen
      header={<Header title="New print order" subtitle="Step 1 of 4 · Documents" />}
      footer={
        <>
          <Box c="mb-2 flex items-center justify-between gap-3">
            <T c="text-[11.5px] text-muted-foreground">{plural(chosen.length, "document")} · {plural(pages, "page")}</T>
            {shop && <T c="truncate text-[11.5px] text-muted-foreground">Shop: {shop.name}</T>}
          </Box>
          <Button label="Choose a print shop" disabled={!chosen.length} onPress={() => router.push("/print/shops")} />
        </>
      }>
      <Box c="mt-4"><Steps current={0} /></Box>
      <Box c="mt-5 flex gap-2">
        <Press c={pick} onPress={() => router.push("/scan")}>
          <Icon as={ScanLine} c="h-4 w-4 text-primary" />
          <T c="text-[12px] font-semibold text-slate-700">Scan</T>
        </Press>
        <Press c={pick} onPress={upload} disabled={uploading} style={uploading ? { opacity: 0.6 } : undefined}>
          <Icon as={uploading ? LoaderCircle : Upload} c="h-4 w-4 text-primary" />
          <T c="text-[12px] font-semibold text-slate-700">{uploading ? "Uploading" : "Upload PDF"}</T>
        </Press>
      </Box>
      <Box c="mt-5">
        <T c="mb-2 text-[13px] font-bold">Your documents</T>
        {documents.length === 0 && <EmptyState icon={FilePlus2} title="No documents yet" body="Scan a page or upload a PDF to add it to this order." />}
        <Box c="gap-2">
          {documents.map((doc) => {
            const picked = chosen.find((d) => d.id === doc.id);
            const toggle = () =>
              setDraft({ documents: picked ? chosen.filter((d) => d.id !== doc.id) : [...chosen, { id: doc.id, name: doc.name, pages: doc.pages }] });
            return (
              <Box key={doc.id} c={`rounded-2xl border bg-white p-3 ${picked ? "border-primary" : "border-border/80"}`}>
                <Press accessibilityRole="checkbox" accessibilityState={{ checked: !!picked }} c="flex w-full items-center gap-3" onPress={toggle}>
                  <Box c={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border ${picked ? "border-primary bg-primary" : "border-slate-300"}`}>
                    {picked && <Icon as={Check} c="h-3 w-3 text-primary-foreground" />}
                  </Box>
                  <Box c="min-w-0 flex-1">
                    <T c="truncate text-[13px] font-semibold">{doc.name}</T>
                    <T c="mt-0.5 text-[11px] text-muted-foreground">
                      {plural(doc.pages, "page")} · {fileSize(doc.size)} · {doc.kind === "scan" ? "Scanned" : "Uploaded"}
                    </T>
                  </Box>
                </Press>
                {picked && (
                  <Box c="mt-2.5 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                    <T c="text-[11px] font-medium text-slate-500">Pages in this file</T>
                    <Box c="flex items-center gap-2">
                      <Press accessibilityLabel="Fewer pages" c={small} hitSlop={6} onPress={() => setPages(doc.id, picked.pages - 1)}>
                        <Icon as={Minus} c="h-3 w-3 text-slate-600" />
                      </Press>
                      <Input c="w-10 text-center text-[12.5px] font-bold" accessibilityLabel="Pages in this file" inputMode="numeric"
                        value={String(picked.pages)} onChangeText={(text) => setPages(doc.id, Number(text.replace(/\D/g, "")))} />
                      <Press accessibilityLabel="More pages" c={small} hitSlop={6} onPress={() => setPages(doc.id, picked.pages + 1)}>
                        <Icon as={Plus} c="h-3 w-3 text-slate-600" />
                      </Press>
                    </Box>
                  </Box>
                )}
              </Box>
            );
          })}
        </Box>
      </Box>
    </Screen>
  );
}
