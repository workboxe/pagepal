import { router } from "expo-router";
import { brand } from "@shared/data";
import { ago } from "@shared/format";
import { caseStatus } from "@shared/labels";
import { Empty } from "@/components/blocks";
import { Button, Card, Row, Screen, Status, Txt } from "@/components/ui";
import { useStore, useStudent } from "@/store";

export default function Support() {
  const { state } = useStore();
  const { student } = useStudent();
  const cases = state.cases.filter((c) => c.requesterId === student.id);
  return (
    <Screen back title="Support" center={!cases.length} footer={<Button label="New case" onPress={() => router.push("/support/new")} />}>
      {cases.map((c) => (
        <Card key={c.id} onPress={() => router.push(`/support/${c.id}`)}>
          <Row style={{ justifyContent: "space-between" }}><Status label={caseStatus[c.status]} /><Txt size={13} muted>{ago(c.createdAt)}</Txt></Row>
          <Txt weight="semibold">{c.subject}</Txt>
          <Txt size={13} muted>{c.code}, {c.category}</Txt>
        </Card>
      ))}
      {!cases.length && <Empty title="No support cases" />}
      <Txt size={13} muted center>{brand.supportEmail}, {brand.supportHours}</Txt>
    </Screen>
  );
}
