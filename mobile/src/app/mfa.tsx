// Two step sign in, opened from Settings.
import * as Clipboard from "expo-clipboard";
import { Copy, Mail, MessageSquare, ShieldCheck, Smartphone } from "lucide-react-native";
import { useEffect, useState } from "react";
import { app } from "@/data/app";
import { useAccount } from "@/data/store";
import type { MfaMethod } from "@/data/types";
import { AuthLayout, CodeInput, Field, FormError, GoogleButton, PasswordField, Submit } from "@/ui/auth";
import { Box, Icon, Press, T } from "@/ui/base";
import { goBack } from "@/ui/screen";
import { font } from "@/ui/theme";
import { useToast } from "@/ui/toast";

const methods = [
  { id: "totp", name: "Authenticator app", icon: Smartphone, description: "Use an app like Google Authenticator or Duo to generate secure sign-in codes." },
  { id: "sms", name: "Text messages", icon: MessageSquare, description: "Get sign-in codes sent to your phone by text message." },
] as const;

const wait = 30;
type Step = { name: "list" } | { name: "setup" | "disable"; method: MfaMethod };

const newKey = () => {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const key = Array.from({ length: 32 }, () => letters[Math.floor(Math.random() * 32)]).join("");
  return key.replace(/(.{4})(?=.)/g, "$1 ");
};

function Choice({ label, onPress, filled, disabled, c = "" }: { label: string; onPress: () => void; filled?: boolean; disabled?: boolean; c?: string }) {
  return (
    <Press onPress={onPress} disabled={disabled} style={disabled ? { opacity: 0.5 } : undefined}
      c={`flex h-11 items-center justify-center rounded-md px-3 ${filled ? "bg-primary" : "border border-border bg-white shadow-sm"} ${c}`}>
      <T c={`text-sm font-medium ${filled ? "text-primary-foreground" : ""}`}>{label}</T>
    </Press>
  );
}

const Heading = ({ children }: { children: string }) => <T c="text-center text-lg font-semibold">{children}</T>;
const Note = ({ children }: { children: string }) => <T c="text-center text-sm text-muted-foreground">{children}</T>;

function useCooldown() {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (left <= 0) return;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);
  return [left, setLeft] as const;
}

function Resend({ left, onPress }: { left: number; onPress: () => void }) {
  return (
    <Press disabled={left > 0} onPress={onPress} c="self-center">
      <T c={`text-sm font-medium ${left > 0 ? "text-muted-foreground" : "text-primary"}`}>{left > 0 ? `Resend code in ${left}s` : "Resend code"}</T>
    </Press>
  );
}

function Setup({ method, onDone, onBack }: { method: MfaMethod; onDone: () => void; onBack: () => void }) {
  const toast = useToast();
  const [secret] = useState(newKey);
  const [entering, setEntering] = useState(false);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [left, setLeft] = useCooldown();

  if (!entering) {
    return (
      <Box c="gap-4">
        {method === "totp" ? (
          <>
            <Heading>Set up your authenticator app</Heading>
            <Box c="gap-1">
              {["Copy the key below.", "In your authenticator app, add an account and paste the key.", "Come back here and enter the code the app shows."].map((step, i) => (
                <Box key={step} c="flex gap-2">
                  <T c="text-sm text-muted-foreground">{i + 1}.</T>
                  <T c="flex-1 text-sm text-muted-foreground">{step}</T>
                </Box>
              ))}
            </Box>
            <Box c="rounded-lg border border-border px-3 py-3">
              <T selectable c="text-center text-sm tracking-wider" style={{ fontFamily: font.mono }}>{secret}</T>
            </Box>
            <Press c="flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-white"
              onPress={() => Clipboard.setStringAsync(secret.replace(/ /g, "")).then(() => toast("Copied"))}>
              <Icon as={Copy} c="h-4 w-4" />
              <T c="text-sm font-medium">Copy</T>
            </Press>
          </>
        ) : (
          <>
            <Heading>Enter your phone number</Heading>
            <Note>A verification code will be sent to this number to confirm it's yours.</Note>
            <Field label="Phone number" icon={Smartphone} placeholder="+234 801 234 5678" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
          </>
        )}
        <Box c="flex gap-3 pt-2">
          <Choice c="flex-1" label="Cancel" onPress={onBack} />
          <Choice c="flex-1" filled label={method === "totp" ? "Continue" : "Send Code"}
            disabled={method === "sms" && phone.replace(/\D/g, "").length < 7}
            onPress={() => { setEntering(true); setLeft(wait); }} />
        </Box>
      </Box>
    );
  }

  return (
    <Box c="gap-4">
      <Heading>{method === "totp" ? "Enter a code from your authenticator app" : "Verify your phone number"}</Heading>
      {method === "sms" && <Note>{`A 6-digit code sent to ${phone.trim()}`}</Note>}
      <CodeInput value={code} onChange={setCode} />
      {method === "totp"
        ? <T c="text-center text-xs text-muted-foreground">Codes refresh every 30 seconds.</T>
        : <Resend left={left} onPress={() => { setLeft(wait); toast("Code sent"); }} />}
      <Box c="flex gap-3 pt-2">
        <Choice c="flex-1" label="Back" onPress={() => { setEntering(false); setCode(""); }} />
        <Choice c="flex-1" filled label="Verify" disabled={code.length < 6} onPress={onDone} />
      </Box>
    </Box>
  );
}

