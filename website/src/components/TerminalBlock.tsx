"use client";

import { useEffect, useRef, useState } from "react";
import { Copy, Check, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

function colorizeTerminal(cmd: string) {
  const parts: React.ReactNode[] = [];
  const tokens = cmd.split(" ");

  tokens.forEach((token, i) => {
    if (i > 0) parts.push(" ");

    if (token === "$") {
      parts.push(<span key={i} className="text-emerald-400">$</span>);
    } else if (token === "npx" || token === "npm") {
      parts.push(<span key={i} className="text-cyan-400">{token}</span>);
    } else if (token === "@yad-qasim/krdfonts") {
      parts.push(<span key={i} className="text-yellow-300">{token}</span>);
    } else if (token === "install" || token === "remove" || token === "init" || token === "list") {
      parts.push(<span key={i} className="text-emerald-400">{token}</span>);
    } else if (token.startsWith("[") && token.endsWith("]")) {
      parts.push(<span key={i} className="text-neutral-500 italic">{token}</span>);
    } else if (token.startsWith("<") && token.endsWith(">")) {
      parts.push(<span key={i} className="text-neutral-500 italic">{token}</span>);
    } else {
      parts.push(<span key={i} className="text-orange-300">{token}</span>);
    }
  });

  return parts;
}

function colorizeCss(code: string) {
  const lines = code.split("\n");
  return lines.map((line, li) => {
    const trimmed = line.trim();
    const indent = line.match(/^\s*/)?.[0] || "";

    if (trimmed.startsWith("@font-face") || trimmed.startsWith(".")) {
      const parts = trimmed.split(/(\{|\})/);
      return (
        <span key={li}>
          {indent}
          {parts.map((part, pi) => {
            if (part === "{" || part === "}") return <span key={pi} className="text-neutral-500">{part}</span>;
            if (part.startsWith("@")) return <span key={pi} className="text-purple-400">{part}</span>;
            if (part.startsWith(".")) return <span key={pi} className="text-emerald-400">{part}</span>;
            return <span key={pi} className="text-neutral-300">{part}</span>;
          })}
          {li < lines.length - 1 ? "\n" : ""}
        </span>
      );
    }

    if (trimmed.includes(":") && !trimmed.startsWith("//")) {
      const colonIndex = trimmed.indexOf(":");
      const property = trimmed.substring(0, colonIndex);
      const value = trimmed.substring(colonIndex + 1).replace(";", "");
      const semicolon = trimmed.endsWith(";") ? ";" : "";
      return (
        <span key={li}>
          {indent}
          <span className="text-sky-400">{property}</span>
          <span className="text-neutral-500">:</span>
          <span className="text-orange-300">{value}</span>
          <span className="text-neutral-500">{semicolon}</span>
          {li < lines.length - 1 ? "\n" : ""}
        </span>
      );
    }

    if (trimmed === "}" || trimmed === "{") {
      return (
        <span key={li}>
          {indent}<span className="text-neutral-500">{trimmed}</span>
          {li < lines.length - 1 ? "\n" : ""}
        </span>
      );
    }

    return (
      <span key={li}>
        {line}
        {li < lines.length - 1 ? "\n" : ""}
      </span>
    );
  });
}

async function writeClipboardText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.setAttribute("aria-hidden", "true");
  textarea.tabIndex = -1;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  if (!copied) {
    throw new Error("Clipboard copy failed");
  }
}

export function useCopyFeedback() {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const copy = async (text: string) => {
    try {
      await writeClipboardText(text);
      setCopied(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return { copied, copy };
}

export function TerminalCommand({
  command,
  className = "",
}: {
  command: string;
  className?: string;
}) {
  const { copied, copy } = useCopyFeedback();

  return (
    <button
      type="button"
      aria-label={`Copy command: ${command}`}
      title="Copy command"
      className={`group flex items-center gap-3 bg-[#0c0c0c] rounded-lg px-4 py-3 font-mono text-sm cursor-pointer hover:bg-[#111] transition-colors text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/20 ${className}`}
      onClick={() => copy(command)}
    >
      <span className="flex items-center gap-0.5 shrink-0" aria-hidden="true">
        <span className="size-2.5 rounded-full bg-red-500/60" />
        <span className="size-2.5 rounded-full bg-yellow-500/60 ml-1" />
        <span className="size-2.5 rounded-full bg-green-500/60 ml-1" />
      </span>
      <ChevronRight className="size-3 text-emerald-500 shrink-0" aria-hidden="true" />
      <code className="flex-1 truncate">
        {colorizeTerminal(command)}
      </code>
      <span className={`${copied ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"} text-neutral-600 shrink-0 transition-opacity`} aria-hidden="true">
        {copied ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
      </span>
      <span className="sr-only" aria-live="polite">{copied ? "Copied" : ""}</span>
    </button>
  );
}

export function CodeBlockColored({
  label,
  icon: Icon,
  code,
  language = "css",
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  code: string;
  language?: "terminal" | "css";
}) {
  const { copied, copy } = useCopyFeedback();

  return (
    <div className="rounded-lg bg-[#0c0c0c] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <Icon className="size-3.5 text-emerald-500" aria-hidden="true" />
          <span className="text-xs font-medium text-neutral-500">{label}</span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={() => copy(code)}
          aria-label={`Copy ${label}`}
          className="text-neutral-700 hover:text-white rounded"
        >
          {copied ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
          <span className="sr-only" aria-live="polite">{copied ? "Copied" : ""}</span>
        </Button>
      </div>
      <pre className="px-4 py-3 text-[13px] font-mono overflow-x-auto leading-relaxed">
        <code>
          {language === "terminal" ? colorizeTerminal(code) : colorizeCss(code)}
        </code>
      </pre>
    </div>
  );
}
