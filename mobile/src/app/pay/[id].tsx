import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { money } from "@shared/format";
import type { PayMethod } from "@shared/types";
import { Empty } from "@/components/blocks";
import { Button, Card, Detail, Screen, Segmented, Txt, useToast } from "@/components/ui";
import { useStore, useStudent } from "@/store";
import { useTheme } from "@/theme";

export default function Pay() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const { wallet, balance } = useStudent();
  const { colors } = useTheme();
  const toast = useToast();
  const order = state.orders.find((o) => o.id === id);
  const [method, setMethod] = useState<PayMethod>("wallet");
  const [busy, setBusy] = useState(false);
  if (!order) return <Screen back><Empty title="This order was not found" /></Screen>;
  if (order.status !== "awaiting_payment")
    return (
      <Screen back center>
        <Empty title="This order is already paid" art="done">
          <Button label="Track order" onPress={() => router.replace(`/order/${order.id}`)} />
        </Empty>
      </Screen>
    );
  const short = !wallet || balance < order.quote.total;

  const pay = (outcome: "success" | "pending" | "failed") => {
    setBusy(true);
    setTimeout(() => {
      dispatch({ type: "pay", orderId: order.id, method, outcome });
      setBusy(false);
      if (outcome === "success") router.replace({ pathname: "/order/[id]", params: { id: order.id, paid: "1" } });
      else toast(outcome === "failed" ? "Payment failed. Nothing was charged." : "We are still confirming your payment");
    }, 900);
  };

  return (
    <Screen back title="Payment" center>
      <View style={{ alignItems: "center", paddingVertical: 16 }}>
        <Txt size={44} weight="bold">{money(order.quote.total)}</Txt>
        <Txt muted>Order {order.code}</Txt>
      </View>
      <Segmented value={method} onChange={setMethod} options={[["wallet", "Wallet"], ["gateway", "Card or transfer"]]} />
      {busy ? <ActivityIndicator size="large" color={colors.primary} /> : method === "wallet" ? (
        <Card>
          <Detail label="Wallet balance" value={wallet ? money(balance) : "Not set up"} />
          {short ? (
            <>
              <Txt size={14} color={colors.danger}>{wallet ? "Your balance is too low for this order." : "Set up your wallet first, or pay by card or transfer."}</Txt>
              <Button label={wallet ? "Add money" : "Set up wallet"} onPress={() => router.push("/wallet")} />
            </>
          ) : <Button label={`Pay ${money(order.quote.total)}`} variant="accent" onPress={() => pay("success")} />}
        </Card>
      ) : (
        <Card>
          {order.payment === "pending" && <Txt size={14} color={colors.warning}>Your last payment is still being confirmed.</Txt>}
          {order.payment === "failed" && <Txt size={14} color={colors.danger}>Your last payment failed. Try again.</Txt>}
          <Txt size={14} muted>Demo checkout. Choose how the payment provider responds.</Txt>
          <Button label={order.payment === "pending" ? "Confirm payment" : "Successful payment"} variant="accent" onPress={() => pay("success")} />
          <Button label="Still pending" variant="outline" onPress={() => pay("pending")} />
          <Button label="Failed payment" variant="danger" onPress={() => pay("failed")} />
        </Card>
      )}
      <Button label="Cancel order" variant="ghost" onPress={() => {
        dispatch({ type: "move", orderId: order.id, to: "cancelled", by: "student", actor: "You" });
        router.dismissTo("/home");
      }} />
    </Screen>
  );
}
