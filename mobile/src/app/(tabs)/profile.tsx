import { router } from "expo-router";
import { Alert, View } from "react-native";
import {
  ChatBubbleLeftRightIcon, Cog6ToothIcon, QuestionMarkCircleIcon, UserCircleIcon, WalletIcon,
} from "react-native-heroicons/outline";
import { school } from "@shared/data";
import { initials, money } from "@shared/format";
import { radius } from "@shared/theme";
import { Button, Card, Menu, Row, Screen, Txt } from "@/components/ui";
import { useStore, useStudent } from "@/store";
import { useTheme } from "@/theme";

export default function Profile() {
  const { dispatch } = useStore();
  const { student, orders, wallet, balance } = useStudent();
  const { colors } = useTheme();
  const spent = orders.filter((o) => o.payment === "paid").reduce((n, o) => n + o.quote.total, 0);
  return (
    <Screen title="Profile">
      <Row gap={16}>
        <View style={{ width: 64, height: 64, borderRadius: radius.full, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" }}>
          <Txt size={22} weight="bold" color={colors.onPrimary}>{initials(student.name)}</Txt>
        </View>
        <View style={{ flex: 1 }}>
          <Txt size={19} weight="bold">{student.name}</Txt>
          <Txt size={14} muted>@{student.username}, {school.short}</Txt>
        </View>
      </Row>
      <Row>
        {([["Orders", String(orders.length)], ["Spent", money(spent)]] as const).map(([label, value]) => (
          <Card key={label} style={{ flex: 1, gap: 4 }}><Txt size={22} weight="bold">{value}</Txt><Txt size={13} muted>{label}</Txt></Card>
        ))}
      </Row>
      <Menu items={[
        { label: "Account details", icon: UserCircleIcon, onPress: () => router.push("/account") },
        { label: "Wallet", hint: wallet ? money(balance) : "Not set up", icon: WalletIcon, onPress: () => router.push("/wallet") },
        { label: "Support", icon: ChatBubbleLeftRightIcon, onPress: () => router.push("/support") },
        { label: "Settings", icon: Cog6ToothIcon, onPress: () => router.push("/settings") },
        { label: "How it works", icon: QuestionMarkCircleIcon, onPress: () => router.push("/help") },
      ]} />
      <Button label="Sign out" variant="outline" onPress={() => Alert.alert("Sign out", "Your demo data stays on this phone.", [
        { text: "Stay" }, { text: "Sign out", style: "destructive", onPress: () => dispatch({ type: "signOut" }) },
      ])} />
    </Screen>
  );
}
