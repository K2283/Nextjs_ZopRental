
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const SESSION_CHECK_INTERVAL = 5 * 1000;
const IDLE_TIMEOUT = 60 * 1000;

export default function SessionMonitor() {
  const pathname = usePathname();

  useEffect(() => {
    // Don't monitor login and registration pages.
    if (pathname === "/login" || pathname === "/register") {
      return;
    }

    let stopped = false;
    let idleTimer: ReturnType<typeof setTimeout>;
    let checkInterval: ReturnType<typeof setInterval>;

    const logout = async () => {
      if (stopped) return;

      stopped = true;
      clearTimeout(idleTimer);
      clearInterval(checkInterval);

      try {
        await fetch("/api/auth/logout", {
          method: "POST",
          cache: "no-store",
        });
      } catch (error) {
        console.error("Logout request failed:", error);
      } finally {
        window.location.replace("/login");
      }
    };

    const checkSession = async () => {
      if (stopped) return;

      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          cache: "no-store",
        });

        if (response.status === 401) {
          await logout();
        }
      } catch (error) {
        console.error("Session check failed:", error);
      }
    };

    const resetIdleTimer = () => {
      if (stopped) return;

      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        void logout();
      }, IDLE_TIMEOUT);
    };

    const events = [
      "mousemove",
      "keydown",
      "click",
      "scroll",
      "touchstart",
    ];

    const handleActivity = () => {
      resetIdleTimer();
    };

    const initialize = async () => {
      await checkSession();

      if (stopped) return;

      resetIdleTimer();

      events.forEach((event) => {
        window.addEventListener(event, handleActivity);
      });

      // Check server-side session expiry every 5 seconds.
      checkInterval = setInterval(() => {
        void checkSession();
      }, SESSION_CHECK_INTERVAL);
    };

    void initialize();

    return () => {
      stopped = true;
      clearTimeout(idleTimer);
      clearInterval(checkInterval);

      events.forEach((event) => {
        window.removeEventListener(event, handleActivity);
      });
    };
  }, [pathname]);

  return null;
}
