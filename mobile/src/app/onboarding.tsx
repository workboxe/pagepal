import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useRef, useState, type ComponentRef } from "react";
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { school } from "@shared/data";
import { onboardingColors, radius } from "@shared/theme";
import { Illustration, type Art } from "@/components/illustration";
import { Txt } from "@/components/ui";
import { useStore } from "@/store";

const slides: { art: Art; title: string; body: string }[] = [
  { art: "upload", title: "Send it from your phone", body: "Pick your file, choose how it should look and see the price before you pay." },
  { art: "print", title: "Choose your print shop", body: `Compare shops around ${school.short} by price, speed and rating.` },
  { art: "pickup", title: "Walk in and collect", body: "We tell you when it is ready. Show your code and go." },
];

export default function Onboarding() {
  const { width } = useWindowDimensions();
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
      <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 28, alignItems: "flex-end", height: insets.top + 52 }}>
        {!last && <Pressable onPress={done} hitSlop={16} accessibilityRole="button"><Txt weight="semibold" color={color.text}>Skip</Txt></Pressable>}
      </View>
      <ScrollView ref={pager} horizontal pagingEnabled showsHorizontalScrollIndicator={false} scrollEventThrottle={16}
        onScroll={(e) => setPage(Math.max(0, Math.min(slides.length - 1, Math.round(e.nativeEvent.contentOffset.x / width))))}>
        {slides.map((slide, index) => (
          <View key={slide.title} style={{ width, backgroundColor: onboardingColors[index].background, justifyContent: "center", paddingHorizontal: 32, gap: 24 }}>
            <View style={{ marginBottom: 32, alignItems: "flex-start" }}>
              <Illustration name={slide.art} size={180} color={onboardingColors[index].text} backdrop="rgba(255,255,255,0.12)" />
            </View>
            <Txt size={38} weight="bold" color={onboardingColors[index].text}>{slide.title}</Txt>
            <Txt size={17} color={onboardingColors[index].text} style={{ opacity: 0.85 }}>{slide.body}</Txt>
          </View>
        ))}
      </ScrollView>
      <View style={{ paddingHorizontal: 28, paddingBottom: Math.max(insets.bottom, 20) + 8, gap: 28 }}>
        <View style={{ flexDirection: "row", gap: 8 }}>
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
