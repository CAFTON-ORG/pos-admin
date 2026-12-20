import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { query } from "@/lib/url";

/** A page's title, what it's for, and anything that sits on its right. */
export function PageHeader({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground text-pretty">{description}</p>
      </div>
      {children}
    </div>
  );
}

/**
 * Search and a status filter, as plain links and a GET form: the list's state
 * lives in the URL, so it survives a reload and can be shared.
 */
export function ListToolbar({
  path,
  search,
  status,
  statuses,
  placeholder,
}: {
  path: string;
  search?: string;
  status?: string;
  /** The filter's choices; `value` undefined is "All". */
  statuses: { value?: string; label: string }[];
  placeholder: string;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <nav aria-label="Filter by status" className="flex flex-wrap gap-1">
        {statuses.map((s) => {
          const active = s.value === status;
          return (
            <Button
              key={s.label}
              size="sm"
              variant={active ? "secondary" : "ghost"}
              aria-current={active || undefined}
              nativeButton={false}
              render={<Link href={`${path}${query({ status: s.value, q: search })}`} />}
            >
              {s.label}
            </Button>
          );
        })}
      </nav>
      <form action={path} className="w-full sm:max-w-xs">
        {status && <input type="hidden" name="status" value={status} />}
        <InputGroup>
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput name="q" type="search" defaultValue={search} placeholder={placeholder} aria-label="Search" />
        </InputGroup>
      </form>
    </div>
  );
}

/** "21–40 of 132" with previous / next links that keep the filters. */
export function Pager({
  path,
  page,
  pageSize,
  total,
  params,
}: {
  path: string;
  page: number;
  pageSize: number;
  total: number;
  params: Record<string, string | undefined>;
}) {
  if (total === 0) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const href = (p: number) => `${path}${query({ ...params, page: p > 1 ? p : undefined })}`;

  return (
    <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
      <span>
        {from}–{to} of {total}
      </span>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          nativeButton={false}
          render={page > 1 ? <Link href={href(page - 1)} /> : <span aria-disabled />}
        >
          <ChevronLeft data-icon="inline-start" />
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={to >= total}
          nativeButton={false}
          render={to < total ? <Link href={href(page + 1)} /> : <span aria-disabled />}
        >
          Next
          <ChevronRight data-icon="inline-end" />
        </Button>
      </div>
    </div>
  );
}
