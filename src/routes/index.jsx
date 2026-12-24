import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import SiteNav from "@/components/landing/SiteNav";
import Hero from "@/components/landing/Hero";
import Features from "@/components/landing/Features";
import OfferSection from "@/components/landing/OfferSection";
import BookingForm, { WEBSITE_SERVICE } from "@/components/landing/BookingForm";
import SiteFooter from "@/components/landing/SiteFooter";
import { useSiteContent } from "@/lib/siteContent";
import { LangProvider } from "@/lib/lang";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Zednova — نظام حجز واتساب لعيادات الرياض" },
      {
        name: "description",
        content:
          "نظام حجز واتساب تلقائي بالعربي السعودي لعيادات الأسنان والتجميل في الرياض. رد 24/7، حجز تلقائي، تذكيرات، CRM، وتسليم في 7 أيام.",
      },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  const content = useSiteContent();
  const [preselected, setPreselected] = useState("");

  function pickWebsite() {
    setPreselected(WEBSITE_SERVICE);
    document.getElementById("book")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <LangProvider>
      <div className="min-h-screen bg-background">
        <SiteNav />
        <main>
          <Hero content={content.hero} />
          <Features items={content.features} />
          <OfferSection prices={content.prices} onPickWebsite={pickWebsite} />
          <BookingForm preselected={preselected} onPreselectUsed={() => setPreselected("")} />
        </main>
        <SiteFooter />
      </div>
    </LangProvider>
  );
}