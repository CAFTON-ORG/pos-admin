import { Badge } from "@/components/ui/badge";
import { REQUEST_STATUS_LABELS } from "@/lib/format";
import type { RequestStatus } from "@/lib/types";

const REQUEST_VARIANT = {
  PENDING: "default",
  APPROVED: "secondary",
  REJECTED: "destructive",
  CANCELLED: "outline",
} as const;

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  return <Badge variant={REQUEST_VARIANT[status]}>{REQUEST_STATUS_LABELS[status]}</Badge>;
}
