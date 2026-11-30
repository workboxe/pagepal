import { Alert } from "react-native";

export type Question = {
  title: string; message: string; cancel: string; action: string; destructive?: boolean; onConfirm: () => void;
};

// Phones use the system dialog. The browser version is in confirm.web.tsx.
export function confirm({ title, message, cancel, action, destructive, onConfirm }: Question) {
  Alert.alert(title, message, [
    { text: cancel, style: "cancel" },
    { text: action, style: destructive ? "destructive" : "default", onPress: onConfirm },
  ]);
}

// Only browsers need something mounted to show the question.
export function ConfirmHost() {
  return null;
}
