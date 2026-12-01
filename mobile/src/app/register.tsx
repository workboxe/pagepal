import { router } from "expo-router";
import { Mail, UserPlus } from "lucide-react-native";
import { useState } from "react";
import { app } from "@/data/app";
import { useStore } from "@/data/store";
import { isEmail } from "@/data/validate";
import { AuthLayout, CodeInput, Field, FormError, GoogleButton, LinkText, OrDivider, PasswordField, Submit } from "@/ui/auth";
import { Box, T } from "@/ui/base";
import { useToast } from "@/ui/toast";

export default function Register() {
  const { dispatch } = useStore();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const create = () => {
    if (!isEmail(email)) return setError("Enter a valid email address");
    if (password.length < 8) return setError("Password must be at least 8 characters");
    if (password !== confirm) return setError("Passwords do not match");
    setError("");
    setSent(true);
  };
  const verify = () => {
    if (code.length === 6) dispatch({ type: "signIn", email });
  };

  return (
    <AuthLayout icon={UserPlus} title="Create your account" subtitle="Sign up to get started"
      footer={sent ? undefined : (
        <T c="text-center text-sm text-muted-foreground">
          Already have an account? <LinkText label="Log in" onPress={() => router.replace("/login")} />
        </T>
      )}>
      {sent ? (
        <>
          <T c="mb-4 text-sm text-muted-foreground">
            We sent a 6-digit code to <T c="text-sm font-medium">{email.trim()}</T>.
          </T>
          <Box c="mb-6"><CodeInput value={code} onChange={setCode} /></Box>
          <Submit label="Verify" disabled={code.length < 6} onPress={verify} />
          <T c="mt-4 text-center text-sm text-muted-foreground">
            Didn't receive the code? <LinkText label="Resend" onPress={() => toast("Code sent. Check your email for the new code.")} />
          </T>
        </>
      ) : (
        <>
          <GoogleButton onPress={() => dispatch({ type: "signIn", email: app.studentEmail })} />
          <OrDivider />
          <FormError message={error} />
          <Field label="Email" icon={Mail} placeholder="you@example.com" keyboardType="email-address" autoComplete="email"
            value={email} onChangeText={setEmail} />
          <PasswordField label="Password" autoComplete="new-password" value={password} onChangeText={setPassword} />
          <PasswordField label="Confirm password" autoComplete="new-password" value={confirm} onChangeText={setConfirm} onSubmitEditing={create} />
          <Submit label="Create account" onPress={create} />
        </>
      )}
    </AuthLayout>
  );
}