function Disable({ method, onDone, onBack }: { method: MfaMethod; onDone: () => void; onBack: () => void }) {
  const toast = useToast();
  const [sent, setSent] = useState(method === "totp");
  const [code, setCode] = useState("");
  const [left, setLeft] = useCooldown();
  const send = () => {
    setSent(true);
    setLeft(wait);
    toast("Code sent");
  };
  return (
    <Box c="gap-4">
      <Heading>{method === "totp" ? "Enter a code from your authenticator app" : "Verify with a code sent to your phone"}</Heading>
      {sent ? (
        <>
          <CodeInput value={code} onChange={setCode} />
          {method === "sms" && <Resend left={left} onPress={send} />}
        </>
      ) : (
        <Choice filled label="Send Code" onPress={send} />
      )}
      <Box c="flex gap-3 pt-2">
        <Choice c="flex-1" label="Cancel" onPress={onBack} />
        <Choice c="flex-1" filled label="Verify & Disable" disabled={!sent || code.length < 6} onPress={onDone} />
      </Box>
    </Box>
  );
}

export default function Mfa() {
  const { user, dispatch } = useAccount();
  const [confirmed, setConfirmed] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [step, setStep] = useState<Step>({ name: "list" });

  if (!user) return null;

  if (!confirmed) {
    const proceed = () => {
      if (email.trim().toLowerCase() !== user.email) return setError("Use the email you are signed in with");
      if (!password) return setError("Enter your password");
      setConfirmed(true);
    };
    return (
      <AuthLayout icon={ShieldCheck} title={`Welcome to ${app.name}`} subtitle="Sign in to continue"
        footer={<T c="text-sm text-muted-foreground" accessibilityRole="link" onPress={() => goBack("/settings")}>Back to settings</T>}>
        <Box c="mb-4"><GoogleButton onPress={() => setConfirmed(true)} /></Box>
        <FormError message={error} />
        <Field label="Email" icon={Mail} placeholder="you@example.com" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <PasswordField label="Password" value={password} onChangeText={setPassword} onSubmitEditing={proceed} />
        <Submit label="Continue" onPress={proceed} />
      </AuthLayout>
    );
  }

  const finish = (method: MfaMethod, on: boolean) => {
    dispatch({ type: "setMfa", method, on });
    setStep({ name: "list" });
  };

  return (
    <AuthLayout icon={ShieldCheck} title="Two-factor authentication"
      subtitle="Add an extra layer of protection when signing in. You'll be asked for a code each time you sign in.">
      {step.name === "setup" && <Setup method={step.method} onBack={() => setStep({ name: "list" })} onDone={() => finish(step.method, true)} />}
      {step.name === "disable" && <Disable method={step.method} onBack={() => setStep({ name: "list" })} onDone={() => finish(step.method, false)} />}
      {step.name === "list" && (
        <Box c="gap-4">
          {methods.map((method) => {
            const on = user.mfa.includes(method.id);
            return (
              <Box key={method.id} c="rounded-lg border border-border p-4">
                <Box c="flex items-center gap-3">
                  <Icon as={method.icon} c="h-5 w-5 text-muted-foreground" />
                  <Box c="flex-1">
                    <T c="text-base font-medium">{method.name}</T>
                    <T c="text-sm text-muted-foreground">{on ? "Enabled" : method.description}</T>
                  </Box>
                </Box>
                <Box c="mt-3 flex justify-end gap-2">
                  <Choice label={on ? "Replace" : "Enable"} onPress={() => setStep({ name: "setup", method: method.id })} />
                  {on && <Choice label="Disable" onPress={() => setStep({ name: "disable", method: method.id })} />}
                </Box>
              </Box>
            );
          })}
          <Press c="flex h-12 items-center justify-center rounded-md bg-primary" onPress={() => goBack("/settings")}>
            <T c="text-sm font-medium text-primary-foreground">Done</T>
          </Press>
        </Box>
      )}
    </AuthLayout>
  );
}
