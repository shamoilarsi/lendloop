import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { routes } from "@/lib/routes";

const isProtected = createRouteMatcher([`${routes.dashboard}(.*)`]);

// Sends signed-out visitors to sign in. This is for navigation only:
// the access rules themselves are enforced in Convex functions.
export default clerkMiddleware(async (auth, request) => {
  if (isProtected(request)) await auth.protect();
});

export const config = {
  matcher: [
    // Everything except Next internals and static files.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
  ],
};
