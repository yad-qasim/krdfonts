"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MotionConfig, motion } from "framer-motion";
import {
  Search,
  Download,
  Eye,
  Terminal,
  Check,
  Type,
  FileType,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { TerminalCommand, useCopyFeedback } from "@/components/TerminalBlock";

interface IndividualFont {
  slug: string;
  name: string;
  filename: string;
  extension: string;
  weight: string;
  style: string;
}

interface FontCategory {
  slug: string;
  name: string;
  languages: string[];
  fonts: IndividualFont[];
  fontCount: number;
}

function useNearViewport() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isNearViewport, setIsNearViewport] = useState(false);

  useEffect(() => {
    if (isNearViewport) return undefined;
    const element = ref.current;
    if (!element) return undefined;

    if (!("IntersectionObserver" in window)) {
      const timeout = setTimeout(() => setIsNearViewport(true), 0);
      return () => clearTimeout(timeout);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [isNearViewport]);

  return { ref, isNearViewport };
}

function FontCard({
  font,
  categorySlug,
  index,
}: {
  font: IndividualFont;
  categorySlug: string;
  index: number;
}) {
  const [previewText, setPreviewText] = useState("");
  const { copied, copy } = useCopyFeedback();
  const { ref, isNearViewport } = useNearViewport();

  const downloadUrl = `/api/download/${categorySlug}?font=${encodeURIComponent(font.filename)}`;
  const displayText = previewText || "کوردی فۆنت";

  const handleCopyCli = () => {
    copy(`npx @yad-qasim/krdfonts install ${categorySlug}/${font.slug}`);
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.5), duration: 0.3 }}
      className="group flex flex-col rounded-lg bg-white/[0.02] hover:bg-white/[0.05] transition-all duration-300"
    >
      <div className="p-5 flex-1 flex flex-col gap-3">
        {/* Name + meta */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-sm font-medium text-neutral-300 group-hover:text-white transition-colors truncate">
              {font.name}
            </h3>
            <div className="flex items-center gap-1.5 mt-1">
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-white/5 text-neutral-500 rounded">
                {font.extension.replace(".", "").toUpperCase()}
              </Badge>
              <span className="text-[10px] text-neutral-600">{font.weight}</span>
            </div>
          </div>
          <FileType className="size-4 text-neutral-700 shrink-0" />
        </div>

        {/* Preview */}
        <div
          className="text-[22px] leading-relaxed text-white/80 min-h-[3rem] flex items-center overflow-hidden"
          style={{ fontFamily: isNearViewport ? `'${font.slug}', sans-serif` : "sans-serif" }}
          dir="auto"
        >
          {displayText}
        </div>

        {/* Preview input */}
        <input
          type="text"
          value={previewText}
          onChange={(e) => setPreviewText(e.target.value)}
          placeholder="Type to preview..."
          aria-label={`Preview text for ${font.name}`}
          maxLength={200}
          className="w-full bg-transparent text-white text-xs py-1.5 placeholder:text-neutral-700 focus:outline-none focus:placeholder:text-neutral-500 transition-colors border-b border-white/[0.04] focus:border-white/10"
          dir="auto"
        />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 px-4 pb-4">
        <Link
          href={`/fonts/${categorySlug}/${font.slug}`}
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "flex-1 text-neutral-500 hover:text-white gap-1.5 text-xs rounded-md")}
        >
          <Eye className="size-3" aria-hidden="true" />
          View
        </Link>
        <a
          href={downloadUrl}
          download={font.filename}
          className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "flex-1 text-neutral-300 gap-1.5 text-xs rounded-md bg-white/[0.06] hover:bg-white/[0.1]")}
        >
          <Download className="size-3" aria-hidden="true" />
          Download
        </a>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={handleCopyCli}
          aria-label={`Copy install command for ${font.name}`}
          className="text-neutral-600 hover:text-white shrink-0 rounded-md"
        >
          {copied ? <Check className="size-3" /> : <Terminal className="size-3" />}
          <span className="sr-only" aria-live="polite">{copied ? "Copied" : ""}</span>
        </Button>
      </div>
    </motion.div>
  );
}

export default function CategoryPageClient({
  category,
}: {
  category: FontCategory;
}) {
  const [search, setSearch] = useState("");

  const cliCommand = `npx @yad-qasim/krdfonts install ${category.slug}`;

  const query = search.toLowerCase();
  const filtered = category.fonts.filter((f) =>
    f.name.toLowerCase().includes(query) || f.slug.includes(query) || f.filename.toLowerCase().includes(query)
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10"
        >
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="size-10 rounded-lg bg-white/[0.05] flex items-center justify-center">
                <Type className="size-5 text-neutral-400" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  {category.name}
                </h1>
                <p className="text-neutral-600 text-sm mt-0.5">
                  {category.fontCount} font{category.fontCount !== 1 ? "s" : ""}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {category.languages.map((lang) => (
                <Badge
                  key={lang}
                  variant="secondary"
                  className="text-[10px] bg-white/[0.03] text-neutral-600 rounded-md"
                >
                  {lang}
                </Badge>
              ))}
            </div>
          </div>

          <TerminalCommand command={cliCommand} />
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-8 relative"
        >
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-neutral-600" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${category.fontCount} fonts...`}
            aria-label={`Search fonts in ${category.name}`}
            className="pl-10 bg-white/[0.03] border-0 text-white placeholder:text-neutral-600 h-11 rounded-lg focus-visible:ring-1 focus-visible:ring-white/10"
          />
        </motion.div>

        {/* Font Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((font, i) => (
            <FontCard
              key={font.slug}
              font={font}
              categorySlug={category.slug}
              index={i}
            />
          ))}
        </div>

        {filtered.length === 0 && search && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <Search className="size-8 text-neutral-700 mx-auto mb-3" />
            <p className="text-neutral-600 text-sm">No fonts match &ldquo;{search}&rdquo;</p>
          </motion.div>
        )}

        {/* CLI section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-16 pt-10"
        >
          <p className="text-[10px] uppercase tracking-widest text-neutral-700 mb-3 font-medium">
            Install Collection
          </p>
          <TerminalCommand command={cliCommand} />
        </motion.div>
      </div>
    </MotionConfig>
  );
}
