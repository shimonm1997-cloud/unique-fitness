"use client";
import { useActionState } from "react";
import { login } from "./actions";

const input = "mt-2 block h-13 w-full border border-line bg-coal px-4 text-lg text-white focus:border-gold focus:outline-none!";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="mt-7 space-y-5">
      <input type="hidden" name="next" value={next} />
      <label className="block">
        <span className="text-bone/85">שם משתמש</span>
        <input name="user" dir="ltr" autoComplete="username" autoCapitalize="none" spellCheck={false} required defaultValue={state?.user} className={input} />
      </label>
      <label className="block">
        <span className="text-bone/85">סיסמה</span>
        <input name="pass" type="password" dir="ltr" autoComplete="current-password" required className={input} />
      </label>
      {state && <p role="alert" className="text-[#ff9b8a]">{state.error}</p>}
      <button disabled={pending} className="h-14 w-full bg-gold text-lg font-bold text-ink transition-colors hover:bg-gold-hi disabled:opacity-60">{pending ? "בודק…" : "כניסה"}</button>
    </form>
  );
}
