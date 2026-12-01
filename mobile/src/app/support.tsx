import { router } from "expo-router";
import { ChevronDown, FileText, LifeBuoy, ReceiptText, Wallet } from "lucide-react-native";
import { useState } from "react";
import { app } from "@/data/app";
import { Box, Icon, Press, T } from "@/ui/base";
import { Card } from "@/ui/kit";
import { Header, Screen } from "@/ui/screen";

const shortcuts = [
  { to: "/orders", icon: ReceiptText, label: "My orders" },
  { to: "/wallet", icon: Wallet, label: "Wallet" },
  { to: "/documents", icon: FileText, label: "Documents" },
];

const questions = [
  ["How do I know my order was accepted?", "Paying reserves your funds but does not mean the shop has accepted. Open the order to see its live status. You get a notification the moment the shop accepts, with a pickup code."],
  ["What if the shop is closed when I order?", "You can submit at any time. Orders placed outside a shop's acceptance window stay queued with your payment reserved, and they do not expire overnight. Acceptance never runs after 6:00 PM."],
  ["Can I cancel an order?", "You can cancel while the order is still queued or awaiting acceptance. The reserved amount is released back to your wallet immediately. Once a shop starts printing, contact the shop through the order screen."],
  ["How do refunds work?", `If a shop cannot fulfil your order, the reserved amount is returned to your wallet and recorded in your ledger as a refund. Refunds go to your ${app.name} wallet, not to a bank account.`],
  ["Why is my page count different from what I expected?", "Page counts are read from the file when you upload it. If a PDF uses compressed page objects the count can be wrong, so you can adjust the pages on the document step before continuing."],
  ["Who can see my documents?", "Documents are stored privately. Only you and the shop on your order can open the file, and links to it expire."],
];

export default function Support() {
  const [open, setOpen] = useState("");
  return (
    <Screen header={<Header title="Help and support" subtitle="Answers and shortcuts" fallback="/profile" />}>
      <Box c="mt-4 flex gap-2">
        {shortcuts.map((item) => (
          <Press key={item.to} c="flex flex-1 flex-col items-center gap-1.5 rounded-2xl border border-border bg-white py-3.5" onPress={() => router.push(item.to)}>
            <Icon as={item.icon} c="h-4 w-4 text-primary" />
            <T c="text-[10.5px] font-semibold text-slate-600">{item.label}</T>
          </Press>
        ))}
      </Box>
      <Box c="mt-5">
        <T c="mb-2 text-[12px] font-bold uppercase tracking-wide text-slate-400">Common questions</T>
        <Card c="px-4">
          {questions.map(([question, answer], i) => (
            <Box key={question} c={i ? "border-t border-border" : ""}>
              <Press accessibilityState={{ expanded: open === question }} c="flex items-center justify-between gap-3 py-3.5"
                onPress={() => setOpen(open === question ? "" : question)}>
                <T c="flex-1 text-[12.5px] font-semibold text-slate-700">{question}</T>
                <Box style={open === question ? { transform: [{ rotate: "180deg" }] } : undefined}>
                  <Icon as={ChevronDown} c="h-4 w-4 text-muted-foreground" />
                </Box>
              </Press>
              {open === question && <T c="pb-3.5 text-[11.5px] leading-relaxed text-slate-500">{answer}</T>}
            </Box>
          ))}
        </Card>
      </Box>
      <Card c="mt-4 p-4">
        <Box c="flex items-center gap-2">
          <Icon as={LifeBuoy} c="h-4 w-4 text-primary" />
          <T c="text-[12.5px] font-bold">Still stuck?</T>
        </Box>
        <T c="mt-1.5 text-[11.5px] leading-relaxed text-slate-500">
          Open the order you need help with and tap “Get help with this order”. Your order reference and timeline are attached automatically, so support can see exactly what happened.
        </T>
        <Press c="mt-3 self-start rounded-xl bg-slate-900 px-4 py-2.5" onPress={() => router.navigate("/orders")}>
          <T c="text-[11.5px] font-semibold text-white">Go to my orders</T>
        </Press>
      </Card>
    </Screen>
  );
}
