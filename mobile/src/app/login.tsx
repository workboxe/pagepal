import { router } from "expo-router";
import { LogIn, Mail } from "lucide-react-native";
import { useState } from "react";
import { app } from "@/data/app";
import { useStore } from "@/data/store";
import { isEmail } from "@/data/validate";
import { AuthLayout, Field, FormError, GoogleButton, LinkText, OrDivider, PasswordField, Submit } from "@/ui/auth";
import { T } from "@/ui/base";

export default function Login() {
  const { dispatch } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    if (!isEmail(email)) return setError("Enter a valid email address");
    if (!password) return setError("Enter your password");
    dispatch({ type: "signIn", email });
  };

  return (
    <AuthLayout icon={LogIn} title="Welcome back" subtitle="Log in to your account"
      footer={
        <T c="text-center text-sm text-muted-foreground">
          Don't have an account? <LinkText label="Create one" onPress={() => router.push("/register")} />
        </T>
      }>
      <GoogleButton onPress={() => dispatch({ type: "signIn", email: app.studentEmail })} />
      <OrDivider />
      <FormError message={error} />
      <Field label="Email" icon={Mail} placeholder="you@example.com" keyboardType="email-address" autoComplete="email"
        value={email} onChangeText={setEmail} />
      <PasswordField label="Password" autoComplete="current-password" value={password} onChangeText={setPassword} onSubmitEditing={submit}
        right={<LinkText label="Forgot password?" c="text-xs" onPress={() => router.push("/forgot-password")} />} />
      <Submit label="Log in" onPress={submit} />
    </AuthLayout>
  );
}
