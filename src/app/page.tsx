import type { Metadata } from "next";
import { HeroSection } from "@/components/home/HeroSection";

import { WorkSection } from "@/components/home/WorkSection";
import { BlogSection } from "@/components/home/BlogSection";
import { ContactSection } from "@/components/home/ContactSection";
import { Footer } from "@/components/layout/Footer";
import { siteConfig } from "@/lib/site-config";
import { buildPageMetadata, homepageJsonLd } from "@/lib/site-metadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    title: siteConfig.title,
    path: "/",
    description: siteConfig.description,
    includeSocial: true,
    imageAlt: siteConfig.shareImage.alt,
    socialTitle: siteConfig.title,
    absoluteTitle: true,
  });
}

export default function Home() {
  return (
    <main className="flex flex-col min-h-[100dvh] bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homepageJsonLd) }}
      />
      <div className="flex-1 flex flex-col">
        <HeroSection />


        <WorkSection />
        <BlogSection />
        <ContactSection />
      </div>
      <div className="mt-auto">
        <Footer />
      </div>
    </main>
  );
}
