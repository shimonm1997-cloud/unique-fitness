"use client";
import { useMemo, useState, useTransition, type ReactNode } from "react";
import { AUDIENCES, BILLING_TYPES, PLAN_FAMILIES } from "@/catalog/schema";
import type { Audience, AudienceCopy, Plan, Promotion, SectionKey, SiteContent, Testimonial } from "@/catalog/types";
import { formatILS, priceFor } from "@/catalog/pricing";
import { FAMILY_TITLE } from "@/catalog/select";
import { resolveCheckout } from "@/lib/checkout";
import { resetSiteSection, saveSiteSection, type FieldError } from "./actions";
import { Area, Field, inputCls, Lines, ListEditor, MediaField, MediaFilesList, Num, PairsEditor, Select, Text, Toggle } from "./fields";

type Tab = { id: string; label: string; sections: SectionKey[] };

const TABS: Tab[] = [
  { id: "plans", label: "מסלולים ומחירים", sections: ["plans", "pricing"] },
  { id: "links", label: "קישורי רכישה (Arbox)", sections: ["checkout", "plans"] },
  { id: "promotions", label: "מבצעים", sections: ["promotions"] },
  { id: "copy", label: "תוכן", sections: ["copy"] },
  { id: "media", label: "תמונות וסרטונים", sections: ["media"] },
  { id: "testimonials", label: "המלצות", sections: ["testimonials"] },
  { id: "faq", label: "שאלות ותשובות", sections: ["faq"] },
];

