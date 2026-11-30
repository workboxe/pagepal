import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Animated, Pressable } from "react-native";
import { BellIcon } from "react-native-heroicons/outline";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { noticesFor } from "@shared/store";
import { radius } from "@shared/theme";
import type { Notice } from "@shared/types";
import { useStore, useStudent } from "@/store";
import { useTheme } from "@/theme";
import { Row, Txt } from "./ui";

// Drops a banner from the top when a new notification arrives while the app is open.
export function LiveNotices() {
  const { state, dispatch } = useStore();
  const { student } = useStudent();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const list = noticesFor(state, "student", student.id);
  const seen = useRef(new Set(list.map((n) => n.id)));
  const [notice, setNotice] = useState<Notice | null>(null);
  const slide = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const fresh = list.filter((n) => !seen.current.has(n.id));
    fresh.forEach((n) => seen.current.add(n.id));
    const latest = fresh.filter((n) => !n.read).sort((a, b) => b.at - a.at)[0];
    if (latest && state.preferences.pushOrders) setNotice(latest);
  }, [state.notices]);

  useEffect(() => {
    if (!notice) return;
    slide.setValue(0);
    Animated.timing(slide, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    const timer = setTimeout(() => setNotice(null), 4500);
    return () => clearTimeout(timer);
  }, [notice]);

  if (!notice) return null;
  return (
    <Animated.View accessibilityLiveRegion="polite" style={{ position: "absolute", left: 16, right: 16, top: insets.top + 8, opacity: slide, transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) }] }}>
      <Pressable accessibilityRole="button" onPress={() => {
        dispatch({ type: "readNotices", ids: [notice.id] });
        setNotice(null);
        router.push(notice.orderId ? `/order/${notice.orderId}` : "/notifications");
      }} style={{ padding: 16, borderRadius: radius.card, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, shadowColor: "#000", shadowOpacity: 0.18, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 8 }}>
        <Row gap={14}>
          <BellIcon size={24} color={colors.accent} />
          <Animated.View style={{ flex: 1 }}>
            <Txt weight="semibold" numberOfLines={1}>{notice.title}</Txt>
            <Txt size={13} muted numberOfLines={2}>{notice.body}</Txt>
          </Animated.View>
        </Row>
      </Pressable>
    </Animated.View>
  );
}
