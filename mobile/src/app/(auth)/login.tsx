import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { demo } from "@shared/data";
import { Button, Input, Logo, Screen, Txt } from "@/components/ui";
import { isEmail } from "@/lib/validate";


export default function Login() {
  const [email, setEmail] = useState(demo.studentEmail);
  const submit = () => isEmail(email) && router.push({ pathname: "/verify", params: { email: email.trim() } });
  return (
    <Screen>
      <View style={{ paddingTop: 48, gap: 40 }}>
        <Logo />
        <Txt size={32} weight="bold">Welcome back</Txt>
        <View style={{ gap: 16 }}>
          <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" onSubmitEditing={submit} />
          <Button label="Send code" onPress={submit} disabled={!isEmail(email)} />
          <Button label="Create an account" variant="ghost" onPress={() => router.push("/register")} />
        </View>
      </View>
    </Screen>
  );
}
