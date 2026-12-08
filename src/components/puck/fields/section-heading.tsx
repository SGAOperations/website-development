import type { CustomField } from "@puckeditor/core";

/**
 * Heading used to group similar fields in the sidebar. 
 */
export function SectionHeading({ field }: { field: CustomField<undefined> }) {
  return (
    <h3 className="mt-2 border-t border-border pt-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
      {field.label}
    </h3>
  );
}
