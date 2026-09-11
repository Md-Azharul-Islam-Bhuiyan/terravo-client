import type { Metadata } from "next";
import "@/styles/globals.css";
import "aos/dist/aos.css";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { CartProvider } from "@/lib/context/CartContext";
import { AuthProvider } from "@/lib/context/AuthContext";
import { WishlistProvider } from "@/lib/context/WishlistContext";
import { ToastProvider } from "@/lib/context/ToastContext";
import { ThemeProvider } from "next-themes";
import SkipToContent from "@/components/common/SkipToContent";
import ToastContainer from "@/components/common/Toast";
import AuthModal from "@/components/auth/AuthModal";

export const metadata: Metadata = {
  title: "Terravo - Travel Your World",
  description:
    "Discover handcrafted luxury vacation packages, eco-friendly stays, and unforgettable adventures across 50+ countries. Book your dream trip with Terravo.",
  keywords: [
    "travel",
    "vacation packages",
    "luxury travel",
    "eco-friendly travel",
    "adventure tours",
    "car rental",
    "hotel booking",
  ],
  authors: [{ name: "Terravo" }],
  robots: "index, follow",
  openGraph: {
    title: "Terravo - Travel Your World",
    description:
      "Discover handcrafted luxury vacation packages, eco-friendly stays, and unforgettable adventures across 50+ countries.",
    url: "https://terravo.com",
    siteName: "Terravo",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Terravo - Travel Your World",
    description:
      "Discover handcrafted luxury vacation packages and eco-friendly stays across 50+ countries.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>
        <SkipToContent />
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <AuthProvider>
            <AuthModal />
            <LanguageProvider>
              <CartProvider>
                <WishlistProvider>
                  <ToastProvider>
                    {children}
                    <ToastContainer />
                  </ToastProvider>
                </WishlistProvider>
              </CartProvider>
            </LanguageProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
