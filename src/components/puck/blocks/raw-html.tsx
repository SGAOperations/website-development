import type { ComponentConfig } from "@puckeditor/core";
import { defineProps, field, responsive } from "@/lib/puck/define-props";
import { padding, type Padding } from "@/lib/puck/tokens";
import { resolveResponsive } from "@/lib/puck/responsive-tailwind";
import type { ResponsiveValue } from "@/lib/puck/responsive";
import { isValidHtml } from "@/lib/html/is-valid-html";
import { sanitizeHtml } from "@/lib/html/sanitize-html";

type RawHtmlProps = {
  html: string;
  padding: ResponsiveValue<Padding>;
};

const props = defineProps({
  html: field.raw({ type: "textarea", label: "HTML" }, ""),
  padding: responsive.select(padding, { label: "Padding", default: "none" }),
});

function RawHtmlRenderer({ html, padding: p }: RawHtmlProps) {
  const className = resolveResponsive(p, padding.classes);

  if (!isValidHtml(html)) {
    return <div className={className} />;
  }

  return <div className={className} dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }} />;
}

export const RawHtml: ComponentConfig<RawHtmlProps> = {
  label: "Raw HTML",
  ...props,
  render: (props) => <RawHtmlRenderer {...props} />,
};
