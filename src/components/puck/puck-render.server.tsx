import "server-only";

import type { Config, Data } from "@puckeditor/core";
import { Render } from "@puckeditor/core/rsc";
import sanitizeHtml from "sanitize-html";
import { config } from "@/puck.config";
import { refreshMediaUrls } from "../../lib/media/refresh-urls";

const textBlock = config.components.Text;
const serverTextBlock: typeof textBlock = {
  ...textBlock,
  fields: undefined,
  render: (props) => {
    if (typeof props.content !== "string") {
      return <textBlock.render {...props} />;
    }
    const html = sanitizeHtml(props.content, {
      allowedAttributes: {
        "*": ["style"],
        a: ["href", "target", "rel"],
        ol: ["start"],
      },
      allowedStyles: {
        "*": { "text-align": [/^(left|center|right|justify)$/] },
      },
    });
    return (
      <textBlock.render {...props} content={<div dangerouslySetInnerHTML={{ __html: html }} />} />
    );
  },
};

const serverConfig: Config = {
  ...config,
  components: {
    ...config.components,
    Text: serverTextBlock,
  },
};

/**
 * Renders saved Puck page data on the server.
 *
 * Saved images hold `{ mediaId, url }` and the url goes stale when a file is
 * renamed, so the data goes through `refreshMediaUrls` first.
 */
export async function PuckRender({ data }: { data: Data }) {
  const freshData = await refreshMediaUrls(data);
  return <Render config={serverConfig} data={freshData} />;
}
