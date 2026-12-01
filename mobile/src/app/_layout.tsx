import { PlusJakartaSans_400Regular } from "@expo-google-fonts/plus-jakarta-sans/400Regular";
import { PlusJakartaSans_500Medium } from "@expo-google-fonts/plus-jakarta-sans/500Medium";
import { PlusJakartaSans_600SemiBold } from "@expo-google-fonts/plus-jakarta-sans/600SemiBold";
import { PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans/700Bold";
import { PlusJakartaSans_800ExtraBold } from "@expo-google-fonts/plus-jakarta-sans/800ExtraBold";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Platform, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentUser } from "@/data/rules";
import { StoreProvider, useStore } from "@/data/store";
import { BottomBar } from "@/ui/bottom-bar";
import { colors, columnWidth } from "@/ui/theme";
import { ToastProvider } from "@/ui/toast";

SplashScreen.preventAutoHideAsync();

function Navigation() {
  const { state } = useStore();
  const user = currentUser(state);
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);
  return (
    <>
      <View style={{ flex: 1 }}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Protected guard={!!user}>
            <Stack.Screen name="index" />
          </Stack.Protected>
          <Stack.Protected guard={!user}>
            <Stack.Screen name="login" />
            <Stack.Screen name="register" />
            <Stack.Screen name="forgot-password" />
            <Stack.Screen name="reset-password" />
          </Stack.Protected>
          <Stack.Protected guard={!!user}>
            <Stack.Screen name="onboarding" />
            <Stack.Screen name="mfa" />
            <Stack.Screen name="shops/index" />
            <Stack.Screen name="shops/[id]" />
            <Stack.Screen name="opportunities/index" />
            <Stack.Screen name="opportunities/[id]" />
            <Stack.Screen name="documents/index" />
            <Stack.Screen name="documents/[id]" />
            <Stack.Screen name="scan/index" />
            <Stack.Screen name="scan/review" />
            <Stack.Screen name="print/documents" />
            <Stack.Screen name="print/shops" />
            <Stack.Screen name="print/configure" />
            <Stack.Screen name="print/review" />
            <Stack.Screen name="print/payment" />
            <Stack.Screen name="print/result" />
            <Stack.Screen name="orders/index" />
            <Stack.Screen name="orders/[id]" />
            <Stack.Screen name="wallet/index" />
            <Stack.Screen name="wallet/[id]" />
            <Stack.Screen name="profile" />
            <Stack.Screen name="notifications" />
            <Stack.Screen name="settings" />
            <Stack.Screen name="support" />
            <Stack.Screen name="legal" />
            <Stack.Screen name="shop-console" />
          </Stack.Protected>
        </Stack>
      </View>
      {user?.onboarded && <BottomBar />}
    </>
  );
}

export default function Layout() {
  const [loaded, error] = useFonts({
    PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold,
  });
  if (!loaded && !error) return null;
  // Desktop browsers get a phone sized column on a tinted backdrop.
  const web = Platform.OS === "web";
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View style={{ flex: 1, backgroundColor: web ? colors.backdrop : colors.background }}>
        <View style={[{ flex: 1, backgroundColor: colors.background }, web && { width: "100%", maxWidth: columnWidth, alignSelf: "center", overflow: "hidden" }]}>
          <StoreProvider>
            <ToastProvider>
              <Navigation />
            </ToastProvider>
          </StoreProvider>
        </View>
      </View>
    </SafeAreaProvider>
  );
}
