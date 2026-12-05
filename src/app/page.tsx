import Shell from "@/components/ui/Shell";
import Nav from "@/components/ui/Nav";
import HeroStory from "@/components/sections/HeroStory";
import Marquee from "@/components/sections/Marquee";
import Lineup from "@/components/sections/Lineup";
import Spotlight from "@/components/sections/Spotlight";
import Craft from "@/components/sections/Craft";
import Configurator from "@/components/sections/Configurator";
import Finance from "@/components/sections/Finance";
import TestDrive from "@/components/sections/TestDrive";
import WhyShowroom from "@/components/sections/WhyShowroom";
import Footer from "@/components/sections/Footer";
import QuoteModal from "@/components/sections/QuoteModal";

export default function Page() {
  return (
    <Shell>
      <Nav />
      <main>
        <HeroStory />
        <Marquee />
        <Lineup />
        <Spotlight />
        <Craft />
        <Configurator />
        <Finance />
        <TestDrive />
        <WhyShowroom />
      </main>
      <Footer />
      <QuoteModal />
    </Shell>
  );
}
