import type { Metadata } from "next";
import { Fraunces, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-fraunces",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm-plex-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "https://vouchline.example"
  ),
  title: "Vouchline — Internship Verification Registry",
  description:
    "Evaluate hiring organizations using corporate registration records, website signals, internship descriptions, and complaint patterns.",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "Vouchline — Internship Verification Registry",
    description:
      "Evaluate hiring organizations using corporate registration records, website signals, internship descriptions, and complaint patterns.",
    type: "website",
    siteName: "Vouchline",
  },
  twitter: {
    card: "summary",
    title: "Vouchline — Internship Verification Registry",
    description:
      "Evaluate hiring organizations using corporate registration records, website signals, internship descriptions, and complaint patterns.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
