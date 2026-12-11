import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { Marquee } from "@/components/landing/anim/Marquee";
import { SpotlightTracker } from "@/components/landing/anim/SpotlightTracker";
import { Pain } from "@/components/landing/Pain";
import { Services } from "@/components/landing/Services";
import { Works } from "@/components/landing/Works";
import { MaxSection } from "@/components/landing/MaxSection";
import { Industries } from "@/components/landing/Industries";
import { SeoSection } from "@/components/landing/SeoSection";
import { Process } from "@/components/landing/Process";
import { Pricing } from "@/components/landing/Pricing";
import { Reviews } from "@/components/landing/Reviews";
import { Faq } from "@/components/landing/Faq";
import { ContactSection } from "@/components/landing/ContactSection";
import { Footer } from "@/components/landing/Footer";
import { BotWidget } from "@/components/landing/BotWidget";
import { MaxFloatButton } from "@/components/landing/MaxFloatButton";
import { MaxWidget } from "@/components/landing/MaxWidget";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-background font-sans text-foreground antialiased">
      <Header />
      <main className="flex-1">
        <Hero />
        <Marquee />
        <Pain />
        <Services />
        <Works />
        <MaxSection />
        <Industries />
        <SeoSection />
        <Process />
        <Pricing />
        <Reviews />
        <Faq />
        <ContactSection />
      </main>
      <Footer />
      <SpotlightTracker />
      <BotWidget />
      <MaxFloatButton />
      <MaxWidget />
    </div>
  );
}
