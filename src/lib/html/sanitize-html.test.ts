import { describe, expect, it } from "vitest";
import { sanitizeHtml } from "./sanitize-html";

describe("sanitizeHtml", () => {
  it("passes through plain formatted markup", () => {
    expect(sanitizeHtml("<p>Hello <b>world</b></p>")).toBe("<p>Hello <b>world</b></p>");
  });

  it("allows images", () => {
    expect(sanitizeHtml('<img src="x.png" alt="x">')).toContain("<img");
  });

  it("allows an iframe embed", () => {
    const html =
      '<iframe src="https://chambers.northeasternsga.com/display/committees" loading="lazy"></iframe>';
    const result = sanitizeHtml(html);
    expect(result).toContain("<iframe");
    expect(result).toContain('src="https://chambers.northeasternsga.com/display/committees"');
  });

  it("strips script tags", () => {
    expect(sanitizeHtml("<div>hi<script>alert(1)</script></div>")).not.toContain("script");
  });

  it("strips event handler attributes", () => {
    const result = sanitizeHtml('<div onclick="alert(1)">hi</div>');
    expect(result).not.toContain("onclick");
  });

  it("strips javascript: links", () => {
    const result = sanitizeHtml('<a href="javascript:alert(1)">click</a>');
    expect(result).not.toContain("javascript:");
  });

  it("allows inline style attributes", () => {
    expect(sanitizeHtml('<div style="color: red;">hi</div>')).toContain("color:red");
  });
});
