"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Check, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { approveRequest, rejectRequest } from "@/lib/actions";
import type { BusinessRequest } from "@/lib/types";

/**
 * Approve (confirmed) or reject (with an optional reason, emailed to them) a
 * waiting request. Approving makes the business for them at once.
 */
export function RequestActions({ request }: { request: Pick<BusinessRequest, "id" | "name" | "user"> }) {
  const [open, setOpen] = useState<"approve" | "reject" | null>(null);
  const [reason, setReason] = useState("");
  const [pending, startTransition] = useTransition();
  const who = request.user.name || request.user.email;

  function decide(kind: "approve" | "reject") {
    startTransition(async () => {
      const { error } = kind === "approve" ? await approveRequest(request.id) : await rejectRequest(request.id, reason);
      if (error) {
        toast.error(error);
        return;
      }
      toast.success(kind === "approve" ? `${request.name} was created for ${who}.` : `Rejected ${request.name}.`);
      setOpen(null);
      setReason("");
    });
  }

  const close = (next: boolean) => !next && !pending && setOpen(null);

  return (
    <div className="flex justify-end gap-2">
      <Button variant="outline" size="sm" onClick={() => setOpen("reject")}>
        <X data-icon="inline-start" />
        Reject
      </Button>
      <Button size="sm" onClick={() => setOpen("approve")}>
        <Check data-icon="inline-start" />
        Approve
      </Button>

      <AlertDialog open={open === "approve"} onOpenChange={close}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Approve {request.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              The business is created for {who} right away, ready to use, and they get an email.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={pending} onClick={() => decide("approve")}>
              {pending && <Spinner data-icon="inline-start" />}
              Approve
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={open === "reject"} onOpenChange={close}>
        <DialogContent>
          <form
            className="contents"
            onSubmit={(event) => {
              event.preventDefault();
              decide("reject");
            }}
          >
            <DialogHeader>
              <DialogTitle>Reject {request.name}?</DialogTitle>
              <DialogDescription>{who} gets an email. They can send a new request later.</DialogDescription>
            </DialogHeader>
            <Field>
              <FieldLabel htmlFor={`reason-${request.id}`}>Reason (optional)</FieldLabel>
              <Textarea
                id={`reason-${request.id}`}
                value={reason}
                maxLength={500}
                onChange={(event) => setReason(event.target.value)}
                placeholder="For example: this looks like a duplicate of their other business."
              />
              <FieldDescription>Included in the email and shown to them in the app.</FieldDescription>
            </Field>
            <DialogFooter>
              <DialogClose render={<Button type="button" variant="outline" disabled={pending} />}>Cancel</DialogClose>
              <Button type="submit" variant="destructive" disabled={pending}>
                {pending && <Spinner data-icon="inline-start" />}
                Reject request
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
