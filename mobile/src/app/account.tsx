import { router } from "expo-router";
import { useState } from "react";
import { school } from "@shared/data";
import { Button, Card, Detail, Input, Screen, useToast } from "@/components/ui";
import { useStore, useStudent } from "@/store";

export default function Account() {
  const { state, dispatch } = useStore();
  const { student } = useStudent();
  const toast = useToast();
  const [form, setForm] = useState({ name: student.name, username: student.username, matric: student.matric, phone: student.phone });
  const username = form.username.toLowerCase().replace(/[^a-z0-9]/g, "");
  const taken = state.students.some((s) => s.id !== student.id && s.username === username);
  const valid = form.name.trim().length > 1 && username.length > 2 && !taken;
  return (
    <Screen back title="Account details" footer={
      <Button label={taken ? "That username is taken" : "Save"} disabled={!valid} onPress={() => {
        dispatch({ type: "updateStudent", id: student.id, patch: { ...form, name: form.name.trim(), username } });
        toast("Saved");
        router.back();
      }} />
    }>
      <Input label="Name" value={form.name} onChangeText={(name) => setForm({ ...form, name })} />
      <Input label="Username, used at pickup" autoCapitalize="none" value={form.username} onChangeText={(v) => setForm({ ...form, username: v })} />
      <Input label="Matric number" value={form.matric} onChangeText={(matric) => setForm({ ...form, matric })} />
      <Input label="Phone" keyboardType="phone-pad" value={form.phone} onChangeText={(phone) => setForm({ ...form, phone })} />
      <Card><Detail label="Email" value={student.email} /><Detail label="School" value={school.short} /></Card>
    </Screen>
  );
}
