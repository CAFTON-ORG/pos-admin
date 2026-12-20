import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/list";
import { api } from "@/lib/api";
import type { Stats } from "@/lib/types";

/** The platform at a glance, and what's waiting for a decision. */
export default async function OverviewPage() {
  const stats = await api<Stats>("/stats");
  const tiles = [
    {
      label: "Users",
      value: stats.users.total,
      note: `${stats.users.newThisWeek} new this week`,
      href: "/users",
    },
    {
      label: "Blocked users",
      value: stats.users.blocked,
      note: "Can't sign in anywhere",
      href: "/users?status=BLOCKED",
    },
    {
      label: "Businesses",
      value: stats.businesses.active,
      note: `${stats.businesses.archived} deleted`,
      href: "/businesses",
    },
    {
      label: "Waiting for approval",
      value: stats.requests.pending,
      note: "Requests for another business",
      href: "/requests",
    },
  ];

  return (
    <>
      <PageHeader title="Overview" description="Every account and business on Cafton POS." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((tile) => (
          <Card key={tile.label}>
            <CardHeader>
              <CardDescription>{tile.label}</CardDescription>
              <CardTitle className="text-3xl tabular-nums">{tile.value.toLocaleString("en-PH")}</CardTitle>
            </CardHeader>
            <CardFooter className="justify-between text-sm text-muted-foreground">
              <span>{tile.note}</span>
              <Button variant="ghost" size="icon-sm" nativeButton={false} render={<Link href={tile.href} />}>
                <ArrowRight />
                <span className="sr-only">Open {tile.label.toLowerCase()}</span>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      {stats.requests.pending > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>
              {stats.requests.pending === 1
                ? "1 business request is waiting"
                : `${stats.requests.pending} business requests are waiting`}
            </CardTitle>
            <CardDescription>
              Everyone may own one business. Anyone asking for another waits until you approve or reject it.
            </CardDescription>
            <CardAction>
              <Button nativeButton={false} render={<Link href="/requests" />}>
                Review requests
              </Button>
            </CardAction>
          </CardHeader>
        </Card>
      )}
    </>
  );
}
