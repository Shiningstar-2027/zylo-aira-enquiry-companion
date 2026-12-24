import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Hero } from "@/components/site/Hero";
import { Services } from "@/components/site/Services";
import { Products } from "@/components/site/Products";
import { HowItWorks } from "@/components/site/HowItWorks";
import { AuditOffer } from "@/components/site/AuditOffer";
import { About } from "@/components/site/About";
import { Industries } from "@/components/site/Industries";
import { Contact } from "@/components/site/Contact";
import { Footer } from "@/components/site/Footer";
import { AiraWidget } from "@/components/aira/AiraWidget";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { Diagnostic } from "@/components/site/Diagnostic";
import { VoiceShowcase } from "@/components/site/VoiceShowcase";

const TITLE = "Zylo AI Lab — Build Smarter. Convert Faster. Scale Effortlessly.";
const DESCRIPTION =
  "Bengaluru-based AI-first digital agency: custom web and mobile apps, AI chat and voice agents, AI creatives and intelligent automation for growing businesses.";

// The home route ships no og:image, so serve-time hosting can inject the project's social preview.
export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <div data-testid="home-page">
      <Navbar />
      <main>
        <Hero />
        <Services />
        <Products />
        <VoiceShowcase />
        <HowItWorks />
        <Diagnostic />
        <AuditOffer />
        <About />
        <Industries />
        <Contact />
      </main>
      <Footer />
      <AiraWidget />
      <WhatsAppButton />
    </div>
  );
}
