import Link from "next/link";
import { XCircle } from "lucide-react";

export default function PaymentFailPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <div className="rounded-2xl border border-red-200 bg-white p-8 shadow-sm">
        <XCircle className="mx-auto h-14 w-14 text-red-600" />
        <h1 className="mt-4 text-2xl font-bold text-red-700">Payment Failed</h1>
        <p className="mt-2 text-sm text-slate-600">You can retry paying for your Pending booking from your dashboard.</p>
        <Link href="/dashboard/player" className="mt-6 inline-block rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