const AUD_LABEL: Record<Audience, string> = { men: "גברים", women: "נשים" };
const BILLING_LABEL: Record<Plan["billing"], string> = { monthly: "חודשי מתחדש", commitment: "התחייבות לתקופה", "one-time": "תשלום חד־פעמי" };
const SCOPE_OPTIONS = [{ v: "all", l: "שני המתחמים" }, { v: "men", l: "גברים" }, { v: "women", l: "נשים" }] as const;
const TOKENS_HINT = "תגיות מחיר מחושבות: {price:trial-month} מחיר אתר, {store:trial-month} מחיר במקום, {total:commit-12} סה״כ לתקופה, {discount} אחוז הנחת האתר.";

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function Section({ title, children, hint }: { title: string; children: ReactNode; hint?: string }) {
  return (
    <section className="border border-bone/10 bg-coal p-5 md:p-6">
      <h3 className="text-lg font-bold">{title}</h3>
      {hint && <p className="mt-1 text-sm text-bone/60">{hint}</p>}
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

export function SiteEditor({ initial, defaults, edited, storage, mediaFiles }: {
  initial: SiteContent;
  defaults: SiteContent;
  edited: Partial<Record<SectionKey, string>>;
  storage: boolean;
  mediaFiles: string[];
}) {
  const [base, setBase] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [editedAt, setEditedAt] = useState(edited);
  const [tab, setTab] = useState(TABS[0].id);
  const [msg, setMsg] = useState<{ ok: boolean; text: string; fields?: FieldError[] } | null>(null);
  const [pending, start] = useTransition();

  const current = TABS.find((t) => t.id === tab)!;
  const dirtyKeys = (keys: SectionKey[]) => keys.filter((k) => !same(draft[k], base[k]));
  const tabDirty = (t: Tab) => dirtyKeys(t.sections).length > 0;

  function update<K extends SectionKey>(key: K, fn: (v: SiteContent[K]) => SiteContent[K]) {
    setDraft((d) => ({ ...d, [key]: fn(structuredClone(d[key])) }));
  }

  const save = () => {
    const keys = dirtyKeys(current.sections);
    if (!keys.length) return;
    start(async () => {
      for (const k of keys) {
        const r = await saveSiteSection(k, draft[k]);
        if (!r.ok) { setMsg({ ok: false, text: r.error, fields: r.fields }); return; }
        setBase((b) => ({ ...b, [k]: draft[k] }));
        setEditedAt((e) => ({ ...e, [k]: r.updatedAt }));
      }
      setMsg({ ok: true, text: "נשמר. האתר מתעדכן עכשיו." });
    });
  };

  const reset = () => {
    if (!confirm("להחזיר את האזורים בלשונית הזו לברירת המחדל? השינויים השמורים יימחקו.")) return;
    start(async () => {
      for (const k of current.sections) {
        const r = await resetSiteSection(k);
        if (!r.ok) { setMsg({ ok: false, text: r.error }); return; }
        setBase((b) => ({ ...b, [k]: defaults[k] }));
        setDraft((d) => ({ ...d, [k]: defaults[k] }));
        setEditedAt((e) => { const n = { ...e }; delete n[k]; return n; });
      }
      setMsg({ ok: true, text: "הוחזר לברירת המחדל." });
    });
  };

  return (
    <div>
      <MediaFilesList files={mediaFiles} />
      <h1 className="text-3xl font-black">תוכן ומחירים</h1>
      <p className="mt-2 text-sm text-bone/60">כל שינוי כאן מתעדכן באתר מיד אחרי שמירה. שדות לא תקינים לא נשמרים.</p>
      {!storage && (
        <p className="mt-4 border border-gold/40 bg-gold/10 p-3 text-sm">
          מסד הנתונים לא מחובר (DATABASE_URL), ולכן אי אפשר לשמור. אפשר לעיין ולערוך לבדיקה; לשמירה – לחבר מסד ולהריץ את <code dir="ltr">db/schema.sql</code>.
        </p>
      )}

      <nav className="sticky top-0 z-10 -mx-4 mt-6 flex gap-1 overflow-x-auto border-b border-bone/10 bg-ink/95 px-4 backdrop-blur md:-mx-8 md:px-8" aria-label="אזורי עריכה">
        {TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => { setTab(t.id); setMsg(null); }}
            className={`-mb-px whitespace-nowrap border-b-2 px-3 py-3 text-sm ${tab === t.id ? "border-gold text-bone" : "border-transparent text-bone/60 hover:text-bone"}`}>
            {t.label}{tabDirty(t) && <span className="ms-1 text-gold" aria-label="יש שינויים שלא נשמרו">●</span>}
          </button>
        ))}
      </nav>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="button" onClick={save} disabled={!storage || pending || !tabDirty(current)}
          className="h-11 bg-gold px-6 text-sm font-bold text-ink disabled:opacity-40">{pending ? "שומר…" : "שמירה"}</button>
        <button type="button" disabled={pending || !tabDirty(current)} onClick={() => setDraft((d) => { const n = { ...d }; for (const k of current.sections) (n as Record<SectionKey, unknown>)[k] = base[k]; return n; })}
          className="h-11 border border-bone/20 px-4 text-sm disabled:opacity-40">ביטול שינויים</button>
        <button type="button" disabled={!storage || pending || !current.sections.some((k) => editedAt[k])} onClick={reset}
          className="h-11 px-2 text-sm text-bone/60 underline-offset-4 hover:underline disabled:opacity-30">החזרה לברירת מחדל</button>
        <span className="text-xs text-bone/50">
          {current.sections.map((k) => editedAt[k] ? `נערך ${new Date(editedAt[k]!).toLocaleString("he-IL")}` : null).filter(Boolean)[0] ?? "ברירת מחדל מהקוד"}
        </span>
      </div>
      {msg && (
        <div role="status" className={`mt-4 border p-3 text-sm ${msg.ok ? "border-emerald-500/40 bg-emerald-500/10" : "border-red-400/50 bg-red-500/10"}`}>
          {msg.text}
          {msg.fields && <ul className="mt-2 list-disc ps-5 text-xs">{msg.fields.map((f, i) => <li key={i}><code dir="ltr">{f.path}</code>: {f.message}</li>)}</ul>}
        </div>
      )}

      <div className="mt-6 space-y-6">
        {tab === "plans" && <PlansTab draft={draft} update={update} />}
        {tab === "links" && <LinksTab draft={draft} update={update} />}
        {tab === "promotions" && <PromotionsTab draft={draft} update={update} />}
        {tab === "copy" && <CopyTab draft={draft} update={update} />}
        {tab === "media" && <MediaTab draft={draft} update={update} />}
        {tab === "testimonials" && <TestimonialsTab draft={draft} update={update} />}
        {tab === "faq" && <FaqTab draft={draft} update={update} />}
      </div>
    </div>
  );
}

type TabProps = { draft: SiteContent; update: <K extends SectionKey>(key: K, fn: (v: SiteContent[K]) => SiteContent[K]) => void };

/* ───────────── מסלולים ומחירים ───────────── */

