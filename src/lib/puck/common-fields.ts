import { field, responsive } from "@/lib/puck/define-props";
import type { ResponsiveValue } from "@/lib/puck/responsive";
import {
  bgColor,
  columnCount,
  crossAxisAlign,
  gap,
  justify,
  layout,
  padding,
  radius,
  textAlign,
  textColor,
  width,
  type TokenValue,
} from "@/lib/puck/tokens";


type Opts<K> = { default?: K; label?: string };
type ResponsiveOpts<K> = { default?: K | ResponsiveValue<K>; label?: string };

type V<T> = TokenValue<T>;

// --- Shared field definitions ---

export const textFields = {
  textColor: (o: Opts<V<typeof textColor>> = {}) =>
    field.select(textColor, { label: o.label ?? "Text color", default: o.default }),
  textAlign: (o: Opts<V<typeof textAlign>> = {}) =>
    field.radio(textAlign, { label: o.label ?? "Text align", default: o.default }),
};

export const layoutFields = {
  direction: (o: Opts<V<typeof layout>> = {}) =>
    field.radio(layout, { label: o.label ?? "Direction", default: o.default }),
  columns: (o: ResponsiveOpts<V<typeof columnCount>> = {}) =>
    responsive.select(columnCount, { label: o.label ?? "Columns", default: o.default }),
  padding: (o: ResponsiveOpts<V<typeof padding>> = {}) =>
    responsive.select(padding, { label: o.label ?? "Padding", default: o.default }),
  gap: (o: ResponsiveOpts<V<typeof gap>> = {}) =>
    responsive.select(gap, { label: o.label ?? "Gap", default: o.default }),
  alignItems: (o: Opts<V<typeof crossAxisAlign>> = {}) =>
    field.radio(crossAxisAlign, { label: o.label ?? "Align items", default: o.default }),
  justify: (o: Opts<V<typeof justify>> = {}) =>
    field.radio(justify, { label: o.label ?? "Justify", default: o.default }),
  maxWidth: (o: Opts<V<typeof width>> = {}) =>
    field.select(width, { label: o.label ?? "Max width", default: o.default }),
};

export const styleFields = {
  background: (o: Opts<V<typeof bgColor>> = {}) =>
    field.select(bgColor, { label: o.label ?? "Background", default: o.default }),
  corners: (o: Opts<V<typeof radius>> = {}) =>
    field.select(radius, { label: o.label ?? "Corners", default: o.default }),
};
