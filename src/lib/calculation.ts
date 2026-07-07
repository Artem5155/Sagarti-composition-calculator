export type SuspensionMountPoint = {
  id: string;
  label: string;
  offsetFromProjectHeightMm: number;
  sortOrder?: number;
};

export type SuspensionElement = {
  id: string;
  name: string;
  label: string;
  sortOrder?: number;
  mountPoints: SuspensionMountPoint[];
};

export type SuspensionMountPointResult = SuspensionMountPoint & {
  lengthMm: number;
};

export type SuspensionElementResult = Omit<SuspensionElement, "mountPoints"> & {
  mountPoints: SuspensionMountPointResult[];
};

export function getMinimumProjectHeight(elements: SuspensionElement[]) {
  return elements.reduce((maximum, element) => {
    const elementMaximum = element.mountPoints.reduce(
      (mountPointMaximum, mountPoint) =>
        Math.max(mountPointMaximum, mountPoint.offsetFromProjectHeightMm),
      0,
    );
    return Math.max(maximum, elementMaximum);
  }, 0);
}

export function getMountPointCount(elements: SuspensionElement[]) {
  return elements.reduce((count, element) => count + element.mountPoints.length, 0);
}

export function calculateSuspensionLengths(
  projectHeightMm: number,
  elements: SuspensionElement[],
): SuspensionElementResult[] {
  return elements.map((element) => ({
    id: element.id,
    name: element.name,
    label: element.label,
    sortOrder: element.sortOrder,
    mountPoints: element.mountPoints.map((mountPoint) => ({
      ...mountPoint,
      lengthMm: projectHeightMm - mountPoint.offsetFromProjectHeightMm,
    })),
  }));
}
