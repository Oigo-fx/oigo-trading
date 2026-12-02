
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "OIGO TRADING | Smart Trading Platform",
    template: "%s | OIGO TRADING",
  },
  description:
    "Welcome to OIGO TRADING. Explore live market charts, automated trading bots, trading signals, AI market analysis, and MT5 and Deriv trading tools.",
  keywords: [
    "OIGO TRADING",
    "Oigo Trading Platform",
    "Forex Trading",
    "Deriv Trading",
    "MT5 Trading",
    "Trading Bots",
    "Forex Signals",
    "AI Market Analysis",
  ],
  applicationName: "OIGO TRADING",
  verification: {
    google: "2YHw9QchkRLJ5V4n2BrfkZUVTUXqPoqy4ywnrQJGVHc",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  openGraph: {
    title: "OIGO TRADING | Smart Trading Platform",
    description: "Discover smarter trading with OIGO TRADING.",
    siteName: "OIGO TRADING",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
