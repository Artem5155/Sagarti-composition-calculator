import type { SuspensionElementResult } from "@/lib/calculation";

export type SuspensionReportInput = {
  collectionName: string;
  compositionName: string;
  projectHeightMm: number;
  calculatedAt: Date;
  elements: SuspensionElementResult[];
  drawing?: SuspensionReportDrawing | null;
};

export type SuspensionReportDrawing = {
  bytes: Uint8Array;
  format: "jpeg" | "png";
};

export type SuspensionReportTableRow = {
  elementName: string;
  isFirstInElement: boolean;
  pointLabel: string;
  offsetMm: number;
  lengthMm: number;
};

export type SuspensionReportData = SuspensionReportInput & {
  calculatedAtLabel: string;
  tableRows: SuspensionReportTableRow[];
};

export function prepareSuspensionReportData(input: SuspensionReportInput): SuspensionReportData {
  return {
    ...input,
    calculatedAtLabel: new Intl.DateTimeFormat("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Moscow",
    }).format(input.calculatedAt),
    tableRows: input.elements.flatMap((element) =>
      element.mountPoints.map((mountPoint, index) => ({
        elementName: element.name,
        isFirstInElement: index === 0,
        pointLabel: mountPoint.label,
        offsetMm: mountPoint.offsetFromProjectHeightMm,
        lengthMm: mountPoint.lengthMm,
      })),
    ),
  };
}

export function formatMillimeters(value: number) {
  return `${new Intl.NumberFormat("ru-RU").format(value)} мм`;
}
