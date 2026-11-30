import { router } from "expo-router";
import { View } from "react-native";
import { ago } from "@shared/format";
import { noticesFor } from "@shared/store";
import { radius } from "@shared/theme";
import { Empty } from "@/components/blocks";
import { Button, Card, Row, Screen, Txt } from "@/components/ui";
import { useStore, useStudent } from "@/store";
import { useTheme } from "@/theme";

export default function Notifications() {
  const { state, dispatch } = useStore();
  const { student } = useStudent();
  const { colors } = useTheme();
  const list = noticesFor(state, "student", student.id);
  const unread = list.filter((n) => !n.read).map((n) => n.id);
  return (
    <Screen back title="Notifications">
      {!!unread.length && <Button small variant="outline" label="Mark all as read" onPress={() => dispatch({ type: "readNotices", ids: unread })} />}
      {list.map((n) => (
        <Card key={n.id} onPress={() => {
          dispatch({ type: "readNotices", ids: [n.id] });
          if (n.orderId) router.push(`/order/${n.orderId}`);
        }}>
          <Row style={{ justifyContent: "space-between" }}>
            <Row gap={8} style={{ flex: 1 }}>
              {!n.read && <View style={{ width: 8, height: 8, borderRadius: radius.full, backgroundColor: colors.accent }} />}
              <Txt weight={n.read ? "medium" : "bold"} style={{ flexShrink: 1 }}>{n.title}</Txt>
            </Row>
            <Txt size={12} muted>{ago(n.at)}</Txt>
          </Row>
          <Txt size={14} muted>{n.body}</Txt>
        </Card>
      ))}
      {!list.length && <Empty title="Nothing yet" art="notice" />}
    </Screen>
  );
}
