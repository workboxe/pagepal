import { router, useLocalSearchParams } from "expo-router";
import { Linking, View } from "react-native";
import { MapPinIcon } from "react-native-heroicons/outline";
import { school } from "@shared/data";
import { money } from "@shared/format";
import { intake } from "@shared/labels";
import { Empty } from "@/components/blocks";
import { Button, Card, Detail, Screen, Section, Status, Txt } from "@/components/ui";
import { useStore } from "@/store";

export default function ShopDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const shop = state.shops.find((s) => s.id === id);
  if (!shop) return <Screen back><Empty title="This shop was not found" /></Screen>;
  return (
    <Screen back title={shop.name} footer={
      <Button label="Print here" variant="accent" disabled={shop.intake === "paused"} onPress={() => {
        dispatch({ type: "draft", shopId: shop.id });
        router.push(state.draft.files.length ? "/print/settings" : "/new");
      }} />
    }>
      <View style={{ gap: 8 }}>
        <Status size={15} label={intake[shop.intake]} />
        <Txt muted>{shop.description}</Txt>
      </View>
      <Card>
        <Detail label="Location" value={shop.location} />
        <Detail label="Distance" value={`${shop.distanceKm} km`} />
        <Detail label="Rating" value={shop.reviews ? `${shop.rating} from ${shop.reviews}` : "No ratings yet"} />
        <Detail label="Usual turnaround" value={`${shop.turnaroundMin} min`} />
        <Button small variant="outline" label="Get directions" icon={(c) => <MapPinIcon size={18} color={c} />}
          onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${shop.location}, ${school.name}`)}`)} />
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
