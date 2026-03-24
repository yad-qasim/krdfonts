"use client";

import { useState } from "react";
import { Copy, Check, Terminal, ChevronRight } from "lucide-react";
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
    } else if (token === "krdfonts") {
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
          {parts.map((p, pi) => {
            if (p === "{" || p === "}") return <span key={pi} className="text-neutral-500">{p}</span>;
            if (p.startsWith("@")) return <span key={pi} className="text-purple-400">{p}</span>;
            if (p.startsWith(".")) return <span key={pi} className="text-emerald-400">{p}</span>;
            return <span key={pi} className="text-neutral-300">{p}</span>;
          })}
          {li < lines.length - 1 ? "\n" : ""}
        </span>
      );
    }
    
    if (trimmed.includes(":") && !trimmed.startsWith("//")) {
      const colonIdx = trimmed.indexOf(":");
      const prop = trimmed.substring(0, colonIdx);
      const val = trimmed.substring(colonIdx + 1).replace(";", "");
      const semi = trimmed.endsWith(";") ? ";" : "";
      return (
        <span key={li}>
          {indent}
          <span className="text-sky-400">{prop}</span>
          <span className="text-neutral-500">:</span>
          <span className="text-orange-300">{val}</span>
          <span className="text-neutral-500">{semi}</span>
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

export function TerminalCommand({
  command,
  className = "",
}: {
  command: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(command);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className={`group flex items-center gap-3 bg-[#0c0c0c] rounded-lg px-4 py-3 font-mono text-sm cursor-pointer hover:bg-[#111] transition-colors ${className}`}
      onClick={handleCopy}
    >
      <div className="flex items-center gap-0.5 shrink-0">
        <div className="size-2.5 rounded-full bg-red-500/60" />
        <div className="size-2.5 rounded-full bg-yellow-500/60 ml-1" />
        <div className="size-2.5 rounded-full bg-green-500/60 ml-1" />
      </div>
      <ChevronRight className="size-3 text-emerald-500 shrink-0" />
      <code className="flex-1 truncate">
        {colorizeTerminal(command)}
      </code>
      <Button
        variant="ghost"
        size="icon-xs"
        className="opacity-0 group-hover:opacity-100 text-neutral-600 hover:text-white rounded shrink-0 transition-opacity"
        onClick={(e) => { e.stopPropagation(); handleCopy(); }}
      >
        {copied ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
      </Button>
    </div>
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
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="rounded-lg bg-[#0c0c0c] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <Icon className="size-3.5 text-emerald-500" />
          <span className="text-xs font-medium text-neutral-500">{label}</span>
        </div>
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={handleCopy}
          className="text-neutral-700 hover:text-white rounded"
        >
          {copied ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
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
