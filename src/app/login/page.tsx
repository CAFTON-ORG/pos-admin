import type { Metadata } from "next";
import { CaftonLogo } from "@/components/cafton-logo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in · Cafton POS Admin" };

/** Sign-in only: the one platform admin account is seeded in pos-api. No sign-up, no reset. */
export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { expired } = await searchParams;
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/40 px-4 py-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <CaftonLogo size={40} withWordmark className="self-center" />
        <LoginForm expired={expired === "1"} />
      </div>
    </main>
  );
}
