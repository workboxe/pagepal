import { router, useLocalSearchParams } from "expo-router";
import { Lock, TriangleAlert } from "lucide-react-native";
import { useState } from "react";
import { AuthLayout, FormError, LinkText, PasswordField, Submit } from "@/ui/auth";
import { T } from "@/ui/base";

export default function ResetPassword() {
  const { token } = useLocalSearchParams<{ token?: string }>();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  if (!token) {
    return (
      <AuthLayout icon={TriangleAlert} title="Invalid reset link" subtitle="This password reset link is missing or invalid"
        footer={<LinkText label="Request a new link" onPress={() => router.replace("/forgot-password")} />}>
        <T c="text-center text-sm text-muted-foreground">
          The link you used appears to be incomplete. Please request a new password reset email.
        </T>
      </AuthLayout>
    );
  }

  const reset = () => {
    if (password.length < 8) return setError("Password must be at least 8 characters");
    if (password !== confirm) return setError("Passwords do not match");
    router.replace("/login");
  };

  return (
    <AuthLayout icon={Lock} title="New password" subtitle="Enter your new password below">
      <FormError message={error} />
      <PasswordField label="New password" autoComplete="new-password" value={password} onChangeText={setPassword} />
      <PasswordField label="Confirm password" autoComplete="new-password" value={confirm} onChangeText={setConfirm} onSubmitEditing={reset} />
      <Submit label="Reset password" onPress={reset} />
    </AuthLayout>
  );
}
