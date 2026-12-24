const links = [
  { id: "site", href: "/admin/site", label: "תוכן ומחירים" },
  { id: "training", href: "/admin/training", label: "תוכניות אימון" },
] as const;

export function AdminNav({ current }: { current: (typeof links)[number]["id"] }) {
  return (
    <nav className="mb-6 flex flex-wrap gap-2 text-sm print:hidden" aria-label="ניהול">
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
    </nav>
  );
}
