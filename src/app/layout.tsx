import type { Metadata } from "next";
import { DM_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: "Cafton POS Admin",
  description: "Platform administration for Cafton POS.",
  robots: { index: false, follow: false },
};

// pos-web's default appearance (lib/appearance.ts there): globals.css reads
// these attributes, so both apps look the same.
const APPEARANCE = {
  "data-style": "rhea",
  "data-base": "neutral",
  "data-accent": "default",
  "data-chart": "default",
  "data-font-heading": "dm-sans",
  "data-font-body": "dm-sans",
  "data-text-size": "md",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // next-themes sets the mode class before React hydrates.
      suppressHydrationWarning
      {...APPEARANCE}
      className={cn("h-full antialiased font-sans", dmSans.variable, geistMono.variable)}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <TooltipProvider>
            {children}
            <Toaster richColors position="top-right" />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
