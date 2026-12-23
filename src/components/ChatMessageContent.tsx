"use client";

import React from "react";
import Link from "next/link";

interface ChatMessageContentProps {
  text: string;
  onNavigate?: (href: string) => void;
}

const VALID_INTERNAL_PATH =
  /^\/(?:portfolio(?:\/[a-z0-9-]+)?|services(?:\/[a-z0-9-]+)?|industries\/[a-z0-9-]+|guides(?:\/[a-z0-9-]+)?|video-editing|ai-front-desk|missed-call-checklist|contact|about|process|privacy|terms)(?:[?#][a-z0-9=&_%+-]+)?$/i;

const HUMAN_LINK_LABELS: Record<string, string> = {
  "/contact": "Contact & free discovery call",
  "/portfolio": "Client portfolio",
  "/portfolio/elite-class-limo": "Elite Class Limo case study",
  "/portfolio/royal-twelve-limo": "Royal Twelve Limo case study",
  "/portfolio/stn-trucking-ltd": "STN Trucking case study",
  "/portfolio/tabreed-riyadh": "Tabreed HVAC Riyadh case study",
  "/video-editing": "Video editing portfolio",
  "/ai-front-desk": "AI Front Desk",
  "/services": "All services",
  "/services/website-development": "Website development",
  "/services/wordpress-development": "WordPress development",
  "/services/ecommerce-solutions": "Shopify & e-commerce",
  "/services/ai-chatbots": "AI chatbots",
  "/services/ai-agents": "AI agents",
  "/services/ai-automation": "AI automation",
  "/services/seo-performance": "SEO & Google Business Profile",
  "/services/limo-website-development": "Limo website development",
  "/services/custom-software-development": "Custom software",
  "/services/digital-solutions": "Digital integrations",
  "/guides": "Owner guides",
  "/guides/small-business-website-cost-toronto": "Website cost guide (Toronto)",
  "/guides/ai-receptionist-vs-answering-service": "AI receptionist vs answering service",
  "/guides/what-is-missed-call-text-back": "Missed-call text-back guide",
  "/guides/after-hours-calls-hvac-plumbing": "After-hours calls for HVAC & plumbing",
  "/industries/trucking": "Trucking & Logistics solutions",
  "/missed-call-checklist": "Missed-call leak checklist",
  "/about": "About Faraz Ahmed",
  "/process": "Our 4-step process",
  "/privacy": "Privacy policy",
  "/terms": "Terms",
};

function sanitizeRawText(raw: string): string {
  return raw
    // Convert <br> to newline, strip all raw HTML tags safely
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/?[a-z][^>]{0,120}>/gi, "")
    // Strip markdown heading prefixes like ### Title
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    // Unwrap bold-wrapped markdown links: **[Label](url)** -> [Label](url)
    .replace(/\*\*\s*(\[[^\]\n]+\]\([^)\n]+\))\s*\*\*/g, "$1")
    // Convert bracketed standalone paths like [/contact] into /contact
    .replace(/\[(\/[a-z0-9/#?&=-]+)\](?!\()/gi, "$1")
    // Normalize site absolute URLs inside markdown links to relative paths
    .replace(/\]\(https?:\/\/(?:www\.)?aibyfaraz\.com(\/[^)\s]*)\)/gi, "]($1)")
    // Defense-in-depth: never render owner personal phone number or pre-approval wa.me
    .replace(/(?:\+?1[\s.-]?)?437[\s.-]?434[\s.-]?8789/g, "our contact form (/contact)")
    .replace(/https?:\/\/wa\.me\/1?437\d+/gi, "/contact")
    .trim();
}

function normalizeInternalHref(rawHref: string): string | null {
  const clean = rawHref
    .trim()
    .replace(/^https?:\/\/(?:www\.)?aibyfaraz\.com/i, "")
    .replace(/[.,;:!?)]+$/, "");
  if (clean === "/") return "/";
  if (VALID_INTERNAL_PATH.test(clean)) return clean;
  return null;
}

