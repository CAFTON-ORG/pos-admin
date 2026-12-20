"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { api, ApiError } from "./api";
import { clearToken, setToken } from "./session";
import type { PlatformAdmin } from "./types";

/** What a mutation answers its form or button: nothing on success, else a message to show. */
export type ActionResult = { error: string | null };

async function run(fn: () => Promise<unknown>): Promise<ActionResult> {
  try {
    await fn();
  } catch (error) {
    // redirect() (an expired session) throws too: let Next handle it.
    if (error instanceof ApiError) return { error: error.message };
    throw error;
  }
  // Every page shows counts and statuses this may have changed.
  revalidatePath("/", "layout");
  return { error: null };
}

// ─── Sign-in ─────────────────────────────────────────────────────────────────

/** The email comes back with an error: React resets the form after an action, and it shouldn't need retyping. */
export type SignInResult = ActionResult & { email?: string };

export async function signIn(_prev: SignInResult, formData: FormData): Promise<SignInResult> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password.", email };

  try {
    const { accessToken } = await api<{ accessToken: string; admin: PlatformAdmin }>("/auth/login", {
      method: "POST",
      body: { email, password },
      token: null,
    });
    await setToken(accessToken);
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message, email };
    throw error;
  }
  redirect("/");
}

export async function signOut() {
  try {
    await api("/auth/logout", { method: "POST" });
  } catch {
    // Signed out here whatever pos-api said: the cookie goes below.
  }
  await clearToken();
  redirect("/login");
}

// ─── Users ───────────────────────────────────────────────────────────────────

export async function blockUser(id: string) {
  return run(() => api(`/users/${encodeURIComponent(id)}/block`, { method: "POST" }));
}

export async function unblockUser(id: string) {
  return run(() => api(`/users/${encodeURIComponent(id)}/unblock`, { method: "POST" }));
}

export async function deleteUser(id: string) {
  return run(() => api(`/users/${encodeURIComponent(id)}`, { method: "DELETE" }));
}

// ─── Business requests ───────────────────────────────────────────────────────

export async function approveRequest(id: string) {
  return run(
    () => api(`/business-requests/${encodeURIComponent(id)}/approve`, { method: "POST" }),
  );
}

export async function rejectRequest(id: string, reason: string) {
  return run(
    () => api(`/business-requests/${encodeURIComponent(id)}/reject`, { method: "POST", body: { reason } }),
  );
}
