import type { CustomField } from "@puckeditor/core";

/**
 * Heading used to group similar fields in the sidebar.
 */
export function SectionHeading({ field }: { field: CustomField<undefined> }) {
  return (
    <h3 className="text-base font-bold text-foreground">
      {field.label}
    </h3>
  );
}
