import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/server/admin-session";
import { safeAdminPath } from "@/lib/admin-auth";
import { Logo } from "@/components/ui/Logo";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "כניסת מנהל", robots: { index: false, follow: false } };

export default async function Login({ searchParams }: PageProps<"/admin/login">) {
  const next = safeAdminPath((await searchParams).next);
  if (await isAdmin()) redirect(next);
  return (
    <main id="main" className="glow-top grain relative flex min-h-svh items-center justify-center overflow-hidden p-5">
      <div className="phoenix-mark pointer-events-none absolute -left-32 bottom-0 size-[34rem] opacity-[.04]" aria-hidden="true" />
      <div className="relative z-10 w-full max-w-sm animate-rise">
        <Logo height={48} />
        <h1 className="display mt-10 text-5xl text-white">כניסת מנהל</h1>
        <LoginForm next={next} />
      </div>
    </main>
  );
}
