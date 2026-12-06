import type { ComponentConfig, Slot, SlotComponent } from "@puckeditor/core";
import { defineProps, field, responsive } from "@/lib/puck/define-props";
import {
  columnCount,
  gap,
  type ColumnCount,
  type Gap,
  padding,
  type Padding,
} from "@/lib/puck/tokens";
import type { ResponsiveValue } from "@/lib/puck/responsive";
import { getGridClassName, getMaxCols } from "@/lib/puck/layout";

type SlotKey = `column${ColumnCount}`;

type ColumnsProps = {
  [K in SlotKey]: Slot;
} & {
  columns: ResponsiveValue<ColumnCount>;
  gap: ResponsiveValue<Gap>;
  padding: ResponsiveValue<Padding>;
};

const slotField = { type: "slot" } as const;
const columnSlotKeys = columnCount.options.map(({ value }) => `column${value}` as SlotKey);

const columnSlotFields = Object.fromEntries(
  columnSlotKeys.map((key) => [key, slotField]),
) as Record<SlotKey, typeof slotField>;

const columnSlotDefaults = Object.fromEntries(
  columnSlotKeys.map((key) => [key, [] as Slot]),
) as Record<SlotKey, Slot>;

const props = defineProps({
  columns: responsive.select(columnCount, { label: "Columns", default: { phone: "1", md: "2" } }),
  gap: responsive.select(gap, { label: "Gap", default: "16" }),
  padding: responsive.select(padding, { label: "Padding", default: "16" }),
});

export const Columns: ComponentConfig<ColumnsProps> = {
  label: "Columns",
  inline: true,
  fields: { ...columnSlotFields, ...props.fields },
  defaultProps: { ...columnSlotDefaults, ...props.defaultProps },
  // Hide column slot fields that exceed the selected column count,
  // so the editor sidebar only shows slots that are actually rendered.
  resolveFields: (data) => {
    const f = { ...Columns.fields! };
    const columns = data.props.columns ?? { phone: "1", md: "2" };
    const maxCols = getMaxCols(columns);

    for (const [index, key] of columnSlotKeys.entries()) {
      f[key] = { ...f[key], visible: index < maxCols };
    }

    return f;
  },
  render: ({ columns, gap, padding: p, puck, ...slots }) => {
    const maxCols = getMaxCols(columns);
    const slotMap = slots as Record<SlotKey, SlotComponent>;

    return (
      <div
        ref={puck.dragRef}
        className={getGridClassName({
          columns,
          rows: { phone: "auto" },
          gap,
          jc: "stretch",
          caa: "start",
          p,
        })}
      >
        {columnSlotKeys.slice(0, maxCols).map((key) => {
          const Col = slotMap[key];
          return Col && <Col key={key} />;
        })}
      </div>
    );
  },
};
