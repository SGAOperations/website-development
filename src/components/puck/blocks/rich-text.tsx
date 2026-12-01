import type { ComponentConfig, RichText } from "@puckeditor/core";
import { cn } from "@/lib/utils";
import { defineProps, field, responsive } from "@/lib/puck/define-props";
import { resolveResponsive } from "@/lib/puck/responsive-tailwind";
import {
  textColor,
  textAlign,
  lineSpacing,
  textColumns,
  columnGap,
  padding,
  bgColor,
  fontFamily,
  type FontFamily,
  type Color,
  type LineSpacing,
  type TextAlign,
  type TextColumnCount,
  type ColumnGap,
  type Padding,
} from "@/lib/puck/tokens";
import type { ResponsiveValue } from "@/lib/puck/responsive";

type RichTextProps = {
  content: RichText;
  text: {
    textColor: Color;
    align: TextAlign;
    lineSpacing: LineSpacing;
    columns: ResponsiveValue<TextColumnCount>;
    fontFamily: FontFamily;
  };
  layout: {
    columnGap: ResponsiveValue<ColumnGap>;
    padding: ResponsiveValue<Padding>;
  };
  style: { backgroundColor: Color };
};

const props = defineProps({
  content: field.raw(
    { type: "richtext", contentEditable: true },
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  ),
  text: field.group("Text", {
    textColor: field.select(textColor, { label: "Text color", default: "foreground" }),
    align: field.radio(textAlign, { label: "Text align", default: "left" }),
    lineSpacing: field.select(lineSpacing, { label: "Line spacing", default: "default" }),
    columns: responsive.select(textColumns, { label: "Columns", default: "1" }),
    fontFamily: field.select(fontFamily, { label: "Font", default: "inter" }),
  }),
  layout: field.group("Layout", {
    columnGap: responsive.select(columnGap, { label: "Column gap", default: "16" }),
    padding: responsive.select(padding, { label: "Padding", default: "12" }),
  }),
  style: field.group("Style", {
    backgroundColor: field.select(bgColor, { label: "Background Color", default: "background" }),
  }),
});

export const RichTextComponent: ComponentConfig<RichTextProps> = {
  label: "Text",
  ...props,
  render: ({ content, text, layout, style }) => {
    const { textColor: tc, align, lineSpacing: ls, columns, fontFamily: f } = text;
    const { columnGap: cg, padding: p } = layout;
    const { backgroundColor: bg } = style;

    return (
      <div
        className={cn(
          "prose max-w-none",
          textColor.classes[tc],
          textAlign.classes[align],
          lineSpacing.classes[ls],
          resolveResponsive(p, padding.classes),
          bgColor.classes[bg],
          fontFamily.classes[f],
          resolveResponsive(columns, textColumns.classes),
          resolveResponsive(cg, columnGap.classes),
        )}
      >
        {content}
      </div>
    );
  },
};
