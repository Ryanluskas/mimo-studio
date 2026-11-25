import type { Metadata } from "next";
import type { ReactNode } from "react";
import { brand } from "@/config/brand";
import "@/styles/theme.css";
import "@/styles/site.css";

export const metadata: Metadata = {
  metadataBase: new URL(brand.siteUrl),
  title: `${brand.name} · Canecas e presentes personalizados`,
  description: brand.description,
  alternates: { canonical: "/" },
  icons: { icon: brand.logo.icon },
  openGraph: {
    type: "website",
    title: `${brand.name} · Canecas e presentes personalizados`,
    description: brand.description,
    url: "/",
    siteName: brand.name,
    locale: "pt_BR",
    images: [{ url: "/images/og.webp", width: 1200, height: 630, alt: `${brand.name}. O comum nunca foi tão único.` }],
  },
  twitter: {
    card: "summary_large_image",
    title: brand.name,
    description: brand.description,
    images: ["/images/og.webp"],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
