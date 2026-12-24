import Link from "next/link";
import { CalendarCheck, ShieldCheck, CreditCard } from "lucide-react";

export default function HomePage() {
  return (
    <div>
      <section className="bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 px-4 py-20 text-white">
        <div className="mx-auto max-w-5xl text-center">
          <p className="mb-3 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            Bangladesh's Modern Turf & Court Booking App
          </p>
          <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">
            Book Your Next Match Without Phone Calls or Double Bookings
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-emerald-100">
            Browse verified football, cricket, badminton, and basketball venues across Dhaka, Chattogram, Sylhet, Jashore, and Rajshahi. Pay securely online with SSLCommerz sandbox.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/turfs" className="rounded-xl bg-white px-6 py-3 font-bold text-emerald-800 shadow hover:bg-emerald-50">
              Browse Turfs
            </Link>
            <Link href="/register" className="rounded-xl border border-white/40 px-6 py-3 font-semibold text-white hover:bg-white/10">
              List Your Turf / Join Now
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-6 px-4 py-14 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <CalendarCheck className="mb-3 h-8 w-8 text-emerald-600" />
          <h3 className="font-bold">Zero Double Booking</h3>
          <p className="mt-1 text-sm text-slate-600">
            Server-enforced slot locking ensures two teams can never book the same turf, date, and time slot.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <CreditCard className="mb-3 h-8 w-8 text-emerald-600" />
          <h3 className="font-bold">Verified Online Payment</h3>
          <p className="mt-1 text-sm text-slate-600">
            Every SSLCommerz transaction is re-verified on our Express server before a booking becomes Paid.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <ShieldCheck className="mb-3 h-8 w-8 text-emerald-600" />
          <h3 className="font-bold">Role-Based Dashboards</h3>
          <p className="mt-1 text-sm text-slate-600">
            Dedicated portals for Players, Turf Owners, and Admins protected by JWT and role middleware.
          </p>
        </div>
      </section>
    </div>
  );
}
