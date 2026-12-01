import { router } from "expo-router";
import { ArrowLeft, Mail } from "lucide-react-native";
import { useState } from "react";
import { isEmail } from "@/data/validate";
import { AuthLayout, Field, FormError, Submit } from "@/ui/auth";
import { Icon, Press, T } from "@/ui/base";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const send = () => {
    if (!isEmail(email)) return setError("Enter a valid email address");
    setError("");
    setSent(true);
  };

  return (
    <AuthLayout icon={Mail} title="Reset password" subtitle="We'll send you a link to reset it"
      footer={
        <Press accessibilityRole="link" c="flex items-center gap-1.5" onPress={() => router.replace("/login")}>
          <Icon as={ArrowLeft} c="h-3.5 w-3.5 text-primary" />
          <T c="text-sm font-medium text-primary">Back to log in</T>
        </Press>
      }>
      {sent ? (
        <T c="text-center text-sm text-muted-foreground">
          If an account exists with that email, you'll receive a password reset link shortly.
        </T>
      ) : (
        <>
          <FormError message={error} />
          <Field label="Email address" icon={Mail} placeholder="you@example.com" keyboardType="email-address" autoComplete="email"
            value={email} onChangeText={setEmail} onSubmitEditing={send} />
          <Submit label="Send reset link" onPress={send} />
        </>
      )}
    </AuthLayout>
  );
}
