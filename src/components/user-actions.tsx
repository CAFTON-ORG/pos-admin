"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Ban, CircleCheck, Eye, MoreHorizontal, Trash2 } from "lucide-react";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { blockUser, deleteUser, unblockUser, type ActionResult } from "@/lib/actions";
import type { User } from "@/lib/types";

type Confirm = "block" | "unblock" | "delete";

const name = (user: Pick<User, "name" | "email">) => user.name || user.email;

/**
 * Block, unblock or delete an account, each confirmed first. Used as a row
 * menu in the users list (`variant="menu"`) and as buttons on a user's page.
 */
export function UserActions({
  user,
  variant = "menu",
}: {
  user: Pick<User, "id" | "name" | "email" | "status" | "businessesOwned">;
  variant?: "menu" | "buttons";
}) {
  const router = useRouter();
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [pending, startTransition] = useTransition();
  const blocked = user.status === "BLOCKED";

  function run(action: () => Promise<ActionResult>, done: string, after?: () => void) {
    startTransition(async () => {
      const { error } = await action();
      if (error) {
        toast.error(error);
        return;
      }
      toast.success(done);
      setConfirm(null);
      after?.();
    });
  }

  const dialogs = {
    block: {
      title: `Block ${name(user)}?`,
      description:
        "They're signed out everywhere right away and can't sign in until you unblock them. Their businesses keep working for their staff.",
      confirm: "Block",
      destructive: true,
      onConfirm: () => run(() => blockUser(user.id), `${name(user)} is blocked.`),
    },
    unblock: {
      title: `Unblock ${name(user)}?`,
      description: "They can sign in again with their usual password or Google account.",
      confirm: "Unblock",
      destructive: false,
      onConfirm: () => run(() => unblockUser(user.id), `${name(user)} can sign in again.`),
    },
    delete: {
      title: `Delete ${name(user)}?`,
      description:
        user.businessesOwned > 0
          ? `This can't be undone. They lose their account and leave every business, and the ${
              user.businessesOwned === 1 ? "business they own is" : `${user.businessesOwned} businesses they own are`
            } deleted too, signing out everyone working there. Their name stays on past sales.`
          : "This can't be undone. They lose their account and leave every business they work in. Their name stays on past sales, and the email can sign up again.",
      confirm: "Delete account",
      destructive: true,
      onConfirm: () => run(() => deleteUser(user.id), `${name(user)} was deleted.`, () => router.push("/users")),
    },
  } as const;
  const shown = confirm ? dialogs[confirm] : null;

  return (
    <>
      {variant === "menu" ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Actions for ${name(user)}`}
                className="text-muted-foreground"
              />
            }
          >
            <MoreHorizontal />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem render={<Link href={`/users/${user.id}`} />}>
              <Eye />
              View details
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {blocked ? (
              <DropdownMenuItem onClick={() => setConfirm("unblock")}>
                <CircleCheck />
                Unblock
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem onClick={() => setConfirm("block")}>
                <Ban />
                Block
              </DropdownMenuItem>
            )}
            <DropdownMenuItem variant="destructive" onClick={() => setConfirm("delete")}>
              <Trash2 />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <div className="flex flex-wrap gap-2">
          {blocked ? (
            <Button variant="outline" onClick={() => setConfirm("unblock")}>
              <CircleCheck data-icon="inline-start" />
              Unblock
            </Button>
          ) : (
            <Button variant="outline" onClick={() => setConfirm("block")}>
              <Ban data-icon="inline-start" />
              Block
            </Button>
          )}
          <Button variant="destructive" onClick={() => setConfirm("delete")}>
            <Trash2 data-icon="inline-start" />
            Delete
          </Button>
        </div>
      )}

      <AlertDialog open={!!confirm} onOpenChange={(open) => !open && !pending && setConfirm(null)}>
        <AlertDialogContent>
          {shown && (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>{shown.title}</AlertDialogTitle>
                <AlertDialogDescription>{shown.description}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  variant={shown.destructive ? "destructive" : "default"}
                  disabled={pending}
                  onClick={shown.onConfirm}
                >
                  {pending && <Spinner data-icon="inline-start" />}
                  {shown.confirm}
                </AlertDialogAction>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
