import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session-cookie";

/**
 * An optimistic check before any page: no session cookie, off to sign in;
 * signed in, never the sign-in page. The real check is pos-api's, on every
 * call (an expired or revoked token ends at /session-expired).
 */
export function proxy(request: NextRequest) {
  const signedIn = request.cookies.has(SESSION_COOKIE);
  const { pathname } = request.nextUrl;
  const onLogin = pathname === "/login";

  if (!signedIn && !onLogin) return NextResponse.redirect(new URL("/login", request.url));
  if (signedIn && onLogin) return NextResponse.redirect(new URL("/", request.url));
  return NextResponse.next();
}

export const config = {
  // Everything but Next's own files, static files, the health check and the session-expired handler.
  matcher: ["/((?!_next/|session-expired|healthz|favicon.ico|.*\\.(?:png|svg|ico|jpg|webp)$).*)"],
};
