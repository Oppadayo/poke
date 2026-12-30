"use client";

import Markdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import { isValidElement } from "react";
import { Diagram } from "./diagram";
import { ExternalLink } from "./external-link";

/** Paths starting with `/` are relative to the root of the repository. */
function resolveUrl(url: string, base: string | null) {
  if (!base) return URL.canParse(url) ? url : "";
  const path = url.startsWith("//") ? url : url.replace(/^\/+/, "");
  return URL.canParse(path, base) ? new URL(path, base).href : "";
}

function getDiagramCode(children: React.ReactNode): string | undefined {
  if (!isValidElement<{ className?: string; children?: unknown }>(children)) {
    return undefined;
  }
  const { className, children: code } = children.props;
  return className === "language-mermaid" ? String(code) : undefined;
}

interface MarkdownTextProps {
  content: string;
  /** Page of the original file, for relative links. */
  url?: string | null;
  /** Base for relative images; without it they show only their text. */
  imageBaseUrl?: string | null;
}

/**
 * Raw HTML in the file is dropped and unsafe links are removed. Headings go
 * down one level, below the title of the page.
 */
export function MarkdownText({
  content,
  url = null,
  imageBaseUrl = null,
}: MarkdownTextProps) {
  return (
    <div className="markdown">
      <Markdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        urlTransform={(value) => defaultUrlTransform(value)}
        components={{
          h1: ({ children }) => <h2>{children}</h2>,
          h2: ({ children }) => <h3>{children}</h3>,
          h3: ({ children }) => <h4>{children}</h4>,
          h4: ({ children }) => <h5>{children}</h5>,
          h5: ({ children }) => <h6>{children}</h6>,
          a({ href, children }) {
            const target = href && resolveUrl(href, url);
            if (!target) return <>{children}</>;
            return <ExternalLink href={target}>{children}</ExternalLink>;
          },
          img({ src, alt = "" }) {
            if (typeof src !== "string") return alt;
            const target = resolveUrl(src, imageBaseUrl ?? url);
            // The browser has no access to files of private repositories.
            const isRelative = !URL.canParse(src);
            if (!target || (isRelative && !imageBaseUrl)) return alt;
            // eslint-disable-next-line @next/next/no-img-element -- any host
            return <img src={target} alt={alt} loading="lazy" />;
          },
          table: ({ children }) => (
            // Focusable, so the keyboard can scroll wide tables.
            <div className="overflow-x-auto" tabIndex={0}>
              <table>{children}</table>
            </div>
          ),
          pre({ children }) {
            const diagram = getDiagramCode(children);
            if (diagram) return <Diagram code={diagram} />;
            return <pre tabIndex={0}>{children}</pre>;
          },
        }}
      >
        {content}
      </Markdown>
    </div>
  );
}
