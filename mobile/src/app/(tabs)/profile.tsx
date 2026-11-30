import { router } from "expo-router";
import { View } from "react-native";
import {
  ChatBubbleLeftRightIcon, Cog6ToothIcon, QuestionMarkCircleIcon, UserCircleIcon, WalletIcon,
} from "react-native-heroicons/outline";
import { money } from "@shared/format";
import { confirm } from "@/components/confirm";
import { Avatar, Button, Menu, Screen, Stats, Txt } from "@/components/ui";
import { useStore, useStudent } from "@/store";

export default function Profile() {
  const { dispatch } = useStore();
  const { student, orders, wallet, balance } = useStudent();
  const spent = orders.filter((o) => o.payment === "paid").reduce((n, o) => n + o.quote.total, 0);
  return (
    <Screen title="Profile">
      <View style={{ alignItems: "center", gap: 12 }}>
        <Avatar name={student.name} size={84} />
        <View style={{ alignItems: "center" }}>
          <Txt size={20} weight="bold" center>{student.name}</Txt>
          <Txt size={14} muted center>@{student.username}</Txt>
        </View>
      </View>
      <Stats items={[{ label: "Orders", value: String(orders.length) }, { label: "Spent", value: money(spent) }]} />
      <Menu items={[
        { label: "Account details", icon: UserCircleIcon, onPress: () => router.push("/account") },
        { label: "Wallet", hint: wallet ? money(balance) : "Not set up", icon: WalletIcon, onPress: () => router.push("/wallet") },
        { label: "Support", icon: ChatBubbleLeftRightIcon, onPress: () => router.push("/support") },
        { label: "Settings", icon: Cog6ToothIcon, onPress: () => router.push("/settings") },
        { label: "How it works", icon: QuestionMarkCircleIcon, onPress: () => router.push("/help") },
      ]} />
      <Button label="Sign out" variant="outline" onPress={() => confirm({
        title: "Sign out", message: "Your demo data stays on this device.",
        cancel: "Stay", action: "Sign out", destructive: true, onConfirm: () => dispatch({ type: "signOut" }),
      })} />
    </Screen>
  );
}
