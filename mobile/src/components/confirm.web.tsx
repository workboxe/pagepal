import { useEffect, useState } from "react";
import type { Question } from "./confirm";
import { Button, Sheet, Txt } from "./ui";

let show: (question: Question) => void = () => {};

// Browsers have no dialog that React Native can open, so the question is asked in a sheet.
export function confirm(question: Question) {
  show(question);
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
