/**
 * The "opinion" callout: `> [!opinion]` in any post.
 *
 * The site renders it through rehype-callouts (astro.config.ts) and styles it in
 * src/styles/opinion.css. The feed and email version has no callouts, so
 * `labelOpinionCallouts` turns the marker into a bold label inside a plain quote.
 */
export const OPINION_LABEL = "Alex's Opinion";

/** Matches the marker line, with an optional fold sign (+/-) and custom label. */
const OPINION_MARKER = /^([ \t]*>[> \t]*)\[!opinion\][+-]?[ \t]*(.*)$/gim;

export function labelOpinionCallouts(markdown: string): string {
  return markdown.replace(
    OPINION_MARKER,
    (_, quote: string, label: string) =>
      `${quote}**${label.trim() || OPINION_LABEL}**\n${quote}`
  );
}
