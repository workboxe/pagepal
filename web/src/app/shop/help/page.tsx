import Link from "next/link";
import { brand } from "@shared/data";

const topics = [
  ["How an order moves", "A paid order arrives in New orders and waits until you accept or reject it. When you accept, give the time it will be ready. Then start printing and mark it ready."],
  ["Handing over prints", "Open Pickup and enter the username, order number or pickup code. The collect button only works for a verified match."],
  ["If you cannot print", "Reject the order with a reason. The reserved money returns to the student, who chooses another shop."],
  ["Earnings and withdrawals", "Printing charges become available once an order is collected. Withdraw them to your saved bank account."],
  ["Verification", "New shops are reviewed before they can receive orders."],
];

export default function Help() {
  return (
    <div className="max-w-2xl space-y-8">
      <h1 className="text-2xl font-semibold tracking-tight">Help</h1>
      <div className="space-y-3">
        {topics.map(([title, body]) => (
          <details key={title} className="collapse collapse-arrow surface">
            <summary className="collapse-title font-semibold">{title}</summary>
            <div className="collapse-content text-muted">{body}</div>
          </details>
        ))}
      </div>
      <div className="surface space-y-3 p-6">
        <p className="font-semibold">Talk to us</p>
        <p className="text-sm text-muted">{brand.supportEmail}, {brand.supportPhone}. {brand.supportHours}.</p>
        <Link href="/shop/support" className="btn btn-primary">Open a support case</Link>
      </div>
    </div>
  );
}
