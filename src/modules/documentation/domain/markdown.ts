import { foldText } from "@/shared/utils/text";

const TITLE_LIMIT = 200;
/** Imported lines can be huge, and the clean-up below backtracks. */
const HEADING_LIMIT = 1_000;
const SNIPPET_RADIUS = 70;

/** First top-level heading, or the file name when there is none. */
export function getMarkdownTitle(content: string, path: string): string {
  const withoutCode = content.replace(/^(```|~~~)[\s\S]*?^\1/gm, "");
  const heading = withoutCode
    .match(/^#[ \t]+(.*)$/m)?.[1]
    .slice(0, HEADING_LIMIT)
    .replace(/[ \t]#+[ \t]*$/, "")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]*>|[*`]/g, "")
    .trim();
  return (heading || path.split("/").at(-1) || path).slice(0, TITLE_LIMIT);
}

/** Drops an opening heading that repeats the title shown above the text. */
export function withoutTitle(content: string, title: string): string {
  const heading = content.match(/^\s*#[ \t][^\n]*(?:\n|$)/)?.[0];
  return heading && getMarkdownTitle(heading.trim(), "") === title
    ? content.slice(heading.length)
    : content;
}

/** Text around the first match, or an empty string when only the title has it. */
export function getSnippet(content: string, q: string): string {
  const text = content
    .replace(/[#*`>|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  // Folding accented letters keeps the length once the text is composed.
  const composed = text.normalize("NFC");
  const index = foldText(composed).indexOf(foldText(q));
  if (index < 0) return "";
  const start = Math.max(0, index - SNIPPET_RADIUS);
  const end = index + q.length + SNIPPET_RADIUS;
  return [
    start > 0 ? "…" : "",
    composed.slice(start, end).trim(),
    end < composed.length ? "…" : "",
  ].join("");
}
