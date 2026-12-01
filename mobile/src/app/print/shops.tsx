import { Redirect, router } from "expo-router";
import { Check, MapPin } from "lucide-react-native";
import { useState } from "react";
import { money } from "@/data/format";
import { hoursText, isOpen } from "@/data/hours";
import { priceFrom } from "@/data/pricing";
import { shops } from "@/data/seed";
import { useAccount } from "@/data/store";
import { Box, Icon, Press, T } from "@/ui/base";
import { Pill, Rating, SearchField, Steps } from "@/ui/kit";
import { Header, Screen } from "@/ui/screen";

export default function ChooseShop() {
  const { draft, setDraft } = useAccount();
  const [search, setSearch] = useState("");
  if (!draft.documents.length) return <Redirect href="/print/documents" />;
  const wanted = search.trim().toLowerCase();
  const found = shops.filter((s) => !wanted || `${s.name} ${s.location} ${s.campus}`.toLowerCase().includes(wanted));
  const choose = (shopId: string) => {
    setDraft({ shopId, config: undefined });
    router.push("/print/configure");
  };

  return (
    <Screen header={<Header title="Choose a print shop" subtitle="Step 2 of 4 · Shop" fallback="/print/documents" />}>
      <Box c="mt-4"><Steps current={1} /></Box>
      <SearchField value={search} onChangeText={setSearch} placeholder="Search shops or areas" />
      <T c="mt-3 text-[11px] text-slate-400">Configuration and prices come from the shop you pick, so choose before you configure.</T>
      <Box c="mt-3 gap-2.5">
        {found.map((shop) => {
          const open = isOpen(shop);
          const picked = draft.shopId === shop.id;
          return (
            <Press key={shop.id} accessibilityState={{ selected: picked }} onPress={() => choose(shop.id)}
              c={`w-full rounded-2xl border bg-white p-3.5 ${picked ? "border-primary" : "border-border/80"}`}>
              <Box c="flex items-start justify-between gap-2">
                <Box c="min-w-0 flex-1">
                  <T c="truncate text-[13.5px] font-bold">{shop.name}</T>
                  <Box c="mt-0.5 flex items-center gap-1">
                    <Icon as={MapPin} c="h-3 w-3 text-muted-foreground" />
                    <T c="truncate text-[11.5px] text-muted-foreground">{shop.location}</T>
                  </Box>
                </Box>
                <Box c="flex shrink-0 items-center gap-1.5">
                  <Rating value={shop.rating} />
                  {picked && <Icon as={Check} c="h-4 w-4 text-primary" />}
                </Box>
              </Box>
              <Box c="mt-2 flex items-center justify-between">
                <Box c="flex items-center gap-1.5">
                  <Pill label={open ? "Open now" : "Closed"} size="text-[11px]" tone={open ? "bg-emerald-50" : "bg-slate-100"}
                    text={open ? "text-emerald-700" : "text-slate-500"} />
                  <T c="text-[11px] text-slate-400">{hoursText(shop)}</T>
                </Box>
                <T c="text-[11px] font-semibold text-slate-600">from {money(priceFrom(shop))}/page</T>
              </Box>
              {!open && (
                <Box c="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5">
                  <T c="text-[10.5px] leading-relaxed text-amber-700">
                    Closed right now. You can still submit: the order stays queued until the shop's next acceptance window.
                  </T>
                </Box>
              )}
            </Press>
          );
        })}
      </Box>
    </Screen>
  );
}
