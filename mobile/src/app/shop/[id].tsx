import { router, useLocalSearchParams } from "expo-router";
import { Linking, View } from "react-native";
import { MapPinIcon } from "react-native-heroicons/outline";
import { area } from "@shared/data";
import { money, plural } from "@shared/format";
import { isActive } from "@shared/orders";
import { basicRates } from "@shared/pricing";
import { Empty, PageRates } from "@/components/blocks";
import { Avatar, Button, Card, Detail, Screen, Section, Stats, Status, Txt } from "@/components/ui";
import { useStore } from "@/store";

export default function ShopDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const shop = state.shops.find((s) => s.id === id);
  if (!shop) return <Screen back><Empty title="This shop was not found" /></Screen>;
  return (
    <Screen back title="Print shop" footer={
      <Button label="Print here" variant="accent" disabled={!isActive(shop)} onPress={() => {
        dispatch({ type: "draft", shopId: shop.id });
        router.push(state.draft.files.length ? "/print/settings" : "/new");
      }} />
    }>
      <View style={{ alignItems: "center", gap: 10 }}>
        <Avatar name={shop.name} size={72} />
        <Txt size={22} weight="bold" center>{shop.name}</Txt>
        <Status size={14} label={isActive(shop) ? { text: "Active", tone: "success" } : { text: "Not active right now", tone: "neutral" }} />
        <Txt muted center>{shop.description}</Txt>
      </View>
      <Stats items={[
        { label: shop.reviews ? plural(shop.reviews, "review") : "Rating", value: shop.reviews ? String(shop.rating) : "New" },
        { label: "Distance", value: `${shop.distanceKm} km` },
      ]} />
      <PageRates rates={basicRates(shop)} />
      <Card style={{ alignItems: "center" }}>
        <Txt weight="medium" center>{shop.location}</Txt>
        <Button small variant="outline" label="Get directions" icon={(c) => <MapPinIcon size={18} color={c} />}
          onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${shop.location}, ${area.city}`)}`)} />
      </Card>
      <Section title="Prices">
        <Card>{shop.services.filter((s) => s.available).map((s) => <Detail key={s.id} label={s.name} value={`${money(s.price)} ${s.unit}`} />)}</Card>
      </Section>
      <Section title="Opening hours">
        <Card>
          {shop.hours.map((h) => <Detail key={h.day} label={h.day} value={h.enabled ? `${h.open} to ${h.close}` : "Closed"} />)}
          {shop.specialHours.map((h) => <Detail key={h.id} label={`${h.label}, ${h.date}`} value={h.enabled ? `${h.open} to ${h.close}` : "Closed"} />)}
        </Card>
      </Section>
    </Screen>
  );
}
