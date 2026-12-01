import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { BellIcon, DocumentArrowUpIcon } from "react-native-heroicons/outline";
import { money } from "@shared/format";
import { isActive, isOpen } from "@shared/orders";
import { noticesFor } from "@shared/store";
import { radius } from "@shared/theme";
import { Empty, OrderCard, ShopCard } from "@/components/blocks";
import { Button, Card, Screen, Section, Stats, Txt } from "@/components/ui";
import { useStore, useStudent } from "@/store";
import { useTheme } from "@/theme";

export default function Home() {
  const { state } = useStore();
  const { student, orders, wallet, balance } = useStudent();
  const { colors } = useTheme();
  const open = orders.filter(isOpen);
  const unread = noticesFor(state, "student", student.id).filter((n) => !n.read).length;
  const shops = state.shops.filter((s) => isActive(s)).sort((a, b) => a.distanceKm - b.distanceKm);
  const week = orders.filter((o) => o.createdAt > Date.now() - 7 * 86_400_000 && o.payment === "paid");
  const pages = week.reduce((n, o) => n + o.items.reduce((m, f) => m + f.pages * f.config.copies, 0), 0);
  const sponsored = state.preferences.sponsored ? state.campaigns.find((c) => c.status === "active") : undefined;

  return (
    <Screen title={`Hi, ${student.name.split(" ")[0]}`} right={
      <Pressable accessibilityRole="button" accessibilityLabel={`Notifications, ${unread} unread`} onPress={() => router.push("/notifications")}
        style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, height: 44, minWidth: 44, paddingHorizontal: unread ? 14 : 0, borderRadius: radius.full, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, opacity: pressed ? 0.6 : 1 })}>
        <BellIcon size={22} color={colors.text} />
        {unread > 0 && <Txt size={14} weight="bold" color={colors.accent}>{unread}</Txt>}
      </Pressable>
    }>
      {state.config.bannerEnabled && <Card style={{ borderColor: colors.warning }}><Txt weight="medium" center>{state.config.bannerText}</Txt></Card>}

      <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary, gap: 18, paddingVertical: 28, alignItems: "stretch" }}>
        <Txt size={22} weight="bold" center color={colors.onPrimary}>What are we printing today?</Txt>
        <Button label="Upload a document" variant="accent" onPress={() => router.push("/new")} icon={(c) => <DocumentArrowUpIcon size={20} color={c} />} />
      </Card>

      <Stats items={[
        { label: "Wallet", value: wallet || balance.total ? money(balance.available) : "Set up", onPress: () => router.push("/wallet") },
        { label: "In progress", value: String(open.length), onPress: () => router.push("/orders") },
        { label: "Pages this week", value: String(pages) },
      ]} />

      <Section title="Your orders" action="See all" onAction={() => router.push("/orders")}>
        {open.length ? <View style={{ gap: 12 }}>{open.slice(0, 2).map((o) => <OrderCard key={o.id} order={o} />)}</View>
          : <Empty title="No order in progress" />}
      </Section>

      <Section title="Shops near you" action="See all" onAction={() => router.push("/shops")}>
        <View style={{ gap: 12 }}>
          {shops.slice(0, 3).map((s) => <ShopCard key={s.id} shop={s} onPress={() => router.push(`/shop/${s.id}`)} />)}
        </View>
      </Section>

      {sponsored && (
        <Card onPress={() => router.push(`/sponsored/${sponsored.id}`)} style={{ alignItems: "center", gap: 8 }}>
          <Txt size={12} muted center>Sponsored by {sponsored.sponsor}</Txt>
          <Txt size={17} weight="semibold" center>{sponsored.title}</Txt>
          <Txt size={14} muted center>{sponsored.body}</Txt>
        </Card>
      )}
    </Screen>
  );
}
