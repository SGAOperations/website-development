import { describe, expect, it } from "vitest";
import { isValidHtml } from "./is-valid-html";

describe("isValidHtml", () => {
  it("accepts a simple balanced element", () => {
    expect(isValidHtml("<p>Hello</p>")).toBe(true);
  });

  it("accepts nested elements", () => {
    expect(isValidHtml("<div><p>Hello <b>world</b></p></div>")).toBe(true);
  });

  it("accepts void elements without a closing tag", () => {
    expect(isValidHtml("<div>before<br>after<img src='x.png'></div>")).toBe(true);
  });

  it("accepts self-closing tags", () => {
    expect(isValidHtml("<div><hr /></div>")).toBe(true);
  });

  it("accepts the chambers iframe embed", () => {
    const html = `<iframe
  src="https://chambers.northeasternsga.com/display/committees?key=YOUR_DISPLAY_KEY&mode=info"
  style="width:100%; height:800px; border:0;"
  loading="lazy"
  title="Committee meetings"></iframe>`;
    expect(isValidHtml(html)).toBe(true);
  });

  it("accepts a doctype and comments", () => {
    expect(isValidHtml("<!doctype html><!-- note --><div>hi</div>")).toBe(true);
  });

  it("rejects empty or whitespace-only input", () => {
    expect(isValidHtml("")).toBe(false);
    expect(isValidHtml("   ")).toBe(false);
  });

  it("rejects plain text with no tags", () => {
    expect(isValidHtml("just some text")).toBe(false);
  });

  it("rejects mismatched tags", () => {
    expect(isValidHtml("<div><p>Hello</div></p>")).toBe(false);
  });

  it("rejects an unclosed tag", () => {
    expect(isValidHtml("<div><p>Hello</p>")).toBe(false);
  });

  it("rejects a stray angle bracket", () => {
    expect(isValidHtml("<div>5 < 10</div>")).toBe(false);
  });

  it("rejects a closing tag with no opener", () => {
    expect(isValidHtml("<div>Hello</div></p>")).toBe(false);
  });
});
