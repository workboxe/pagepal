import { Tabs } from "expo-router";
import { View } from "react-native";
import {
  BuildingStorefrontIcon, ClipboardDocumentListIcon, HomeIcon, PlusIcon, UserIcon,
} from "react-native-heroicons/outline";
import { radius } from "@shared/theme";
import { font } from "@/components/ui";
import { useTheme } from "@/theme";

export default function Layout() {
  const { colors } = useTheme();
  const icon = (Icon: typeof HomeIcon) => ({ color }: { color: unknown }) => <Icon size={24} color={String(color)} />;
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.textMuted,
      tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
      tabBarLabelStyle: { fontFamily: font.medium, fontSize: 11 },
      sceneStyle: { backgroundColor: colors.background },
    }}>
      <Tabs.Screen name="home" options={{ title: "Home", tabBarIcon: icon(HomeIcon) }} />
      <Tabs.Screen name="orders" options={{ title: "Orders", tabBarIcon: icon(ClipboardDocumentListIcon) }} />
      <Tabs.Screen name="new" options={{
        title: "Print",
        tabBarIcon: () => (
          <View style={{ width: 52, height: 52, marginTop: -18, borderRadius: radius.full, backgroundColor: colors.accent, alignItems: "center", justifyContent: "center" }}>
            <PlusIcon size={28} color={colors.onAccent} strokeWidth={2.25} />
          </View>
        ),
      }} />
      <Tabs.Screen name="shops" options={{ title: "Shops", tabBarIcon: icon(BuildingStorefrontIcon) }} />
      <Tabs.Screen name="profile" options={{ title: "Profile", tabBarIcon: icon(UserIcon) }} />
    </Tabs>
  );
}
