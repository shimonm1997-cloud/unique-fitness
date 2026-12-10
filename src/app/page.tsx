import { Header } from "@/components/sections/Header";
import { Hero } from "@/components/sections/Hero";
import { Problems } from "@/components/sections/Problems";
import { Method } from "@/components/sections/Method";
import { Why } from "@/components/sections/Why";
import { About } from "@/components/sections/About";
import { Gallery } from "@/components/sections/Gallery";
import { SocialProof } from "@/components/sections/SocialProof";
import { Quiz } from "@/components/sections/Quiz";
import { Plans } from "@/components/sections/Plans";
import { Faq } from "@/components/sections/Faq";
import { FinalCta } from "@/components/sections/FinalCta";
import { Footer } from "@/components/sections/Footer";
import { FloatingActions } from "@/components/sections/FloatingActions";
import { getGoogleRating } from "@/lib/google-reviews";

/**
 * סדר המשפך: עצירה → הזדהות → הבנת המוצר → בידול ומיתוסים → אמון באנשים → הוכחה → התאמה → מחיר → הסרת התנגדויות → סגירה.
 */
export default async function Home() {
  const rating = await getGoogleRating();
  return (
    <>
      <Header />
      <main id="main">
        <Hero rating={rating} />
        <Problems />
        <Method />
        <Why />
        <Gallery />
        <About />
        <SocialProof rating={rating} />
        <Quiz />
        <Plans />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <FloatingActions />
    </>
  );
}
