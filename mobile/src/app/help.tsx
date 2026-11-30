import { school } from "@shared/data";
import { Card, Screen, Txt } from "@/components/ui";

const steps = [
  ["Upload", "Add a PDF, Word, PowerPoint or image file."],
  ["Set it up", "Choose copies, pages, colour, sides, paper and finishing."],
  ["Pick a shop", `Compare approved shops around ${school.short}.`],
  ["Pay", "Pay from your wallet, or by card or transfer. The shop has 2 minutes to accept while open."],
  ["Collect", "When it is ready, show your username or QR code at the shop."],
  ["If a shop cannot print", "Send the order to another shop or take a refund."],
];

export default function Help() {
  return (
    <Screen back title="How it works">
      {steps.map(([title, body], i) => (
        <Card key={title} style={{ gap: 6 }}>
          <Txt size={17} weight="semibold">{i + 1}. {title}</Txt>
          <Txt muted>{body}</Txt>
        </Card>
      ))}
    </Screen>
  );
}
