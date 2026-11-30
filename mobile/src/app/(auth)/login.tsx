import { router } from "expo-router";
import { useState } from "react";
import { brand, demo } from "@shared/data";
import { AuthHeading } from "@/components/auth";
import { Button, Input, Screen } from "@/components/ui";
import { isEmail } from "@/lib/validate";

export default function Login() {
  const [email, setEmail] = useState(demo.studentEmail);
  const submit = () => isEmail(email) && router.push({ pathname: "/verify", params: { email: email.trim() } });
  return (
    <Screen center>
      <AuthHeading title="Welcome back" detail={`Sign in to ${brand.name}`} />
      <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" onSubmitEditing={submit} />
      <Button label="Send code" onPress={submit} disabled={!isEmail(email)} />
      <Button label="Create an account" variant="ghost" onPress={() => router.push("/register")} />
    </Screen>
  );
}
