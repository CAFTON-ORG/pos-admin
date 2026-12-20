import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ListToolbar, PageHeader, Pager } from "@/components/list";
import { RequestActions } from "@/components/request-actions";
import { RequestStatusBadge } from "@/components/status-badges";
import { api, query } from "@/lib/api";
import { formatDate, formatDateTime, pageParam, stringParam } from "@/lib/format";
import type { BusinessRequest, Page } from "@/lib/types";

export const metadata: Metadata = { title: "Business requests · Cafton POS Admin" };

// Waiting requests first: that's what needs doing. "All" is its own value.
const STATUSES = [
  { label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "ALL", label: "All" },
];

/** What a request asked for, beyond the name: what the business starts with. */
function details(request: BusinessRequest) {
  const d = request.details;
  return [
    d.locationName && `Store: ${d.locationName}`,
    d.address,
    d.phone,
    d.vatRegistered ? `VAT-registered${d.tin ? ` · TIN ${d.tin}` : ""}` : "Not VAT-registered",
    d.timezone,
  ].filter(Boolean) as string[];
}

/**
 * Requests to own another business. Everyone may own one; past that, the
 * business waits here until it's approved (and made) or rejected.
 */
export default async function RequestsPage({ searchParams }: PageProps<"/requests">) {
  const params = await searchParams;
  const search = stringParam(params.q);
  const status = STATUSES.some((s) => s.value === params.status) ? stringParam(params.status) : undefined;
  const page = pageParam(params.page);
  const apiStatus = status === "ALL" ? undefined : (status ?? "PENDING");
  const requests = await api<Page<BusinessRequest>>(
    `/business-requests${query({ search, status: apiStatus, page, pageSize: 20 })}`,
  );
  const pendingView = apiStatus === "PENDING";

  return (
    <>
      <PageHeader
        title="Business requests"
        description={
          pendingView
            ? "Users who already own a business and asked for another, oldest first."
            : "Requests for another business, newest first."
        }
      />
      <ListToolbar
        path="/requests"
        search={search}
        status={status}
        statuses={STATUSES}
        placeholder="Search business, name or email"
      />

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Business</TableHead>
              <TableHead>Requested by</TableHead>
              <TableHead>Sent</TableHead>
              <TableHead>{pendingView ? "Status" : "Decision"}</TableHead>
              {pendingView && (
                <TableHead className="text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests.items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={pendingView ? 5 : 4} className="h-24 text-center text-muted-foreground">
                  {pendingView && !search ? "Nothing waiting. You're all caught up." : "No requests match."}
                </TableCell>
              </TableRow>
            ) : (
              requests.items.map((request) => (
                <TableRow key={request.id} className="align-top">
                  <TableCell className="whitespace-normal">
                    <div className="flex max-w-sm flex-col gap-0.5">
                      <span className="font-medium">{request.name}</span>
                      <span className="text-xs text-muted-foreground">{details(request).join(" · ")}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {request.user.deletedAt ? (
                      <span className="text-muted-foreground">Deleted account</span>
                    ) : (
                      <div className="flex flex-col gap-1">
                        <Link
                          href={`/users/${request.user.id}`}
                          className="flex flex-col hover:underline underline-offset-4"
                        >
                          <span>{request.user.name}</span>
                          <span className="text-xs text-muted-foreground">{request.user.email}</span>
                        </Link>
                        {request.user.blockedAt && (
                          <Badge variant="destructive" className="self-start">
                            Blocked
                          </Badge>
                        )}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{formatDateTime(request.createdAt)}</TableCell>
                  <TableCell className="whitespace-normal">
                    <div className="flex flex-col gap-1">
                      <RequestStatusBadge status={request.status} />
                      {request.decidedAt && (
                        <span className="text-xs text-muted-foreground">
                          {formatDate(request.decidedAt)}
                          {request.decidedBy && ` by ${request.decidedBy.name}`}
                        </span>
                      )}
                      {request.rejectionReason && (
                        <span className="max-w-xs text-xs text-muted-foreground">{request.rejectionReason}</span>
                      )}
                    </div>
                  </TableCell>
                  {pendingView && (
                    <TableCell>
                      <RequestActions request={request} />
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <Pager
        path="/requests"
        page={requests.page}
        pageSize={requests.pageSize}
        total={requests.total}
        params={{ q: search, status }}
      />
    </>
  );
}
