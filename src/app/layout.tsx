import type { Metadata, Viewport } from "next";
import { Archivo, Public_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MobileStickyBar from "@/components/MobileStickyBar";
import ConsentAndAnalytics from "@/components/ConsentAndAnalytics";
import ContactLauncher from "@/components/ContactLauncher";
import ScrollMotionObserver from "@/components/ScrollMotionObserver";
import { AuthProvider } from "@/context/AuthContext";
import { TradeProvider } from "@/context/TradeContext";
import { buildGlobalGraphJsonLd, DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL, FOUNDER_NAME } from "@/lib/seo";
import { IS_PREVIEW_ENV } from "@/lib/site-config";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-archivo",
  display: "swap",
});

const publicSans = Public_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-public-sans",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
  themeColor: "#FFFFFF",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  category: "business",
  title: {
    default: "Websites, AI Agents & Video Editing Toronto | AI by Faraz",
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Toronto-based Faraz builds business websites, AI agents and short-form videos for GTA businesses. See real client work and request a free discovery call.",
  authors: [{ name: FOUNDER_NAME, url: `${SITE_URL}/about` }],
  creator: FOUNDER_NAME,
  publisher: SITE_NAME,
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION }
    : undefined,
  robots: IS_PREVIEW_ENV
    ? { index: false, follow: false }
    : {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-video-preview": -1,
          "max-image-preview": "large",
          "max-snippet": -1,
        },
      },
  openGraph: {
    type: "website",
    locale: "en_CA",
    url: `${SITE_URL}/`,
    siteName: SITE_NAME,
    title: "Websites, AI Agents & Video Editing Toronto | AI by Faraz",
    description:
      "Toronto-based Faraz builds business websites, AI agents and short-form videos for GTA businesses. See real client work and request a free discovery call.",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Websites, AI Agents & Video Editing Toronto | AI by Faraz",
    description:
      "Toronto-based Faraz builds business websites, AI agents and short-form videos for GTA businesses. See real client work and request a free discovery call.",
    images: [DEFAULT_OG_IMAGE.url],
  },
  icons: {
    icon: [
      { url: "/images/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/images/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/images/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

/**
 * Inline pre-paint appearance bootstrap (from Faraz-Theme.js).
 * Runs synchronously before styles paint to avoid any Day/Night flash.
 */
const THEME_BOOTSTRAP_SCRIPT = `
(() => {
  const root = document.documentElement;
  const key = 'aibyfaraz.appearance';
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const valid = v => ['light', 'dark', 'system'].includes(v) ? v : 'system';
  let choice = 'system';
  try { choice = valid(localStorage.getItem(key)); } catch {}
  const tone = choice === 'system' ? (media.matches ? 'dark' : 'light') : choice;
  root.dataset.theme = tone;
  root.style.colorScheme = tone;
  root.dataset.choice = choice;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', tone === 'dark' ? '#0C1422' : '#FFFFFF');
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = buildGlobalGraphJsonLd();

  return (
    <html lang="en-CA" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#FFFFFF" />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${archivo.variable} ${publicSans.variable} faraz-blue font-sans antialiased min-h-screen flex flex-col`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-btn focus:bg-cobalt focus:text-white focus:font-semibold"
        >
          Skip to main content
        </a>

        <AuthProvider>
          <TradeProvider>
            <Navbar />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
            <MobileStickyBar />
            <ContactLauncher />
            <ScrollMotionObserver />
          </TradeProvider>
        </AuthProvider>

        <ConsentAndAnalytics />
      </body>
    </html>
  );
}
