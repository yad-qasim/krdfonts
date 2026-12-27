"use client";

import { useState } from "react";
import { MotionConfig, motion } from "framer-motion";
import {
  Download,
  Type,
  FileType,
  Code2,
  Ruler,
  Info,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TerminalCommand, CodeBlockColored } from "@/components/TerminalBlock";
import FontLoadingIndicator from "@/components/FontLoadingIndicator";
import { cn } from "@/lib/utils";

interface FontData {
  slug: string;
  name: string;
  filename: string;
  format: string;
  extension: string;
  weight: string;
  style: string;
}

function getFontStack(fontSlug: string): string {
  return `'${fontSlug}', 'Inter', 'Segoe UI', 'Noto Sans Arabic', 'Arial Unicode MS', system-ui, sans-serif`;
}

const WEIGHT_LABELS: Record<string, string> = {
  "100": "Thin",
  "200": "Extra Light",
  "300": "Light",
  "400": "Regular",
  "500": "Medium",
  "600": "Semi Bold",
  "700": "Bold",
  "800": "Extra Bold",
  "900": "Black",
};


export default function FontDetailClient({
  categorySlug,
  categoryName,
  font,
  fontPath,
  languages,
}: {
  categorySlug: string;
  categoryName: string;
  font: FontData;
  fontPath: string;
  languages: string[];
}) {
  const [previewText, setPreviewText] = useState("کوردی فۆنت — بەخێربێیت بۆ ماڵپەڕی فۆنتەکان");
  const [fontSize, setFontSize] = useState(48);

  const downloadUrl = `/api/download/${categorySlug}?font=${encodeURIComponent(font.filename)}`;

  const cliInstall = `npx @yad-qasim/krdfonts install ${categorySlug}/${font.slug}`;
  const cssImport = `@font-face {
  font-family: '${font.slug}';
  src: url('${fontPath}') format('${font.format}');
  font-weight: ${font.weight};
  font-style: ${font.style};
  font-display: swap;
}`;
  const cssUsage = `.my-text {
  font-family: '${font.slug}', sans-serif;
  font-weight: ${font.weight};
}`;

  return (
    <MotionConfig reducedMotion="user">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-12"
        >
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="size-11 rounded-lg bg-white/[0.05] flex items-center justify-center">
                  <FileType className="size-5 text-neutral-400" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    {font.name}
                  </h1>
                  <p className="text-neutral-600 text-sm mt-0.5">{font.filename}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-3">
                <Badge variant="secondary" className="text-[10px] bg-white/5 text-neutral-500 rounded">
                  {font.extension.replace(".", "").toUpperCase()}
                </Badge>
                <Badge variant="secondary" className="text-[10px] bg-white/5 text-neutral-500 rounded">
                  {WEIGHT_LABELS[font.weight] || font.weight}
                </Badge>
                <Badge variant="secondary" className="text-[10px] bg-white/5 text-neutral-500 rounded">
                  {font.style}
                </Badge>
                {languages.map((l) => (
                  <Badge key={l} variant="secondary" className="text-[10px] bg-white/[0.03] text-neutral-600 rounded">
                    {l}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex gap-2 shrink-0">
              <a
                href={downloadUrl}
                download={font.filename}
                className={cn(buttonVariants(), "gap-2 rounded-lg bg-white text-black hover:bg-neutral-200 text-sm px-5")}
              >
                <Download className="size-3.5" aria-hidden="true" />
                Download
              </a>
            </div>
          </div>

          <div className="mt-6">
            <TerminalCommand command={cliInstall} />
          </div>
        </motion.div>

        {/* Live Preview */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-12"
        >
          <div className="flex items-center gap-2 mb-4">
            <Type className="size-4 text-neutral-600" />
            <p className="text-[10px] uppercase tracking-widest text-neutral-600 font-medium">
              Live Preview
            </p>
          </div>
          <div className="rounded-xl bg-white/[0.02] overflow-hidden">
            <div className="p-5 flex flex-col sm:flex-row gap-4">
              <Input
                value={previewText}
                onChange={(e) => setPreviewText(e.target.value)}
                placeholder="Type to preview..."
                aria-label={`Preview text for ${font.name}`}
                maxLength={300}
                className="flex-1 bg-white/[0.03] border-0 text-white placeholder:text-neutral-700 h-10 rounded-lg focus-visible:ring-1 focus-visible:ring-white/10"
                dir="auto"
              />
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs text-neutral-600 tabular-nums w-10 text-right font-mono">
                  {fontSize}px
                </span>
                <input
                  type="range"
                  min={12}
                  max={128}
                  step={1}
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  aria-label="Preview font size"
                  className="w-32 h-1 bg-neutral-800 rounded-full appearance-none cursor-pointer accent-white [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
                />
              </div>
            </div>

            <div className="px-8 py-12 min-h-[180px] flex items-center justify-center relative">
              <FontLoadingIndicator fontSlug={font.slug} />
              <div
                className="text-white/90 break-words w-full text-center"
                style={{
                  fontFamily: getFontStack(font.slug),
                  fontSize: `${fontSize}px`,
                  fontWeight: Number(font.weight),
                  fontStyle: font.style,
                  lineHeight: 1.5,
                }}
                dir="auto"
              >
                {previewText || "Type something to preview..."}
              </div>
            </div>
          </div>
        </motion.section>

        {/* Specimen */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12"
        >
          <div className="flex items-center gap-2 mb-4">
            <Ruler className="size-4 text-neutral-600" />
            <p className="text-[10px] uppercase tracking-widest text-neutral-600 font-medium">
              Specimen
            </p>
          </div>
          <div className="rounded-xl bg-white/[0.02] overflow-hidden">
            {[14, 20, 28, 36, 48, 64].map((size, i) => (
              <div
                key={size}
                className={`px-6 py-5 flex items-center gap-5 ${i > 0 ? "border-t border-white/[0.03]" : ""}`}
              >
                <span className="text-neutral-700 text-[10px] font-mono w-8 shrink-0 text-right tabular-nums">
                  {size}
                </span>
                <div
                  className="text-white/85 truncate"
                  style={{
                    fontFamily: `'${font.slug}', sans-serif`,
                    fontSize: `${size}px`,
                    fontWeight: Number(font.weight),
                    lineHeight: 1.3,
                  }}
                  dir="rtl"
                >
                  کوردی فۆنت — بەخێربێیت
                </div>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Code Snippets */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-12"
        >
          <div className="flex items-center gap-2 mb-4">
            <Code2 className="size-4 text-neutral-600" />
            <p className="text-[10px] uppercase tracking-widest text-neutral-600 font-medium">
              How to Use
            </p>
          </div>
          <div className="space-y-3">
            <TerminalCommand command={cliInstall} />
            <CodeBlockColored label="CSS @font-face" icon={Code2} code={cssImport} language="css" />
            <CodeBlockColored label="CSS Usage" icon={Code2} code={cssUsage} language="css" />
          </div>
        </motion.section>

        {/* Font Info */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Info className="size-4 text-neutral-600" />
            <p className="text-[10px] uppercase tracking-widest text-neutral-600 font-medium">
              Font Information
            </p>
          </div>
          <div className="rounded-xl bg-white/[0.02] overflow-hidden">
            {[
              { label: "Name", value: font.name },
              { label: "File", value: font.filename },
              { label: "Format", value: font.extension.replace(".", "").toUpperCase() },
              { label: "Weight", value: `${WEIGHT_LABELS[font.weight] || font.weight} (${font.weight})` },
              { label: "Style", value: font.style },
              { label: "Collection", value: categoryName },
              { label: "Languages", value: languages.join(", ") },
            ].map((row, i) => (
              <div
                key={row.label}
                className={`flex px-5 py-3 ${i > 0 ? "border-t border-white/[0.03]" : ""}`}
              >
                <span className="text-[11px] text-neutral-600 w-24 shrink-0">{row.label}</span>
                <span className="text-sm text-neutral-300">{row.value}</span>
              </div>
            ))}
          </div>
        </motion.section>
      </div>
    </MotionConfig>
  );
}
