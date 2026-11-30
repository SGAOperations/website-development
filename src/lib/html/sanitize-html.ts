import sanitizeHtmlLib, { type IOptions } from "sanitize-html";

const options: IOptions = {
  allowedTags: sanitizeHtmlLib.defaults.allowedTags.concat(["img", "iframe"]),
  allowedAttributes: {
    "*": [
      "style",
      "class",
      "id",
      "title",
      "alt",
      "name",
      "target",
      "rel",
      "href",
      "src",
      "srcset",
      "width",
      "height",
      "loading",
      "allow",
      "allowfullscreen",
      "frameborder",
    ],
  },
};

/**
 * Strips scripts, event handlers, and other unsafe markup from pasted-in HTML
 * before it's rendered via `dangerouslySetInnerHTML`.
 */
export function sanitizeHtml(html: string): string {
  return sanitizeHtmlLib(html, options);
}
