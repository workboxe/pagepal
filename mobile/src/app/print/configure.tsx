import { Redirect, router } from "expo-router";
import { ChevronRight, CircleAlert, Minus, Plus } from "lucide-react-native";
import { money, plural } from "@/data/format";
import { defaultConfig, offers, quote } from "@/data/pricing";
import { shops } from "@/data/seed";
import { useAccount } from "@/data/store";
import type { Config } from "@/data/types";
import { Box, Icon, Input, Press, T } from "@/ui/base";
import { Button, Steps, Toggle } from "@/ui/kit";
import { Header, Screen } from "@/ui/screen";

const field = "rounded-xl border border-border bg-white px-3.5 py-2.5 text-[13px]";

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Box c="mt-5">
    <T c="mb-2 text-[12.5px] font-bold">{title}</T>
    {children}
  </Box>
);

type Choice = { label: string; active: boolean; onPress: () => void; disabled?: boolean; note?: string };

// Choices laid out in equal columns.
function Choices({ rows }: { rows: Choice[][] }) {
  return (
    <Box c="gap-2">
      {rows.map((row) => (
        <Box key={row[0].label} c="flex gap-2">
          {row.map((choice) => (
            <Press key={choice.label} disabled={choice.disabled} onPress={choice.onPress} accessibilityState={{ selected: choice.active }}
              c={`flex-1 rounded-xl border px-3 py-2.5 ${choice.active ? "border-primary bg-primary/5" : "border-border bg-white"}`}
              style={choice.disabled ? { opacity: 0.45 } : undefined}>
              <T c={`text-[12px] font-semibold ${choice.active ? "text-primary" : "text-slate-700"}`}>{choice.label}</T>
              {choice.note && <T c="mt-0.5 text-[10px] text-slate-400">{choice.note}</T>}
            </Press>
          ))}
        </Box>
      ))}
    </Box>
  );
}

export default function Configure() {
  const { draft, setDraft } = useAccount();
  const shop = shops.find((s) => s.id === draft.shopId);
  if (!draft.documents.length) return <Redirect href="/print/documents" />;
  if (!shop) return <Redirect href="/print/shops" />;
  const config = draft.config ?? defaultConfig;
  const available = offers(shop);
  const price = quote(shop, draft.documents, config);
  const failed = "error" in price ? price.error : "";
  const set = (changes: Partial<Config>) => setDraft({ config: { ...config, ...changes } });
  const option = <Key extends keyof Config>(key: Key, value: Config[Key], label: string): Choice =>
    ({ label, active: config[key] === value, onPress: () => set({ [key]: value }) });
  const review = () => {
    setDraft({ config });
    router.push("/print/review");
  };
  const step = "flex h-8 w-8 items-center justify-center rounded-lg border border-border";
  const extras = [
    { key: "lamination", label: "Lamination", on: available.lamination },
    { key: "stapling", label: "Stapling", on: available.stapling },
  ] as const;

  return (
    <Screen
      header={<Header title="Configure print" subtitle={`Step 3 of 4 · ${shop.name}`} fallback="/print/shops" />}
      footer={
        <>
          <Box c="mb-2 flex items-center justify-between">
            <T c="text-[11.5px] text-muted-foreground">{"error" in price ? "Live quote" : `${plural(price.printedPages, "page")} printed`}</T>
            <T c="text-[15px] font-extrabold">{"error" in price ? "-" : money(price.total)}</T>
          </Box>
          <Button label="Review order" trailing={ChevronRight} disabled={!!failed} onPress={review} />
        </>
      }>
      <Box c="mt-4"><Steps current={2} /></Box>
      <Section title="Print mode">
        <Choices rows={[[option("color", "bw", "Black & white"),
          { ...option("color", "color", "Colour"), disabled: !available.color, note: available.color ? undefined : "Not offered here" }]]} />
      </Section>
      <Section title="Copies">
        <Box c="flex items-center justify-between rounded-2xl border border-border bg-white px-4 py-2.5">
          <T c="text-[12.5px] text-slate-600">How many copies?</T>
          <Box c="flex items-center gap-3">
            <Press accessibilityLabel="Fewer copies" c={step} onPress={() => set({ copies: Math.max(1, config.copies - 1) })}>
              <Icon as={Minus} c="h-3.5 w-3.5 text-slate-600" />
            </Press>
            <T c="w-7 text-center text-[14px] font-bold">{config.copies}</T>
            <Press accessibilityLabel="More copies" c={step} onPress={() => set({ copies: Math.min(200, config.copies + 1) })}>
              <Icon as={Plus} c="h-3.5 w-3.5 text-slate-600" />
            </Press>
          </Box>
        </Box>
      </Section>
      <Section title="Layout">
        <Choices rows={[
          [option("sides", "single", "Single-sided"), option("sides", "double", "Double-sided")],
          [option("paperSize", "A4", "A4 paper"), option("paperSize", "A5", "A5 paper")],
          [option("orientation", "portrait", "Portrait"), option("orientation", "landscape", "Landscape")],
        ]} />
        <T c="mt-3 text-[11px] font-semibold text-slate-500">Page ranges <T c="text-[11px] text-slate-400">(optional)</T></T>
        <Input c={`mt-1.5 w-full ${field}`} accessibilityLabel="Page ranges" placeholder="e.g. 1-4, 7" autoCorrect={false}
          value={config.pageRanges} onChangeText={(pageRanges) => set({ pageRanges })} />
      </Section>
      {(available.binding || available.lamination || available.stapling) && (
        <Section title="Finishing">
          {available.binding && (
            <Choices rows={[[option("binding", "none", "None"), option("binding", "spiral", "Spiral"), option("binding", "hard", "Hard cover")]]} />
          )}
          <Box c="mt-2 gap-2">
            {extras.filter((e) => e.on).map((extra) => (
              <Box key={extra.key} c="flex items-center justify-between rounded-xl border border-border bg-white px-4 py-2.5">
                <T c="text-[12.5px] font-medium text-slate-700">{extra.label}</T>
                <Toggle label={extra.label} value={config[extra.key]} onChange={(value) => set({ [extra.key]: value })} />
              </Box>
            ))}
          </Box>
        </Section>
      )}
      <Section title="Special instructions">
        <Input c={`min-h-[80px] w-full ${field}`} accessibilityLabel="Special instructions" multiline maxLength={500} textAlignVertical="top"
          placeholder="e.g. Print only pages 1-20, keep the cover on pink paper" value={draft.instructions}
          onChangeText={(instructions) => setDraft({ instructions })} />
      </Section>
      {!!failed && (
        <Box c="mt-3 flex items-start gap-1.5 rounded-xl bg-rose-50 px-3 py-2">
          <Icon as={CircleAlert} c="mt-0.5 h-3.5 w-3.5 text-rose-600" />
          <T c="flex-1 text-[11.5px] text-rose-600">{failed}</T>
        </Box>
      )}
    </Screen>
  );
}
