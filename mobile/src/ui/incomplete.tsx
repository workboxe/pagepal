import { router } from "expo-router";
import { Box, Press, T } from "./base";
import { Header, Screen } from "./screen";

// Shown when an order step is opened without the choices it depends on.
export function Incomplete({ title, subtitle, body }: { title: string; subtitle?: string; body: string }) {
  return (
    <Screen header={<Header title={title} subtitle={subtitle} fallback="/print/documents" />}>
      <T c="py-16 text-center text-xs text-muted-foreground">{body}</T>
      <Box c="items-center">
        <Press c="rounded-2xl bg-primary px-5 py-2.5" onPress={() => router.replace("/print/documents")}>
          <T c="text-xs font-semibold text-primary-foreground">Start a new order</T>
        </Press>
      </Box>
    </Screen>
  );
}
