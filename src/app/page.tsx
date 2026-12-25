import { Header } from "@/components/sections/Header";
import { Hero } from "@/components/sections/Hero";
import { Film } from "@/components/sections/Film";
import { Why } from "@/components/sections/Why";
import { Brand } from "@/components/sections/Brand";
import { Method } from "@/components/sections/Method";
import { Compounds } from "@/components/sections/Compounds";
import { Gallery } from "@/components/sections/Gallery";
import { About } from "@/components/sections/About";
import { Stories, VideoTestimonials, GoogleReviews } from "@/components/sections/Proof";
import { Quiz } from "@/components/sections/Quiz";
import { Plans } from "@/components/sections/Plans";
import { Faq } from "@/components/sections/Faq";
import { FinalCta } from "@/components/sections/FinalCta";
import { Footer } from "@/components/sections/Footer";
import { FloatingActions } from "@/components/sections/FloatingActions";
import { getGoogleRating } from "@/lib/google-reviews";

/**
 * משפך המכירה:
 * היכרות עם המותג (Hero + בחירת מתחם, בידול, הפניקס) → הבנת השיטה (שיטה וליווי)
 * → המתחם (גברים / נשים, חוויה וציוד, האנשים) → הוכחת תוצאות (סיפורים, סרטונים, Google)
 * → בחירת מסלול (שאלון התאמה, מסלולים) → הסרת התנגדויות (שאלות) → הצטרפות.
 */
export default async function Home() {
  const rating = await getGoogleRating();
  return (
    <>
      <Header />
      <main id="main">
        <Hero rating={rating} />
        <Film />
        <Why />
        <Brand />
        <Method />
        <Compounds />
        <Gallery />
        <About />
        <Stories />
        <VideoTestimonials />
        <GoogleReviews rating={rating} />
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
