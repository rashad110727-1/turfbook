import Link from "next/link";
import { AlertCircle } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <div className="rounded-2xl border border-amber-200 bg-white p-8 shadow-sm">
        <AlertCircle className="mx-auto h-14 w-14 text-amber-500" />
        <h1 className="mt-4 text-2xl font-bold text-amber-700">Payment Cancelled</h1>
        <p className="mt-2 text-sm text-slate-600">No money was charged. You can complete payment anytime from your dashboard.</p>
        <Link href="/dashboard/player" className="mt-6 inline-block rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