function PlansTab({ draft, update }: TabProps) {
  const ctx = { pricing: draft.pricing, promotions: draft.promotions };
  return (
    <>
      <Section title="הגדרות מחיר כלליות">
        <div className="grid gap-4 md:grid-cols-2">
          <Num label="הנחת רכישה באתר (%)" value={draft.pricing.onlineDiscountPercent} onChange={(v) => update("pricing", (p) => ({ ...p, onlineDiscountPercent: v ?? 0 }))} hint="חלה על מסלולים שמסומן בהם 'הנחת אתר'" />
          <div className="pt-6"><Toggle label="עיגול מחיר האתר כלפי מטה לשקל שלם" checked={draft.pricing.roundDownToShekel} onChange={(v) => update("pricing", (p) => ({ ...p, roundDownToShekel: v }))} /></div>
        </div>
      </Section>
      <Section title="מסלולים" hint="מסלולים מאותה קבוצה מוצגים בכרטיס אחד עם בורר (למשל 1 / 2 / 3 בשבוע). הסדר נקבע לפי 'סדר תצוגה'.">
        <ListEditor<Plan> items={draft.plans} onChange={(v) => update("plans", () => v)} addLabel="מסלול חדש"
          title={(p) => {
            const pr = priceFor(p, ctx);
            return `${p.active ? "" : "(מוסתר) "}${p.name || "מסלול חדש"} · ${formatILS(pr.siteMonthly)}${p.billing === "one-time" ? "" : " לחודש"}`;
          }}
          create={() => ({ id: `plan-${Date.now().toString(36).slice(-4)}`, active: false, order: 50, audiences: ["men", "women"], family: "group", name: "", shortName: "", tagline: "", sessionsPerWeek: 2, billing: "monthly", storeMonthly: 0, onlineDiscount: true, features: [], checkout: { men: "", women: "" } })}
          render={(p, set, i) => {
            const pr = priceFor(p, ctx);
            return (
              <>
                <div className="flex flex-wrap gap-6">
                  <Toggle label="מוצג באתר" checked={p.active} onChange={(active) => set({ ...p, active })} />
                  {AUDIENCES.map((a) => (
                    <Toggle key={a} label={`מתחם ${AUD_LABEL[a]}`} checked={p.audiences.includes(a)}
                      onChange={(on) => set({ ...p, audiences: on ? [...new Set([...p.audiences, a])] : p.audiences.filter((x) => x !== a) })} />
                  ))}
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  <Text label="שם המסלול" value={p.name} onChange={(name) => set({ ...p, name })} />
                  <Text label="שם קצר (בבורר)" value={p.shortName} onChange={(shortName) => set({ ...p, shortName })} />
                  <Text label="מזהה (באנגלית)" dir="ltr" value={p.id} onChange={(id) => set({ ...p, id })} hint="משמש בקישורים ובמדידה. עדיף לא לשנות מסלול קיים." />
                  <Select label="קבוצה" value={p.family} onChange={(family) => set({ ...p, family })} options={PLAN_FAMILIES.map((f) => ({ v: f, l: FAMILY_TITLE[f] }))} />
                  <Select label="סוג חיוב" value={p.billing} onChange={(billing) => set({ ...p, billing })} options={BILLING_TYPES.map((b) => ({ v: b, l: BILLING_LABEL[b] }))} />
                  <Num label="אימונים בשבוע (מקסימום)" value={p.sessionsPerWeek} onChange={(v) => set({ ...p, sessionsPerWeek: v ?? 1 })} />
                  {p.billing === "commitment" && <Num label="חודשי התחייבות" value={p.commitmentMonths} optional onChange={(commitmentMonths) => set({ ...p, commitmentMonths })} />}
                  {p.billing === "commitment" && <Num label="מקסימום תשלומים בכרטיס" value={p.maxInstallments} optional onChange={(maxInstallments) => set({ ...p, maxInstallments })} />}
                  <Num label="סדר תצוגה" value={p.order} onChange={(v) => set({ ...p, order: v ?? 0 })} />
                </div>
                <Text label="משפט קצר" value={p.tagline} onChange={(tagline) => set({ ...p, tagline })} />
                <div className="grid gap-4 border-t border-bone/10 pt-4 md:grid-cols-3">
                  <Num label={p.billing === "one-time" ? "מחיר במקום / מחיר קודם (₪)" : "מחיר במקום / מחיר קודם (₪ לחודש)"} value={p.storeMonthly} step={0.01} onChange={(v) => set({ ...p, storeMonthly: v ?? 0 })} />
                  <Num label="מחיר אתר קבוע (₪)" value={p.siteFixedPrice} optional step={0.01} onChange={(v) => set({ ...p, siteFixedPrice: v ?? null })} hint="ריק = מחושב מהנחת האתר" />
                  <div className="pt-6"><Toggle label="הנחת אתר חלה על המסלול" checked={p.onlineDiscount} onChange={(onlineDiscount) => set({ ...p, onlineDiscount })} /></div>
                </div>
                <p className="bg-ink/60 p-3 text-sm text-bone/80">
                  באתר: <b className="text-gold-hi">{formatILS(pr.siteMonthly)}</b>{p.billing !== "one-time" && " לחודש"}
                  {p.billing === "commitment" && <> · סה״כ {formatILS(pr.siteTotal)} ל-{pr.months} חודשים</>}
                  {pr.hasDiscount && <> · חיסכון {pr.savingPercent}%</>}
                  {pr.promo && <> · מבצע: {pr.promo.label}</>}
                </p>
                <Lines label="מה כלול" value={p.features} onChange={(features) => set({ ...p, features })} />
                <Text label="תגית על הכרטיס (לא חובה)" value={p.badge} onChange={(badge) => set({ ...p, badge: badge || undefined })} placeholder="הכי משתלם" />
                <button type="button" className="text-xs text-bone/60 underline-offset-4 hover:underline"
                  onClick={() => update("plans", (list) => [...list.slice(0, i + 1), { ...structuredClone(p), id: `${p.id}-copy`, active: false }, ...list.slice(i + 1)])}>שכפול המסלול</button>
              </>
            );
          }} />
      </Section>
    </>
  );
}

