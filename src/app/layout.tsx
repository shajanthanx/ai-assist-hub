import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "AI Asset Hub — Prompts, Agents, Rules & Templates",
    template: "%s · AI Asset Hub",
  },
  description:
    "A focused workspace for managing prompts, agent instructions, rules, templates and knowledge — with version history, organization, and a command palette.",
  metadataBase: new URL("https://ai-asset-hub.vercel.app"),
  openGraph: {
    title: "AI Asset Hub",
    description: "Notion for AI assets, GitHub for prompts, VS Code for prompt editing — combined.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
