import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";

const INACTIVITY_LIMIT_MS = 2 * 60 * 60 * 1000;
const ACTIVITY_STORAGE_KEY = "lastActivityAt";
const ACTIVITY_EVENTS = ["mousedown", "keydown", "scroll", "touchstart"];

function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem(ACTIVITY_STORAGE_KEY);
}

function SessionTimeout() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return undefined;

    let timeoutId;
    let lastRecordedActivity = 0;

    async function logoutForInactivity() {
      try {
        await api.delete("/auth/logout");
      } catch {
        // The server session may already be expired or unavailable.
      } finally {
        clearSession();
        navigate("/login", {
          replace: true,
          state: { message: "You were logged out after 2 hours of inactivity." },
        });
      }
    }

    function scheduleLogout(lastActivityAt) {
      window.clearTimeout(timeoutId);
      const remaining = INACTIVITY_LIMIT_MS - (Date.now() - lastActivityAt);

      if (remaining <= 0) {
        logoutForInactivity();
        return;
      }

      timeoutId = window.setTimeout(logoutForInactivity, remaining);
    }

    function recordActivity() {
      const now = Date.now();

      // Avoid writing to localStorage continuously while the user scrolls.
      if (now - lastRecordedActivity < 1000) return;

      lastRecordedActivity = now;
      localStorage.setItem(ACTIVITY_STORAGE_KEY, String(now));
      scheduleLogout(now);
    }

    function handleStorage(event) {
      if (event.key === "token" && event.newValue === null) {
        navigate("/login", { replace: true });
        return;
      }

      if (event.key === ACTIVITY_STORAGE_KEY && event.newValue) {
        scheduleLogout(Number(event.newValue));
      }
    }

    const storedActivity = Number(localStorage.getItem(ACTIVITY_STORAGE_KEY));
    const initialActivity = Number.isFinite(storedActivity) && storedActivity > 0
      ? storedActivity
      : Date.now();

    localStorage.setItem(ACTIVITY_STORAGE_KEY, String(initialActivity));
    scheduleLogout(initialActivity);

    ACTIVITY_EVENTS.forEach((eventName) =>
      window.addEventListener(eventName, recordActivity, { passive: true })
    );
    window.addEventListener("storage", handleStorage);

    return () => {
      window.clearTimeout(timeoutId);
      ACTIVITY_EVENTS.forEach((eventName) =>
        window.removeEventListener(eventName, recordActivity)
      );
      window.removeEventListener("storage", handleStorage);
    };
  }, [location.pathname, navigate]);

  return null;
}

export default SessionTimeout;
