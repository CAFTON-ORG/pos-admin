import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { AppSidebar } from "@/components/app-sidebar";
import { ModeToggle } from "@/components/mode-toggle";
import { api } from "@/lib/api";
import type { PlatformAdmin, Stats } from "@/lib/types";

/** Every signed-in page: the sidebar, and a slim top bar. */
export default async function AdminLayout({ children }: LayoutProps<"/">) {
  const [admin, stats] = await Promise.all([api<PlatformAdmin>("/me"), api<Stats>("/stats")]);

  return (
    <SidebarProvider>
      <AppSidebar admin={admin} pending={stats.requests.pending} />
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-5" />
          <span className="text-sm text-muted-foreground">Cafton POS · Platform admin</span>
          <ModeToggle className="ml-auto" />
        </header>
        <main className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
