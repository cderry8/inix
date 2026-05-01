import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { Providers } from "@/components/providers";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Inix — Real-time workspace for teams",
  description: "Inix combines documents, chat, and tasks in one unified workspace. Built for teams who want Notion-grade clarity, Slack-grade speed, and Linear-grade focus.",
  keywords: ["workspace", "collaboration", "documents", "chat", "tasks", "team", "real-time", "kanban", "notes"],
  authors: [{ name: "Inix" }],
  creator: "Inix",
  publisher: "Inix",
  robots: {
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
    locale: "en_US",
    url: "https://inix.app",
    siteName: "Inix",
    title: "Inix — Real-time workspace for teams",
    description: "Documents, chat, tasks — together in one unified workspace.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Inix — Real-time workspace for teams",
    description: "Documents, chat, tasks — together in one unified workspace.",
    creator: "@inix",
  },
  alternates: {
    canonical: "https://inix.app",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased min-h-screen`}>
        <Providers>
          <AnimatedBackground />
          {children}
          <Analytics />
          <SpeedInsights />
        </Providers>
      </body>
    </html>
  );
}
