import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/list";
import { RequestStatusBadge } from "@/components/status-badges";
import { UserActions } from "@/components/user-actions";
import { api, ApiError } from "@/lib/api";
import { formatDate, formatDateTime, ROLE_LABELS } from "@/lib/format";
import type { UserDetail } from "@/lib/types";

export const metadata: Metadata = { title: "User · Cafton POS Admin" };

const MEMBERSHIP_STATUS = { INVITED: "Invited", ACTIVE: "Active", DISABLED: "Disabled", REMOVED: "Removed" } as const;

/** One account: who they are, every business they're part of, and their requests for another. */
export default async function UserPage({ params }: PageProps<"/users/[id]">) {
  const { id } = await params;
  let user: UserDetail;
  try {
    user = await api<UserDetail>(`/users/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const facts = [
    { label: "Email", value: user.email },
    { label: "Email verified", value: user.emailVerifiedAt ? formatDate(user.emailVerifiedAt) : "Not yet" },
    {
      label: "Signs in with",
      value: user.providers.length ? user.providers.map((p) => (p === "LOCAL" ? "Password" : "Google")).join(", ") : "—",
    },
    { label: "Signed up", value: formatDateTime(user.createdAt) },
    { label: "Last sign-in", value: formatDateTime(user.lastLoginAt) },
    ...(user.blockedAt ? [{ label: "Blocked", value: formatDateTime(user.blockedAt) }] : []),
  ];

  return (
    <>
      <Button variant="ghost" size="sm" className="self-start" nativeButton={false} render={<Link href="/users" />}>
        <ArrowLeft data-icon="inline-start" />
        Users
      </Button>
      <PageHeader title={user.name} description={user.email}>
        <UserActions user={user} variant="buttons" />
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Account
              {user.status === "BLOCKED" ? (
                <Badge variant="destructive">Blocked</Badge>
              ) : (
                <Badge variant="secondary">Active</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="flex flex-col gap-3 text-sm">
              {facts.map((fact) => (
                <div key={fact.label} className="flex flex-col gap-0.5">
                  <dt className="text-muted-foreground">{fact.label}</dt>
                  <dd className="break-words">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Businesses</CardTitle>
              <CardDescription>Every business they own or were added to.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Business</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Membership</TableHead>
                    <TableHead>Since</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {user.memberships.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-16 text-center text-muted-foreground">
                        Not part of any business yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    user.memberships.map((m) => (
                      <TableRow key={m.id}>
                        <TableCell>
                          <span className="font-medium">{m.business.name}</span>
                          {m.business.status === "ARCHIVED" && (
                            <Badge variant="outline" className="ml-2">
                              Deleted
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>{ROLE_LABELS[m.role]}</TableCell>
                        <TableCell className="text-muted-foreground">{MEMBERSHIP_STATUS[m.status]}</TableCell>
                        <TableCell className="text-muted-foreground">{formatDate(m.createdAt)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Business requests</CardTitle>
              <CardDescription>Requests to own another business, newest first.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Sent</TableHead>
                    <TableHead>Decided</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {user.requests.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-16 text-center text-muted-foreground">
                        No requests.
                      </TableCell>
                    </TableRow>
                  ) : (
                    user.requests.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell>
                          <span className="font-medium">{r.name}</span>
                          {r.rejectionReason && (
                            <span className="block text-xs text-muted-foreground">{r.rejectionReason}</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <RequestStatusBadge status={r.status} />
                        </TableCell>
                        <TableCell className="text-muted-foreground">{formatDate(r.createdAt)}</TableCell>
                        <TableCell className="text-muted-foreground">{formatDate(r.decidedAt)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
