import { transformProps, type Config, type Data } from "@puckeditor/core";
import {
  bgColor,
  crossAxisAlign,
  justify,
  width,
  radius,
  shadow,
  layout as layoutToken,
  marqueeGap,
  marqueeRowPadding,
} from "@/lib/puck/tokens";

// This adds support for pages saved before WEB-184,
// which added grouped component fields under Text/Layout/Style objects
const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

type LegacyProps = Record<string, any>;

// functions transforming each component type into grouped fields
const legacyPropTransforms = {
  Anchor: (p: LegacyProps) => ({
    ...p,
    text: isObj(p.text) ? p.text : { textColor: p.textColor ?? "foreground" },
    layout: isObj(p.layout)
      ? p.layout
      : {
          paddingX: p.paddingX ?? "12",
          paddingY: p.paddingY ?? "16",
          gap: p.gap ?? "12",
          width: p.width ?? "screen-lg",
        },
    style: isObj(p.style) ? p.style : { bgColor: p.bgColor ?? bgColor.defaultValue },
  }),

  Columns: (p: LegacyProps) => ({
    ...p,
    layout: isObj(p.layout)
      ? p.layout
      : {
          columns: p.columns ?? { phone: "1", md: "2" },
          gap: p.gap ?? "16",
        },
  }),

  Grid: (p: LegacyProps) => ({
    ...p,
    layout: isObj(p.layout)
      ? p.layout
      : {
          columns: p.columns ?? "3",
          rows: p.rows ?? "auto",
          gap: p.gap ?? "16",
        },
  }),

  Group: (p: LegacyProps) => ({
    ...p,
    text: isObj(p.text) ? p.text : { textColor: p.textColor ?? "foreground" },
    // differentiate between old 'layout' field for direction and new 'layout' group object
    layout: isObj(p.layout)
      ? p.layout
      : {
          direction:
            (typeof p.layout === "string" ? p.layout : undefined) ?? layoutToken.defaultValue,
          padding: p.padding ?? "16",
          gap: p.gap ?? "16",
          align: p.align ?? crossAxisAlign.defaultValue,
          justify: p.justify ?? justify.defaultValue,
          width: p.width ?? width.defaultValue,
        },
    style: isObj(p.style)
      ? p.style
      : {
          bgColor: p.bgColor ?? bgColor.defaultValue,
          radius: p.radius ?? radius.defaultValue,
          shadow: p.shadow ?? shadow.defaultValue,
        },
  }),

  Marquee: (p: LegacyProps) => ({
    ...p,
    layout: isObj(p.layout)
      ? p.layout
      : {
          gap: p.gap ?? marqueeGap.defaultValue,
          rowPadding: p.rowPadding ?? marqueeRowPadding.defaultValue,
        },
  }),

  Footer: (p: LegacyProps) => ({
    ...p,
    text: isObj(p.text)
      ? p.text
      : {
          align: p.align ?? "center",
          titleColor: p.titleColor ?? "sga-red",
          textColor: p.textColor ?? "background",
        },
    // differentiate between old 'layout' field for direction and new 'layout' group object
    layout: isObj(p.layout)
      ? p.layout
      : {
          direction: (typeof p.layout === "string" ? p.layout : undefined) ?? "row",
          padding: p.padding ?? "16",
          justify: p.justify ?? "center",
          slotAlign: p.slotAlign ?? crossAxisAlign.defaultValue,
          gap: p.gap ?? "16",
        },
    style: isObj(p.style) ? p.style : { backgroundColor: p.backgroundColor ?? "foreground" },
  }),

  Image: (p: LegacyProps) => ({
    ...p,
    style: isObj(p.style)
      ? p.style
      : {
          objectFit: p.objectFit ?? "cover",
          aspectRatio: p.aspectRatio ?? "auto",
          radius: p.radius ?? radius.defaultValue,
        },
  }),

  Text: (p: LegacyProps) => ({
    ...p,
    text: isObj(p.text)
      ? p.text
      : {
          textColor: p.textColor ?? "foreground",
          align: p.align ?? "left",
          lineSpacing: p.lineSpacing ?? "default",
          columns: p.columns ?? "1",
          fontFamily: p.fontFamily ?? "inter",
        },
    layout: isObj(p.layout)
      ? p.layout
      : {
          columnGap: p.columnGap ?? "16",
          padding: p.padding ?? "12",
        },
    style: isObj(p.style) ? p.style : { backgroundColor: p.backgroundColor ?? "background" },
  }),
};

export function migrateLegacyProps(data: Partial<Data>, config: Config): Data {
  return transformProps(data, legacyPropTransforms, config);
}
