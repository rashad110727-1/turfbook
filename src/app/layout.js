import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "TurfBook BD | Book Football, Cricket & Badminton Turfs",
  description: "Instant turf and court booking with SSLCommerz online payment.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <AuthProvider>
          <Navbar />
          <main>{children}</main>
          <footer className="mt-16 border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
            TurfBook BD — Built with Next.js 16, Express 5, MongoDB & SSLCommerz Sandbox
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
