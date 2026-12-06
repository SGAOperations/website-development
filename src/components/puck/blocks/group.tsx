import type { ComponentConfig, Slot } from "@puckeditor/core";
import type { ElementType } from "react";
import {
  getGroupSlotClassName,
  getGroupSurfaceClassName,
  type GroupStyle,
} from "@/lib/puck/layout";
import { defineProps, responsive, field } from "@/lib/puck/define-props";
import {
  defineToken,
  type TokenValue,
  padding,
  gap,
  bgColor,
  textColor,
  radius,
  shadow,
  crossAxisAlign,
  layout,
  justify,
  width,
  type Padding,
  type Gap,
  type CrossAxisAlign,
  type Justify,
  type Width,
  type Layout,
  type Color,
  type Radius,
  type Shadow,
} from "@/lib/puck/tokens";
import type { ResponsiveValue } from "@/lib/puck/responsive";

const tag = defineToken({
  div: "<div>",
  section: "<section>",
  article: "<article>",
  header: "<header>",
  footer: "<footer>",
  aside: "<aside>",
  main: "<main>",
  nav: "<nav>",
});
type Tag = TokenValue<typeof tag>;

type GroupProps = {
  content: Slot;
  tag: Tag;
  text: { textColor: Color };
  layout: {
    direction: Layout;
    padding: ResponsiveValue<Padding>;
    gap: ResponsiveValue<Gap>;
    align: CrossAxisAlign;
    justify: Justify;
    width: Width;
  };
  style: { bgColor: Color; radius: Radius; shadow: Shadow };
};

const props = defineProps({
  content: field.slot(),
  text: field.group("Text", {
    textColor: field.select(textColor, { label: "Text color", default: "foreground" }),
  }),
  layout: field.group("Layout", {
    direction: field.radio(layout, { label: "Direction" }),
    padding: responsive.select(padding, { label: "Padding", default: "16" }),
    gap: responsive.select(gap, { label: "Gap", default: "16" }),
    align: field.radio(crossAxisAlign, { label: "Align items" }),
    justify: field.radio(justify, { label: "Justify" }),
    width: field.select(width, { label: "Max width" }),
  }),
  style: field.group("Style", {
    bgColor: field.select(bgColor, { label: "Background" }),
    radius: field.select(radius, { label: "Corners" }),
    shadow: field.select(shadow, { label: "Shadow" }),
  }),
  tag: field.select(tag, { label: "HTML tag" }),
});

export const Group: ComponentConfig<GroupProps> = {
  label: "Group",
  inline: true,
  ...props,
  render: ({ content: Content, tag: t, puck, text, layout: l, style: s }) => {
    const Tag = t as ElementType;
    const groupStyle: GroupStyle = {
      layout: l.direction,
      padding: l.padding,
      gap: l.gap,
      align: l.align,
      justify: l.justify,
      width: l.width,
      bgColor: s.bgColor,
      textColor: text.textColor,
      radius: s.radius,
      shadow: s.shadow,
    };

    return (
      <Tag ref={puck.dragRef} className={getGroupSurfaceClassName(groupStyle)}>
        {Content && (
          <Content className={getGroupSlotClassName(groupStyle)} minEmptyHeight="200px" />
        )}
      </Tag>
    );
  },
};
