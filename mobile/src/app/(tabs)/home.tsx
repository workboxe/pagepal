import { router } from "expo-router";
import { View } from "react-native";
import { BellIcon, DocumentArrowUpIcon, WalletIcon } from "react-native-heroicons/outline";
import { money } from "@shared/format";
import { isOpen } from "@shared/orders";
import { noticesFor } from "@shared/store";
import { Empty, OrderCard, ShopCard } from "@/components/blocks";
import { Button, Card, IconButton, Row, Screen, Section, Txt } from "@/components/ui";
import { useStore, useStudent } from "@/store";
import { useTheme } from "@/theme";

export default function Home() {
  const { state } = useStore();
  const { student, orders, wallet, balance } = useStudent();
  const { colors } = useTheme();
  const open = orders.filter(isOpen);
  const unread = noticesFor(state, "student", student.id).filter((n) => !n.read).length;
  const shops = state.shops.filter((s) => s.verification === "approved").sort((a, b) => a.distanceKm - b.distanceKm);
  const week = orders.filter((o) => o.createdAt > Date.now() - 7 * 86_400_000 && o.payment === "paid");
  const pages = week.reduce((n, o) => n + o.items.reduce((m, f) => m + f.pages * f.config.copies, 0), 0);
  const sponsored = state.preferences.sponsored ? state.campaigns.find((c) => c.status === "active") : undefined;

  return (
    <Screen title={`Hi, ${student.name.split(" ")[0]}`} right={
      <Row gap={8}>
        {unread > 0 && <Txt weight="bold" color={colors.accent}>{unread}</Txt>}
        <IconButton label={`Notifications, ${unread} unread`} onPress={() => router.push("/notifications")}><BellIcon size={22} color={colors.text} /></IconButton>
      </Row>
    }>
      {state.config.bannerEnabled && <Card style={{ borderColor: colors.warning }}><Txt weight="medium">{state.config.bannerText}</Txt></Card>}

      <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary, gap: 20 }}>
        <Txt size={24} weight="bold" color={colors.onPrimary}>What are we printing today?</Txt>
        <Button label="Upload a document" variant="accent" onPress={() => router.push("/new")} icon={(c) => <DocumentArrowUpIcon size={20} color={c} />} />
      </Card>

      <Card onPress={() => router.push("/wallet")}>
        <Row style={{ justifyContent: "space-between" }}>
          <Row><WalletIcon size={24} color={colors.primary} /><Txt weight="medium">Wallet</Txt></Row>
          <Txt size={18} weight="bold">{wallet ? money(balance) : "Set up"}</Txt>
        </Row>
      </Card>

      <Section title="Your orders" action="See all" onAction={() => router.push("/orders")}>
        {open.length ? open.slice(0, 3).map((o) => <OrderCard key={o.id} order={o} />)
          : <Empty title="No order in progress" />}
      </Section>

      <Row gap={12}>
        {([["Orders this week", week.length], ["Pages printed", pages]] as const).map(([label, value]) => (
          <Card key={label} style={{ flex: 1, gap: 4 }}>
            <Txt size={28} weight="bold">{value}</Txt>
            <Txt size={13} muted>{label}</Txt>
          </Card>
        ))}
      </Row>

      <Section title="Shops near you" action="See all" onAction={() => router.push("/shops")}>
        <View style={{ gap: 12 }}>
          {shops.slice(0, 3).map((s) => <ShopCard key={s.id} shop={s} onPress={() => router.push(`/shop/${s.id}`)} />)}
        </View>
      </Section>

      {sponsored && (
        <Card onPress={() => router.push(`/sponsored/${sponsored.id}`)}>
          <Txt size={12} muted>Sponsored by {sponsored.sponsor}</Txt>
          <Txt size={17} weight="semibold">{sponsored.title}</Txt>
          <Txt size={14} muted>{sponsored.body}</Txt>
        </Card>
      )}
    </Screen>
  );
}
