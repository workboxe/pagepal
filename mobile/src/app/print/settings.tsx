import { Redirect, router } from "expo-router";
import { useState } from "react";
import { money } from "@shared/format";
import { isActive } from "@shared/orders";
import { activeFee, missingOptions, options, pageRates, quote, selectedPages } from "@shared/pricing";
import { PageRates } from "@/components/blocks";
import type { PrintConfig } from "@shared/types";
import { Button, Card, Detail, Group, Input, Screen, Segmented, Select, Stepper, Txt, useToast } from "@/components/ui";
import { canPreview, isPdf } from "@/lib/files";
import { useStore } from "@/store";
import { useTheme } from "@/theme";

export default function PrintSettings() {
  const { state, dispatch } = useStore();
  const { colors } = useTheme();
  const toast = useToast();
  const { files, shopId } = state.draft;
  const [index, setIndex] = useState(0);
  const file = files[Math.min(index, files.length - 1)];
  if (!file) return <Redirect href="/new" />;
  const { config } = file;
  const set = (patch: Partial<PrintConfig>) => dispatch({ type: "updateFile", id: file.id, config: patch });
  const invalid = files.find((f) => selectedPages(f.config.pageRange, f.pages) === 0);
  const rule = activeFee(state.fees);
  const chosen = state.shops.find((s) => s.id === shopId);
  const prices = state.shops
    .filter((s) => (chosen ? s.id === chosen.id : isActive(s)) && !missingOptions(s, files).length)
    .map((s) => quote(s, files, rule).total);

  return (
    <Screen back title="Print settings" footer={
      <>
        {chosen && <PageRates rates={pageRates(chosen, files)} />}
        <Detail label={chosen ? `Total at ${chosen.name}` : "Estimate from"}
          value={prices.length ? money(Math.min(...prices)) : chosen ? "Not offered here" : "No active shop offers this"} />
        <Button label={shopId ? "Review order" : "Choose a print shop"} variant="accent" disabled={!!invalid}
          onPress={() => router.push(shopId ? "/print/checkout" : "/print/shop")} />
      </>
    }>
      {files.length > 1 && (
        <Segmented value={file.id} onChange={(id) => setIndex(files.findIndex((f) => f.id === id))} options={files.map((f, i) => [f.id, `File ${i + 1}`] as const)} />
      )}
      <Txt weight="semibold" center numberOfLines={1}>{file.name}</Txt>
      <Card style={{ gap: 20 }}>
        <Stepper label="Copies" value={config.copies} max={99} onChange={(copies) => set({ copies })} />
        {canPreview(file) && (
          <Button small variant="outline" label={isPdf(file) ? "Preview and choose pages" : "Preview"}
            onPress={() => router.push({ pathname: "/print/preview", params: { id: file.id } })} />
        )}
        <Input label={`Pages to print, out of ${file.pages}`} placeholder="All pages, or 1-3, 7" value={config.pageRange} onChangeText={(pageRange) => set({ pageRange })} />
        {selectedPages(config.pageRange, file.pages) === 0 && <Txt size={13} color={colors.danger}>Enter pages between 1 and {file.pages}.</Txt>}
      </Card>
      <Card style={{ gap: 20 }}>
        <Segmented label="Colour" value={config.color} options={options.color} onChange={(color) => set({ color })} />
        <Segmented label="Sides" value={config.sides} options={options.sides} onChange={(sides) => set({ sides })} />
        <Segmented label="Orientation" value={config.orientation} options={options.orientation} onChange={(orientation) => set({ orientation })} />
      </Card>
      <Group>
        <Select label="Paper size" value={config.paper} options={options.paper} onChange={(paper) => set({ paper })} />
        <Select label="Paper" value={config.stock} options={options.stock} onChange={(stock) => set({ stock })} />
        <Select label="Finishing" value={config.finishing} options={options.finishing} onChange={(finishing) => set({ finishing })} />
      </Group>
      {files.length > 1 && (
        <Button variant="outline" label="Apply these settings to all files" onPress={() => {
          const { pageRange: _, ...shared } = config;
          files.forEach((f) => dispatch({ type: "updateFile", id: f.id, config: shared }));
          toast("Applied to all files");
        }} />
      )}
    </Screen>
  );
}
