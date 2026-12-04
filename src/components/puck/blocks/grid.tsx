import type { ComponentConfig, Slot } from "@puckeditor/core";
import { defineProps, responsive, field } from "@/lib/puck/define-props";
import type { ResponsiveValue } from "@/lib/puck/responsive";
import {
  columnCount,
  gap,
  gridRows,
  justifyContents,
  crossAxisAlign,
  type ColumnCount,
  type Gap,
  type GridRows,
  type JustifyContents,
  type CrossAxisAlign,
} from "@/lib/puck/tokens";
import { getGridClassName } from "@/lib/puck/layout";

type GridProps = {
  content: Slot;
  columns: ResponsiveValue<ColumnCount>;
  rows: ResponsiveValue<GridRows>;
  gap: ResponsiveValue<Gap>;
  justifyContents: JustifyContents;
  crossAxisAlign: CrossAxisAlign;
}

const props = defineProps({
  content: field.slot(),
  columns: responsive.select(columnCount, { label: "Columns", default: "3" }),
  rows: responsive.select(gridRows, { label: "Rows", default: "auto" }),
  gap: responsive.select(gap, { label: "Gap", default: "16" }),
  justifyContents: field.radio(justifyContents, {label: "Justify Contents Horizontal", default: "stretch"}),
  crossAxisAlign: field.radio(crossAxisAlign, { label: "Justify Contents Vertical", default: "start"})
});

export const Grid: ComponentConfig<GridProps> = {
  label: "Grid",
  inline: true,
  ...props,
  render: ({ content: Content, columns, rows: r, gap, justifyContents: jc, crossAxisAlign: caa, puck }) => {
    if (!Content) {
      return (
        <div
          ref={puck.dragRef}
          className={getGridClassName({
            columns,
            rows: r,
            gap,
            jc,
            caa,
            empty: true,
          })}
        />
      );
    }

    return (
      <Content
        ref={puck.dragRef}
        className={getGridClassName({ columns, rows: r, gap, jc, caa})}
        minEmptyHeight="200px"
      />
    );
  },
};
