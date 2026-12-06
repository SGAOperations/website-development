import type { ComponentConfig } from "@puckeditor/core";
import { mediaField, type ImageValue } from "@/components/puck/fields/media-field";
import { defineProps, responsive, field } from "@/lib/puck/define-props";
import type { ResponsiveValue } from "@/lib/puck/responsive";
import { resolveResponsive } from "@/lib/puck/responsive-tailwind";
import {
  bgColor,
  defineToken,
  radius,
  textColor,
  type Color,
  type Radius,
  type TokenValue,
} from "@/lib/puck/tokens";
import { cn } from "@/lib/utils";

const size = defineToken(
  {
    sm: {
      label: "Small",
      classes: "w-fit min-h-12 px-6",
      imageClasses: "size-12",
    },
    default: {
      label: "Medium",
      classes: "w-fit min-h-16 px-8",
      imageClasses: "size-16",
    },
    lg: {
      label: "Large",
      classes: "w-fit min-h-20 px-12",
      imageClasses: "size-20",
    },
  },
  "default",
);
type Size = TokenValue<typeof size> | "fill";

const textButtonSizes = { ...size.classes, fill: "w-full min-h-16 px-8" };
const imageButtonSizes = { ...size.imageClasses, fill: "h-16 w-full" };

const buttonBackground = {
  options: [...bgColor.options, { label: "Transparent", value: "transparent" as const }],
  defaultValue: "sga-red" as const,
  classes: { ...bgColor.classes, transparent: "bg-transparent" },
};

type PuckButtonProps = {
  label: string;
  href: string;
  size: ResponsiveValue<Size>;
  cornerRadius?: Radius;
  backgroundColor?: Color | "transparent";
  labelColor?: Color;
  image: ImageValue;
};

const props = defineProps({
  label: field.raw({ type: "text", label: "Label" }, "Click me"),
  href: field.raw({ type: "text", label: "Link URL" }, ""),
  size: responsive.select<Size>(size, { label: "Resize" }),
  cornerRadius: field.select(radius, { label: "Corner radius", default: "md" }),
  backgroundColor: field.select(buttonBackground, { label: "Background color" }),
  labelColor: field.select(textColor, { label: "Label text color", default: "background" }),
  image: field.raw(mediaField("Button image"), null),
});

export const PuckButton: ComponentConfig<PuckButtonProps> = {
  label: "Button",
  ...props,
  render: ({
    label,
    href,
    size: s = props.defaultProps.size,
    cornerRadius = props.defaultProps.cornerRadius,
    backgroundColor = props.defaultProps.backgroundColor,
    labelColor = props.defaultProps.labelColor,
    image,
    puck,
  }) => {
    const imageUrl = image?.url;
    const className = cn(
      "box-border flex max-w-full items-center justify-center border-0 py-0 text-center text-[17px] font-normal leading-normal tracking-[0.12em] uppercase no-underline antialiased [backface-visibility:hidden] transition-opacity duration-100 ease-linear break-words",
      radius.classes[cornerRadius],
      buttonBackground.classes[backgroundColor],
      textColor.classes[labelColor],
      resolveResponsive(s, imageUrl ? imageButtonSizes : textButtonSizes),
      href
        ? "cursor-pointer hover:opacity-90 focus-visible:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sga-red"
        : undefined,
    );
    const content = imageUrl ? (
      <img
        src={imageUrl}
        alt={label?.trim() || "Button image"}
        className="size-full rounded-[inherit] object-contain"
      />
    ) : (
      label
    );

    if (href) {
      return (
        <a ref={puck.dragRef} href={href} className={className}>
          {content}
        </a>
      );
    }

    return (
      <div ref={puck.dragRef} className={className}>
        {content}
      </div>
    );
  },
};
