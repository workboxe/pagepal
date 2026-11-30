import type { Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { Pressable, View } from "react-native";
import {
  BuildingStorefrontIcon, ClipboardDocumentListIcon, HomeIcon, PlusIcon, UserIcon,
} from "react-native-heroicons/outline";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { radius } from "@shared/theme";
import { useTheme } from "@/theme";
import { Txt } from "./ui";

type Props = Parameters<NonNullable<ComponentProps<typeof Tabs>["tabBar"]>>[0];

const icons: Record<string, typeof HomeIcon> = {
  home: HomeIcon, orders: ClipboardDocumentListIcon, shops: BuildingStorefrontIcon, profile: UserIcon,
};

// Five equal slots. The middle one is the plus button, with no label.
export function TabBar({ state, descriptors, emitter, navigateToTab }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flexDirection: "row", backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 8), paddingHorizontal: 8 }}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const title = descriptors[route.key].options.title ?? route.name;
        const press = () => {
          const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };
        const Icon = icons[route.name];
        const color = focused ? colors.primary : colors.textMuted;
        return (
          <Pressable key={route.key} onPress={press} accessibilityRole="tab" accessibilityLabel={title} accessibilityState={{ selected: focused }}
            style={({ pressed }) => ({ flex: 1, height: 52, alignItems: "center", justifyContent: "center", gap: 4, opacity: pressed ? 0.6 : 1 })}>
            {Icon ? (
              <>
                <Icon size={24} color={color} strokeWidth={focused ? 2 : 1.5} />
                <Txt size={11} weight={focused ? "semibold" : "medium"} color={color}>{title}</Txt>
              </>
            ) : (
              <View style={{ width: 52, height: 52, borderRadius: radius.full, backgroundColor: colors.accent, alignItems: "center", justifyContent: "center" }}>
                <PlusIcon size={28} color={colors.onAccent} strokeWidth={2.25} />
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