/* ───────────── קישורי רכישה ───────────── */

function LinksTab({ draft, update }: TabProps) {
  const reasons = { disabled: "מתג הרכישה כבוי", "no-link": "חסר קישור", "plan-unavailable": "המסלול מוסתר / לא זמין למתחם" } as const;
  return (
    <>
      <Section title="מצב הרכישה באתר" hint="כל עוד המתג כבוי, כל כפתורי ההצטרפות מובילים לעמוד סיכום עם הצטרפות בוואטסאפ – גם אם הוזנו קישורים.">
        <Toggle label="הרכישה באתר פעילה" checked={draft.checkout.enabled} onChange={(enabled) => update("checkout", (c) => ({ ...c, enabled }))}
          hint="להפעיל רק אחרי שבדקתם כל קישור ידנית: המחיר, המסלול ודף התשלום ב-Arbox." />
        <Area label="טקסט במצב הכנה" value={draft.checkout.pendingNote} onChange={(pendingNote) => update("checkout", (c) => ({ ...c, pendingNote }))} />
      </Section>
      <Section title="קישור לכל מסלול ומתחם" hint="קישור לפריט בחנות של Arbox, במחיר האתר. מתחיל ב-https://. ריק = הכפתור נשאר במצב הכנה.">
        <div className="space-y-5">
          {draft.plans.map((p, i) => {
            const ctx = { pricing: draft.pricing, promotions: draft.promotions };
            const pr = priceFor(p, ctx);
            return (
              <div key={p.id + i} className="border-t border-bone/10 pt-4">
                <p className="font-medium">{p.name} <span className="text-sm text-bone/60">· {formatILS(pr.chargeNow)}{p.billing === "commitment" ? ` לתקופה (${pr.installments} תשלומים)` : p.billing === "monthly" ? " לחודש" : ""}</span></p>
                <div className="mt-3 grid gap-4 md:grid-cols-2">
                  {AUDIENCES.map((a) => {
                    const st = resolveCheckout(draft, p, a);
                    return (
                      <Field key={a} label={`מתחם ${AUD_LABEL[a]}`} hint={st.status === "ready" ? "✓ פעיל" : `במצב הכנה: ${reasons[st.reason]}`}>
                        <input className={inputCls} dir="ltr" placeholder="https://" value={p.checkout[a]} disabled={!p.audiences.includes(a)}
                          onChange={(e) => update("plans", (list) => list.map((x, k) => (k === i ? { ...x, checkout: { ...x.checkout, [a]: e.target.value.trim() } } : x)))} />
                      </Field>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </Section>
    </>
  );
}

/* ───────────── מבצעים ───────────── */

function PromotionsTab({ draft, update }: TabProps) {
  return (
    <Section title="מבצעים והנחות" hint="מבצע אמיתי בלבד, עם תאריכים. באתר מוצג רק הכיתוב שלו והמחיר – בלי שעוני ספירה לאחור. אם הנחת האתר הרגילה גבוהה יותר, היא נשארת.">
      <ListEditor<Promotion> items={draft.promotions} onChange={(v) => update("promotions", () => v)} addLabel="מבצע חדש" max={20}
        title={(p) => `${p.active ? "" : "(כבוי) "}${p.label || "מבצע חדש"} · ${p.discountPercent}%`}
        create={() => ({ id: `promo-${Date.now().toString(36).slice(-4)}`, active: false, label: "", discountPercent: 15, planIds: [], startsAt: "", endsAt: "" })}
        render={(p, set) => (
          <>
            <Toggle label="פעיל" checked={p.active} onChange={(active) => set({ ...p, active })} />
            <div className="grid gap-4 md:grid-cols-3">
              <Text label="כיתוב על הכרטיס" value={p.label} onChange={(label) => set({ ...p, label })} placeholder="מבצע פתיחה" />
              <Num label="הנחה מהמחיר במקום (%)" value={p.discountPercent} onChange={(v) => set({ ...p, discountPercent: v ?? 0 })} />
              <Text label="מזהה" dir="ltr" value={p.id} onChange={(id) => set({ ...p, id })} />
              <Field label="מתאריך"><input type="date" className={inputCls} value={p.startsAt} onChange={(e) => set({ ...p, startsAt: e.target.value })} /></Field>
              <Field label="עד תאריך (כולל)"><input type="date" className={inputCls} value={p.endsAt} onChange={(e) => set({ ...p, endsAt: e.target.value })} /></Field>
            </div>
            <Field label="חל על" hint="בלי סימון = כל המסלולים">
              <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                {draft.plans.map((pl) => (
                  <Toggle key={pl.id} label={pl.name} checked={p.planIds.includes(pl.id)}
                    onChange={(on) => set({ ...p, planIds: on ? [...p.planIds, pl.id] : p.planIds.filter((x) => x !== pl.id) })} />
                ))}
              </div>
            </Field>
          </>
        )} />
    </Section>
  );
}

/* ───────────── תוכן ───────────── */

function AudienceCopyEditor({ value, set }: { value: AudienceCopy; set: (v: AudienceCopy) => void }) {
  return (
    <>
      <Text label="שם המתחם" value={value.label} onChange={(label) => set({ ...value, label })} />
      <div className="grid gap-4 md:grid-cols-3">
        <Text label="Hero – שורה עליונה" value={value.hero.eyebrow} onChange={(eyebrow) => set({ ...value, hero: { ...value.hero, eyebrow } })} />
        <Text label="Hero – כותרת" value={value.hero.title} onChange={(title) => set({ ...value, hero: { ...value.hero, title } })} />
        <Text label="Hero – כותרת בזהב" value={value.hero.titleAccent} onChange={(titleAccent) => set({ ...value, hero: { ...value.hero, titleAccent } })} />
      </div>
      <Area label="Hero – טקסט" value={value.hero.sub} onChange={(sub) => set({ ...value, hero: { ...value.hero, sub } })} />
      <Text label="כרטיס המתחם – כותרת" value={value.compound.title} onChange={(title) => set({ ...value, compound: { ...value.compound, title } })} />
      <Area label="כרטיס המתחם – טקסט" value={value.compound.text} onChange={(text) => set({ ...value, compound: { ...value.compound, text } })} />
      <Lines label="כרטיס המתחם – נקודות" value={value.compound.points} onChange={(points) => set({ ...value, compound: { ...value.compound, points } })} />
      <Text label="השיטה – משפט מרכזי" value={value.solutionTitle} onChange={(solutionTitle) => set({ ...value, solutionTitle })} />
      <Area label="השיטה – הסבר" value={value.solutionSub} onChange={(solutionSub) => set({ ...value, solutionSub })} />
      <Field label="מסגרת האימונים (בוקר / ערב וכו׳)"><div className="mt-2"><PairsEditor items={value.schedule} onChange={(schedule) => set({ ...value, schedule })} addLabel="שורה" max={4} /></div></Field>
    </>
  );
}

function CopyTab({ draft, update }: TabProps) {
  const c = draft.copy;
  const set = (fn: (v: SiteContent["copy"]) => SiteContent["copy"]) => update("copy", fn);
  return (
    <>
      <p className="text-sm text-bone/60">{TOKENS_HINT}</p>
      {AUDIENCES.map((a) => (
        <Section key={a} title={`מתחם ${AUD_LABEL[a]}`} hint="מוצג כשהגולש בוחר את המתחם הזה.">
          <AudienceCopyEditor value={c[a]} set={(v) => set((x) => ({ ...x, [a]: v }))} />
        </Section>
      ))}
      <Section title="עובדות מתחת ל-Hero" hint="עד 4. רק עובדות אמיתיות.">
        <ListEditor items={c.facts} max={4} addLabel="עובדה" onChange={(facts) => set((x) => ({ ...x, facts }))} create={() => ({ big: "", small: "" })} title={(f) => `${f.big} – ${f.small}`}
          render={(f, s) => (<div className="grid gap-4 md:grid-cols-2"><Text label="גדול" value={f.big} onChange={(big) => s({ ...f, big })} /><Text label="קטן" value={f.small} onChange={(small) => s({ ...f, small })} /></div>)} />
      </Section>
      <Section title="למה יוניק (בידול)">
        <div className="grid gap-4 md:grid-cols-2">
          <Text label="כותרת" value={c.differentiation.title} onChange={(title) => set((x) => ({ ...x, differentiation: { ...x.differentiation, title } }))} />
          <Text label="כותרת בזהב" value={c.differentiation.titleAccent} onChange={(titleAccent) => set((x) => ({ ...x, differentiation: { ...x.differentiation, titleAccent } }))} />
        </div>
        <Area label="טקסט" value={c.differentiation.sub} onChange={(sub) => set((x) => ({ ...x, differentiation: { ...x.differentiation, sub } }))} />
        <PairsEditor items={c.differentiation.items} max={9} addLabel="יתרון" onChange={(items) => set((x) => ({ ...x, differentiation: { ...x.differentiation, items } }))} />
      </Section>
      <Section title="מיתוסים">
        <PairsEditor items={c.myths} max={6} addLabel="מיתוס" onChange={(myths) => set((x) => ({ ...x, myths }))} />
      </Section>
      <Section title="הפניקס (המותג)">
        <div className="grid gap-4 md:grid-cols-2">
          <Text label="שורה עליונה" value={c.brand.eyebrow} onChange={(eyebrow) => set((x) => ({ ...x, brand: { ...x.brand, eyebrow } }))} />
          <Text label="כותרת" value={c.brand.title} onChange={(title) => set((x) => ({ ...x, brand: { ...x.brand, title } }))} />
        </div>
        <Area label="טקסט" value={c.brand.text} onChange={(text) => set((x) => ({ ...x, brand: { ...x.brand, text } }))} />
        <PairsEditor items={c.brand.pillars} max={4} addLabel="ערך" onChange={(pillars) => set((x) => ({ ...x, brand: { ...x.brand, pillars } }))} />
      </Section>
      <Section title="שלבי השיטה">
        <PairsEditor items={c.method.steps} max={5} addLabel="שלב" onChange={(steps) => set((x) => ({ ...x, method: { steps } }))} />
      </Section>
      <Section title="חוויית האימון והציוד">
        <Text label="כותרת" value={c.experience.title} onChange={(title) => set((x) => ({ ...x, experience: { ...x.experience, title } }))} />
        <Area label="טקסט" value={c.experience.sub} onChange={(sub) => set((x) => ({ ...x, experience: { ...x.experience, sub } }))} />
        <PairsEditor items={c.experience.points} max={6} addLabel="נקודה" onChange={(points) => set((x) => ({ ...x, experience: { ...x.experience, points } }))} />
      </Section>
      <Section title="מי אנחנו">
        <Text label="כותרת" value={c.about.title} onChange={(title) => set((x) => ({ ...x, about: { ...x.about, title } }))} />
        <ListEditor items={c.about.people} max={3} addLabel="אדם" onChange={(people) => set((x) => ({ ...x, about: { ...x.about, people } }))} create={() => ({ name: "", role: "", text: "" })} title={(p) => p.name || "חדש"}
          render={(p, s) => (<><div className="grid gap-4 md:grid-cols-2"><Text label="שם" value={p.name} onChange={(name) => s({ ...p, name })} /><Text label="תפקיד" value={p.role} onChange={(role) => s({ ...p, role })} /></div><Area label="טקסט" rows={4} value={p.text} onChange={(text) => s({ ...p, text })} /></>)} />
      </Section>
      <Section title="אזור סרט התדמית">
        <div className="grid gap-4 md:grid-cols-2">
          <Text label="שורה עליונה" value={c.film.eyebrow} onChange={(eyebrow) => set((x) => ({ ...x, film: { ...x.film, eyebrow } }))} />
          <Text label="כותרת" value={c.film.title} onChange={(title) => set((x) => ({ ...x, film: { ...x.film, title } }))} />
        </div>
        <Area label="טקסט" value={c.film.sub} onChange={(sub) => set((x) => ({ ...x, film: { ...x.film, sub } }))} />
      </Section>
      <Section title="פתיח המסלולים">
        <Text label="כותרת" value={c.plansIntro.title} onChange={(title) => set((x) => ({ ...x, plansIntro: { ...x.plansIntro, title } }))} />
        <Area label="טקסט" value={c.plansIntro.sub} onChange={(sub) => set((x) => ({ ...x, plansIntro: { ...x.plansIntro, sub } }))} />
        <Text label="שורת אמון מתחת למסלולים" value={c.plansIntro.trust} onChange={(trust) => set((x) => ({ ...x, plansIntro: { ...x.plansIntro, trust } }))} />
      </Section>
      <Section title="אזור הסיום">
        <div className="grid gap-4 md:grid-cols-2">
          <Text label="כותרת" value={c.finalCta.title} onChange={(title) => set((x) => ({ ...x, finalCta: { ...x.finalCta, title } }))} />
          <Text label="כותרת בזהב" value={c.finalCta.titleAccent} onChange={(titleAccent) => set((x) => ({ ...x, finalCta: { ...x.finalCta, titleAccent } }))} />
        </div>
        <Area label="טקסט" value={c.finalCta.sub} onChange={(sub) => set((x) => ({ ...x, finalCta: { ...x.finalCta, sub } }))} />
      </Section>
    </>
  );
}

/* ───────────── מדיה ───────────── */

function MediaTab({ draft, update }: TabProps) {
  const m = draft.media;
  const set = (fn: (v: SiteContent["media"]) => SiteContent["media"]) => update("media", fn);
  return (
    <>
      <p className="border border-bone/10 bg-coal p-4 text-sm text-bone/70">
        קבצים חדשים מעלים לתיקייה <code dir="ltr">public/media</code> בפרויקט (או לשירות אחסון עם כתובת https), ואז בוחרים אותם כאן.
        וידאו לרקע: MP4 (H.264), עד ~5MB, בלי סאונד, עם תמונת פתיחה.
      </p>
      <Section title="Hero">
        {AUDIENCES.map((a) => <MediaField key={a} label={`Hero – מתחם ${AUD_LABEL[a]}`} value={m.hero[a]} onChange={(v) => set((x) => ({ ...x, hero: { ...x.hero, [a]: v } }))} />)}
      </Section>
      <Section title="המתחמים">
        {AUDIENCES.map((a) => <MediaField key={a} label={`כרטיס מתחם ${AUD_LABEL[a]}`} value={m.compound[a]} onChange={(v) => set((x) => ({ ...x, compound: { ...x.compound, [a]: v } }))} />)}
      </Section>
      <Section title="סרט תדמית" hint="לרוחב מוצג במחשב, לאורך במובייל. נטען רק בלחיצה. וידאו: MP4 (H.264), עם תמונת פתיחה.">
        <MediaField label="סרט לרוחב (מחשב)" value={m.film.desktop} onChange={(desktop) => set((x) => ({ ...x, film: { ...x.film, desktop } }))} />
        <MediaField label="סרט לאורך (מובייל)" value={m.film.mobile} onChange={(mobile) => set((x) => ({ ...x, film: { ...x.film, mobile } }))} />
      </Section>
      <Section title="אזורים נוספים">
        {AUDIENCES.map((a) => <MediaField key={a} label={`השיטה – מתחם ${AUD_LABEL[a]}`} value={m.method[a]} onChange={(v) => set((x) => ({ ...x, method: { ...x.method, [a]: v } }))} />)}
        <MediaField label="מי אנחנו" value={m.about} onChange={(about) => set((x) => ({ ...x, about }))} />
        <MediaField label="אזור הסיום" value={m.finalCta} onChange={(finalCta) => set((x) => ({ ...x, finalCta }))} />
      </Section>
      {AUDIENCES.map((a) => (
        <Section key={a} title={`גלריה – מתחם ${AUD_LABEL[a]}`} hint="מוצגת רק כשנבחר המתחם הזה. לא לשים תמונות ממתחם אחר.">
          <ListEditor items={m.gallery[a]} max={12} addLabel="תמונה" onChange={(list) => set((x) => ({ ...x, gallery: { ...x.gallery, [a]: list } }))}
            create={() => ({ src: "", alt: "", position: "" })} title={(g) => g.src || "תמונה חדשה"}
            render={(g, s) => (
              <div className="grid gap-4 md:grid-cols-3">
                <Field label="קובץ"><input className={inputCls} dir="ltr" list="media-files" value={g.src} onChange={(e) => s({ ...g, src: e.target.value })} /></Field>
                <Text label="תיאור (alt)" value={g.alt} onChange={(alt) => s({ ...g, alt })} />
                <Text label="מיקוד" dir="ltr" placeholder="50% 40%" value={g.position} onChange={(position) => s({ ...g, position })} />
              </div>
            )} />
        </Section>
      ))}
    </>
  );
}

/* ───────────── המלצות ───────────── */

function TestimonialsTab({ draft, update }: TabProps) {
  return (
    <Section title="המלצות וסיפורי הצלחה" hint="רק המלצות אמיתיות, במילים של המתאמן/ת. המלצה מוצגת באתר רק אם היא פעילה ומסומן שיש אישור פרסום בכתב. המלצה עם וידאו מוצגת באזור הסרטונים.">
      <ListEditor<Testimonial> items={draft.testimonials} onChange={(v) => update("testimonials", () => v)} addLabel="המלצה" max={40}
        title={(t) => `${t.active && t.consent ? "" : "(לא מוצג) "}${t.name || "המלצה חדשה"}${t.video ? " · וידאו" : ""}`}
        create={() => ({ id: `t-${Date.now().toString(36).slice(-5)}`, active: false, consent: false, name: "", audience: "all", quote: "" })}
        render={(t, set) => (
          <>
            <div className="flex flex-wrap gap-6">
              <Toggle label="פעיל" checked={t.active} onChange={(active) => set({ ...t, active })} />
              <Toggle label="יש אישור פרסום בכתב מהמתאמן/ת" checked={t.consent} onChange={(consent) => set({ ...t, consent })} />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <Text label="שם (כפי שאושר לפרסום)" value={t.name} onChange={(name) => set({ ...t, name })} />
              <Text label="פרט מזהה" value={t.meta} onChange={(meta) => set({ ...t, meta })} placeholder="מתאמן כבר 7 שנים" />
              <Select label="מתחם" value={t.audience} options={[...SCOPE_OPTIONS]} onChange={(audience) => set({ ...t, audience })} />
            </div>
            <Area label="ציטוט" value={t.quote} onChange={(quote) => set({ ...t, quote })} />
            <Area label="סיפור הצלחה (לא חובה)" rows={4} value={t.story} onChange={(story) => set({ ...t, story })} />
            <div className="grid gap-4 md:grid-cols-3">
              <Field label="תמונה"><input className={inputCls} dir="ltr" list="media-files" value={t.image ?? ""} onChange={(e) => set({ ...t, image: e.target.value })} /></Field>
              <Field label="וידאו"><input className={inputCls} dir="ltr" list="media-files" value={t.video ?? ""} onChange={(e) => set({ ...t, video: e.target.value })} /></Field>
              <Field label="תמונת פתיחה לווידאו"><input className={inputCls} dir="ltr" list="media-files" value={t.poster ?? ""} onChange={(e) => set({ ...t, poster: e.target.value })} /></Field>
            </div>
            <Text label="מזהה" dir="ltr" value={t.id} onChange={(id) => set({ ...t, id })} />
          </>
        )} />
    </Section>
  );
}

/* ───────────── שאלות ───────────── */

function FaqTab({ draft, update }: TabProps) {
  const count = useMemo(() => draft.faq.length, [draft.faq]);
  return (
    <Section title={`שאלות ותשובות (${count})`} hint={`רק מידע שאושר. ${TOKENS_HINT}`}>
      <ListEditor items={draft.faq} onChange={(v) => update("faq", () => v)} addLabel="שאלה" max={40} create={() => ({ q: "", a: "", audience: "all" as const })} title={(f) => f.q || "שאלה חדשה"}
        render={(f, set) => (
          <>
            <div className="grid gap-4 md:grid-cols-[1fr_12rem]">
              <Text label="שאלה" value={f.q} onChange={(q) => set({ ...f, q })} />
              <Select label="מתחם" value={f.audience} options={[...SCOPE_OPTIONS]} onChange={(audience) => set({ ...f, audience })} />
            </div>
            <Area label="תשובה" rows={4} value={f.a} onChange={(a) => set({ ...f, a })} />
          </>
        )} />
    </Section>
  );
}
