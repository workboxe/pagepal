import { useLocalSearchParams } from "expo-router";
import { Empty } from "@/components/blocks";
import { Button, Screen, Txt, useToast } from "@/components/ui";
import { useStore } from "@/store";

export default function Sponsored() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useStore();
  const toast = useToast();
  const item = state.campaigns.find((c) => c.id === id);
  if (!item) return <Screen back><Empty title="This item is no longer available" /></Screen>;
  return (
    <Screen back center footer={<Button label="I am interested" onPress={() => toast("The sponsor link opens here in the live app")} />}>
      <Txt size={13} muted center>Sponsored by {item.sponsor}, {item.category}</Txt>
      <Txt size={30} weight="bold" center>{item.title}</Txt>
      <Txt size={16} center>{item.body}</Txt>
    </Screen>
  );
}
