import type { Config } from "@puckeditor/core";
import type { CSSProperties, ReactNode } from "react";
import { bgColor, type Color } from "@/lib/puck/tokens";
import { Group } from "@/components/puck/blocks/group";
import { Columns } from "@/components/puck/blocks/columns";
import { Grid } from "@/components/puck/blocks/grid";
import { RichTextComponent } from "@/components/puck/blocks/rich-text";
import { Media } from "@/components/puck/blocks/media";
import { PuckButton } from "@/components/puck/blocks/button";
import { Marquee } from "@/components/puck/blocks/marquee";
import { Anchor } from "@/components/puck/blocks/anchor";
import { Footer } from "@/components/puck/blocks/footer";

export const config = {
  categories: {
    layout: {
      title: "Layout",
      components: ["Anchor", "Group", "Columns", "Grid", "Marquee", "Footer"],
    },
    content: { title: "Content", components: ["Text", "Image"] },
    interactive: { title: "Interactive", components: ["Button"] },
  },
  components: {
    Anchor,
    Group,
    Columns,
    Grid,
    Marquee,
    Footer,
    Text: RichTextComponent,
    Image: Media,
    Button: PuckButton,
  },
  root: {
    fields: {
      title: { type: "text" },
      backgroundColor: {
        type: "select",
        label: "Page background",
        options: bgColor.options,
      },
    },
    defaultProps: { backgroundColor: "background" },
    render: ({
      children,
      backgroundColor = "background",
    }: {
      children: ReactNode;
      backgroundColor?: Color;
    }) => {
      const colorVariable =
        backgroundColor === "sga-red" ? "--color-sga-red" : `--${backgroundColor}`;
      return (
        <div
          className={bgColor.classes[backgroundColor]}
          style={{ "--puck-page-background": `var(${colorVariable})` } as CSSProperties}
        >
          {children}
        </div>
      );
    },
  },
} satisfies Config;

export default config;
