import { useCallback } from "react";
import { toast } from "sonner";
import { authStore } from "@/lib/auth";
import { useUIStore } from "@/stores/ui-store";

/** Logs out and goes to the login page. Used by the top bar and the sidebar. */
export function useLogout() {
  return useCallback(async () => {
    try {
      // Clear cookies server-side first: the HttpOnly refreshToken can't be removed
      // by client js-cookie, and if it lingers the proxy refreshes a new accessToken
      // and bounces /login back to /dashboard.
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      toast.error("Couldn't reach the server, logging out locally");
    } finally {
      await authStore.clearTokens();
      useUIStore.getState().resetUI();
      toast.success("Logged out successfully");
      // Hard redirect so the proxy re-evaluates with the cookies actually gone.
      window.location.href = "/login";
    }
  }, []);
}
