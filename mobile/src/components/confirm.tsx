import { useEffect, useState } from "react";
import { Alert, Platform } from "react-native";
import { Button, Sheet, Txt } from "./ui";

type Question = {
  title: string; message: string; cancel: string; action: string; destructive?: boolean; onConfirm: () => void;
};

let show: (question: Question) => void = () => {};

// Phones use the system dialog. Browsers have none that React Native can open, so they get a sheet.
export function confirm(question: Question) {
  if (Platform.OS === "web") return show(question);
  const { title, message, cancel, action, destructive, onConfirm } = question;
  Alert.alert(title, message, [
    { text: cancel, style: "cancel" },
    { text: action, style: destructive ? "destructive" : "default", onPress: onConfirm },
  ]);
}

export function ConfirmHost() {
  const [question, setQuestion] = useState<Question | null>(null);
  useEffect(() => {
    show = setQuestion;
  }, []);
  if (!question) return null;
  const close = () => setQuestion(null);
  return (
    <Sheet open title={question.title} onClose={close}>
      <Txt muted center>{question.message}</Txt>
      <Button label={question.action} variant={question.destructive ? "danger" : "primary"} onPress={() => { close(); question.onConfirm(); }} />
      <Button label={question.cancel} variant="ghost" onPress={close} />
    </Sheet>
  );
}
