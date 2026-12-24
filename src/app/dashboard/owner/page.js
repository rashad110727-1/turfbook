"use client";
import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { api } from "@/lib/api";

const emptyTurf = {
  name: "",
  city: "Dhaka",
  address: "",
  sportType: "Football",
  pricePerHour: 1800,
  description: "",
  imageUrl: "",
};

function OwnerDashboardContent() {
  const [stats, setStats] = useState({ totalTurfs: 0, totalBookings: 0, paidBookings: 0, totalRevenue: 0 });
  const [turfs, setTurfs] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(emptyTurf);
  const [editingId, setEditingId] = useState(null);
  const [msg, setMsg] = useState("");

  const loadAll = async () => {
    const [sRes, tRes, bRes] = await Promise.all([
      api.get("/stats/owner"),
      api.get("/turfs/mine"),
      api.get("/bookings/owner"),
    ]);
    setStats(sRes.data);
    setTurfs(tRes.data.items);
    setBookings(bRes.data.items);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      if (editingId) {
        await api.patch(`/turfs/${editingId}`, form);
        setMsg("Turf updated successfully.");
      } else {
        await api.post("/turfs", form);
        setMsg("New turf created.");
      }
      setForm(emptyTurf);
      setEditingId(null);
      loadAll();
    } catch (err) {
      setMsg(err.response?.data?.message || "Action failed.");
    }
  };

  const handleEdit = (t) => {
    setEditingId(t._id);
    setForm({
      name: t.name,
      city: t.city,
      address: t.address,
      sportType: t.sportType,
      pricePerHour: t.pricePerHour,
      description: t.description,
      imageUrl: t.imageUrl || "",
    });
  };

  const handleDeleteTurf = async (id) => {
    if (!confirm("Delete this turf?")) return;
    await api.delete(`/turfs/${id}`);
    loadAll();
  };

  const updateBookingStatus = async (id, status) => {
    try {
      await api.patch(`/bookings/${id}/status`, { status });
      loadAll();
    } catch (err) {
      alert(err.response?.data?.message || "Status update failed.");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold">Turf Owner Dashboard</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border bg-white p-4 shadow-sm"><p className="text-xs text-slate-500">My Turfs</p><p className="text-2xl font-extrabold">{stats.totalTurfs}</p></div>
        <div className="rounded-xl border bg-white p-4 shadow-sm"><p className="text-xs text-slate-500">Total Bookings</p><p className="text-2xl font-extrabold">{stats.totalBookings}</p></div>
        <div className="rounded-xl border bg-white p-4 shadow-sm"><p className="text-xs text-slate-500">Paid Bookings</p><p className="text-2xl font-extrabold text-emerald-700">{stats.paidBookings}</p></div>
        <div className="rounded-xl border bg-white p-4 shadow-sm"><p className="text-xs text-slate-500">Total Revenue</p><p className="text-2xl font-extrabold">৳{stats.totalRevenue}</p></div>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 rounded-2xl border bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold">{editingId ? "Edit Turf" : "Add New Turf"}</h2>
        {msg && <p className="mt-2 text-sm text-emerald-700">{msg}</p>}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input required placeholder="Turf Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
          <input required placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
          <input required placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
          <select value={form.sportType} onChange={(e) => setForm({ ...form, sportType: e.target.value })} className="rounded-lg border px-3 py-2 text-sm">
            <option>Football</option><option>Cricket</option><option>Badminton</option><option>Basketball</option>
          </select>
          <input type="number" min={100} required placeholder="Price / Hour" value={form.pricePerHour} onChange={(e) => setForm({ ...form, pricePerHour: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
          <input placeholder="Image URL (optional)" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
        </div>
        <textarea required minLength={10} placeholder="Short description (min 10 chars)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-3 w-full rounded-lg border px-3 py-2 text-sm" />
        <div className="mt-3 flex gap-2">
          <button className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">{editingId ? "Update Turf" : "Create Turf"}</button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setForm(emptyTurf); }} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>}
        </div>
      </form>

      <h2 className="mt-8 text-lg font-bold">My Turfs</h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {turfs.map((t) => (
          <div key={t._id} className="rounded-xl border bg-white p-4 shadow-sm">
            <p className="font-bold">{t.name}</p>
            <p className="text-xs text-slate-500">{t.city} · {t.sportType} · ৳{t.pricePerHour}/hr</p>
            <div className="mt-3 flex gap-2">
              <button onClick={() => handleEdit(t)} className="rounded bg-slate-100 px-3 py-1 text-xs font-semibold">Edit</button>
              <button onClick={() => handleDeleteTurf(t._id)} className="rounded bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">Delete</button>
            </div>
          </div>
        ))}
      </div>

      <h2 className="mt-8 text-lg font-bold">Incoming Bookings</h2>
      <div className="mt-3 overflow-x-auto rounded-xl border bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="p-3">Turf</th><th className="p-3">Player</th><th className="p-3">Date & Slot</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr>
          </thead>
          <tbody className="divide-y">
            {bookings.map((b) => (
              <tr key={b._id}>
                <td className="p-3">{b.turf?.name}</td>
                <td className="p-3">{b.player?.name}</td>
                <td className="p-3">{b.date} · {b.slot}</td>
                <td className="p-3 font-semibold">{b.status} ({b.paymentStatus})</td>
                <td className="p-3 flex gap-2">
                  {b.status === "Paid" && <button onClick={() => updateBookingStatus(b._id, "Approved")} className="rounded bg-emerald-600 px-2.5 py-1 text-xs text-white">Approve</button>}
                  {b.status === "Approved" && <button onClick={() => updateBookingStatus(b._id, "Completed")} className="rounded bg-blue-600 px-2.5 py-1 text-xs text-white">Complete</button>}
                  {(b.status === "Pending" || b.status === "Paid") && <button onClick={() => updateBookingStatus(b._id, "Cancelled")} className="rounded bg-red-100 px-2.5 py-1 text-xs text-red-700">Cancel</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function OwnerDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["owner", "admin"]}>
      <OwnerDashboardContent />
    </ProtectedRoute>
  );
}
