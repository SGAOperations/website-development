import type { ComponentConfig, Slot } from "@puckeditor/core";
import type { ElementType } from "react";
import {
  getGroupSlotClassName,
  getGroupSurfaceClassName,
  type GroupStyle,
} from "@/lib/puck/layout";
import { defineProps, field } from "@/lib/puck/define-props";
import { textFields, layoutFields, styleFields } from "@/lib/puck/common-fields";
import { defineToken, type TokenValue, shadow } from "@/lib/puck/tokens";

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
  ...field.section("Text", {
    textColor: textFields.textColor({ default: "foreground" }),
  }),
  ...field.section("Layout", {
    layout: layoutFields.direction(),
    padding: layoutFields.padding({ default: "16" }),
    gap: layoutFields.gap({ default: "16" }),
    align: layoutFields.alignItems(),
    justify: layoutFields.justify(),
    width: layoutFields.maxWidth(),
  }),
  ...field.section("Style", {
    bgColor: styleFields.background(),
    radius: styleFields.corners(),
    shadow: field.select(shadow, { label: "Shadow" }),
  }),
  ...field.section("Advanced", {
    tag: field.select(tag, { label: "HTML tag" }),
  }),
});

export const Group: ComponentConfig<GroupProps> = {
  label: "Group",
  inline: true,
  ...props,
  render: ({ content: Content, tag: t, puck, ...style }) => {
    const Tag = t as ElementType;

    return (
      <Tag ref={puck.dragRef} className={getGroupSurfaceClassName(style)}>
        {Content && <Content className={getGroupSlotClassName(style)} minEmptyHeight="200px" />}
      </Tag>
    );
  },
};
