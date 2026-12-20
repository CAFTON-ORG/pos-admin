import Image from "next/image";
import { cn } from "@/lib/utils";

/** The Cafton POS logo tile (`public/cafton-logo.png`, as in pos-web), with "Admin" beside it when asked. */
export function CaftonLogo({
  size = 32,
  withWordmark = false,
  className,
}: {
  size?: number;
  withWordmark?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image
        src="/cafton-logo.png"
        alt={withWordmark ? "" : "Cafton POS Admin"}
        width={size}
        height={size}
        preload
        className="shrink-0 rounded-[22%] shadow-xs"
      />
      {withWordmark && (
        <span className="flex flex-col leading-tight">
          <span className="font-heading text-sm font-semibold tracking-tight">Cafton POS</span>
          <span className="text-xs text-muted-foreground">Platform admin</span>
        </span>
      )}
    </span>
  );
}
