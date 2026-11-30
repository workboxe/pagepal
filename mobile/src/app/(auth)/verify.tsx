import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { demo } from "@shared/data";
import { AuthHeading } from "@/components/auth";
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
    <Screen back center>
      <AuthHeading title="Enter your code" detail={`Sent to ${email}. The demo code is filled in.`} />
      <Input accessibilityLabel="One time code" value={code} onChangeText={(v) => { setCode(v.replace(/\D/g, "")); setError(""); }} keyboardType="number-pad"
        maxLength={6} textContentType="oneTimeCode" style={{ textAlign: "center", fontSize: 24, letterSpacing: 8, minHeight: 64 }} />
      {!!error && <Txt size={14} center color={colors.danger}>{error}</Txt>}
      <Button label="Verify and continue" onPress={verify} disabled={code.length !== 6} />
      <Button label="Resend code" variant="ghost" onPress={() => { setCode(demo.otp); toast("A new code is on its way"); }} />
    </Screen>
  );
}
