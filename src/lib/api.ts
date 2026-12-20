import "server-only";
import { redirect } from "next/navigation";
import { getToken } from "./session";

const API_ORIGIN = (process.env.API_ORIGIN || "http://localhost:3000").replace(/\/+$/, "");

/** A failure pos-api explained, with a message safe to show. */
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type Options = { method?: "GET" | "POST" | "DELETE"; body?: unknown; token?: string | null };

/**
 * Calls pos-api's platform routes (`/api/platform/...`) from this app's
 * server with the signed-in admin's token, and answers the `message` field.
 * A refused token (expired, or signed out elsewhere) ends the session here
 * too: off to /session-expired, which clears the cookie and goes to sign in.
 */
export async function api<T>(path: string, { method = "GET", body, token }: Options = {}): Promise<T> {
  const auth = token === undefined ? await getToken() : token;
  let res: Response;
  try {
    res = await fetch(`${API_ORIGIN}/api/platform${path}`, {
      method,
      headers: {
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(auth && { Authorization: `Bearer ${auth}` }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(503, "Can't reach the POS API. Check that it's running.");
  }

  const data = await res.json().catch(() => null);
  if (res.status === 401 && auth) redirect("/session-expired");
  if (!res.ok) {
    throw new ApiError(res.status, typeof data?.message === "string" ? data.message : "Something went wrong.");
  }
  return data?.message as T;
}

export { query } from "./url";
