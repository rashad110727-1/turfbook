"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { MapPin, Clock } from "lucide-react";

const todayISO = () => new Date().toISOString().split("T")[0];

export default function TurfDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const [turf, setTurf] = useState(null);
  const [date, setDate] = useState(todayISO());
  const [bookedSlots, setBookedSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadDetails = async (targetDate) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get(`/turfs/${id}?date=${targetDate}`);
      setTurf(data.turf);
      setBookedSlots(data.bookedSlots || []);
      setSelectedSlot("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load turf details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) loadDetails(date);
  }, [id, date]);

  const handleBookAndPay = async () => {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/turfs/${id}`)}`);
      return;
    }
    if (!selectedSlot) {
      setError("Please select an available time slot.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { data: bookingData } = await api.post("/bookings", {
        turfId: turf._id,
        date,
        slot: selectedSlot,
        note,
      });
      const { data: payData } = await api.post("/payments/init", {
        bookingId: bookingData.booking._id,
      });
      window.location.href = payData.url;
    } catch (err) {
      setError(err.response?.data?.message || "Could not start booking/payment.");
      loadDetails(date);
    } finally {
      setBusy(false);
    }
  };

  if (loading && !turf) {
    return <div className="mx-auto max-w-5xl p-8"><div className="h-80 animate-pulse rounded-2xl bg-slate-200" /></div>;
  }
  if (!turf) {
    return <div className="mx-auto max-w-5xl p-8 text-center text-red-600">{error || "Turf not found."}</div>;
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-8 lg:grid-cols-5">
      <div className="lg:col-span-3">
        <img src={turf.imageUrl} alt={turf.name} className="h-72 w-full rounded-2xl object-cover shadow-sm" />
        <div className="mt-5">
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">{turf.sportType}</span>
          <h1 className="mt-2 text-3xl font-bold">{turf.name}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600">
            <MapPin className="h-4 w-4" /> {turf.address}, {turf.city}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
            <Clock className="h-4 w-4" /> Open: {turf.openHours} | Surface: {turf.surface}
          </p>
          <p className="mt-4 leading-relaxed text-slate-700">{turf.description}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(turf.amenities || []).map((a) => (
              <span key={a} className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
                {a}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-bold">Book a Slot</h2>
          <span className="text-xl font-extrabold text-emerald-700">৳{turf.pricePerHour}/hr</span>
        </div>

        {error && <div className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</div>}

        <div className="mt-4">
          <label className="text-sm font-medium">Select Date</label>
          <input
            type="date"
            min={todayISO()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="mt-4">
          <label className="text-sm font-medium">Available Time Slots</label>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {turf.slots.map((slot) => {
              const taken = bookedSlots.includes(slot);
              const active = selectedSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  disabled={taken}
                  onClick={() => setSelectedSlot(slot)}
                  className={`rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                    taken
                      ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through"
                      : active
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-slate-300 bg-white hover:border-emerald-500"
                  }`}
                >
                  {slot} {taken ? "(Booked)" : ""}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4">
          <label className="text-sm font-medium">Note (Optional)</label>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Team name or extra request..."
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <button
          disabled={busy || !selectedSlot}
          onClick={handleBookAndPay}
          className="mt-5 w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {busy ? "Redirecting to SSLCommerz..." : `Pay ৳${turf.pricePerHour} & Confirm`}
        </button>
        <p className="mt-2 text-center text-[11px] text-slate-500">
          Sandbox payment powered by SSLCommerz (server-verified).
        </p>
      </div>
    </div>
  );
}
