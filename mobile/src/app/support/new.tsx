import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { supportCategories } from "@shared/labels";
import { Button, Chips, Input, Screen, useToast } from "@/components/ui";
import { useStore, useStudent } from "@/store";

export default function NewCase() {
  const { orderId } = useLocalSearchParams<{ orderId?: string }>();
  const { dispatch } = useStore();
  const { orders } = useStudent();
  const toast = useToast();
  const [category, setCategory] = useState(supportCategories[0]);
  const [order, setOrder] = useState(orderId ?? "");
  const [subject, setSubject] = useState("");
  const [text, setText] = useState("");
  const ready = subject.trim() && text.trim();
  return (
    <Screen back title="New case" footer={
      <Button label="Submit case" disabled={!ready} onPress={() => {
        dispatch({ type: "createCase", case: { category, subject: subject.trim(), priority: "P3", orderId: order || undefined }, text: text.trim() });
        toast("Case submitted");
        router.dismissTo("/support");
      }} />
    }>
      <Chips label="What is it about" value={category} onChange={setCategory} options={supportCategories.map((c) => [c, c] as const)} />
      <Chips label="Related order" value={order} onChange={setOrder} options={[["", "None"], ...orders.slice(0, 6).map((o) => [o.id, o.code] as const)]} />
      <Input label="Subject" value={subject} onChangeText={setSubject} />
      <Input label="What happened" multiline value={text} onChangeText={setText} />
    </Screen>
  );
}
