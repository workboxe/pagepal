import { Platform, useWindowDimensions, View } from "react-native";
import { useTheme } from "@/theme";

const phone = 480;

// The width screens are laid out in. Desktop browsers get a phone sized column.
export function useAppWidth() {
  const { width } = useWindowDimensions();
  return Platform.OS === "web" ? Math.min(width, phone) : width;
}

export const column = Platform.OS === "web" ? ({ width: "100%", maxWidth: phone, alignSelf: "center" } as const) : null;

export function Frame({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  if (Platform.OS !== "web") return <>{children}</>;
  return (
    <View style={{ flex: 1, backgroundColor: colors.muted }}>
      <View style={[column, { flex: 1, overflow: "hidden", backgroundColor: colors.background }]}>{children}</View>
    </View>
  );
}
