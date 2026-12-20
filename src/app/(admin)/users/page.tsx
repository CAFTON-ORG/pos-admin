import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ListToolbar, PageHeader, Pager } from "@/components/list";
import { UserActions } from "@/components/user-actions";
import { api, query } from "@/lib/api";
import { formatDate, formatDateTime, pageParam, stringParam } from "@/lib/format";
import type { Page, User } from "@/lib/types";

export const metadata: Metadata = { title: "Users · Cafton POS Admin" };

const STATUSES = [{ label: "All" }, { value: "ACTIVE", label: "Active" }, { value: "BLOCKED", label: "Blocked" }];

/** Every account on Cafton POS: block, unblock or delete them. Deleted accounts aren't listed. */
export default async function UsersPage({ searchParams }: PageProps<"/users">) {
  const params = await searchParams;
  const search = stringParam(params.q);
  const status = STATUSES.some((s) => s.value === params.status) ? stringParam(params.status) : undefined;
  const page = pageParam(params.page);
  const users = await api<Page<User>>(`/users${query({ search, status, page, pageSize: 20 })}`);

  return (
    <>
      <PageHeader title="Users" description="Everyone with a Cafton POS account, newest first." />
      <ListToolbar path="/users" search={search} status={status} statuses={STATUSES} placeholder="Search name or email" />

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Owns</TableHead>
              <TableHead className="text-right">Works in</TableHead>
              <TableHead>Signed up</TableHead>
              <TableHead>Last sign-in</TableHead>
              <TableHead className="w-10">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                  {search || status ? "No users match." : "No users yet."}
                </TableCell>
              </TableRow>
            ) : (
              users.items.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <Link href={`/users/${user.id}`} className="flex flex-col hover:underline underline-offset-4">
                      <span className="font-medium">{user.name}</span>
                      <span className="text-xs text-muted-foreground">{user.email}</span>
                    </Link>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {user.status === "BLOCKED" ? (
                        <Badge variant="destructive">Blocked</Badge>
                      ) : (
                        <Badge variant="secondary">Active</Badge>
                      )}
                      {!user.emailVerifiedAt && <Badge variant="outline">Not verified</Badge>}
                    </div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{user.businessesOwned}</TableCell>
                  <TableCell className="text-right tabular-nums">{user.businessesJoined}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(user.createdAt)}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDateTime(user.lastLoginAt)}</TableCell>
                  <TableCell>
                    <UserActions user={user} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <Pager path="/users" page={users.page} pageSize={users.pageSize} total={users.total} params={{ q: search, status }} />
    </>
  );
}
