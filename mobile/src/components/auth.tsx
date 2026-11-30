import { View } from "react-native";
import { Logo, Txt } from "./ui";

// Centred heading shared by the sign in screens.
export function AuthHeading({ title, detail }: { title: string; detail?: string }) {
  return (
    <View style={{ alignItems: "center", gap: 20, marginBottom: 12 }}>
      <Logo size={64} name={false} />
      <View style={{ alignItems: "center", gap: 8 }}>
        <Txt size={28} weight="bold" center>{title}</Txt>
        {detail && <Txt muted center>{detail}</Txt>}
      </View>
    </View>
  );
}
