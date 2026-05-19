"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";

export function useRequireAuth(redirectTo = "/login") {
  const auth = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!auth.loading && !auth.user) {
      router.replace(redirectTo);
    }
  }, [auth.loading, auth.user, redirectTo, router]);

  return auth;
}

export function useRedirectIfAuthenticated(redirectTo = "/dashboard") {
  const auth = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!auth.loading && auth.user) {
      router.replace(redirectTo);
    }
  }, [auth.loading, auth.user, redirectTo, router]);

  return auth;
}
