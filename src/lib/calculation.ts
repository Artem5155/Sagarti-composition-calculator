export type SuspensionElement = {
  id: string;
  label: string;
  offsetFromProjectHeightMm: number;
};

export type SuspensionResult = SuspensionElement & {
  lengthMm: number;
};

export function getMinimumProjectHeight(elements: SuspensionElement[]) {
  return elements.reduce(
    (maximum, element) => Math.max(maximum, element.offsetFromProjectHeightMm),
    0,
  );
}

export function calculateSuspensionLengths(
  projectHeightMm: number,
  elements: SuspensionElement[],
): SuspensionResult[] {
  return elements.map((element) => ({
    ...element,
    lengthMm: projectHeightMm - element.offsetFromProjectHeightMm,
  }));
}
