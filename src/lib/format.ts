const DATE = new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeZone: "Asia/Manila" });
const DATE_TIME = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Manila",
});

/** "Dec 20, 2026", in Manila time; "—" when there's none. */
export const formatDate = (iso: string | null | undefined) => (iso ? DATE.format(new Date(iso)) : "—");

/** "Dec 20, 2026, 9:41 AM", in Manila time; "—" when there's none. */
export const formatDateTime = (iso: string | null | undefined) => (iso ? DATE_TIME.format(new Date(iso)) : "—");

export const ROLE_LABELS = { OWNER: "Owner", ADMIN: "Admin", EMPLOYEE: "Employee" } as const;

export const REQUEST_STATUS_LABELS = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
} as const;

/** A page number from the query string: a positive whole number, else 1. */
export function pageParam(raw: string | string[] | undefined) {
  const page = Number(Array.isArray(raw) ? raw[0] : raw);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

/** A single string from the query string, or undefined. */
export function stringParam(raw: string | string[] | undefined) {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value?.trim() ? value.trim() : undefined;
}
