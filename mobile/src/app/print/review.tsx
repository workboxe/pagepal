import { router } from "expo-router";
import { ChevronRight, FileText, MapPin, Store } from "lucide-react-native";
import { money, plural } from "@/data/format";
import { hoursText } from "@/data/hours";
import { finishing, quote } from "@/data/pricing";
import { shops } from "@/data/seed";
import { useAccount } from "@/data/store";
import { Box, Icon, Press, T } from "@/ui/base";
import { Card, Line, PriceBreakdown, Steps } from "@/ui/kit";
import { Header, Screen } from "@/ui/screen";
import { Incomplete } from "@/ui/incomplete";

function Section({ title, action, to, children }: { title: string; action?: string; to?: string; children: React.ReactNode }) {
  return (
    <Card>
      <Box c="flex items-center justify-between">
        <T c="text-[12.5px] font-bold">{title}</T>
        {to && <Press hitSlop={10} onPress={() => router.dismissTo(to)}><T c="text-[11px] font-semibold text-primary">{action}</T></Press>}
      </Box>
      {children}
    </Card>
  );
}

export default function Review() {
  const { draft } = useAccount();
  const shop = shops.find((s) => s.id === draft.shopId);
  const config = draft.config;
  if (!draft.documents.length || !shop || !config) {
    return <Incomplete title="Review order" subtitle="Step 4 of 4" body="Your order draft is incomplete. Start again from your documents." />;
  }
  const price = quote(shop, draft.documents, config);
  const ok = !("error" in price);
  const pages = draft.documents.reduce((sum, d) => sum + d.pages, 0);
  const rows = [
    ["Print mode", config.color === "color" ? "Colour" : "Black & white"],
    ["Copies", `${config.copies}`],
    ["Sides", config.sides === "double" ? "Double-sided" : "Single-sided"],
    ["Paper", `${config.paperSize} · ${config.orientation}`],
    ["Page ranges", config.pageRanges || "All pages"],
    ["Finishing", finishing(config)],
  ];

  return (
    <Screen
      header={<Header title="Review your order" subtitle="Step 4 of 4 · Quote" fallback="/print/configure" />}
      footer={
        <>
          <Press disabled={!ok} onPress={() => router.push("/print/payment")} style={ok ? undefined : { opacity: 0.4 }}
            c="flex w-full items-center justify-between rounded-2xl bg-orange-500 px-4 py-3.5 shadow-[0px_10px_15px_-3px_rgba(249,115,22,0.25)]">
            <T c="text-sm font-bold text-white">Pay {"error" in price ? "" : money(price.total)}</T>
            <Icon as={ChevronRight} c="h-4 w-4 text-white" />
          </Press>
          <T c="mt-2 text-center text-[10px] text-slate-400">Prices confirmed by the shop before payment</T>
        </>
      }>
      <Box c="mt-4"><Steps current={3} /></Box>
      <Box c="mt-2">
        <Section title="Documents" action="Edit" to="/print/documents">
          <Box c="mt-2 gap-2">
            {draft.documents.map((doc) => (
              <Box key={doc.id} c="flex items-center gap-2.5">
                <Box c="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100"><Icon as={FileText} c="h-4 w-4 text-slate-500" /></Box>
                <T c="min-w-0 flex-1 truncate text-[12.5px] font-medium text-slate-700">{doc.name}</T>
                <T c="text-[11px] text-slate-400">{doc.pages} pg</T>
              </Box>
            ))}
          </Box>
          <T c="mt-2 text-[11px] text-slate-400">{plural(pages, "page")} before copies</T>
        </Section>
        <Section title="Shop" action="Change shop" to="/print/shops">
          <Box c="mt-2 flex items-start gap-2.5">
            <Box c="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10"><Icon as={Store} c="h-4 w-4 text-primary" /></Box>
            <Box c="min-w-0 flex-1">
              <T c="truncate text-[12.5px] font-semibold">{shop.name}</T>
              <Box c="mt-0.5 flex items-center gap-1">
                <Icon as={MapPin} c="h-3 w-3 text-muted-foreground" />
                <T c="truncate text-[11px] text-muted-foreground">{shop.location}</T>
              </Box>
              <T c="mt-0.5 text-[10.5px] text-slate-400">Open {hoursText(shop)}</T>
            </Box>
          </Box>
          <Box c="mt-2.5 rounded-xl bg-amber-50 px-3 py-2">
            <T c="text-[10.5px] leading-relaxed text-amber-700">
              {shop.accepting
                ? "Paying does not mean the shop has accepted. You'll see the acceptance status live in your order."
                : "This shop is paused right now. Your order will be queued for its next acceptance window."}
            </T>
          </Box>
        </Section>
        <Section title="Configuration" action="Edit" to="/print/configure">
          <Box c="mt-2 gap-1.5">
            {rows.map(([label, value]) => <Line key={label} label={label} value={value} />)}
          </Box>
          {!!draft.instructions && (
            <Box c="mt-2.5 rounded-xl bg-slate-50 px-3 py-2"><T c="text-[11px] leading-relaxed text-slate-600">“{draft.instructions}”</T></Box>
          )}
        </Section>
        <Card>
          <T c="mb-2.5 text-[12.5px] font-bold">Quote</T>
          {"error" in price
            ? <T c="text-[11.5px] text-rose-600">This shop can't price the current configuration. Adjust your options.</T>
            : <PriceBreakdown quote={price} />}
        </Card>
      </Box>
    </Screen>
  );
}
