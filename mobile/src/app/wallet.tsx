import * as Clipboard from "expo-clipboard";
import { useState } from "react";
import { View } from "react-native";
import { DocumentDuplicateIcon } from "react-native-heroicons/outline";
import { walletProvider } from "@shared/data";
import { dateTime, money, naira } from "@shared/format";
import { Empty } from "@/components/blocks";
import { Illustration } from "@/components/illustration";
import { Button, Card, Input, Row, Screen, Section, Segmented, Txt, useToast } from "@/components/ui";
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
  const entries = state.walletEntries.filter((e) => e.studentId === student.id);

  if (!wallet)
    return (
      <Screen back title="Wallet" center>
        <View style={{ alignItems: "center", gap: 18 }}>
          <Illustration name="wallet" />
          <Txt size={22} weight="bold" center>Get your own account number</Txt>
          <Txt muted center>Transfer money to it from any bank and pay for prints in one tap. Powered by {walletProvider.name}.</Txt>
        </View>
        <Input label="Bank verification number" value={bvn} onChangeText={(v) => setBvn(v.replace(/\D/g, ""))} keyboardType="number-pad" maxLength={11} secureTextEntry placeholder="11 digits" />
        <Txt size={13} muted center>Demo only. Type any 11 digits, not your real number. Nothing is saved or sent.</Txt>
        <Button label="Create wallet" disabled={bvn.length !== 11} onPress={() => { dispatch({ type: "activateWallet" }); setBvn(""); }} />
      </Screen>
    );

  return (
    <Screen back title="Wallet">
      <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary, gap: 4, paddingVertical: 28, alignItems: "center" }}>
        <Txt color={colors.onPrimary}>Balance</Txt>
        <Txt size={38} weight="bold" color={colors.onPrimary}>{money(balance)}</Txt>
      </Card>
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
      <Section title="Activity">
        {entries.length ? (
          <Card>
            {entries.map((e) => (
              <Row key={e.id} style={{ justifyContent: "space-between" }}>
                <View style={{ flex: 1 }}><Txt weight="medium">{e.label}</Txt><Txt size={13} muted>{dateTime(e.at)}</Txt></View>
                <Txt weight="bold" color={e.amount > 0 ? colors.success : colors.text}>{e.amount > 0 ? "+" : ""}{money(e.amount)}</Txt>
              </Row>
            ))}
          </Card>
        ) : <Empty title="No activity yet" art="wallet" />}
      </Section>
    </Screen>
  );
}
