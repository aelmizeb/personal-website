import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Script from "next/script";
import CookieBanner from "./components/CookieBanner";
import { SITE_URL, SITE_NAME, DEFAULT_IMAGE } from "@/utils/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Abdellatif EL MIZEB | Lead & Full Stack Developer",
    template: "%s | Abdellatif EL MIZEB",
  },
  description:
    "Lead and Full Stack developer specializing in Magento / Adobe Commerce, Vue, Nuxt and Next.js, building open-source tools around AI coding assistants.",
  keywords: [
    "Abdellatif EL MIZEB",
    "Magento",
    "Adobe Commerce",
    "Mage-OS",
    "Nuxt",
    "Vue",
    "Next.js",
    "Strapi",
    "Claude Code",
    "AI-assisted development",
    "Lead Developer",
    "Full Stack Developer",
  ],
  openGraph: {
    siteName: SITE_NAME,
    images: [{ url: DEFAULT_IMAGE }],
    type: "website",
  },
  manifest: "/manifest.json",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var theme = localStorage.getItem("theme");
                var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
                document.documentElement.classList.toggle("dark", theme === "dark" || (!theme && prefersDark));
                document.documentElement.lang = location.pathname.split("/")[1] === "fr" ? "fr" : "en";
              } catch {}
            `,
          }}
        />
      </head>
      <body
        className={`bg-bg text-text dark:bg-gray-900 dark:text-white ${geistSans.variable} ${geistMono.variable}`}
      >
        {/* GTM */}
        {GTM_ID && (
          <Script
            id="gtm-script"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                })(window,document,'script','dataLayer','${GTM_ID}');
              `,
            }}
          />
        )}

        {GTM_ID && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}

        <ThemeProvider>
          <LanguageProvider>
            {/* Client-side translation loader */}
            <Navbar />

            <main className="min-h-screen pt-16 dark:pt-24">{children}</main>

            <Footer />
            <CookieBanner />
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
