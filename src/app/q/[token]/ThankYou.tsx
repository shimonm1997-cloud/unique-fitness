import { successMessage } from "@/questionnaire/questions";

export function ThankYou() {
  return (
    <div className="m-auto flex max-w-lg flex-col items-center py-16 text-center" role="status">
      <span className="flex size-24 animate-rise items-center justify-center rounded-full border-2 border-gold text-gold-hi">
        <svg viewBox="0 0 24 24" className="size-11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path className="check-draw" d="M4.5 12.5l5 5 10-11" /></svg>
      </span>
      <h1 className="display mt-8 animate-rise text-5xl [animation-delay:.12s] md:text-6xl">{successMessage.split(". ")[0]}.</h1>
      <p className="mt-4 animate-rise text-xl text-bone/85 [animation-delay:.24s]">{successMessage.split(". ")[1]}</p>
    </div>
  );
}
