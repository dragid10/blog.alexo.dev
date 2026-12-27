import sanitizeHtml from "sanitize-html";
import MarkdownIt from "markdown-it";
import { labelOpinionCallouts } from "./opinionCallout";

const parser = new MarkdownIt({ linkify: true });

export function rewriteRelativeUrls(html: string, siteUrl: string): string {
  const origin = siteUrl.replace(/\/$/, "");
  return html
    .replace(/src="\/([^"]+)"/g, (_, path) => {
      if (path.startsWith("assets/")) return `src="${origin}/${path}"`;
      return `src="/${path}"`;
    })
    .replace(/href="\/([^"]+)"/g, (_, path) => {
      if (path.startsWith("posts/") || path.startsWith("assets/"))
        return `href="${origin}/${path}"`;
      return `href="/${path}"`;
    });
}

export function renderRssContent(markdown: string, siteUrl: string): string {
  const html = sanitizeHtml(parser.render(labelOpinionCallouts(markdown)), {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img"]),
  });
  return rewriteRelativeUrls(html, siteUrl);
}
