import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { demo } from "@shared/data";
import { Button, Input, Screen, Txt, useToast } from "@/components/ui";
import { useStore } from "@/store";
import { useTheme } from "@/theme";

export default function Verify() {
  const { email, name } = useLocalSearchParams<{ email: string; name?: string }>();
  const { dispatch } = useStore();
  const { colors } = useTheme();
  const toast = useToast();
  const [code, setCode] = useState(demo.otp);
  const [error, setError] = useState("");

  const verify = () => {
    if (code !== demo.otp) return setError(`That code is not right. The demo code is ${demo.otp}.`);
    // Signing in moves the app to the home tabs.
    dispatch(name ? { type: "registerStudent", name, email } : { type: "signIn", role: "student", email });
  };

  return (
    <Screen back>
      <View style={{ paddingTop: 16, gap: 32 }}>
        <View style={{ gap: 10 }}>
          <Txt size={32} weight="bold">Enter your code</Txt>
          <Txt muted>Sent to {email}. The demo code is filled in for you.</Txt>
        </View>
        <View style={{ gap: 16 }}>
          <Input value={code} onChangeText={(v) => { setCode(v.replace(/\D/g, "")); setError(""); }} keyboardType="number-pad"
            maxLength={6} textContentType="oneTimeCode" style={{ textAlign: "center", fontSize: 26, letterSpacing: 10, minHeight: 64 }} />
          {!!error && <Txt size={14} color={colors.danger}>{error}</Txt>}
          <Button label="Verify and continue" onPress={verify} disabled={code.length !== 6} />
          <Button label="Resend code" variant="ghost" onPress={() => { setCode(demo.otp); toast("A new code is on its way"); }} />
        </View>
      </View>
    </Screen>
  );
}
