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
  blockBgColor,
  resolveBackgroundColor,
  textColor,
  radius,
  shadow,
  crossAxisAlign,
  layout,
  justify,
  width,
} from "@/lib/puck/tokens";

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

type GroupProps = GroupStyle & {
  content: Slot;
  tag: Tag;
};

const props = defineProps({
  content: field.slot(),
  layout: field.radio(layout, { label: "Layout" }),
  padding: responsive.select(padding, { label: "Padding", default: "16" }),
  gap: responsive.select(gap, { label: "Gap", default: "16" }),
  align: field.radio(crossAxisAlign, { label: "Align items" }),
  justify: field.radio(justify, { label: "Justify" }),
  width: field.select(width, { label: "Max width" }),
  bgColor: field.select(blockBgColor, { label: "Background color" }),
  textColor: field.select(textColor, { label: "Text color", default: "foreground" }),
  radius: field.select(radius, { label: "Corners" }),
  shadow: field.select(shadow, { label: "Shadow" }),
  tag: field.select(tag, { label: "HTML tag" }),
});

export const Group: ComponentConfig<GroupProps> = {
  label: "Group",
  inline: true,
  ...props,
  resolveData: ({ props }) => ({
    props: {
      resolvedBackgroundColor: resolveBackgroundColor(props.bgColor),
    },
  }),
  render: ({ content: Content, tag: t, puck, ...style }) => {
    const Tag = t as ElementType;

    return (
      <Tag ref={puck.dragRef} className={getGroupSurfaceClassName(style)}>
        {Content && <Content className={getGroupSlotClassName(style)} minEmptyHeight="200px" />}
      </Tag>
    );
  },
};
