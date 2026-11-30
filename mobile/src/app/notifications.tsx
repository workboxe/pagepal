import { router } from "expo-router";
import { Pressable } from "react-native";
import { CheckIcon } from "react-native-heroicons/outline";
import { ago } from "@shared/format";
import { noticesFor } from "@shared/store";
import type { Notice } from "@shared/types";
import { Empty } from "@/components/blocks";
import { Group, IconButton, Row, Screen, Section, Txt } from "@/components/ui";
import { useStore, useStudent } from "@/store";
import { useTheme } from "@/theme";

export default function Notifications() {
  const { state, dispatch } = useStore();
  const { student } = useStudent();
  const { colors } = useTheme();
  const list = noticesFor(state, "student", student.id);
  const unread = list.filter((n) => !n.read);
  const open = (n: Notice) => {
    dispatch({ type: "readNotices", ids: [n.id] });
    if (n.orderId) router.push(`/order/${n.orderId}`);
  };
  const group = (title: string, items: Notice[]) => !!items.length && (
    <Section title={title}>
      <Group>
        {items.map((n) => (
          <Pressable key={n.id} accessibilityRole="button" onPress={() => open(n)} style={({ pressed }) => ({ paddingVertical: 16, gap: 4, opacity: pressed ? 0.6 : 1 })}>
            <Row style={{ justifyContent: "space-between" }}>
              <Txt weight={n.read ? "medium" : "bold"} style={{ flex: 1 }}>{n.title}</Txt>
              <Txt size={12} color={n.read ? colors.textMuted : colors.accent}>{ago(n.at)}</Txt>
            </Row>
            <Txt size={14} muted>{n.body}</Txt>
          </Pressable>
        ))}
      </Group>
    </Section>
  );
  return (
    <Screen back title="Notifications" center={!list.length} right={unread.length ? (
      <IconButton label="Mark all as read" onPress={() => dispatch({ type: "readNotices", ids: unread.map((n) => n.id) })}><CheckIcon size={20} color={colors.text} /></IconButton>
    ) : undefined}>
      {group("New", unread)}
      {group("Earlier", list.filter((n) => n.read))}
      {!list.length && <Empty title="Nothing yet" art="notice" />}
    </Screen>
  );
}
