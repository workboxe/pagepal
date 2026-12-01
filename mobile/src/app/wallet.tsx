import * as Clipboard from "expo-clipboard";
import { useState } from "react";
import { View } from "react-native";
import { DocumentDuplicateIcon } from "react-native-heroicons/outline";
import { walletProvider } from "@shared/data";
import { dateTime, money, naira } from "@shared/format";
import { ledgerKind } from "@shared/labels";
import { effect, studentLedger } from "@shared/wallet";
import { Empty } from "@/components/blocks";
import { Illustration } from "@/components/illustration";
import { Button, Card, Input, Row, Screen, Section, Segmented, Stats, Txt, useToast } from "@/components/ui";
import { useStore, useStudent } from "@/store";
import { useTheme } from "@/theme";

const amounts = [["500", "₦500"], ["1000", "₦1,000"], ["2000", "₦2,000"], ["5000", "₦5,000"]] as const;

export default function WalletScreen() {
  const { state, dispatch } = useStore();
  const { student, wallet, balance } = useStudent();
  const { colors } = useTheme();
  const toast = useToast();
  const [bvn, setBvn] = useState("");
  const [amount, setAmount] = useState("1000");
  const entries = studentLedger(state.ledger, student.id);

  const setUp = (
    <>
      <Input label="Bank verification number" value={bvn} onChangeText={(v) => setBvn(v.replace(/\D/g, ""))} keyboardType="number-pad" maxLength={11} secureTextEntry placeholder="11 digits" />
      <Txt size={13} muted center>Demo only. Type any 11 digits, not your real number. Nothing is saved or sent.</Txt>
      <Button label="Create account number" disabled={bvn.length !== 11} onPress={() => { dispatch({ type: "activateWallet" }); setBvn(""); }} />
    </>
  );

  // A student with no history and no account number starts on the set up screen.
  if (!wallet && !entries.length)
    return (
      <Screen back title="Wallet" center>
        <View style={{ alignItems: "center", gap: 18 }}>
          <Illustration name="wallet" />
          <Txt size={22} weight="bold" center>Get your own account number</Txt>
          <Txt muted center>Transfer money to it from any bank and pay for prints in one tap. Powered by {walletProvider.name}.</Txt>
        </View>
        {setUp}
      </Screen>
    );

  return (
    <Screen back title="Wallet">
      <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary, gap: 4, paddingVertical: 28, alignItems: "center" }}>
        <Txt color={colors.onPrimary}>Available to spend</Txt>
        <Txt size={38} weight="bold" color={colors.onPrimary}>{money(balance.available)}</Txt>
      </Card>
      <Stats items={[
        { label: "Total", value: money(balance.total) },
        { label: "Reserved", value: money(balance.reserved) },
        { label: "Spent", value: money(balance.spent) },
      ]} />
      <Txt size={13} muted center>Wallet money is for printing and cannot be withdrawn to a bank. Reserved money is held for orders awaiting a shop.</Txt>
      {!wallet ? <Section title="Add money by transfer"><Card>{setUp}</Card></Section> : (
      <>
      <Section title="Add money by transfer">
        <Card style={{ alignItems: "center" }}>
          <View style={{ alignItems: "center", gap: 2 }}>
            <Txt size={28} weight="bold" center selectable style={{ letterSpacing: 2 }}>{wallet.number}</Txt>
            <Txt weight="medium" center>{wallet.accountName}</Txt>
            <Txt size={13} muted center>{wallet.bank}</Txt>
          </View>
          <Button small variant="outline" label="Copy account number" icon={(c) => <DocumentDuplicateIcon size={16} color={c} />}
            onPress={async () => { await Clipboard.setStringAsync(wallet.number); toast("Account number copied"); }} />
        </Card>
      </Section>
      <Section title="Demo transfer">
        <Card>
          <Segmented value={amount} onChange={setAmount} options={amounts} />
          <Button label="Simulate incoming transfer" variant="outline" onPress={() => {
            if (Number(amount) < walletProvider.minTopUp) return;
            dispatch({ type: "topUp", studentId: student.id, amount: naira(Number(amount)) });
            toast("Money received");
          }} />
        </Card>
      </Section>
      </>
      )}
      <Section title="Activity">
        {entries.length ? (
          <Card>
            {entries.map((e) => {
              const order = state.orders.find((o) => o.id === e.orderId);
              // The sign shows what happened to the money available to spend.
              const change = e.status === "completed" ? effect[e.kind].available : 0;
              return (
                <Row key={e.id} style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                  <View style={{ flex: 1 }}>
                    <Txt weight="medium">{ledgerKind[e.kind]}{order ? `, ${order.code}` : ""}</Txt>
                    <Txt size={13} muted>{dateTime(e.at)}</Txt>
                    <Txt size={12} muted selectable>{e.reference}{e.status === "completed" ? "" : `, ${e.status}`}</Txt>
                  </View>
                  <Txt weight="bold" color={change > 0 ? colors.success : change < 0 ? colors.text : colors.textMuted}>
                    {change > 0 ? "+" : change < 0 ? "-" : ""}{money(e.amount)}
                  </Txt>
                </Row>
              );
            })}
          </Card>
        ) : <Empty title="No activity yet" art="wallet" />}
      </Section>
    </Screen>
  );
}
