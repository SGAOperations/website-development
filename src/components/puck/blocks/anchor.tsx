import type { ComponentConfig, Slot } from "@puckeditor/core";
import type { ResponsiveValue } from "@/lib/puck/responsive";
import { resolveResponsive } from "@/lib/puck/responsive-tailwind";
import { cn } from "@/lib/utils";
import { defineProps, responsive, field } from "@/lib/puck/define-props";
import {
  paddingX,
  paddingY,
  gap as gapToken,
  bgColor,
  textColor,
  width,
  type Color,
  type PaddingX,
  type PaddingY,
  type Gap,
  type Width,
} from "@/lib/puck/tokens";

type AnchorProps = {
  content: Slot;
  anchorId: string;
  text: { textColor: Color };
  layout: {
    paddingX: ResponsiveValue<PaddingX>;
    paddingY: ResponsiveValue<PaddingY>;
    gap: ResponsiveValue<Gap>;
    width: Width;
  };
  style: { bgColor: Color };
};

const props = defineProps({
  content: field.slot(),
  anchorId: field.raw({ type: "text", label: "Anchor ID" }, ""),
  text: field.group("Text", {
    textColor: field.select(textColor, { label: "Text color", default: "foreground" }),
  }),
  layout: field.group("Layout", {
    paddingX: responsive.select(paddingX, { label: "Horizontal padding", default: "12" }),
    paddingY: responsive.select(paddingY, { label: "Vertical padding", default: "16" }),
    gap: responsive.select(gapToken, { label: "Gap", default: "12" }),
    width: field.select(width, { label: "Max width", default: "screen-lg" }),
  }),
  style: field.group("Style", {
    bgColor: field.select(bgColor, { label: "Background" }),
  }),
});

export const Anchor: ComponentConfig<AnchorProps> = {
  label: "Anchor",
  ...props,
  render: ({ content: Content, anchorId, text, layout, style }) => {
    const { textColor: tc } = text;
    const { paddingX: px, paddingY: py, gap: g, width: w } = layout;
    const { bgColor: bgc } = style;

    const outerClasses = cn(
      "w-full",
      bgColor.classes[bgc],
      textColor.classes[tc],
      resolveResponsive(py, paddingY.classes),
      resolveResponsive(px, paddingX.classes),
    );

    const innerClasses = cn("mx-auto", width.classes[w]);

    const slotClasses = cn("flex flex-col w-full", resolveResponsive(g, gapToken.classes));

    return (
      <section id={anchorId || undefined} className={outerClasses}>
        <div className={innerClasses}>
          {Content && <Content className={slotClasses} minEmptyHeight="200px" />}
        </div>
      </section>
    );
  },
};
