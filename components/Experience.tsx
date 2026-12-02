"use client";

import dynamic from "next/dynamic";
import { MotionConfig } from "framer-motion";
import { useEffect } from "react";
import { useUI } from "@/store/useStore";
import { ScrollManager } from "@/components/ui/ScrollManager";
import { Preloader } from "@/components/ui/Preloader";
import { Cursor } from "@/components/ui/Cursor";
import { Nav } from "@/components/ui/Nav";
import { Hud } from "@/components/ui/Hud";
import { CheckoutModal } from "@/components/ui/CheckoutModal";
import { PassesDrawer } from "@/components/ui/PassesDrawer";
import { Hero } from "@/components/sections/Hero";
import { Manifesto } from "@/components/sections/Manifesto";
import { Journey } from "@/components/sections/Journey";
import { Lineup } from "@/components/sections/Lineup";
import { Stats } from "@/components/sections/Stats";
import { Tickets } from "@/components/sections/Tickets";
import { Faq } from "@/components/sections/Faq";
import { Footer } from "@/components/sections/Footer";

const Scene = dynamic(() => import("@/components/canvas/Scene").then((m) => m.Scene), { ssr: false });

export function Experience() {
  useEffect(() => {
    useUI.persist.rehydrate();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      {/* WebGL layer — fixed behind the document */}
      <div className="fixed inset-0" aria-hidden>
        <Scene />
      </div>

      <ScrollManager />
      <Preloader />
      <Cursor />
      <Nav />
      <Hud />

      <main className="relative">
        <Hero />
        <Manifesto />
        <Journey />
        <Lineup />
        <Stats />
        <Tickets />
        <Faq />
        <Footer />
      </main>

      <CheckoutModal />
      <PassesDrawer />
    </MotionConfig>
  );
}
