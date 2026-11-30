import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ConfirmHost } from "@/components/confirm";
import { Frame } from "@/components/frame";
import { LiveNotices } from "@/components/live-notices";
import { ToastProvider } from "@/components/ui";
import { StoreProvider, useStore } from "@/store";
import { ThemeProvider, useTheme } from "@/theme";

SplashScreen.preventAutoHideAsync();

function Navigation() {
  const { state } = useStore();
  const { colors, dark } = useTheme();
  const signedIn = state.session?.role === "student";
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);
  return (
    <>
      <StatusBar style={dark ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="index" />
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="print" />
          <Stack.Screen name="shop/[id]" />
          <Stack.Screen name="order/[id]" />
          <Stack.Screen name="pay/[id]" />
          <Stack.Screen name="wallet" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="support" />
          <Stack.Screen name="sponsored/[id]" />
          <Stack.Screen name="account" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="help" />
        </Stack.Protected>
      </Stack>
      {signedIn && <LiveNotices key={state.session!.userId} />}
    </>
  );
}

export default function Layout() {
  const [loaded, error] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });
  if (!loaded && !error) return null;
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <StoreProvider>
          <Frame>
            <ToastProvider>
              <Navigation />
              <ConfirmHost />
            </ToastProvider>
          </Frame>
        </StoreProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
