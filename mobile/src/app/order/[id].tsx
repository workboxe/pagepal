import * as Print from "expo-print";
import { router, useLocalSearchParams } from "expo-router";
import * as Sharing from "expo-sharing";
import { Alert, Pressable, View } from "react-native";
import { StarIcon } from "react-native-heroicons/outline";
import { StarIcon as StarSolid } from "react-native-heroicons/solid";
import QRCode from "react-native-qrcode-svg";
import { dateTime, money } from "@shared/format";
import { orderStatus, paymentStatus } from "@shared/labels";
import { canMove, progress, shopActions, timeline } from "@shared/orders";
import { activeFee, missingOptions, quote, specLine } from "@shared/pricing";
import type { Order } from "@shared/types";
import { radius } from "@shared/theme";
import { Countdown, Empty, ShopCard } from "@/components/blocks";
import { Illustration } from "@/components/illustration";
import { Button, Card, Detail, ProgressBar, Row, Screen, Section, Status, Txt, useToast } from "@/components/ui";
import { receiptHtml } from "@/lib/receipt";
import { useStore, useStudent } from "@/store";
import { useTheme } from "@/theme";

export default function OrderDetail() {
  const { id, paid } = useLocalSearchParams<{ id: string; paid?: string }>();
  const { state, dispatch } = useStore();
  const { student } = useStudent();
  const { colors } = useTheme();
  const toast = useToast();
  const order = state.orders.find((o) => o.id === id && o.studentId === student.id);
  if (!order) return <Screen back><Empty title="This order was not found" /></Screen>;
  const shop = state.shops.find((s) => s.id === order.shopId)!;
  const stuck = (order.status === "rejected" || order.status === "expired") && order.payment === "paid";
  const when = (status: string) => [...order.events].reverse().find((e) => e.status === status)?.at;
  const next = order.status === "ready" ? { to: "completed" as const, label: "Confirm collection" } : shopActions[order.status];

  const cancel = () => Alert.alert("Cancel order", order.payment === "paid" ? "Your payment will be refunded." : "This cannot be undone.", [
    { text: "Keep order" },
    { text: "Cancel order", style: "destructive", onPress: () => dispatch({ type: "move", orderId: order.id, to: "cancelled", by: "student", actor: "You" }) },
  ]);

  const receipt = async () => {
    const { uri } = await Print.printToFileAsync({ html: receiptHtml(order, shop.name, student.name) });
    if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: "application/pdf" });
    else toast("Sharing is not available on this device");
  };

  return (
    <Screen back title={order.code}>
      {paid === "1" && order.status === "submitted" && (
        <View style={{ alignItems: "center", gap: 14 }}>
          <Illustration name="done" size={96} color={colors.success} />
          <Txt size={22} weight="bold" center>Your order is in</Txt>
        </View>
      )}

      <Card>
        <Status size={20} label={orderStatus[order.status]} />
        {order.status === "submitted" && order.acceptBy && (
          <Row style={{ justifyContent: "space-between" }}><Txt muted>Time left for the shop to accept</Txt><Countdown until={order.acceptBy} size={20} /></Row>
        )}
        {order.status === "submitted" && !order.acceptBy && <Txt muted>The shop is closed. Your order waits until it opens.</Txt>}
        {!!order.reason && <Txt muted>{order.reason}</Txt>}
        {["submitted", "accepted", "printing", "ready"].includes(order.status) && <ProgressBar value={progress[order.status]} />}
        {order.status === "awaiting_payment" && <Button label="Pay now" variant="accent" onPress={() => router.push(`/pay/${order.id}`)} />}
      </Card>

      {order.status === "ready" && (
        <Card style={{ alignItems: "center", gap: 18 }}>
          <Txt weight="semibold">Show this to collect</Txt>
          <View style={{ padding: 16, backgroundColor: "#FFFFFF", borderRadius: radius.inner }}><QRCode value={order.pickupCode} size={168} /></View>
          <View style={{ alignItems: "center" }}>
            <Txt size={26} weight="bold">@{student.username}</Txt>
            <Txt muted selectable>{order.pickupCode}</Txt>
          </View>
        </Card>
      )}

      {stuck && <Reassign order={order} />}

      <Section title="Progress">
        <Card>
          {timeline.map((step) => {
            const at = when(step);
            return (
              <Row key={step}>
                <View style={{ width: 12, height: 12, borderRadius: radius.full, backgroundColor: at ? colors.primary : colors.border }} />
                <Txt weight={at ? "semibold" : "regular"} muted={!at} style={{ flex: 1 }}>{orderStatus[step].text}</Txt>
                {!!at && <Txt size={13} muted>{dateTime(at)}</Txt>}
              </Row>
            );
          })}
        </Card>
      </Section>

      <Section title="Order">
        <Card>
          <Detail label="Shop" value={shop.name} />
          <Detail label="Collect at" value={shop.location} />
          {order.items.map((f) => (
            <View key={f.id}>
              <Txt weight="semibold">{f.name}</Txt>
              <Txt size={13} muted>{specLine(f.config)}</Txt>
            </View>
          ))}
          {!!order.note && <Detail label="Note" value={order.note} />}
          <Detail label="Printing" value={money(order.quote.printing)} />
          <Detail label="Platform fee" value={money(order.quote.platformFee)} />
          <Detail strong label="Total" value={money(order.quote.total)} />
          <Detail label="Payment" value={<Status size={15} label={paymentStatus[order.payment]} />} />
        </Card>
      </Section>

      {order.status === "completed" && (
        <Card style={{ alignItems: "center" }}>
          <Txt weight="semibold">{order.rating ? "Thanks for rating" : "How was your print?"}</Txt>
          <Row gap={8}>
            {[1, 2, 3, 4, 5].map((star) => {
              const Icon = (order.rating ?? 0) >= star ? StarSolid : StarIcon;
              return (
                <Pressable key={star} hitSlop={6} accessibilityRole="button" accessibilityLabel={`${star} stars`} onPress={() => dispatch({ type: "rate", orderId: order.id, rating: star })}>
                  <Icon size={34} color={colors.warning} />
                </Pressable>
              );
            })}
          </Row>
        </Card>
      )}

      <View style={{ gap: 10 }}>
        {order.payment === "paid" && <Button label="Share receipt" variant="outline" onPress={receipt} />}
        <Button label="Report a problem" variant="outline" onPress={() => router.push({ pathname: "/support/new", params: { orderId: order.id } })} />
        {canMove(order, "cancelled", "student") && order.status !== "awaiting_payment" && <Button label="Cancel order" variant="danger" onPress={cancel} />}
      </View>

      {next && (
        <Section title="Demo controls">
          <Card>
            <Txt size={13} muted>These stand in for the shop while there is no live connection.</Txt>
            <Button small variant="outline" label={next.label} onPress={() => dispatch({ type: "move", orderId: order.id, to: next.to, by: "shop", actor: shop.name })} />
            {order.status === "submitted" && (
              <Button small variant="outline" label="Reject order" onPress={() => dispatch({ type: "move", orderId: order.id, to: "rejected", by: "shop", actor: shop.name, reason: "Printer unavailable" })} />
            )}
          </Card>
        </Section>
      )}
    </Screen>
  );
}

