import { router, useLocalSearchParams } from "expo-router";
import { Clock, MapPin, Phone, Printer, ShieldCheck, Star, Store } from "lucide-react-native";
import { Linking } from "react-native";
import { app } from "@/data/app";
import { money } from "@/data/format";
import { daysText, hoursText, isOpen } from "@/data/hours";
import { priceFrom } from "@/data/pricing";
import { shops } from "@/data/seed";
import { useAccount } from "@/data/store";
import { Box, Icon, Press, T } from "@/ui/base";
import { Button, Card, EmptyState, OpenPill } from "@/ui/kit";
import { Header, Screen } from "@/ui/screen";

function Stat({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <Box c="flex-1 items-center">
      <Box c="flex items-center justify-center gap-1">{children}</Box>
      <T c="mt-0.5 text-[10px] text-muted-foreground">{label}</T>
    </Box>
  );
}

export default function ShopDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { draft, setDraft } = useAccount();
  const shop = shops.find((s) => s.id === id);
  if (!shop) {
    return (
      <Screen header={<Header title="Shop details" fallback="/shops" />}>
        <Box c="mt-4"><EmptyState icon={Store} title="Shop not found" body="This shop is no longer listed." /></Box>
      </Screen>
    );
  }
  const facts = [
    { icon: Clock, text: `${hoursText(shop)} · ${daysText(shop)}` },
    { icon: Phone, text: shop.phone, onPress: () => Linking.openURL(`tel:${shop.phone.replace(/\s/g, "")}`) },
    { icon: ShieldCheck, text: `Verified ${app.name} partner` },
  ];
  const print = () => {
    setDraft({ shopId: shop.id, config: undefined });
    router.push(draft.documents.length ? "/print/configure" : "/print/documents");
  };

  return (
    <Screen header={<Header title={shop.name} subtitle={shop.campus} fallback="/shops" />}>
      <Card c="mt-4 p-4">
        <Box c="flex items-start justify-between gap-3">
          <Box c="min-w-0 flex-1">
            <T c="text-[17px] font-extrabold leading-tight">{shop.name}</T>
            <Box c="mt-1 flex items-center gap-1">
              <Icon as={MapPin} c="h-3.5 w-3.5 text-muted-foreground" />
              <T c="text-[12px] text-muted-foreground">{shop.location}</T>
            </Box>
          </Box>
          <OpenPill open={isOpen(shop)} c="px-2.5 py-1" />
        </Box>
        <Box c="mt-3 flex gap-2 border-t border-border/70 pt-3">
          <Stat label={`${shop.reviews} reviews`}>
            <Icon as={Star} c="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
            <T c="text-[13px] font-bold">{shop.rating}</T>
          </Stat>
          <Stat label="Distance"><T c="text-[13px] font-bold">{shop.distance} km</T></Stat>
          <Stat label="From">
            <T c="text-[13px] font-bold">{money(priceFrom(shop))}<T c="text-[10px] font-medium text-slate-400">/pg</T></T>
          </Stat>
        </Box>
      </Card>

      <Card c="mt-3 gap-2 p-4">
        {facts.map((fact) => (
          <Press key={fact.text} disabled={!fact.onPress} onPress={fact.onPress} c="flex items-center gap-2">
            <Icon as={fact.icon} c="h-4 w-4 text-slate-400" />
            <T c="text-[12.5px] text-slate-600">{fact.text}</T>
          </Press>
        ))}
      </Card>

      <Box c="mt-5">
        <T c="mb-2 text-[15px] font-bold">Prices at this shop</T>
        <Card c="overflow-hidden">
          {shop.services.map((service, i) => (
            <Box key={service.key} c={`flex items-center justify-between px-4 py-3 ${i ? "border-t border-border/70" : ""}`}>
              <T c="text-[12.5px] font-medium text-slate-700">{service.label}</T>
              <T c="text-[12.5px] font-bold">{money(service.price)}<T c="text-[10.5px] font-medium text-slate-400">/{service.unit}</T></T>
            </Box>
          ))}
        </Card>
      </Box>

      <Card c="mt-4 p-4">
        <T c="text-[13px] font-bold">Pickup</T>
        <T c="mt-1 text-[12px] leading-relaxed text-muted-foreground">{shop.pickupNote}</T>
        <T c="mt-2 text-[11.5px] text-slate-500">{shop.address}</T>
      </Card>

      <Box c="mt-5"><Button icon={Printer} label="Print at this shop" onPress={print} /></Box>
    </Screen>
  );
}
