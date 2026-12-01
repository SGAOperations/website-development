import type { ComponentConfig } from "@puckeditor/core";
import { cn } from "@/lib/utils";
import { defineProps, field } from "@/lib/puck/define-props";
import {
  blockBgColor,
  resolveBackgroundColor,
  type BlockBackgroundColor,
  defineToken,
  type TokenValue,
  radius,
  type Radius,
} from "@/lib/puck/tokens";
import { ImageIcon } from "lucide-react";
import { mediaField } from "@/components/puck/fields/media-field";

const aspectRatio = defineToken({
  auto: { label: "Auto", classes: "" },
  square: { label: "Square (1:1)", classes: "aspect-square" },
  photo: { label: "Photo (4:3)", classes: "aspect-[4/3]" },
  video: { label: "Video (16:9)", classes: "aspect-video" },
  wide: { label: "Wide (21:9)", classes: "aspect-[21/9]" },
});
type AspectRatio = TokenValue<typeof aspectRatio>;

const objectFit = defineToken({
  cover: { label: "Cover", classes: "object-cover" },
  contain: { label: "Contain", classes: "object-contain" },
  fill: { label: "Fill", classes: "object-fill" },
});
type ObjectFit = TokenValue<typeof objectFit>;

type MediaProps = {
  image: { mediaId: number; url: string } | null;
  alt: string;
  objectFit: ObjectFit;
  aspectRatio: AspectRatio;
  radius: Radius;
  backgroundColor: BlockBackgroundColor;
  resolvedBackgroundColor?: string;
};

const props = defineProps({
  backgroundColor: field.select(blockBgColor, { label: "Background color" }),
  image: field.raw(mediaField("Image"), null),
  alt: field.raw({ type: "text", label: "Alt text" }, ""),
  objectFit: field.select(objectFit, { label: "Object fit" }),
  aspectRatio: field.select(aspectRatio, { label: "Aspect ratio" }),
  radius: field.select(radius, { label: "Corners" }),
});

function MediaRenderer({
  image,
  alt,
  objectFit: fit,
  aspectRatio: ratio,
  radius: r,
  backgroundColor,
  resolvedBackgroundColor,
}: MediaProps) {
  const { url, mediaId } = image ?? {};

  const wrapperClass = cn(
    "relative h-full w-full overflow-hidden",
    aspectRatio.classes[ratio],
    radius.classes[r],
    resolvedBackgroundColor ?? resolveBackgroundColor(backgroundColor),
  );

  if (!url) {
    return (
      <div className={cn(wrapperClass, "flex min-h-32 items-center justify-center")}>
        <ImageIcon className="size-8 text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className={wrapperClass}>
      <img src={url} alt={alt} className={cn("h-full w-full", objectFit.classes[fit])} />
    </div>
  );
}

export const Media: ComponentConfig<MediaProps> = {
  label: "Image",
  ...props,
  resolveData: ({ props }) => ({
    props: {
      resolvedBackgroundColor: resolveBackgroundColor(props.backgroundColor),
    },
  }),
  render: (props) => <MediaRenderer {...props} />,
};
