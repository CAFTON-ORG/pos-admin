/** For uptime checks: answers without a session or a call to pos-api. */
export function GET() {
  return Response.json({ status: "ok" });
}
