"use client";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

function SuccessContent() {
  const params = useSearchParams();
  const tranId = params.get("tran_id");
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <div className="rounded-2xl border border-emerald-200 bg-white p-8 shadow-sm">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
        <h1 className="mt-4 text-2xl font-bold text-emerald-800">Payment Verified!</h1>
        <p className="mt-2 text-sm text-slate-600">
          Your booking payment has been verified with SSLCommerz and saved to the database.
        </p>
        {tranId && <p className="mt-3 rounded-lg bg-slate-100 p-2 text-xs font-mono">Tran ID: {tranId}</p>}
        <Link href="/dashboard/player" className="mt-6 inline-block rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white">
          Go to My Bookings
        </Link>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return <Suspense fallback={<div className="p-10 text-center">Loading...</div>}><SuccessContent /></Suspense>;
}
