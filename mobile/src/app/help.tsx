import { View } from "react-native";
import { radius } from "@shared/theme";
import { Card, Row, Screen, Txt } from "@/components/ui";
import { useTheme } from "@/theme";

const steps = [
  ["Upload", "Add a PDF, Word, PowerPoint or image file."],
  ["Set it up", "Choose copies, pages, colour, sides, paper and finishing."],
  ["Pick a shop", "Compare approved shops near you."],
  ["Pay", "Pay from your wallet, or by card or transfer. The shop has 2 minutes to accept while open."],
  ["Collect", "When it is ready, show your username or QR code at the shop."],
  ["If a shop cannot print", "Send the order to another shop or take a refund."],
];

export default function Help() {
  const { colors } = useTheme();
  return (
    <Screen back title="How it works">
      <Card style={{ gap: 22 }}>
        {steps.map(([title, body], i) => (
          <Row key={title} gap={14} style={{ alignItems: "flex-start" }}>
            <View style={{ width: 30, height: 30, borderRadius: radius.full, backgroundColor: colors.muted, alignItems: "center", justifyContent: "center" }}>
              <Txt size={13} weight="bold" color={colors.primary}>{i + 1}</Txt>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt weight="semibold">{title}</Txt>
              <Txt size={14} muted>{body}</Txt>
            </View>
          </Row>
        ))}
      </Card>
    </Screen>
  );
}
