import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useRef, useState, type ComponentRef } from "react";
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { onboardingColors, radius } from "@shared/theme";
import { OnboardingArt, type Slide } from "@/components/onboarding-art";
import { useAppWidth } from "@/components/frame";
import { Txt } from "@/components/ui";
import { useStore } from "@/store";

const slides: { art: Slide; title: string; body: string }[] = [
  { art: "send", title: "Send it from your phone", body: "Choose your file, set how it should look and see the price before you pay." },
  { art: "choose", title: "Pick your print shop", body: "Compare shops near you by price, speed and rating." },
  { art: "collect", title: "Walk in and collect", body: "We tell you when it is ready. Show your code and go." },
];

export default function Onboarding() {
  const width = useAppWidth();
  const { height } = useWindowDimensions();
  // Short screens, such as a browser with its toolbars, get a smaller preview.
  const scale = Math.min(1, Math.max(0.45, (height - 420) / 250));
  const insets = useSafeAreaInsets();
  const { finishOnboarding } = useStore();
  const [page, setPage] = useState(0);
  const pager = useRef<ComponentRef<typeof ScrollView>>(null);
  const color = onboardingColors[page];
  const last = page === slides.length - 1;

  const done = () => {
    finishOnboarding();
    router.replace("/login");
  };

  return (
    <View style={{ flex: 1, backgroundColor: color.background }}>
      <StatusBar style="light" />
      <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 28, alignItems: "flex-end", height: insets.top + 56 }}>
        {!last && <Pressable onPress={done} hitSlop={16} accessibilityRole="button"><Txt weight="semibold" color={color.text}>Skip</Txt></Pressable>}
      </View>
      <ScrollView ref={pager} horizontal pagingEnabled showsHorizontalScrollIndicator={false} scrollEventThrottle={16}
        style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}
        onScroll={(e) => setPage(Math.max(0, Math.min(slides.length - 1, Math.round(e.nativeEvent.contentOffset.x / width))))}>
        {slides.map((slide, index) => {
          const theme = onboardingColors[index];
          return (
            <View key={slide.title} style={{ width, flexGrow: 1, backgroundColor: theme.background, alignItems: "center", justifyContent: "center", paddingHorizontal: 32, gap: 48 * scale }}>
              <View style={{ height: 250 * scale, justifyContent: "center" }}>
                <View style={{ transform: [{ scale }] }}><OnboardingArt slide={slide.art} accent={theme.background} /></View>
              </View>
              <View style={{ gap: 14, alignItems: "center", maxWidth: 320 }}>
                <Txt size={30} weight="bold" center color={theme.text}>{slide.title}</Txt>
                <Txt size={16} center color={theme.text} style={{ opacity: 0.85 }}>{slide.body}</Txt>
              </View>
            </View>
          );
        })}
      </ScrollView>
      <View style={{ paddingHorizontal: 28, paddingBottom: Math.max(insets.bottom, 20) + 8, gap: 28 }}>
        <View style={{ flexDirection: "row", gap: 8, justifyContent: "center" }}>
          {slides.map((s, index) => (
            <View key={s.title} style={{ height: 8, width: index === page ? 28 : 8, borderRadius: radius.full, backgroundColor: color.text, opacity: index === page ? 1 : 0.4 }} />
          ))}
        </View>
        <Pressable accessibilityRole="button" onPress={() => (last ? done() : pager.current?.scrollTo({ x: width * (page + 1) }))}
          style={({ pressed }) => ({ minHeight: 56, borderRadius: radius.full, backgroundColor: color.text, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.8 : 1 })}>
          <Txt size={16} weight="bold" color={color.background}>{last ? "Get started" : "Next"}</Txt>
        </Pressable>
      </View>
    </View>
  );
}
