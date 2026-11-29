import type { Metadata } from "next";
import { IBM_Plex_Mono, Space_Grotesk, Syne } from "next/font/google";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-syne",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
});

export const metadata: Metadata = {
  // NOTE: no production URL is configured for this app yet — update
  // metadataBase to the real deployed origin (e.g. https://vouchline.app)
  // before sharing links publicly.
  metadataBase: new URL("https://vouchline.example"),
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
      className={`${syne.variable} ${spaceGrotesk.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
