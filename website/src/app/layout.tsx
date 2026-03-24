import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Package, ExternalLink, Terminal, Type } from "lucide-react";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "krdfont — Kurdish Font Library",
  description:
    "Free Kurdish font library. Browse, preview, and download Kurdish Unicode fonts. Install via CLI with npx krdfonts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${jetbrainsMono.variable} antialiased`}>
      <body suppressHydrationWarning className="min-h-screen flex flex-col bg-black text-white">
        <TooltipProvider>
          <header className="sticky top-0 z-50 bg-black/80 backdrop-blur-xl">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
              <a href="/" className="flex items-center gap-2 group">
                <Type className="size-5 text-white group-hover:text-neutral-400 transition-colors" />
                <span className="text-base font-semibold tracking-tight text-white group-hover:text-neutral-400 transition-colors">
                  krdfont
                </span>
              </a>
              <nav className="flex items-center gap-1">
                <a
                  href="/"
                  className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-white px-3 py-1.5 rounded-md hover:bg-white/5 transition-all"
                >
                  <Type className="size-3.5" />
                  Fonts
                </a>
                <a
                  href="https://www.npmjs.com/package/krdfonts"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-white px-3 py-1.5 rounded-md hover:bg-white/5 transition-all"
                >
                  <Terminal className="size-3.5" />
                  CLI
                </a>
                <a
                  href="https://www.npmjs.com/package/krdfonts"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-white px-3 py-1.5 rounded-md hover:bg-white/5 transition-all"
                >
                  <Package className="size-3.5" />
                  npm
                </a>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-white px-3 py-1.5 rounded-md hover:bg-white/5 transition-all"
                >
                  <ExternalLink className="size-3.5" />
                  GitHub
                </a>
              </nav>
            </div>
          </header>

          <main className="flex-1">{children}</main>

          <footer className="py-10 text-center">
            <div className="max-w-7xl mx-auto px-4">
              <p className="text-neutral-600 text-sm">krdfont</p>
              <p className="mt-1 font-mono text-xs text-neutral-700">
                npx krdfonts install [fontName]
              </p>
            </div>
          </footer>
        </TooltipProvider>
      </body>
    </html>
  );
}
