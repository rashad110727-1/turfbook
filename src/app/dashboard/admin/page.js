"use client";
import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { api } from "@/lib/api";

function AdminDashboardContent() {
  const [stats, setStats] = useState({ totalUsers: 0, totalTurfs: 0, totalBookings: 0, paidBookings: 0, totalRevenue: 0 });
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);

  const loadAll = async () => {
    const [sRes, uRes, pRes] = await Promise.all([
      api.get("/stats/admin"),
      api.get("/admin/users"),
      api.get("/admin/payments"),
    ]);
    setStats(sRes.data);
    setUsers(uRes.data.items);
    setPayments(pRes.data.items);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const changeRole = async (id, role) => {
    await api.patch(`/admin/users/${id}/role`, { role });
    loadAll();
  };

  const toggleBlock = async (id) => {
    try {
      await api.patch(`/admin/users/${id}/block`);
      loadAll();
    } catch (err) {
      alert(err.response?.data?.message || "Cannot block user.");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border bg-white p-4 shadow-sm"><p className="text-xs text-slate-500">Users</p><p className="text-2xl font-extrabold">{stats.totalUsers}</p></div>
        <div className="rounded-xl border bg-white p-4 shadow-sm"><p className="text-xs text-slate-500">Turfs</p><p className="text-2xl font-extrabold">{stats.totalTurfs}</p></div>
        <div className="rounded-xl border bg-white p-4 shadow-sm"><p className="text-xs text-slate-500">Bookings</p><p className="text-2xl font-extrabold">{stats.totalBookings}</p></div>
        <div className="rounded-xl border bg-white p-4 shadow-sm"><p className="text-xs text-slate-500">Paid</p><p className="text-2xl font-extrabold text-emerald-700">{stats.paidBookings}</p></div>
        <div className="rounded-xl border bg-white p-4 shadow-sm"><p className="text-xs text-slate-500">Revenue</p><p className="text-2xl font-extrabold">৳{stats.totalRevenue}</p></div>
      </div>

      <h2 className="mt-8 text-lg font-bold">Manage Users</h2>
      <div className="mt-3 overflow-x-auto rounded-xl border bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Status</th><th className="p-3">Action</th></tr>
          </thead>
          <tbody className="divide-y">
            {users.map((u) => (
              <tr key={u._id}>
                <td className="p-3 font-medium">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">
                  <select value={u.role} onChange={(e) => changeRole(u._id, e.target.value)} className="rounded border px-2 py-1 text-xs">
                    <option value="player">player</option>
                    <option value="owner">owner</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td className="p-3">{u.isBlocked ? <span className="text-red-600 font-semibold">Blocked</span> : <span className="text-emerald-700 font-semibold">Active</span>}</td>
                <td className="p-3">
                  <button onClick={() => toggleBlock(u._id)} className="rounded bg-slate-100 px-3 py-1 text-xs font-semibold hover:bg-slate-200">
                    {u.isBlocked ? "Unblock" : "Block"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-8 text-lg font-bold">All Payments</h2>
      <div className="mt-3 overflow-x-auto rounded-xl border bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="p-3">Tran ID</th><th className="p-3">Player</th><th className="p-3">Turf</th><th className="p-3">Amount</th><th className="p-3">Payment</th><th className="p-3">Method</th></tr>
          </thead>
          <tbody className="divide-y">
            {payments.map((p) => (
              <tr key={p._id}>
                <td className="p-3 font-mono text-xs">{p.tranId}</td>
                <td className="p-3">{p.player?.name}</td>
                <td className="p-3">{p.turf?.name}</td>
                <td className="p-3">৳{p.amount}</td>
                <td className="p-3 font-semibold">{p.paymentStatus}</td>
                <td className="p-3">{p.paymentMethod || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminDashboardContent />
    </ProtectedRoute>
  );
}
