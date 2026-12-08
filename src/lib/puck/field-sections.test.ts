import { describe, expect, it, vi } from "vitest";
import { config } from "@/puck.config";

vi.mock("@/components/puck/fields/media-field-client", () => ({ MediaFieldClient: () => null }));
import { isSectionKey, sectionNames, type SectionName } from "@/lib/puck/define-props";

// Enforces sidebar conventions described in docs/STYLING.md → "Field sections":
//   1. content fields first, then sections
//   2. sections appear in `sectionNames` order, at most once, never empty
//   3. every field (select / radio / custom picker) lives inside a section

const contentFieldTypes = new Set(["slot", "text", "textarea", "richtext", "external", "array"]);

const contentFieldAllowlist = new Set(["Image.image", "Footer.numEmails"]);

type FieldEntry = { type: string; label?: string };

const components = Object.entries(config.components) as [
  string,
  { fields?: Record<string, FieldEntry>; defaultProps?: Record<string, unknown> },
][];

describe.each(components)("%s sidebar fields", (name, component) => {
  const entries = Object.entries(component.fields ?? {});
  const headings = entries.filter(([key]) => isSectionKey(key));

  it("orders sections by sectionNames, each at most once", () => {
    const order = headings.map(([, f]) => sectionNames.indexOf(f.label as SectionName));

    expect(order).not.toContain(-1);
    expect(order).toEqual([...new Set(order)].sort((a, b) => a - b));
  });

  it("has no empty sections", () => {
    entries.forEach(([key], i) => {
      if (!isSectionKey(key)) return;
      const next = entries[i + 1];
      expect(next && !isSectionKey(next[0]), `${key} has no fields`).toBe(true);
    });
  });

  it("lists content fields first and puts every setting inside a section", () => {
    const firstHeading = entries.findIndex(([key]) => isSectionKey(key));
    const ungrouped = firstHeading === -1 ? entries : entries.slice(0, firstHeading);

    for (const [key, f] of ungrouped) {
      const isContent =
        contentFieldTypes.has(f.type) || contentFieldAllowlist.has(`${name}.${key}`);
      expect(isContent, `${name}.${key} (${f.type}) should be inside a field.section`).toBe(true);
    }
  });

  it("never stores a default for a section heading", () => {
    const keys = Object.keys(component.defaultProps ?? {});
    expect(keys.filter(isSectionKey)).toEqual([]);
  });
});
