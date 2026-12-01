import { router } from "expo-router";
import { ArrowRight, ScanLine, Store, Wallet } from "lucide-react-native";
import { useState } from "react";
import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { app } from "@/data/app";
import { useStore } from "@/data/store";
import { Box, Icon, Press, T } from "@/ui/base";
import { Button } from "@/ui/kit";

const slides = [
  { icon: ScanLine, title: "Scan it in seconds", body: `Use your camera to capture handouts, notes and forms. ${app.name} straightens and cleans each page.` },
  { icon: Store, title: "Choose a verified shop", body: "Compare nearby campus print shops, see real prices per page and pick the one that suits you." },
  { icon: Wallet, title: "Pay and pick up", body: "Pay from your wallet, track acceptance and printing, then collect with your pickup code." },
];

export default function Onboarding() {
  const { dispatch } = useStore();
  const { top, bottom } = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  const last = index === slides.length - 1;

  const finish = () => {
    dispatch({ type: "updateUser", changes: { onboarded: true } });
    router.replace("/");
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingTop: top + 32, paddingBottom: bottom + 40 }}>
      <Box c="flex items-center justify-between">
        <T c="text-[13px] font-extrabold text-primary">{app.name}</T>
        <Press onPress={finish} hitSlop={12}><T c="text-xs font-semibold text-slate-400">Skip</T></Press>
      </Box>
      <Box c="mt-12 flex-1 items-center justify-center">
        <Box c="flex h-24 w-24 items-center justify-center rounded-3xl bg-primary/10">
          <Icon as={slide.icon} c="h-10 w-10 text-primary" stroke={1.8} />
        </Box>
        <T c="mt-8 text-center text-[26px] font-extrabold leading-tight">{slide.title}</T>
        <T c="mt-3 text-center text-[14px] leading-relaxed text-muted-foreground">{slide.body}</T>
      </Box>
      <Box c="mb-7 mt-8 flex justify-center gap-1.5">
        {slides.map((item, i) => <Box key={item.title} c={`h-1.5 rounded-full ${i === index ? "w-6 bg-primary" : "w-1.5 bg-slate-200"}`} />)}
      </Box>
      <Button label={last ? "Start printing" : "Continue"} trailing={ArrowRight} onPress={last ? finish : () => setIndex(index + 1)} />
    </ScrollView>
  );
}
