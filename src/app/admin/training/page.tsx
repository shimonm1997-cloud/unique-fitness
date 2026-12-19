import type { Metadata } from "next";
import { connection } from "next/server";
import { listPrograms, trainingStorageEnabled } from "@/lib/server/training";
import { PROGRAMS } from "@/training/programs";
import { AdminNav } from "../AdminNav";
import { TrainingStudio } from "./TrainingStudio";

export const metadata: Metadata = { title: "תוכניות אימון", robots: { index: false, follow: false } };

/** מוגן ב-Basic Auth דרך src/proxy.ts. */
export default async function TrainingAdmin() {
  await connection();
  const { programs, saved } = await listPrograms();
  return (
    <main className="mx-auto max-w-[1400px] p-4 md:p-8">
      <AdminNav current="training" />
      <TrainingStudio
        initialPrograms={programs}
        defaults={PROGRAMS}
        saved={saved}
        storage={trainingStorageEnabled()}
      />
    </main>
  );
}
