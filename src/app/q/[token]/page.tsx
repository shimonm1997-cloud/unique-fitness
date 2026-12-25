import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { coachesStorageEnabled, getFormByToken } from "@/lib/server/coaches";
import { formatDate } from "@/lib/format";
import { Shell } from "./Shell";
import { CoachForm } from "./CoachForm";
import { ThankYou } from "./ThankYou";

const title = "שאלון אישי לצוות המאמנים";
const description = "תיאום ציפיות, מחויבות והתפתחות מקצועית";
export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  alternates: { canonical: null },
  openGraph: { title: `${title} | UNIQUE FITNESS`, description },
};

/** השאלון האישי. הטוקן שבכתובת הוא ההרשאה היחידה, והוא חושף רק את השם והשאלון של בעל/ת הקישור. */
export default async function QuestionnairePage({ params }: PageProps<"/q/[token]">) {
  await connection();
  const { token } = await params;
  if (!coachesStorageEnabled()) {
    return (
      <Shell>
        <p className="m-auto max-w-sm text-center text-lg text-bone/85">השאלון אינו זמין כרגע. נסו שוב בעוד זמן קצר.</p>
      </Shell>
    );
  }
  const form = await getFormByToken(token);
  if (!form) notFound();
  if (form.status === "completed") return <Shell><ThankYou /></Shell>;
  return (
    <Shell>
      <CoachForm key={form.questionnaireId} token={token} questionnaireId={form.questionnaireId} fullName={form.fullName} today={formatDate(new Date())} previous={form.previous} />
    </Shell>
  );
}
