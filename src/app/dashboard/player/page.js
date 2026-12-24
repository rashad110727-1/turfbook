"use client";
import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { api } from "@/lib/api";

function PlayerDashboardContent() {
  const [stats, setStats] = useState({ totalBookings: 0, paidBookings: 0, totalSpent: 0 });
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [sRes, bRes] = await Promise.all([api.get("/stats/player"), api.get("/bookings/my")]);
      setStats(sRes.data);
      setBookings(bRes.data.items);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const payNow = async (bookingId) => {
    try {
      const { data } = await api.post("/payments/init", { bookingId });
      window.location.href = data.url;
    } catch (err) {
      alert(err.response?.data?.message || "Payment init failed.");
    }
  };

  const cancelBooking = async (bookingId) => {
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status: "Cancelled" });
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Could not cancel booking.");
    }
  };

  const deleteBooking = async (bookingId) => {
    try {
      await api.delete(`/bookings/${bookingId}`);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Could not delete booking.");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold">Player Dashboard</h1>
      {error && <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-xs text-slate-500">Total Bookings</p>
          <p className="mt-1 text-3xl font-extrabold">{stats.totalBookings}</p>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-xs text-slate-500">Paid Bookings</p>
          <p className="mt-1 text-3xl font-extrabold text-emerald-700">{stats.paidBookings}</p>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-xs text-slate-500">Total Spent</p>
          <p className="mt-1 text-3xl font-extrabold">৳{stats.totalSpent}</p>
        </div>
      </div>

      <h2 className="mt-8 text-lg font-bold">My Bookings & Payment History</h2>
      {loading ? (
        <p className="mt-4 text-sm text-slate-500">Loading bookings...</p>
      ) : bookings.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed bg-white p-6 text-center text-sm text-slate-500">
          No bookings yet. Explore turfs to book your first match!
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-xl border bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="p-3">Turf</th>
                <th className="p-3">Date & Slot</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Status</th>
                <th className="p-3">Payment</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td className="p-3 font-medium">{b.turf?.name || "Deleted Turf"}</td>
                  <td className="p-3">{b.date} · {b.slot}</td>
                  <td className="p-3">৳{b.amount}</td>
                  <td className="p-3"><span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold">{b.status}</span></td>
                  <td className="p-3">{b.paymentStatus}</td>
                  <td className="p-3">
                    {b.status === "Pending" && (
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => payNow(b._id)} className="rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white">Pay</button>
                        <button onClick={() => cancelBooking(b._id)} className="rounded bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">Cancel</button>
                        <button onClick={() => deleteBooking(b._id)} className="rounded bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700">Delete</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function PlayerDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["player", "admin"]}>
      <PlayerDashboardContent />
    </ProtectedRoute>
  );
}