function Reassign({ order }: { order: Order }) {
  const { state, dispatch } = useStore();
  const { balance } = useStudent();
  const toast = useToast();
  const rule = activeFee(state.fees);
  const others = state.shops.filter((s) =>
    s.id !== order.shopId && s.verification === "approved" && s.intake === "accepting" && !missingOptions(s, order.items).length);

  const choose = (shopId: string, name: string, total: number) => {
    const difference = total - order.quote.total;
    if (order.paidWith === "wallet" && difference > balance) return toast("Add money to your wallet to cover the difference");
    const change = difference === 0 ? "The price stays the same."
      : difference > 0 ? `You will pay ${money(difference)} more.` : `${money(-difference)} comes back to you.`;
    Alert.alert(`Send to ${name}`, change, [
      { text: "Not yet" }, { text: "Send order", onPress: () => dispatch({ type: "reassign", orderId: order.id, shopId }) },
    ]);
  };

  return (
    <Section title="Choose another shop or take a refund">
      {others.map((shop) => {
        const total = quote(shop, order.items, rule).total;
        return <ShopCard key={shop.id} shop={shop} price={total} onPress={() => choose(shop.id, shop.name, total)} />;
      })}
      {!others.length && <Txt muted>No other open shop offers these options right now.</Txt>}
      <Button label={`Refund ${money(order.quote.total)}`} variant="danger" onPress={() => Alert.alert("Request refund",
        order.paidWith === "wallet" ? "The money returns to your wallet." : "The money returns to the account you paid from.", [
        { text: "Not yet" }, { text: "Refund", onPress: () => dispatch({ type: "refund", orderId: order.id, actor: "You" }) },
      ])} />
    </Section>
  );
}
