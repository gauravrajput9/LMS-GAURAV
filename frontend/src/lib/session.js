import { userLoggedOut } from "@/features/authSlice";

export const isInstructorRole = (role) =>
  role === "instructor" || role === "admin";

export const getSafeRedirectPath = (fromPath, role) => {
  if (!fromPath || typeof fromPath !== "string") return "/";
  if (!fromPath.startsWith("/") || fromPath.startsWith("//")) return "/";
  if (fromPath.startsWith("/login") || fromPath.startsWith("/unauthorized")) {
    return "/";
  }
  if (fromPath.startsWith("/admin") && !isInstructorRole(role)) {
    return "/";
  }
  return fromPath;
};

/**
 * Clears all client-side user/session state without wiping unrelated
 * user preferences such as theme.
 *
 * Navigation runs before dispatching `userLoggedOut()` so any active
 * `ProtectedRoute` on an `/admin/*` page unmounts cleanly instead of
 * capturing the old restricted path in `location.state.from`.
 */
export const clearClientSession = async ({
  dispatch,
  queryClient,
  navigate,
  redirectTo = "/login?tab=login",
}) => {
  if (typeof navigate === "function") {
    navigate(redirectTo, { replace: true, state: null });
  }

  try {
    await queryClient?.cancelQueries();
    queryClient?.clear();
  } catch {
    // Ignore cancellation errors during teardown
  }

  try {
    sessionStorage.clear();
  } catch {
    // Ignore storage access errors
  }

  dispatch(userLoggedOut());
};
