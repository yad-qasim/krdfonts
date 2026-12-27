"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowLeft, Terminal } from "lucide-react";

function SunLogo({ className = "size-5" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      className={className}
    >
      <path
        fill="#F59E0B"
        d="M12 18a6 6 0 1 1 0-12a6 6 0 0 1 0 12M11 1h2v3h-2zm0 19h2v3h-2zM3.515 4.929l1.414-1.414L7.05 5.636L5.636 7.05zM16.95 18.364l1.414-1.414l2.121 2.121l-1.414 1.414zm2.121-14.85l1.414 1.415l-2.121 2.121l-1.414-1.414zM5.636 16.95l1.414 1.414l-2.121 2.121l-1.414-1.414zM23 11v2h-3v-2zM4 11v2H1v-2z"
      />
    </svg>
  );
}

function NpmLogo({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M1.763 0C.786 0 0 .786 0 1.763v20.474C0 23.214.786 24 1.763 24h20.474c.977 0 1.763-.786 1.763-1.763V1.763C24 .786 23.214 0 22.237 0zM5.13 5.323l13.837.019-.009 13.836h-3.464l.01-10.382h-3.456L12.04 19.17H5.113z"
      />
    </svg>
  );
}

const NAV_LINKS = [
  {
    href: "https://www.npmjs.com/package/@yad-qasim/krdfonts",
    label: "npm",
    icon: <NpmLogo className="size-4 text-[#CB3837]" />,
    external: true,
  },
  {
    href: "https://www.npmjs.com/package/@yad-qasim/krdfonts",
    label: "CLI",
    icon: <Terminal className="size-4 text-emerald-400" />,
    external: true,
  },
];

function HeaderContent({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);

  // Prevent scroll when menu open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return undefined;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const isSubPage = pathname !== "/";

  // Determine back link
  let backHref = "/";
  if (pathname.startsWith("/fonts/")) {
    const parts = pathname.split("/").filter(Boolean);
    // /fonts/category/font → back to /fonts/category
    // /fonts/category → back to /
    if (parts.length >= 3) {
      backHref = `/${parts[0]}/${parts[1]}`;
    } else {
      backHref = "/";
    }
  }

  return (
    <>
      <header className="sticky top-0 z-50 bg-black/80 backdrop-blur-xl border-b border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          {/* Left: back button (sub-pages) or logo */}
          <div className="flex items-center gap-3">
            {isSubPage && (
              <Link
                href={backHref}
                aria-label="Go back"
                className="flex items-center justify-center size-8 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-neutral-500 hover:text-white transition-all mr-1"
              >
                <ArrowLeft className="size-4" />
              </Link>
            )}
            <Link href="/" className="flex items-center gap-2.5 group">
              <SunLogo className="size-5" />
              <span className="text-base font-semibold tracking-tight text-white group-hover:text-amber-400 transition-colors">
                krdfont
              </span>
            </Link>
          </div>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noopener noreferrer" : undefined}
                className="flex items-center gap-2 text-sm text-neutral-500 hover:text-white px-3 py-1.5 rounded-lg hover:bg-white/[0.05] transition-all"
              >
                {link.icon}
                {link.label}
              </a>
            ))}
          </nav>

          {/* Hamburger (mobile) */}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="md:hidden flex items-center justify-center size-9 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-neutral-400 hover:text-white transition-all"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </header>

      {/* Mobile menu overlay — rendered OUTSIDE header to escape stacking context */}
      {open && (
        <div id="mobile-navigation" className="md:hidden fixed inset-0 top-14 z-[9999] bg-black">
          <nav className="flex flex-col p-6 gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noopener noreferrer" : undefined}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 text-lg text-neutral-300 hover:text-white px-4 py-3.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] transition-all"
              >
                {link.icon}
                {link.label}
              </a>
            ))}

            <div className="mt-6 pt-6 border-t border-white/[0.06]">
              <p className="text-[10px] uppercase tracking-widest text-neutral-700 px-4 mb-3">
                Quick install
              </p>
              <div className="px-4 py-3 rounded-xl bg-white/[0.03] font-mono text-xs text-neutral-500 overflow-x-auto whitespace-nowrap">
                npx @yad-qasim/krdfonts install &lt;category&gt;/&lt;font&gt;
              </div>
            </div>

            <div className="mt-auto pt-8">
              <a
                href="https://www.yadqasim.dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-neutral-600 hover:text-amber-400 px-4 py-2 transition-colors"
              >
                Built by Yad Qasim
              </a>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}

// Close menu on route change
export default function Header() {
  const pathname = usePathname();
  return <HeaderContent key={pathname} pathname={pathname} />;
}
