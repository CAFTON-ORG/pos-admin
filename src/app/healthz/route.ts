/** For the host's health check (Render): answers without a session. */
export function GET() {
  return Response.json({ status: "ok" });
}
