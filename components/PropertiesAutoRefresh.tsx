

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function PropertiesAutoRefresh() {
  const router = useRouter();

  useEffect(() => {
    const interval = setInterval(() => {
      router.refresh();
    }, 30 * 1000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [router]);

  return null;
}
