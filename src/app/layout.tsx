import type { Metadata, Viewport } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { SiteShell } from "@/components/layout";
import { API_BASE_URL } from "@/constants/api";
import { AppProviders } from "@/providers";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const INITIAL_SETTINGS_SCRIPT = `
(function(){
  try {
    var raw = localStorage.getItem("fitwear_app_settings_v1");
    if (!raw) return;
    var parsed = JSON.parse(raw);
    var root = document.documentElement;
    var lang = parsed.languageOverride || parsed.language;
    if (lang === "ar" || lang === "en") {
      root.lang = lang;
      root.dir = lang === "ar" ? "rtl" : "ltr";
    }
    var theme = parsed.themeOverride || parsed.theme;
    if (theme === "dark" || theme === "light") {
      root.dataset.theme = theme;
    } else if (theme === "system" && window.matchMedia) {
      root.dataset.theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
  } catch (e) {}
})();
`;

export const metadata: Metadata = {
  title: {
    default: "FitWear – Fashion Store",
    template: "%s | FitWear – Fashion Store",
  },
  description:
    "FitWear – Fashion Store. Modern, curated fashion for Men, Women, and Kids across clothing, shoes, bags, and accessories.",
};

export const viewport: Viewport = {
  themeColor: "#FAF9F6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${playfairDisplay.variable} h-full antialiased`}
    >
      <head>
        <link rel="preconnect" href={API_BASE_URL} crossOrigin="anonymous" />
        <link rel="dns-prefetch" href={API_BASE_URL} />
        <link
          rel="preconnect"
          href="https://res.cloudinary.com"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
        <script
          dangerouslySetInnerHTML={{ __html: INITIAL_SETTINGS_SCRIPT }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-background text-foreground font-sans"
      >
        <AppProviders>
          <SiteShell>{children}</SiteShell>
        </AppProviders>
      </body>
    </html>
  );
}
