"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Stripe's message can land just after the guest does, so look again for two minutes. */
export default function RefreshUntilPaid() {
  const router = useRouter();
  useEffect(() => {
    let left = 40;
    const timer = setInterval(() => {
      if (left-- <= 0) return clearInterval(timer);
      router.refresh();
    }, 3000);
    return () => clearInterval(timer);
  }, [router]);
  return null;
}
