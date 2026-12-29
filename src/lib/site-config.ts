import { heroDescription, heroProfessionalTitles } from "@/lib/content/hero-content";

export const siteConfig = {
  name: "Arjun Bishnoi",
  alternateNames: ["Arjun Bishnoi Portfolio"],
  shortName: "Arjun Bishnoi",
  url: "https://arjunbishnoi.com",
  canonicalHomeUrl: "https://arjunbishnoi.com",
  title: "Arjun Bishnoi - Native iOS Dev, ML Engineer and Product Designer",
  description: heroDescription,
  sectionDescription: heroDescription,
  shareImage: {
    url: "https://arjunbishnoi.com/og-homepage-v1.jpg",
    alt: "Black-and-white portrait of Arjun Bishnoi",
  },
  images: {
    headshot: "https://arjunbishnoi.com/arjun-bishnoi.jpg",
    portrait: "https://arjunbishnoi.com/arjun-bishnoi-logo-square.jpg",
  },
} as const;

export const defaultKeywords = [
  "Arjun Bishnoi",
  ...heroProfessionalTitles,
  "Toronto",
  "Canada",
  "React Native",
  "Next.js",
] as const;
