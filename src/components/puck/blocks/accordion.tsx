import type { ComponentConfig, RichText } from "@puckeditor/core";
import { cn } from "@/lib/utils";
import { resolveResponsive } from "@/lib/puck/responsive-tailwind";
import type { ResponsiveValue } from "@/lib/puck/responsive";
import { defineProps, responsive, field } from "@/lib/puck/define-props";
import {
  defineToken,
  fontFamily,
  padding,
  paddingBottom,
  paddingY,
  type Padding,
  type PaddingBottom,
  type PaddingY,
  type TokenValue,
} from "@/lib/puck/tokens";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const DEFAULT_CONTENT =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";

const accordionTitleSize = defineToken({
  sm: { label: "Small", classes: "text-lg" },
  md: { label: "Medium", classes: "text-xl" },
  lg: { label: "Large", classes: "text-2xl" },
  xl: { label: "XL", classes: "text-3xl" },
});
type AccordionTitleSize = TokenValue<typeof accordionTitleSize>;

type AccordionItemProps = {
  title: string;
  content: RichText;
};

type AccordionProps = {
  items: AccordionItemProps[];
  padding: ResponsiveValue<Padding>;
  rowPaddingY: ResponsiveValue<PaddingY>;
  rowPaddingBottom: PaddingBottom;
  titleSize: AccordionTitleSize;
};

const props = defineProps({
  items: field.raw(
    {
      type: "array",
      label: "Items",
      getItemSummary: (item: AccordionItemProps) => item.title || "Untitled item",
      arrayFields: {
        title: { type: "text", label: "Title" },
        content: { type: "richtext", label: "Content", contentEditable: true },
      },
      defaultItemProps: {
        title: "Section title",
        content: DEFAULT_CONTENT,
      },
    },
    [
      {
        title: "Section title",
        content: DEFAULT_CONTENT,
      },
    ] as AccordionItemProps[],
  ),
  padding: responsive.select(padding, { label: "Padding", default: { phone: "8", md: "12" } }),
  rowPaddingY: responsive.select(paddingY, {
    label: "Row padding (vertical)",
    default: { phone: "8", md: "12", lg: "16" },
  }),
  rowPaddingBottom: field.select(paddingBottom, { label: "Row padding (bottom)", default: "md" }),
  titleSize: field.select(accordionTitleSize, { label: "Title size", default: "lg" }),
});

export const AccordionBlock: ComponentConfig<AccordionProps> = {
  label: "Accordion",
  ...props,
  render: ({ items, padding: p, rowPaddingY, rowPaddingBottom: rpb, titleSize }) => {
    return (
      <Accordion multiple className={cn("w-full", resolveResponsive(p, padding.classes))}>
        {items.map((item, index) => (
          <AccordionItem key={index} value={String(index)}>
            <AccordionTrigger
              className={cn(
                "font-normal tracking-widest hover:no-underline",
                fontFamily.classes.bebasNeue,
                accordionTitleSize.classes[titleSize],
                resolveResponsive(rowPaddingY, paddingY.classes),
              )}
            >
              {item.title}
            </AccordionTrigger>
            <AccordionContent>
              <div className={cn("prose max-w-none", paddingBottom.classes[rpb])}>
                {typeof item.content === "string" ? (
                  <div dangerouslySetInnerHTML={{ __html: item.content }} />
                ) : (
                  item.content
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    );
  },
};
