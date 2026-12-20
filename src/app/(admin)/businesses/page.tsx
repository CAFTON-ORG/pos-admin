import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ListToolbar, PageHeader, Pager } from "@/components/list";
import { api, query } from "@/lib/api";
import { formatDate, pageParam, stringParam } from "@/lib/format";
import type { Business, Page } from "@/lib/types";

export const metadata: Metadata = { title: "Businesses · Cafton POS Admin" };

const STATUSES = [{ label: "All" }, { value: "ACTIVE", label: "Active" }, { value: "ARCHIVED", label: "Deleted" }];

/** Every business created on Cafton POS, with its owner and how many people work in it. */
export default async function BusinessesPage({ searchParams }: PageProps<"/businesses">) {
  const params = await searchParams;
  const search = stringParam(params.q);
  const status = STATUSES.some((s) => s.value === params.status) ? stringParam(params.status) : undefined;
  const page = pageParam(params.page);
  const businesses = await api<Page<Business>>(`/businesses${query({ search, status, page, pageSize: 20 })}`);

  return (
    <>
      <PageHeader title="Businesses" description="Every business users have created, newest first." />
      <ListToolbar
        path="/businesses"
        search={search}
        status={status}
        statuses={STATUSES}
        placeholder="Search name or owner email"
      />

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Business</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Members</TableHead>
              <TableHead>Time zone</TableHead>
              <TableHead>Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {businesses.items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  {search || status ? "No businesses match." : "No businesses yet."}
                </TableCell>
              </TableRow>
            ) : (
              businesses.items.map((business) => (
                <TableRow key={business.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">{business.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {business.slug}
                        {business.approvedRequestId && " · approved request"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {business.owner && !business.owner.deleted ? (
                      <Link href={`/users/${business.owner.id}`} className="flex flex-col hover:underline underline-offset-4">
                        <span>{business.owner.name}</span>
                        <span className="text-xs text-muted-foreground">{business.owner.email}</span>
                      </Link>
                    ) : (
                      <span className="text-muted-foreground">{business.owner ? "Deleted account" : "—"}</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {business.status === "ACTIVE" ? (
                      <Badge variant="secondary">Active</Badge>
                    ) : (
                      <Badge variant="outline">Deleted {formatDate(business.deletedAt)}</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{business.members}</TableCell>
                  <TableCell className="text-muted-foreground">{business.timezone}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(business.createdAt)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <Pager
        path="/businesses"
        page={businesses.page}
        pageSize={businesses.pageSize}
        total={businesses.total}
        params={{ q: search, status }}
      />
    </>
  );
}
