"use client";

import { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { ScrollProgress } from "@/components/ScrollProgress";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { FeaturedMicrogreens } from "@/components/FeaturedMicrogreens";
import { WhyMicrogreens } from "@/components/WhyMicrogreens";
import { HealthNutrition } from "@/components/HealthNutrition";
import { HowToEnjoy } from "@/components/HowToEnjoy";
import { RecipesVideos } from "@/components/RecipesVideos";
import { HowToPurchase } from "@/components/HowToPurchase";
import { WholesaleEnquirySection } from "@/components/WholesaleEnquirySection";
import { AiAssistant } from "@/components/AiAssistant";
import { AboutAarohan } from "@/components/AboutAarohan";
import { Footer } from "@/components/Footer";
import { OrderModal } from "@/components/OrderModal";
import { B2BOrderModal } from "@/components/B2BOrderModal";

export default function Home() {
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [b2bOrderModalOpen, setB2BOrderModalOpen] = useState(false);
  const [preselectedVariety, setPreselectedVariety] = useState<
    string | undefined
  >(undefined);

  const handleOpenOrder = (variety?: string) => {
    setPreselectedVariety(variety);
    setOrderModalOpen(true);
  };

  const handleOpenB2BOrder = (variety?: string) => {
    setPreselectedVariety(variety);
    setB2BOrderModalOpen(true);
  };

  useEffect(() => {
    const onSelectFromFloatingAi = (event: Event) => {
      const variety = (event as CustomEvent<string>).detail;
      if (variety) {
        setPreselectedVariety(variety);
        setOrderModalOpen(true);
      }
    };
    window.addEventListener("aarohan:select-variety", onSelectFromFloatingAi);

    const params = new URLSearchParams(window.location.search);
    const paramVariety = params.get("variety");
    let frameId: number | null = null;
    if (paramVariety) {
      frameId = window.requestAnimationFrame(() => {
        setPreselectedVariety(paramVariety);
        setOrderModalOpen(true);
      });
    }

    return () => {
      window.removeEventListener("aarohan:select-variety", onSelectFromFloatingAi);
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-cream-50 text-forest-950">
        <ScrollProgress />
        <Navbar
          onOpenOrder={handleOpenOrder}
          onOpenB2BOrder={handleOpenB2BOrder}
        />

        <main>
          <Hero
            onOpenOrder={handleOpenOrder}
            onOpenB2BOrder={handleOpenB2BOrder}
          />
          <FeaturedMicrogreens
            onSelectVariety={handleOpenOrder}
            onSelectB2BVariety={handleOpenB2BOrder}
          />
          <WhyMicrogreens />
          <HealthNutrition />
          <HowToEnjoy />
          <RecipesVideos />
          <HowToPurchase
            onOpenOrder={handleOpenOrder}
            onOpenB2BOrder={handleOpenB2BOrder}
          />
          <WholesaleEnquirySection
            onOpenB2BOrder={() => handleOpenB2BOrder()}
          />
          <AiAssistant onSelectVariety={handleOpenOrder} />
          <AboutAarohan />
        </main>

        <Footer
          onOpenOrder={() => handleOpenOrder()}
          onOpenB2BOrder={() => handleOpenB2BOrder()}
        />

        <OrderModal
          isOpen={orderModalOpen}
          initialVariety={preselectedVariety}
          onClose={() => setOrderModalOpen(false)}
          onSwitchToB2B={() => handleOpenB2BOrder(preselectedVariety)}
        />
        <B2BOrderModal
          isOpen={b2bOrderModalOpen}
          initialVariety={preselectedVariety}
          onClose={() => setB2BOrderModalOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
