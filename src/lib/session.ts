import "server-only";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "./session-cookie";

/**
 * The platform admin's token from pos-api, kept in an httpOnly cookie on this
 * app: browser code never sees it. Pages and actions read it on the server
 * and send it to pos-api (see lib/api.ts).
 */

/** As long as pos-api's PLATFORM_ADMIN_TOKEN_EXPIRY (12h): pos-api refuses it after that anyway. */
const MAX_AGE_S = 12 * 60 * 60;

export async function getToken() {
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

/** Server actions and route handlers only: cookies can't change while a page renders. */
export async function setToken(token: string) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_S,
  });
}

export async function clearToken() {
  (await cookies()).delete(SESSION_COOKIE);
}
