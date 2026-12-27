"use client";

import { useState } from "react";
import Link from "next/link";
import { MotionConfig, motion } from "framer-motion";
import { Search, FolderOpen, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { TerminalCommand } from "@/components/TerminalBlock";

interface CategoryData {
  slug: string;
  name: string;
  fontCount: number;
}

export default function HomeClient({
  categories,
  totalFonts,
}: {
  categories: CategoryData[];
  totalFonts: number;
}) {
  const [search, setSearch] = useState("");

  const query = search.toLowerCase();
  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(query) || c.slug.includes(query)
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-20 text-center"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1, duration: 0.4 }}
          >
            <Badge variant="secondary" className="mb-6 px-3 py-1 text-xs font-mono text-neutral-400 bg-white/5 rounded-full">
              {totalFonts} fonts · {categories.length} collections
            </Badge>
          </motion.div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tighter mb-5 bg-gradient-to-b from-white to-neutral-400 bg-clip-text text-transparent">
            krdfont
          </h1>
          <p className="text-neutral-500 text-lg max-w-lg mx-auto mb-8 leading-relaxed">
            Kurdish Unicode font library. Browse, preview, download
            and install with a single command.
          </p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center max-w-md mx-auto"
          >
            <TerminalCommand command="npx @yad-qasim/krdfonts install [category]/[font]" className="w-full" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-8"
          >
            <a
              href="https://www.yadqasim.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-red-400 transition-colors group"
            >
              <span className="text-neutral-700">Built by</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 48 48" className="opacity-60 group-hover:opacity-100 transition-opacity">
                <g fill="#EF4444" stroke="#EF4444" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4">
                  <path d="m24 27l-10-6l-10 6v12l10 6l10-6zm20 0l-10-6l-10 6v12l10 6l10-6z"/>
                  <path d="M34 9L24 3L14 9v12l10 6l10-6z"/>
                </g>
              </svg>
              <span className="font-medium text-white group-hover:text-red-400 transition-colors">Yad Qasim</span>
            </a>
          </motion.div>
        </motion.section>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-10 relative"
        >
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-neutral-600" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search collections..."
            aria-label="Search font collections"
            className="pl-10 bg-white/[0.03] border-0 text-white placeholder:text-neutral-600 h-11 rounded-lg focus-visible:ring-1 focus-visible:ring-white/10"
          />
        </motion.div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((cat, i) => (
            <motion.div
              key={cat.slug}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * Math.min(i, 12), duration: 0.35 }}
            >
              <Link
                href={`/fonts/${cat.slug}`}
                className="group flex flex-col gap-4 p-5 rounded-lg bg-white/[0.02] hover:bg-white/[0.06] transition-all duration-300"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="size-8 rounded-md bg-white/[0.05] flex items-center justify-center">
                      <FolderOpen className="size-4 text-neutral-500 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-neutral-300 group-hover:text-white transition-colors leading-tight">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-neutral-600 mt-0.5">
                        {cat.fontCount} font{cat.fontCount !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="size-4 text-neutral-700 group-hover:text-neutral-400 group-hover:translate-x-0.5 transition-all" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && search && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <Search className="size-8 text-neutral-700 mx-auto mb-3" />
            <p className="text-neutral-600 text-sm">No collections match &ldquo;{search}&rdquo;</p>
          </motion.div>
        )}
      </div>
    </MotionConfig>
  );
}
