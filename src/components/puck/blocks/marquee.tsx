import type { ComponentConfig, Slot } from "@puckeditor/core";
import { defineProps, field } from "@/lib/puck/define-props";
import {
  marqueeDirection,
  marqueeGap,
  marqueeRowPadding,
  marqueeSpeed,
  type MarqueeDirection,
  type MarqueeGap,
  type MarqueeRowPadding,
  type MarqueeSpeed,
} from "@/lib/puck/tokens";
import { getMarqueeItemClassName, marqueeClassName } from "@/lib/puck/layout";
import { cn } from "@/lib/utils";

type MarqueeProps = {
  content: Slot;
  speed: MarqueeSpeed;
  direction: MarqueeDirection;
  layout: {
    gap: MarqueeGap;
    rowPadding: MarqueeRowPadding;
  };
};

const props = defineProps({
  content: field.slot(),
  speed: field.select(marqueeSpeed, { label: "Scrolling speed" }),
  direction: field.radio(marqueeDirection, { label: "Direction" }),
  layout: field.group("Layout", {
    gap: field.select(marqueeGap, { label: "Item gap" }),
    rowPadding: field.select(marqueeRowPadding, { label: "Row padding" }),
  }),
});

export const Marquee: ComponentConfig<MarqueeProps> = {
  label: "Marquee",
  inline: true,
  ...props,
  render: ({ content: Content, speed, direction, layout, puck }) => {
    const { gap, rowPadding } = layout;
    const itemOptions = { speed, direction, gap, rowPadding };
    const itemClassName = getMarqueeItemClassName(itemOptions);

    // marquee content is static in editor, but animated in preview
    if (puck.isEditing) {
      return (
        <div ref={puck.dragRef} className={cn(marqueeClassName, "min-h-20")}>
          {Content && <Content className={cn(itemClassName, "min-h-20")} minEmptyHeight="80px" />}
        </div>
      );
    }
    const animatedClassName = getMarqueeItemClassName({
      ...itemOptions,
      animated: true,
    });

    return (
      <div ref={puck.dragRef} className={marqueeClassName}>
        {Content && <Content className={animatedClassName} />}
        {Content && (
          <div aria-hidden="true" className="contents motion-reduce:hidden">
            <Content className={animatedClassName} />
          </div>
        )}
      </div>
    );
  },
};
