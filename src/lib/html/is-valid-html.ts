// tags with no closing tag in HTML
const VOID_ELEMENTS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "source",
  "track",
  "wbr",
]);

const TAG_NAME = `[a-zA-Z][\\w-]*`; // e.g. "div", "h1", "my-component"
const QUOTED_OR_PLAIN_ATTRS = `(?:"[^"]*"|'[^']*'|[^'">])*`; // skips > and quotes *inside* quoted attribute values

const COMMENT = `<!--[\\s\\S]*?-->`; // <!-- ... -->
const DOCTYPE = `<!doctype[^>]*>`; // <!doctype html>, <!DOCTYPE html>
const CLOSING_TAG = `</(?<closing>${TAG_NAME})\\s*>`; // </div>, </p >
const OPENING_TAG = `<(?<opening>${TAG_NAME})${QUOTED_OR_PLAIN_ATTRS}(?<selfClosing>/?)>`; // <div>, <br/>, <img src="...">

const TAG_PATTERN = new RegExp(`${COMMENT}|${DOCTYPE}|${CLOSING_TAG}|${OPENING_TAG}`, "gi");

/**
 * Checks that every tag in `html` opens and closes in a properly nested
 * order, treating void elements and self-closing tags as leaves.
 * Well-formedness check, enough to catch stray "<", mismatched tags, truncated markup
 */
export function isValidHtml(html: string): boolean {
  const trimmed = html.trim();
  if (!trimmed) return false; // rejects empty or whitespace-only

  const stack: string[] = [];
  let isTag = false;
  let cursor = 0; // end of the last match, to spot gaps (stray "<") between matches

  for (const match of trimmed.matchAll(TAG_PATTERN)) {
    if (trimmed.slice(cursor, match.index).includes("<")) return false;
    cursor = match.index + match[0].length;

    const { closing, opening, selfClosing } = match.groups!;
    if (!closing && !opening) continue; // comment or doctype

    isTag = true;

    if (closing) {
      const name = closing.toLowerCase();
      if (stack.pop() !== name) return false;
      continue;
    }

    const name = opening.toLowerCase();
    if (!selfClosing && !VOID_ELEMENTS.has(name)) {
      stack.push(name);
    }
  }

  if (trimmed.slice(cursor).includes("<")) return false; // trailing stray "<"

  return isTag && stack.length === 0;
}
