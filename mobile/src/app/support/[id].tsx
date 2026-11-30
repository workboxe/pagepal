import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { dateTime } from "@shared/format";
import { caseStatus, priority } from "@shared/labels";
import { radius } from "@shared/theme";
import { Empty } from "@/components/blocks";
import { Button, Input, Screen, Status, Txt } from "@/components/ui";
import { useStore, useStudent } from "@/store";
import { useTheme } from "@/theme";

export default function Case() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const { student } = useStudent();
  const { colors } = useTheme();
  const [text, setText] = useState("");
  const item = state.cases.find((c) => c.id === id && c.requesterId === student.id);
  if (!item) return <Screen back><Empty title="This case was not found" /></Screen>;
  return (
    <Screen back title={item.code} footer={item.status === "closed" ? undefined : (
      <>
        <Input placeholder="Write a reply" value={text} onChangeText={setText} />
        <Button label="Send" disabled={!text.trim()} onPress={() => {
          dispatch({ type: "replyCase", caseId: item.id, author: student.name, role: "student", text: text.trim() });
          setText("");
        }} />
      </>
    )}>
      <View style={{ gap: 6 }}>
        <Txt size={20} weight="bold">{item.subject}</Txt>
        <Status label={caseStatus[item.status]} />
        <Txt size={13} muted>First response within {priority[item.priority].response}</Txt>
      </View>
      {item.messages.filter((m) => !m.internal).map((m) => {
        const mine = m.role === "student";
        return (
          <View key={m.id} style={{ alignItems: mine ? "flex-end" : "flex-start", gap: 4 }}>
            <View style={{ maxWidth: "85%", padding: 14, borderRadius: radius.inner, backgroundColor: mine ? colors.primary : colors.surface }}>
              <Txt color={mine ? colors.onPrimary : colors.text}>{m.text}</Txt>
            </View>
            <Txt size={12} muted>{m.author}, {dateTime(m.at)}</Txt>
          </View>
        );
      })}
    </Screen>
  );
}
