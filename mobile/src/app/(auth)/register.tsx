import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { Button, Input, Screen, Txt } from "@/components/ui";
import { isEmail } from "@/lib/validate";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const ready = name.trim().length > 1 && isEmail(email);
  const submit = () => ready && router.push({ pathname: "/verify", params: { email: email.trim(), name: name.trim() } });
  return (
    <Screen back>
      <View style={{ paddingTop: 16, gap: 32 }}>
        <Txt size={32} weight="bold">Create your account</Txt>
        <View style={{ gap: 16 }}>
          <Input label="Your name" value={name} onChangeText={setName} autoComplete="name" placeholder="Ada Obi" />
          <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" placeholder="you@example.com" onSubmitEditing={submit} />
          <Button label="Send code" onPress={submit} disabled={!ready} />
        </View>
      </View>
    </Screen>
  );
}
