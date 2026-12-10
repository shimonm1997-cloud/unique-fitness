/**
 * TODO(brand): להחליף בקובץ הלוגו המקורי (SVG) ב-public/brand/logo.svg.
 * עד אז — סימן מילולי זמני בלבד, ללא סמל, כדי לא "לצייר מחדש" את הלוגו של העסק.
 */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex flex-col items-center leading-none ${className}`} aria-label="Unique Fitness">
      <span className="font-display text-2xl font-semibold lowercase tracking-wide text-gold-grad">unique</span>
      <span className="mt-0.5 text-[9px] font-semibold tracking-[.45em] text-gold/80" dir="ltr">FITNESS</span>
    </span>
  );
}
