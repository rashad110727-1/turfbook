"use client";
import { useEffect, useRef } from "react";
import { api } from "@/lib/api";

export default function GoogleLoginButton({ onSuccess, onError }) {
  const btnRef = useRef(null);

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) return;

    const initGoogle = () => {
      if (!window.google || !btnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          try {
            const { data } = await api.post("/auth/google", { credential: response.credential });
            onSuccess?.(data);
          } catch (err) {
            onError?.(err.response?.data?.message || "Google sign-in failed.");
          }
        },
      });
      window.google.accounts.id.renderButton(btnRef.current, {
        theme: "outline",
        size: "large",
        width: 320,
      });
    };

    if (window.google) {
      initGoogle();
    } else {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = initGoogle;
      document.body.appendChild(script);
    }
  }, [onSuccess, onError]);

  if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) {
    return <p className="text-center text-xs text-slate-500">Add NEXT_PUBLIC_GOOGLE_CLIENT_ID to enable Google login.</p>;
  }

  return <div ref={btnRef} className="flex justify-center" />;
}
