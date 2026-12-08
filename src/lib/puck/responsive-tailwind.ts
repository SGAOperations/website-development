import { responsiveBreakpoints, type ResponsiveValue } from "./responsive";

export function resolveResponsive<const T extends string | number>(
  value: ResponsiveValue<T> | null | undefined,
  variantMap: Record<T, string>,
): string {
  const classes = responsiveBreakpoints.flatMap((breakpoint) => {
    const token = value?.[breakpoint];


    if (token === undefined || !Object.hasOwn(variantMap, token)) {
      return [];
    }

    const utilities = variantMap[token].split(/\s+/).filter(Boolean);
    return breakpoint === "phone"
      ? utilities
      : utilities.map((utility) => `${breakpoint}:${utility}`);
  });

  return classes.join(" ");
}
