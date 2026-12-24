"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { dashboardPathForRole } from "@/lib/api";
import { LogOut, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setOpen(false);
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-extrabold tracking-tight text-emerald-700">
          TurfBook <span className="text-slate-900">BD</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-700 md:flex">
          <Link href="/turfs" className="hover:text-emerald-700">
            Explore Turfs
          </Link>
          {user ? (
            <>
              <Link href={dashboardPathForRole(user.role)} className="hover:text-emerald-700">
                Dashboard ({user.role})
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-slate-800 hover:bg-slate-200"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-emerald-700">
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700"
              >
                Register
              </Link>
            </>
          )}
        </nav>
        <button onClick={() => setOpen(!open)} className="md:hidden" aria-label="Toggle Menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="flex flex-col gap-3 border-t border-slate-200 bg-white px-4 py-4 text-sm font-medium md:hidden">
          <Link href="/turfs" onClick={() => setOpen(false)}>
            Explore Turfs
          </Link>
          {user ? (
            <>
              <Link href={dashboardPathForRole(user.role)} onClick={() => setOpen(false)}>
                Dashboard ({user.role})
              </Link>
              <button onClick={handleLogout} className="text-left text-red-600">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={() => setOpen(false)}>
                Login
              </Link>
              <Link href="/register" onClick={() => setOpen(false)}>
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}