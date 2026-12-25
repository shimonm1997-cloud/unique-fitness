import type { ReactNode } from "react";
import { logout } from "./login/actions";

const links = [
  { id: "coaches", href: "/admin/coaches", label: "צוות ושאלונים" },
  { id: "site", href: "/admin/site", label: "תוכן ומחירים" },
  { id: "training", href: "/admin/training", label: "תוכניות אימון" },
] as const;

export function AdminNav({ current, children }: { current: (typeof links)[number]["id"]; children?: ReactNode }) {
  return (
    <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm print:hidden" aria-label="ניהול">
      {links.map((l) => (
        <a
          key={l.id}
          href={l.href}
          aria-current={current === l.id ? "page" : undefined}
          className={`rounded-full border px-4 py-2 ${current === l.id ? "border-gold text-gold-hi" : "border-bone/15 hover:border-bone/40"}`}
        >
          {l.label}
        </a>
      ))}
      <div className="ms-auto flex items-center gap-2">
        {children}
        <form action={logout}>
          <button className="px-3 py-2 text-bone/75 hover:text-gold-hi">יציאה</button>
        </form>
      </div>
    </nav>
  );
}
