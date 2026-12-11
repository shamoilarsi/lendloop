import { useUser } from "@clerk/nextjs";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { api } from "@convex/_generated/api";
import { withToast } from "./toast";

// The signed-in user's row in Convex, kept live (role changes show up without a reload).
// Returns undefined until it's ready.
export function useCurrentUser() {
  const { isAuthenticated } = useConvexAuth();
  const { user: clerkUser } = useUser();
  const saveUser = useMutation(api.users.saveCurrent);
  // Which Clerk user we last saved, so switching accounts in the same tab waits for the new save.
  const [savedClerkUserId, setSavedClerkUserId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !clerkUser) return;
    let cancelled = false; // a save that finishes after the user changed must not mark the new user as saved
    withToast(saveUser).then((ok) => ok && !cancelled && setSavedClerkUserId(clerkUser.id));
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, clerkUser, saveUser]);

  const isSaved = isAuthenticated && !!clerkUser && savedClerkUserId === clerkUser.id;
  // "skip" until the row exists, otherwise a brand-new user would get "User not stored yet".
  return useQuery(api.users.current, isSaved ? {} : "skip");
}
