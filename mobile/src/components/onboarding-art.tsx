import { View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { money, naira } from "@shared/format";
import { palette, radius } from "@shared/theme";
import { Txt } from "./ui";

export type Slide = "send" | "choose" | "collect";

const ink = palette.light;
const sheet = { backgroundColor: ink.surface, borderRadius: radius.card } as const;

const Bar = ({ width, color = ink.border }: { width: `${number}%`; color?: string }) => (
  <View style={{ width, height: 8, borderRadius: radius.full, backgroundColor: color }} />
);

// Small flat previews of the product, drawn with views so they stay sharp on any screen.
export function OnboardingArt({ slide, accent }: { slide: Slide; accent: string }) {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: 250, width: 280, alignItems: "center", justifyContent: "center" }}>
      {slide === "send" && (
        <View style={{ width: 190, height: 240 }}>
          <View style={[sheet, { position: "absolute", top: 0, left: 18, right: 18, height: 200, opacity: 0.35 }]} />
          <View style={[sheet, { position: "absolute", top: 18, left: 0, right: 0, bottom: 0, padding: 24, gap: 14, alignItems: "center" }]}>
            <Bar width="62%" color={accent} />
            <Bar width="100%" />
            <Bar width="100%" />
            <Bar width="84%" />
            <Bar width="92%" />
            <View style={{ marginTop: "auto", alignSelf: "stretch", paddingVertical: 10, borderRadius: radius.full, backgroundColor: ink.muted }}>
              <Txt size={14} weight="bold" center color={ink.text}>{money(naira(340))}</Txt>
            </View>
          </View>
        </View>
      )}
      {slide === "choose" && (
        <View style={{ alignSelf: "stretch", gap: 12 }}>
          {[naira(25), naira(30), naira(35)].map((price, index) => (
            <View key={price} style={[sheet, { flexDirection: "row", alignItems: "center", gap: 14, padding: 16, marginHorizontal: index === 1 ? 0 : 16, opacity: index === 1 ? 1 : 0.55 }]}>
              <View style={{ width: 40, height: 40, borderRadius: radius.full, backgroundColor: index === 1 ? accent : ink.muted }} />
              <View style={{ flex: 1, gap: 8 }}>
                <Bar width="80%" color={ink.textMuted} />
                <Bar width="50%" />
              </View>
              <Txt size={15} weight="bold" color={ink.text}>{money(price)}</Txt>
            </View>
          ))}
        </View>
      )}
      {slide === "collect" && (
        <View style={[sheet, { width: 200, padding: 22, alignItems: "center", gap: 16 }]}>
          <Txt size={13} weight="semibold" color={ink.success}>Ready for pickup</Txt>
          <QRCode value="pickup" size={112} color={ink.text} backgroundColor={ink.surface} />
          <Bar width="56%" color={ink.textMuted} />
        </View>
      )}
    </View>
  );
}
