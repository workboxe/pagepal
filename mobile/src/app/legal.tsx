import { app } from "@/data/app";
import { Box, T } from "@/ui/base";
import { Card } from "@/ui/kit";
import { Header, Screen } from "@/ui/screen";

const sections = [
  [`What ${app.name} does`, `${app.name} connects students with independent print shops. The shop sets its own prices, accepts or declines orders, and prints your documents. ${app.name} handles the order, the payment record and the status updates.`],
  ["Payments and refunds", `Orders are paid from your ${app.name} wallet. Paying reserves the amount; it is only released to the shop when the shop accepts. If the shop declines, or you cancel before acceptance, the reserved amount returns to your wallet. Wallet balances cannot currently be withdrawn.`],
  ["Your documents", "Documents you upload or scan are stored privately. They are readable by you and by the shop on the order you placed. Access links are time-limited. Delete a document from your library at any time and it is removed from your account."],
  ["Orders and acceptance", `Orders can be submitted at any time, but shops accept orders only inside their opening hours and never after 6:00 PM daily. Orders submitted outside that window stay queued without expiring, and are reviewed in the next window. ${app.name} does not switch your order to another shop without your choice.`],
  ["Sponsored listings", `Opportunities marked Sponsored are paid placements by student-focused organisations. ${app.name} does not process applications and is not responsible for the terms of any scholarship, internship or event.`],
  ["Data we keep", "We keep your account details, order history and wallet ledger so you can track orders and resolve disputes. We do not sell your personal data."],
];

export default function Legal() {
  return (
    <Screen header={<Header title="Terms and privacy" subtitle="Plain-language summary" fallback="/settings" />}>
      <Box c="mt-1">
        {sections.map(([title, body]) => (
          <Card key={title}>
            <T c="text-[12.5px] font-bold">{title}</T>
            <T c="mt-1.5 text-[11.5px] leading-relaxed text-slate-500">{body}</T>
          </Card>
        ))}
        <T c="mt-3 text-center text-[10px] text-slate-400">{app.name} prototype · Terms may change before public launch.</T>
      </Box>
    </Screen>
  );
}
