import { Tabs } from "expo-router";
import { TabBar } from "@/components/tab-bar";
import { useTheme } from "@/theme";

export default function Layout() {
  const { colors } = useTheme();
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}>
      <Tabs.Screen name="home" options={{ title: "Home" }} />
      <Tabs.Screen name="orders" options={{ title: "Orders" }} />
      <Tabs.Screen name="new" options={{ title: "New print" }} />
      <Tabs.Screen name="shops" options={{ title: "Shops" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}
