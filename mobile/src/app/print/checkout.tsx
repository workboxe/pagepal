import { Redirect, router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { money, plural, uid } from "@shared/format";
import { isActive, queueNote, clockRuns } from "@shared/orders";
import { activeFee, missingOptions, pageRates, quote, specLine } from "@shared/pricing";
import { PageRates } from "@/components/blocks";
import { Button, Card, Detail, Input, Row, Screen, Section, Txt } from "@/components/ui";
import { useStore, useStudent } from "@/store";
import { useTheme } from "@/theme";

export default function Checkout() {
  const { state, dispatch } = useStore();
  const { student } = useStudent();
  const { colors } = useTheme();
  const { files, shopId, note } = state.draft;
  const shop = state.shops.find((s) => s.id === shopId);
  // Placing the order empties the draft, so stop rendering before the redirect below can fire.
  const [placed, setPlaced] = useState(false);
  if (placed) return null;
  if (!files.length) return <Redirect href="/new" />;
  if (!shop) return <Redirect href="/print/shop" />;
  const price = quote(shop, files, activeFee(state.fees));
  const missing = missingOptions(shop, files);
  const blocked = state.config.maintenance ? "Ordering is paused for maintenance"
    : student.status === "suspended" ? "Your account is suspended. Contact support."
    : !isActive(shop) ? "This shop is not active right now. Choose another."
    : missing.length ? `This shop does not offer ${missing.join(", ")}` : "";

  return (
    <Screen back title="Review order" footer={
      <>
        <Detail strong label="Total" value={money(price.total)} />
        {!!blocked && <Txt size={13} color={colors.danger}>{blocked}</Txt>}
        <Button label="Continue to payment" variant="accent" disabled={!!blocked} onPress={() => {
          const id = uid("o");
          setPlaced(true);
          dispatch({ type: "createOrder", id });
          router.dismissTo("/home");
          router.push(`/pay/${id}`);
        }} />
      </>
    }>
      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <View style={{ flex: 1 }}>
            <Txt size={17} weight="semibold">{shop.name}</Txt>
            <Txt size={13} muted>You will see a ready time once the shop accepts.</Txt>
          </View>
          <Button small variant="outline" label="Change" onPress={() => router.push("/print/shop")} />
        </Row>
        <PageRates rates={pageRates(shop, files)} />
        {isActive(shop) && !clockRuns(shop, Date.now()) && <Txt size={13} muted center>{queueNote(shop)}</Txt>}
      </Card>
      <Section title={plural(files.length, "document")} action="Edit" onAction={() => router.push("/print/settings")}>
        {files.map((f) => (
          <Card key={f.id} style={{ gap: 4 }}>
            <Txt weight="semibold" numberOfLines={1}>{f.name}</Txt>
            <Txt size={13} muted>{specLine(f.config)}</Txt>
          </Card>
        ))}
      </Section>
      <Input label="Note for the shop" multiline maxLength={200} value={note} onChangeText={(text) => dispatch({ type: "draft", note: text })} placeholder="Anything they should know" />
      <Card>
        {price.lines.map((line, i) => <Detail key={i} label={line.label} value={money(line.amount)} />)}
        <Detail label="Platform fee" value={money(price.platformFee)} />
      </Card>
    </Screen>
  );
}
