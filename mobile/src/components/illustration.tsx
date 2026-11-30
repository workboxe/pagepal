import LottieView from "lottie-react-native";
import { View } from "react-native";
import {
  BellIcon, CheckIcon, ClockIcon, DevicePhoneMobileIcon, DocumentArrowUpIcon, InboxIcon, MapPinIcon, PrinterIcon, WalletIcon,
} from "react-native-heroicons/outline";
import { radius } from "@shared/theme";
import { useTheme } from "@/theme";
import { animations } from "./animations";

const icons = {
  empty: InboxIcon, print: PrinterIcon, done: CheckIcon, wait: ClockIcon, upload: DocumentArrowUpIcon,
  notice: BellIcon, pickup: MapPinIcon, phone: DevicePhoneMobileIcon, wallet: WalletIcon,
};
export type Art = keyof typeof icons;

// Shows the Lottie file registered for a name, or an icon until one is added.
export function Illustration({ name, size = 128, color, backdrop }: { name: Art; size?: number; color?: string; backdrop?: string }) {
  const { colors } = useTheme();
  const animation = animations[name];
  if (animation) return <LottieView source={animation} autoPlay loop style={{ width: size, height: size }} />;
  const Icon = icons[name];
  return (
    <View style={{ width: size, height: size, borderRadius: radius.full, alignItems: "center", justifyContent: "center", backgroundColor: backdrop ?? colors.muted }}>
      <Icon size={size * 0.42} color={color ?? colors.primary} strokeWidth={1.25} />
    </View>
  );
}
