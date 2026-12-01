import type { ComponentConfig, Slot } from "@puckeditor/core";
import { cn } from "@/lib/utils";
import { defineProps, responsive, field } from "@/lib/puck/define-props";
import type { ResponsiveValue } from "@/lib/puck/responsive";
import {
  blockBgColor,
  resolveBackgroundColor,
  type BlockBackgroundColor,
  columnCount,
  gap,
  gridRows,
  type ColumnCount,
  type Gap,
  type GridRows,
} from "@/lib/puck/tokens";
import { getGridClassName } from "@/lib/puck/layout";

type GridProps = {
  content: Slot;
  columns: ResponsiveValue<ColumnCount>;
  rows: ResponsiveValue<GridRows>;
  gap: ResponsiveValue<Gap>;
  backgroundColor: BlockBackgroundColor;
  resolvedBackgroundColor?: string;
};

const props = defineProps({
  backgroundColor: field.select(blockBgColor, { label: "Background color" }),
  content: field.slot(),
  columns: responsive.select(columnCount, { label: "Columns", default: "3" }),
  rows: responsive.select(gridRows, { label: "Rows", default: "auto" }),
  gap: responsive.select(gap, { label: "Gap", default: "16" }),
});

export const Grid: ComponentConfig<GridProps> = {
  label: "Grid",
  inline: true,
  ...props,
  resolveData: ({ props }) => ({
    props: {
      resolvedBackgroundColor: resolveBackgroundColor(props.backgroundColor),
    },
  }),
  render: ({
    content: Content,
    columns,
    rows: r,
    gap,
    puck,
    backgroundColor,
    resolvedBackgroundColor,
  }) => {
    const backgroundClass = resolvedBackgroundColor ?? resolveBackgroundColor(backgroundColor);
    if (!Content) {
      return (
        <div
          ref={puck.dragRef}
          className={cn(
            getGridClassName({
              columns,
              rows: r,
              gap,
              empty: true,
            }),
            backgroundClass,
          )}
        />
      );
    }

    return (
      <Content
        ref={puck.dragRef}
        className={cn(getGridClassName({ columns, rows: r, gap }), backgroundClass)}
        minEmptyHeight="200px"
      />
    );
  },
};
