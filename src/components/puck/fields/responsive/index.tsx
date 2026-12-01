import type { CustomField } from "@puckeditor/core";
import type { ResponsiveValue } from "@/lib/puck/responsive";
import { ResponsiveFieldClient } from "./client";
import {
  type ResponsiveNumberFieldDescriptor,
  type ResponsiveSelectFieldDescriptor,
} from "./kinds";

export { responsiveFieldDescriptor } from "./kinds";
export type { ResponsiveNumberFieldDescriptor, ResponsiveSelectFieldDescriptor } from "./kinds";

export function responsiveField<T extends string>(
  descriptor: ResponsiveSelectFieldDescriptor<T>,
  label: string,
  defaultValue: ResponsiveValue<T>,
): CustomField<ResponsiveValue<T>>;
export function responsiveField(
  descriptor: ResponsiveNumberFieldDescriptor,
  label: string,
  defaultValue: ResponsiveValue<number>,
): CustomField<ResponsiveValue<number>>;
export function responsiveField(
  descriptor: ResponsiveSelectFieldDescriptor<string> | ResponsiveNumberFieldDescriptor,
  label: string,
  defaultValue: ResponsiveValue<string | number>,
): CustomField<any> {
  return {
    type: "custom" as const,
    label,
    render: ({
      value,
      onChange,
      readOnly,
    }: {
      value: ResponsiveValue<string | number> | string | number | null | undefined;
      onChange:
        ((value: ResponsiveValue<string>) => void) | ((value: ResponsiveValue<number>) => void);
      readOnly?: boolean;
    }) => {
      const responsiveValue =
        value == null
          ? defaultValue
          : typeof value === "object"
            ? { ...value, phone: value.phone ?? defaultValue.phone }
            : { phone: value };

      // Puck's custom field render callback does not preserve the descriptor/value coupling,
      // so the client dispatcher re-establishes it from descriptor.kind.
      return (
        <ResponsiveFieldClient
          label={label}
          descriptor={descriptor as any}
          value={responsiveValue as any}
          onChange={onChange as any}
          readOnly={readOnly}
        />
      );
    },
  };
}
