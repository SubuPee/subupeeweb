import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./sections.css";
import "./pages.css";
import "./stage.css";
import "./conversion.css";
import "./showcase.css";
import "./industries.css";
import "./additions.css";
import "./dashboards.css";
import "./scrollbars.css";
import "./preloader.css";
import "./studio.css";
import ScrollBar from "@/components/ScrollBar";
import { config, site } from "@/data/siteData";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(config.siteUrl),
  title: { default: "Subupee Infotech | White-label e-commerce suite and custom engineering", template: "%s | Subupee Infotech" },
  description: site.description,
  applicationName: site.legalName,
  // Titles and descriptions for social cards follow each page's own title and description.
  openGraph: { type: "website", siteName: site.legalName, locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body>
        {children}
        <ScrollBar />
      </body>
    </html>
  );
}
