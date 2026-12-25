const TZ = "Asia/Jerusalem";
const date = new Intl.DateTimeFormat("he-IL", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" });
const dateTime = new Intl.DateTimeFormat("he-IL", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

export const formatDate = (d: Date | string) => date.format(new Date(d));
export const formatDateTime = (d: Date | string) => dateTime.format(new Date(d));

/** מנרמל טלפון לספרות בפורמט בינלאומי (0501234567 → 972501234567). null = לא תקין. */
export function normalizePhone(input: string): string | null {
  if (/[^\d\s()+.\-\u200e\u200f\u202a-\u202e]/.test(input)) return null;
  let d = input.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = `972${d.slice(1)}`;
  if (d.startsWith("9720")) d = `972${d.slice(4)}`;
  if (d.startsWith("972")) return /^972(5\d{8}|7\d{8}|[23489]\d{7})$/.test(d) ? d : null;
  return /^[1-9]\d{8,14}$/.test(d) && input.trim().match(/^(\+|00)/) ? d : null;
}

/** 972501234567 → 050-1234567 */
export function displayPhone(d: string): string {
  if (!d.startsWith("972")) return `+${d}`;
  const local = `0${d.slice(3)}`;
  const cut = local.length === 10 ? 3 : 2;
  return `${local.slice(0, cut)}-${local.slice(cut)}`;
}
