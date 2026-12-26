import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import Header from "@/components/Header";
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
    "Free Kurdish font library. Browse, preview, and download Kurdish Unicode fonts. Install via CLI with npx @yadqasim/krdfonts.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  metadataBase: new URL("https://krdfonts.yadqasim.dev"),
  openGraph: {
    title: "krdfont — Kurdish Font Library",
    description:
      "Free Kurdish font library. Browse, preview, and download Kurdish Unicode fonts. Install via CLI.",
    siteName: "krdfont",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "krdfont — Kurdish Font Library",
    description:
      "Free Kurdish font library. Browse, preview, and download Kurdish Unicode fonts.",
  },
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
          <Header />

          <main className="flex-1">{children}</main>

          <footer className="py-14 border-t border-white/[0.04]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col items-center gap-8">
                <div className="flex items-center gap-2.5">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="size-4">
                    <path fill="#F59E0B" d="M12 18a6 6 0 1 1 0-12a6 6 0 0 1 0 12M11 1h2v3h-2zm0 19h2v3h-2zM3.515 4.929l1.414-1.414L7.05 5.636L5.636 7.05zM16.95 18.364l1.414-1.414l2.121 2.121l-1.414 1.414zm2.121-14.85l1.414 1.415l-2.121 2.121l-1.414-1.414zM5.636 16.95l1.414 1.414l-2.121 2.121l-1.414-1.414zM23 11v2h-3v-2zM4 11v2H1v-2z"/>
                  </svg>
                  <span className="text-sm font-medium text-neutral-500">krdfont</span>
                </div>

                <p className="font-mono text-xs text-neutral-700">
                  npx @yadqasim/krdfonts install &lt;category&gt;/&lt;font&gt;
                </p>

                <div className="flex items-center gap-2">
                  <span className="text-sm text-neutral-700">Designed &amp; built by</span>
                  <a
                    href="https://www.yadqasim.dev/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-red-400 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 48 48">
                      <g fill="#EF4444" stroke="#EF4444" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4">
                        <path d="m24 27l-10-6l-10 6v12l10 6l10-6zm20 0l-10-6l-10 6v12l10 6l10-6z"/>
                        <path d="M34 9L24 3L14 9v12l10 6l10-6z"/>
                      </g>
                    </svg>
                    Yad Qasim
                  </a>
                </div>
              </div>
            </div>
          </footer>
        </TooltipProvider>
      </body>
    </html>
  );
}
