import { router } from "expo-router";
import { CircleAlert, ShieldCheck, Wallet } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { app } from "@/data/app";
import { money, plural } from "@/data/format";
import { checkout, uid } from "@/data/rules";
import { useAccount } from "@/data/store";
import { Box, Icon, T } from "@/ui/base";
import { Button, Card, Line, PriceBreakdown, Steps, TextLink } from "@/ui/kit";
import { Incomplete } from "@/ui/incomplete";
import { Header, Screen } from "@/ui/screen";

export default function Payment() {
  const { state, wallet, available, dispatch } = useAccount();
  const [paying, setPaying] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const ready = checkout(state);
  if ("error" in ready) {
    return <Incomplete title="Payment" body="This order is no longer available. Start a new one from your documents." />;
  }
  const { quote, shop, short } = ready;

  const pay = () => {
    setPaying(true);
    timer.current = setTimeout(() => {
      const orderId = uid("ord");
      dispatch({ type: "pay", orderId, at: Date.now() });
      router.dismissTo("/");
      router.push(`/print/result?orderId=${orderId}`);
    }, 900);
  };

  return (
    <Screen
      header={<Header title="Payment" subtitle={`Paying ${shop.name}`} fallback="/print/review" />}
      footer={
        <>
          <Button icon={ShieldCheck} label={paying ? "Confirming payment…" : `Pay ${money(quote.total)}`} busy={paying} disabled={short > 0}
            c="bg-orange-500 shadow-[0px_10px_15px_-3px_rgba(249,115,22,0.25)]" text="text-white" onPress={pay} />
          <T c="mt-2 text-center text-[10px] leading-relaxed text-slate-400">
            Funds are reserved now and only released to the shop when it accepts your order.
          </T>
        </>
      }>
      <Box c="mt-4"><Steps current={3} /></Box>
      <Box c="mt-5 rounded-2xl bg-primary p-5">
        <T c="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70">Total payable</T>
        <T c="mt-1 text-[30px] font-extrabold text-white">{money(quote.total)}</T>
        <T c="mt-2 text-[11.5px] text-white/70">
          {plural(quote.printedPages, "page")} · {plural(quote.copies, "copy", "copies")} · {shop.name}
        </T>
      </Box>
      <Card>
        <Box c="flex items-center justify-between">
          <Box c="flex items-center gap-2">
            <Icon as={Wallet} c="h-4 w-4 text-primary" />
            <T c="text-[12.5px] font-semibold">{app.name} Wallet</T>
          </Box>
          <Box c="rounded-full bg-primary/10 px-2 py-0.5"><T c="text-[10px] font-bold text-primary">Selected</T></Box>
        </Box>
        <Box c="mt-3 gap-1.5">
          <Line label="Available balance" value={money(available)} c="text-[12px]" />
          {wallet.reserved > 0 && <Line label="Reserved for open orders" value={money(wallet.reserved)} c="text-[12px]" />}
        </Box>
        {short > 0 && (
          <Box c="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5">
            <Icon as={CircleAlert} c="mt-0.5 h-3.5 w-3.5 text-amber-600" />
            <Box c="flex-1 items-start gap-0.5">
              <T c="text-[11.5px] font-semibold text-amber-800">You need {money(short)} more</T>
              <TextLink label="Go to wallet" onPress={() => router.push("/wallet")} />
            </Box>
          </Box>
        )}
      </Card>
      <Card><PriceBreakdown quote={quote} compact /></Card>
    </Screen>
  );
}
