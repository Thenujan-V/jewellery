import type { Metadata, Viewport } from "next";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import { counts } from "@/data/products";
import SiteFooter from "@/components/SiteFooter";
import MotionProvider from "@/components/MotionProvider";
import IntroCurtain from "@/components/IntroCurtain";
import PageTransitions from "@/components/PageTransitions";
import { shop } from "@/data/shop";

export const metadata: Metadata = {
  metadataBase: new URL(shop.sourceSite),
  title: {
    default: `${shop.legalName} · Jewellery showroom, Colombo, since ${shop.since}`,
    template: `%s · ${shop.shortName} Jewellery`,
  },
  description:
    "Explore 22kt gold, gemstone, lab-grown diamond, bridal and children's jewellery from Wellawatta Nithyakalyani Jewellery, 541 Galle Road, Colombo 06. Enquire by WhatsApp, phone or email.",
  icons: { icon: "/images/brand/logo-mark.png" },
};

export const viewport: Viewport = {
  themeColor: "#0b0a08",
  width: "device-width",
  initialScale: 1,
};

// Runs before first paint: enables reveal states only when motion is allowed,
// and shows the intro curtain on the first page view of a session.
const bootScript = `(function(){try{var d=document.documentElement;var r=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(!r){d.classList.add('motion-ok');var s=null;try{s=sessionStorage.getItem('nk-intro-seen')}catch(e){}if(!s)d.classList.add('nk-intro')}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="fixed left-4 top-4 z-[200] -translate-y-24 bg-ivory px-5 py-3 text-sm font-medium text-ink focus:translate-y-0"
        >
          Skip to content
        </a>
        <IntroCurtain />
        <SiteHeader counts={counts} />
        <main id="main">{children}</main>
        <SiteFooter />
        <MotionProvider />
        <PageTransitions />
      </body>
    </html>
  );
}
