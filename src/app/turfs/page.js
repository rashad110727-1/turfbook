"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { MapPin, Search } from "lucide-react";

export default function TurfsPage() {
  const [items, setItems] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [totalPages, setTotalPages] = useState(1);

  const [filters, setFilters] = useState({
    search: "",
    city: "",
    sport: "",
    sort: "newest",
    page: 1,
  });

  const fetchTurfs = async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        search: filters.search,
        city: filters.city,
        sport: filters.sport,
        sort: filters.sort,
        page: String(filters.page),
        limit: "6",
      });
      const { data } = await api.get(`/turfs?${params.toString()}`);
      setItems(data.items);
      setCities(data.cities || []);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load turfs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(fetchTurfs, 250);
    return () => clearTimeout(t);
  }, [filters]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold">Explore Turfs & Courts</h1>
      <p className="mt-1 text-sm text-slate-600">Search, filter, and sort venues powered by live server queries.</p>

      <div className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search turf or area..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={filters.city}
          onChange={(e) => setFilters({ ...filters, city: e.target.value, page: 1 })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">All Cities</option>
          {cities.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={filters.sport}
          onChange={(e) => setFilters({ ...filters, sport: e.target.value, page: 1 })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">All Sports</option>
          <option value="Football">Football</option>
          <option value="Cricket">Cricket</option>
          <option value="Badminton">Badminton</option>
          <option value="Basketball">Basketball</option>
        </select>
        <select
          value={filters.sort}
          onChange={(e) => setFilters({ ...filters, sort: e.target.value, page: 1 })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="newest">Newest First</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="name_asc">Name: A to Z</option>
        </select>
      </div>

      {error && <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          No turfs matched your filters. Try clearing your search.
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((turf) => (
              <div key={turf._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
                <img src={turf.imageUrl} alt={turf.name} className="h-44 w-full object-cover" />
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      {turf.sportType}
                    </span>
                    <span className="text-sm font-bold text-slate-900">৳{turf.pricePerHour}/hr</span>
                  </div>
                  <h2 className="mt-2 text-lg font-bold">{turf.name}</h2>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5" /> {turf.address}, {turf.city}
                  </p>
                  <Link
                    href={`/turfs/${turf._id}`}
                    className="mt-4 block rounded-lg bg-emerald-600 py-2 text-center text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    View Slots & Book
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              disabled={filters.page <= 1}
              onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
              className="rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-sm disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-sm font-medium">Page {filters.page} of {totalPages}</span>
            <button
              disabled={filters.page >= totalPages}
              onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
              className="rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