function isSafeExternalPortfolioUrl(rawHref: string): boolean {
  return /^https:\/\/(?:eliteclasslimo\.ca|royaltwelvelimo\.com|stntrucking\.ca|tabreed\.com|www\.linkedin\.com|www\.instagram\.com|www\.youtube\.com|www\.tiktok\.com)\b/i.test(
    rawHref.trim()
  );
}

function cleanPlainSegment(text: string): string {
  return text
    .replace(/\*\*/g, "")
    .replace(/(^|\s)\*([^*\n]+)\*(?=\s|[.,!?:;]|$)/g, "$1$2");
}

function renderInlineNodes(
  line: string,
  keyPrefix: string,
  onNavigate?: (href: string) => void
): React.ReactNode[] {
  // Priority order:
  // 1. Any Markdown link: [Label](href)
  // 2. Bold text: **text** (recursively parses inner links if any)
  // 3. Bare internal /path
  const tokenRegex =
    /(\[[^\]\n]{1,120}\]\([^)\n]{1,200}\)|\*\*[^*\n]{1,220}\*\*|(?:^|[\s(])(\/(?:portfolio(?:\/[a-z0-9-]+)?|services(?:\/[a-z0-9-]+)?|industries\/[a-z0-9-]+|guides(?:\/[a-z0-9-]+)?|video-editing|ai-front-desk|missed-call-checklist|contact|about|process|privacy|terms)(?:[?#][a-z0-9=&_%+-]+)?))/gi;

  const nodes: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let tokenCount = 0;

  while ((match = tokenRegex.exec(line)) !== null) {
    const full = match[0];
    const start = match.index;

    if (start > lastIdx) {
      const before = cleanPlainSegment(line.slice(lastIdx, start));
      if (before) {
        nodes.push(<React.Fragment key={`${keyPrefix}-t-${tokenCount++}`}>{before}</React.Fragment>);
      }
    }

    // 1. Markdown link: [Label](href)
    if (full.startsWith("[")) {
      const mdMatch = full.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (mdMatch) {
        const label = cleanPlainSegment(mdMatch[1]).trim();
        const rawTarget = mdMatch[2].trim();
        const internalHref = normalizeInternalHref(rawTarget);
        if (internalHref) {
          nodes.push(
            <Link
              key={`${keyPrefix}-l-${tokenCount++}`}
              href={internalHref}
              onClick={() => onNavigate?.(internalHref)}
              className="font-semibold text-cobalt underline underline-offset-2 hover:opacity-85"
            >
              {label}
            </Link>
          );
        } else if (isSafeExternalPortfolioUrl(rawTarget)) {
          nodes.push(
            <a
              key={`${keyPrefix}-ext-${tokenCount++}`}
              href={rawTarget}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-cobalt underline underline-offset-2 hover:opacity-85"
            >
              {label}
            </a>
          );
        } else {
          // Never leave raw [Label](url) visible even for unknown URLs
          nodes.push(<React.Fragment key={`${keyPrefix}-p-${tokenCount++}`}>{label}</React.Fragment>);
        }
      }
    }
    // 2. Bold: **text** (recursively parse any links inside bold text)
    else if (full.startsWith("**") && full.endsWith("**")) {
      const boldInner = full.slice(2, -2).trim();
      const hasInnerLink = /\[[^\]\n]+\]\([^)\n]+\)|\/[a-z0-9-]+/i.test(boldInner);
      nodes.push(
        <strong key={`${keyPrefix}-b-${tokenCount++}`} className="font-bold text-ink">
          {hasInnerLink
            ? renderInlineNodes(boldInner, `${keyPrefix}-bi-${tokenCount}`, onNavigate)
            : cleanPlainSegment(boldInner)}
        </strong>
      );
    }
    // 3. Bare internal /path
    else if (match[2]) {
      const prefixChar = full.slice(0, full.length - match[2].length);
      if (prefixChar) {
        nodes.push(
          <React.Fragment key={`${keyPrefix}-sp-${tokenCount++}`}>{prefixChar}</React.Fragment>
        );
      }
      const href = normalizeInternalHref(match[2]);
      if (href) {
        const basePath = href.split(/[?#]/)[0].toLowerCase();
        const friendly = HUMAN_LINK_LABELS[basePath] || href;
        nodes.push(
          <Link
            key={`${keyPrefix}-u-${tokenCount++}`}
            href={href}
            onClick={() => onNavigate?.(href)}
            className="font-semibold text-cobalt underline underline-offset-2 hover:opacity-85"
          >
            {friendly}
          </Link>
        );
      } else {
        nodes.push(<React.Fragment key={`${keyPrefix}-r-${tokenCount++}`}>{match[2]}</React.Fragment>);
      }
    }

    lastIdx = start + full.length;
  }

  if (lastIdx < line.length) {
    const tail = cleanPlainSegment(line.slice(lastIdx));
    if (tail) {
      nodes.push(<React.Fragment key={`${keyPrefix}-end-${tokenCount++}`}>{tail}</React.Fragment>);
    }
  }

  return nodes;
}

/**
 * Safe, zero-dependency rich formatter for AI by Faraz Assistant replies.
 * Renders clean paragraphs, bullet lists, numbered lists, bold emphasis,
 * and clickable links — never raw "**", "[Label](/path)", "[/contact]", or HTML tags.
 */
export default function ChatMessageContent({ text, onNavigate }: ChatMessageContentProps) {
  const clean = sanitizeRawText(text);
  if (!clean) return null;

  const lines = clean.split(/\r?\n/);
  const blocks: Array<
    | { type: "p"; lines: string[] }
    | { type: "ul"; items: string[] }
    | { type: "ol"; items: string[] }
  > = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (blocks.length > 0 && blocks[blocks.length - 1].type === "p") {
        blocks.push({ type: "p", lines: [] });
      }
      continue;
    }

    const ulMatch = line.match(/^[-*•]\s+(.+)$/);
    if (ulMatch) {
      const prev = blocks[blocks.length - 1];
      if (prev && prev.type === "ul") {
        prev.items.push(ulMatch[1].trim());
      } else {
        blocks.push({ type: "ul", items: [ulMatch[1].trim()] });
      }
      continue;
    }

    const olMatch = line.match(/^\d+[.)]\s+(.+)$/);
    if (olMatch) {
      const prev = blocks[blocks.length - 1];
      if (prev && prev.type === "ol") {
        prev.items.push(olMatch[1].trim());
      } else {
        blocks.push({ type: "ol", items: [olMatch[1].trim()] });
      }
      continue;
    }

    const prev = blocks[blocks.length - 1];
    if (prev && prev.type === "p") {
      prev.lines.push(line);
    } else {
      blocks.push({ type: "p", lines: [line] });
    }
  }

  const nonEmptyBlocks = blocks.filter((b) =>
    b.type === "p" ? b.lines.length > 0 : b.items.length > 0
  );

  return (
    <div className="space-y-2 leading-relaxed break-words">
      {nonEmptyBlocks.map((block, bIdx) => {
        if (block.type === "ul") {
          return (
            <ul key={`b-${bIdx}`} className="list-disc pl-4 space-y-1">
              {block.items.map((item, iIdx) => (
                <li key={`b-${bIdx}-i-${iIdx}`}>
                  {renderInlineNodes(item, `b${bIdx}-u${iIdx}`, onNavigate)}
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === "ol") {
          return (
            <ol key={`b-${bIdx}`} className="list-decimal pl-4 space-y-1">
              {block.items.map((item, iIdx) => (
                <li key={`b-${bIdx}-o-${iIdx}`}>
                  {renderInlineNodes(item, `b${bIdx}-o${iIdx}`, onNavigate)}
                </li>
              ))}
            </ol>
          );
        }
        return (
          <p key={`b-${bIdx}`}>
            {block.lines.map((l, lIdx) => (
              <React.Fragment key={`b-${bIdx}-l-${lIdx}`}>
                {lIdx > 0 && <br />}
                {renderInlineNodes(l, `b${bIdx}-p${lIdx}`, onNavigate)}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
