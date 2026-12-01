import { router } from "expo-router";
import { ArrowDown, ArrowUp, Check, Crop, LoaderCircle, Plus, RotateCw, Sparkles, Trash2, type LucideIcon } from "lucide-react-native";
import { useState } from "react";
import { Image, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { date, plural, time } from "@/data/format";
import { uid } from "@/data/rules";
import { useAccount } from "@/data/store";
import { savePdf } from "@/lib/scan-files";
import { scanPdf } from "@/lib/scan-pdf";
import { clearPages, movePage, removePage, updatePage, usePages, type Look, type ScanPage } from "@/lib/scan-store";
import { useProcessor } from "@/lib/use-processor";
import { Box, Icon, Input, Press, T } from "@/ui/base";
import { useToast } from "@/ui/toast";

const crops = ["auto", "tight", "full"] as const;

function Tool({ icon, label, onPress, on, danger, turn }: {
  icon: LucideIcon; label: string; onPress: () => void; on?: boolean; danger?: boolean; turn?: boolean;
}) {
  return (
    <Press accessibilityLabel={label} accessibilityState={{ selected: on }} onPress={onPress} hitSlop={2}
      c={`flex h-8 w-8 items-center justify-center rounded-lg ${on ? "bg-primary/10" : ""}`}>
      <Box style={turn ? { transform: [{ rotate: "45deg" }] } : undefined}>
        <Icon as={icon} c={`h-[15px] w-[15px] ${on ? "text-primary" : danger ? "text-rose-500" : "text-slate-500"}`} />
      </Box>
    </Press>
  );
}

export default function ScanReview() {
  const { top, bottom } = useSafeAreaInsets();
  const pages = usePages();
  const { dispatch, setDraft } = useAccount();
  const toast = useToast();
  const { process, element } = useProcessor();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const toScanner = () => router.dismissTo("/scan");

  const adjust = async (page: ScanPage, changes: Partial<Look>) => {
    const look = { rotation: page.rotation, enhance: page.enhance, crop: page.crop, ...changes };
    updatePage(page.id, look);
    try {
      updatePage(page.id, await process(page.original, look));
    } catch {
      toast("That change could not be applied", true);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const sheets = pages.map((p) => ({ jpeg: p.dataUrl.slice(p.dataUrl.indexOf(",") + 1), width: p.width, height: p.height }));
      const id = uid("doc");
      const file = await savePdf(id, scanPdf(sheets));
      const now = Date.now();
      const title = name.trim() || `Scan ${date(now)}, ${time(now)}`;
      dispatch({ type: "addDocument", document: { id, name: title, uri: file.uri, size: file.sizeBytes, pages: pages.length, kind: "scan", createdAt: now } });
      setDraft({ documents: [{ id, name: title, pages: pages.length }] });
      toast("Scan saved as a PDF");
      router.dismissTo("/");
      router.push("/print/documents");
      clearPages();
    } catch {
      toast("Couldn't save the scan. Try again.", true);
      setSaving(false);
    }
  };

  if (!pages.length) {
    return (
      <Box c="flex-1 items-center justify-center gap-4 px-8">
        <T c="text-[15px] font-bold">No pages yet</T>
        <T c="text-[12.5px] text-muted-foreground">Capture a page to review it here.</T>
        <Press c="rounded-2xl bg-primary px-5 py-2.5" onPress={toScanner}><T c="text-xs font-semibold text-primary-foreground">Open scanner</T></Press>
      </Box>
    );
  }

  return (
    <Box c="flex-1">
      {element}
      <Box c="flex items-center justify-between border-b border-border/60 px-5 py-3" style={{ paddingTop: top + 12 }}>
        <Press onPress={toScanner} hitSlop={12}><T c="text-xs font-semibold text-slate-500">Back</T></Press>
        <T c="text-[13px] font-bold">{plural(pages.length, "page")}</T>
        <Press c="flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2" onPress={save} disabled={saving} style={saving ? { opacity: 0.6 } : undefined}>
          <Icon as={saving ? LoaderCircle : Check} c="h-3.5 w-3.5 text-primary-foreground" />
          <T c="text-[11.5px] font-semibold text-primary-foreground">{saving ? "Saving" : "Save PDF"}</T>
        </Press>
      </Box>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 12, paddingHorizontal: 20, paddingTop: 16, paddingBottom: bottom + 16 }}>
        <Input c="rounded-2xl border border-border bg-white px-4 py-3 text-[13px] font-medium" accessibilityLabel="Document name"
          placeholder="Document name (optional)" value={name} onChangeText={setName} />
        {pages.map((page, i) => (
          <Box key={page.id} c="overflow-hidden rounded-2xl border border-border bg-white">
            <Box c="relative items-center bg-slate-900/5 p-3">
              <Image source={{ uri: page.dataUrl }} accessibilityLabel={`Page ${i + 1}`} resizeMode="contain"
                style={{ height: 320, maxWidth: "100%", aspectRatio: page.width / page.height, borderRadius: 14 }} />
              <Box c="absolute left-4 top-4 rounded-full bg-slate-900/80 px-2 py-0.5"><T c="text-[10px] font-bold text-white">{i + 1}</T></Box>
            </Box>
            <Box c="flex items-center justify-between gap-1 border-t border-border/70 px-2 py-2">
              <Box c="flex items-center gap-1">
                <Tool icon={RotateCw} label="Rotate" onPress={() => adjust(page, { rotation: (page.rotation + 90) % 360 })} />
                <Tool icon={Sparkles} label="Enhance" on={page.enhance} onPress={() => adjust(page, { enhance: !page.enhance })} />
                <Tool icon={Crop} label="Crop" on={page.crop !== "full"}
                  onPress={() => adjust(page, { crop: crops[(crops.indexOf(page.crop) + 1) % crops.length] })} />
              </Box>
              <Box c="flex items-center gap-1">
                <Tool icon={ArrowUp} label="Move up" onPress={() => movePage(page.id, -1)} />
                <Tool icon={ArrowDown} label="Move down" onPress={() => movePage(page.id, 1)} />
                <Tool icon={RotateCw} turn label="Retake" onPress={() => { removePage(page.id); toScanner(); }} />
                <Tool icon={Trash2} label="Delete" danger onPress={() => removePage(page.id)} />
              </Box>
            </Box>
          </Box>
        ))}
        <Press c="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-white/60 py-3.5" onPress={toScanner}>
          <Icon as={Plus} c="h-4 w-4 text-slate-600" />
          <T c="text-[12.5px] font-semibold text-slate-600">Add another page</T>
        </Press>
      </ScrollView>
    </Box>
  );
}
