import { Redirect, router } from "expo-router";
import { useState } from "react";
import { money } from "@shared/format";
import { activeFee, missingOptions, options, pageRates, quote, selectedPages, shopChoices } from "@shared/pricing";
import { PageRates } from "@/components/blocks";
import type { PrintConfig } from "@shared/types";
import { Button, Card, Detail, Group, Input, Row, Screen, Segmented, Select, Stepper, Txt, useToast } from "@/components/ui";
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
  const shop = state.shops.find((s) => s.id === shopId);
  if (!file) return <Redirect href="/new" />;
  // Settings depend on the shop, so one is always chosen first.
  if (!shop) return <Redirect href="/print/shop" />;
  const { config } = file;
  const set = (patch: Partial<PrintConfig>) => dispatch({ type: "updateFile", id: file.id, config: patch });
  const invalid = files.find((f) => selectedPages(f.config.pageRange, f.pages) === 0);
  const choices = shopChoices(shop, config);
  const unmet = missingOptions(shop, [file]);
  const flagged = files.map((f, i) => (missingOptions(shop, [f]).length ? i + 1 : 0)).filter(Boolean);
  const total = quote(shop, files, activeFee(state.fees)).total;

  return (
    <Screen back title="Print settings" footer={
      <>
        <PageRates rates={pageRates(shop, files)} />
        {flagged.length ? (
          <Txt size={13} center color={colors.danger}>
            Change the settings {shop.name} does not offer{files.length > 1 ? ` on file ${flagged.join(", ")}` : ""}.
          </Txt>
        ) : <Detail strong label="Total" value={money(total)} />}
        <Button label="Review order" variant="accent" disabled={!!invalid || !!flagged.length} onPress={() => router.push("/print/checkout")} />
      </>
    }>
      {files.length > 1 && (
        <Segmented value={file.id} onChange={(id) => setIndex(files.findIndex((f) => f.id === id))} options={files.map((f, i) => [f.id, `File ${i + 1}`] as const)} />
      )}
      <Row style={{ justifyContent: "space-between" }}>
        <Txt weight="semibold" numberOfLines={1} style={{ flex: 1 }}>At {shop.name}</Txt>
        <Button small variant="outline" label="Change shop" onPress={() => router.push("/print/shop")} />
      </Row>
      <Txt weight="semibold" center numberOfLines={1}>{file.name}</Txt>
      {!!unmet.length && (
        <Card style={{ borderColor: colors.danger }}>
          <Txt size={14} center color={colors.danger}>{shop.name} does not offer {unmet.join(", ")}. Choose another option below.</Txt>
        </Card>
      )}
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
        <Segmented label="Colour" value={config.color} options={choices.color} onChange={(color) => set({ color })} />
        <Segmented label="Sides" value={config.sides} options={options.sides} onChange={(sides) => set({ sides })} />
        <Segmented label="Orientation" value={config.orientation} options={options.orientation} onChange={(orientation) => set({ orientation })} />
      </Card>
      <Group>
        <Select label="Paper size" value={config.paper} options={choices.paper} onChange={(paper) => set({ paper })} />
        <Select label="Paper" value={config.stock} options={choices.stock} onChange={(stock) => set({ stock })} />
        <Select label="Finishing" value={config.finishing} options={choices.finishing} onChange={(finishing) => set({ finishing })} />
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
