import { readFile } from "node:fs/promises";
import path from "node:path";

import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, type PDFFont, type PDFPage, rgb } from "pdf-lib";

import type { SuspensionElementResult } from "@/lib/calculation";

type CreateSuspensionPdfInput = {
  collectionName: string;
  compositionName: string;
  projectHeightMm: number;
  calculatedAt: Date;
  elements: SuspensionElementResult[];
};

type TableRow = {
  elementName: string;
  isFirstInElement: boolean;
  pointLabel: string;
  offsetMm: number;
  lengthMm: number;
};

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 42;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const FOOTER_Y = 24;
const FIRST_PAGE_BOTTOM = 72;
const CONTINUATION_PAGE_BOTTOM = 48;
const TABLE_HEADER_HEIGHT = 21;
const TABLE_ROW_HEIGHT = 21;
const FONT_PATH = path.join(process.cwd(), "public", "fonts");

const paper = rgb(0.99, 0.987, 0.98);
const ink = rgb(0.045, 0.043, 0.04);
const muted = rgb(0.42, 0.4, 0.37);
const line = rgb(0.84, 0.825, 0.79);

let fontFilesPromise: Promise<[Buffer, Buffer]> | undefined;

function loadFontFiles() {
  fontFilesPromise ??= Promise.all([
    readFile(path.join(FONT_PATH, "NotoSans-Regular.ttf")),
    readFile(path.join(FONT_PATH, "NotoSans-Bold.ttf")),
  ]);
  return fontFilesPromise;
}

export async function createSuspensionPdf(input: CreateSuspensionPdfInput) {
  const [regularFontBytes, boldFontBytes] = await loadFontFiles();
  const document = await PDFDocument.create();
  document.registerFontkit(fontkit);

  const regular = await document.embedFont(regularFontBytes, { subset: true });
  const bold = await document.embedFont(boldFontBytes, { subset: true });
  const rows = flattenRows(input.elements);
  const columnWidths = [CONTENT_WIDTH * 0.36, CONTENT_WIDTH * 0.2, CONTENT_WIDTH * 0.22, CONTENT_WIDTH * 0.22];

  document.setTitle(`Расчёт длины подвесов — ${input.compositionName}`);
  document.setAuthor("Sagarti");
  document.setSubject("Расчёт длины подвесов декоративной композиции");
  document.setCreator("Sagarti Composition Calculator");
  document.setCreationDate(input.calculatedAt);

  let page = document.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = drawFirstPageHeader(page, regular, bold, input);
  y = drawTableHeader(page, regular, y, columnWidths);
  let isFirstPage = true;
  let currentGroupRows = 0;
  let hasDrawnRows = false;

  for (const row of rows) {
    if (row.isFirstInElement) {
      currentGroupRows = countGroupRows(rows, row);
      const rowsToKeep = Math.min(2, currentGroupRows);
      const minimumSpace = rowsToKeep * TABLE_ROW_HEIGHT;
      const bottom = isFirstPage ? FIRST_PAGE_BOTTOM : CONTINUATION_PAGE_BOTTOM;

      if (y - minimumSpace < bottom) {
        page = document.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
        y = drawContinuationHeader(page, regular, bold);
        y = drawTableHeader(page, regular, y, columnWidths);
        isFirstPage = false;
      }
    }

    const bottom = isFirstPage ? FIRST_PAGE_BOTTOM : CONTINUATION_PAGE_BOTTOM;
    if (y - TABLE_ROW_HEIGHT < bottom) {
      page = document.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      y = drawContinuationHeader(page, regular, bold);
      y = drawTableHeader(page, regular, y, columnWidths);
      isFirstPage = false;
    }

    if (row.isFirstInElement && hasDrawnRows) {
      drawElementDivider(page, y);
    }
    y = drawTableRow(page, regular, bold, y, columnWidths, row);
    hasDrawnRows = true;
  }

  drawFirstPageFormula(document.getPages()[0], regular);
  drawFooters(document, regular);
  return document.save();
}

function flattenRows(elements: SuspensionElementResult[]) {
  return elements.flatMap((element) =>
    element.mountPoints.map((mountPoint, index) => ({
      elementName: element.name,
      isFirstInElement: index === 0,
      pointLabel: mountPoint.label,
      offsetMm: mountPoint.offsetFromProjectHeightMm,
      lengthMm: mountPoint.lengthMm,
    })),
  );
}

function countGroupRows(rows: TableRow[], firstRow: TableRow) {
  const firstIndex = rows.indexOf(firstRow);
  let count = 0;

  for (let index = firstIndex; index < rows.length && (index === firstIndex || !rows[index].isFirstInElement); index += 1) {
    count += 1;
  }

  return count;
}

function drawPageBase(page: PDFPage) {
  page.drawRectangle({ x: 0, y: 0, width: PAGE_WIDTH, height: PAGE_HEIGHT, color: paper });
}

function drawFirstPageHeader(page: PDFPage, regular: PDFFont, bold: PDFFont, input: CreateSuspensionPdfInput) {
  drawPageBase(page);
  const top = PAGE_HEIGHT - MARGIN;
  const date = new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Moscow",
  }).format(input.calculatedAt);

  page.drawText("SAGARTI", { x: MARGIN, y: top, size: 9, font: bold, color: ink });
  const documentLabel = "МОНТАЖНЫЙ РАСЧЁТ";
  page.drawText(documentLabel, {
    x: PAGE_WIDTH - MARGIN - regular.widthOfTextAtSize(documentLabel, 7),
    y: top + 1,
    size: 7,
    font: regular,
    color: muted,
  });
  page.drawLine({ start: { x: MARGIN, y: top - 12 }, end: { x: PAGE_WIDTH - MARGIN, y: top - 12 }, thickness: 0.6, color: line });

  page.drawText("Расчёт подвесов", { x: MARGIN, y: top - 48, size: 24, font: bold, color: ink });

  const detailsTop = top - 70;
  const leftWidth = CONTENT_WIDTH * 0.62;
  drawMeta(page, regular, bold, "КОЛЛЕКЦИЯ", input.collectionName, MARGIN, detailsTop, leftWidth);
  drawMeta(page, regular, bold, "КОМПОЗИЦИЯ", input.compositionName, MARGIN, detailsTop - 25, leftWidth);
  drawMeta(page, regular, bold, "ПРОЕКТНАЯ ВЫСОТА", `${formatNumber(input.projectHeightMm)} мм`, MARGIN + leftWidth + 18, detailsTop, CONTENT_WIDTH - leftWidth - 18);
  drawMeta(page, regular, bold, "ДАТА РАСЧЁТА", date, MARGIN + leftWidth + 18, detailsTop - 25, CONTENT_WIDTH - leftWidth - 18);

  page.drawLine({ start: { x: MARGIN, y: detailsTop - 61 }, end: { x: PAGE_WIDTH - MARGIN, y: detailsTop - 61 }, thickness: 0.6, color: line });
  return detailsTop - 76;
}

function drawMeta(page: PDFPage, regular: PDFFont, bold: PDFFont, label: string, value: string, x: number, y: number, maxWidth: number) {
  page.drawText(label, { x, y, size: 6.3, font: regular, color: muted });
  page.drawText(fitText(value, bold, 8.8, maxWidth), { x, y: y - 12, size: 8.8, font: bold, color: ink });
}

function drawContinuationHeader(page: PDFPage, regular: PDFFont, bold: PDFFont) {
  drawPageBase(page);
  const top = PAGE_HEIGHT - MARGIN;
  page.drawText("SAGARTI", { x: MARGIN, y: top, size: 9, font: bold, color: ink });
  const title = "Расчёт подвесов — продолжение";
  page.drawText(title, {
    x: PAGE_WIDTH - MARGIN - regular.widthOfTextAtSize(title, 8),
    y: top + 1,
    size: 8,
    font: regular,
    color: muted,
  });
  page.drawLine({ start: { x: MARGIN, y: top - 12 }, end: { x: PAGE_WIDTH - MARGIN, y: top - 12 }, thickness: 0.6, color: line });
  return top - 31;
}

function drawTableHeader(page: PDFPage, regular: PDFFont, y: number, widths: number[]) {
  const labels = ["ЭЛЕМЕНТ", "ТОЧКА", "СМЕЩЕНИЕ ОТ HПР", "ДЛИНА ПОДВЕСА"];
  let x = MARGIN;

  labels.forEach((label, index) => {
    const size = 6.5;
    const textWidth = regular.widthOfTextAtSize(label, size);
    page.drawText(label, {
      x: index < 2 ? x : x + widths[index] - textWidth,
      y: y - 9,
      size,
      font: regular,
      color: muted,
    });
    x += widths[index];
  });

  page.drawLine({ start: { x: MARGIN, y: y - 16 }, end: { x: PAGE_WIDTH - MARGIN, y: y - 16 }, thickness: 0.7, color: line });
  return y - TABLE_HEADER_HEIGHT;
}

function drawTableRow(page: PDFPage, regular: PDFFont, bold: PDFFont, y: number, widths: number[], row: TableRow) {
  const values = [
    row.isFirstInElement ? fitText(row.elementName, bold, 8.5, widths[0] - 8) : "",
    fitText(row.pointLabel, regular, 8.5, widths[1] - 8),
    `${formatNumber(row.offsetMm)} мм`,
    `${formatNumber(row.lengthMm)} мм`,
  ];
  let x = MARGIN;

  values.forEach((value, index) => {
    const font = index === 0 || index === 3 ? bold : regular;
    const size = 8.5;
    const textWidth = font.widthOfTextAtSize(value, size);
    page.drawText(value, {
      x: index < 2 ? x : x + widths[index] - textWidth,
      y: y - 14,
      size,
      font,
      color: ink,
    });
    x += widths[index];
  });

  page.drawLine({ start: { x: MARGIN, y: y - TABLE_ROW_HEIGHT }, end: { x: PAGE_WIDTH - MARGIN, y: y - TABLE_ROW_HEIGHT }, thickness: 0.35, color: line });
  return y - TABLE_ROW_HEIGHT;
}

function drawElementDivider(page: PDFPage, y: number) {
  page.drawLine({
    start: { x: MARGIN, y },
    end: { x: PAGE_WIDTH - MARGIN, y },
    thickness: 1.05,
    color: rgb(0.68, 0.66, 0.62),
  });
}

function drawFirstPageFormula(page: PDFPage, regular: PDFFont) {
  page.drawLine({ start: { x: MARGIN, y: 55 }, end: { x: PAGE_WIDTH - MARGIN, y: 55 }, thickness: 0.5, color: line });
  page.drawText("L = Hпр − смещение", { x: MARGIN, y: 43, size: 7.5, font: regular, color: muted });
}

function drawFooters(document: PDFDocument, font: PDFFont) {
  const pages = document.getPages();
  pages.forEach((page, index) => {
    page.drawText("Sagarti", { x: MARGIN, y: FOOTER_Y, size: 7.5, font, color: muted });
    const label = `${index + 1} / ${pages.length}`;
    page.drawText(label, {
      x: PAGE_WIDTH - MARGIN - font.widthOfTextAtSize(label, 7.5),
      y: FOOTER_Y,
      size: 7.5,
      font,
      color: muted,
    });
  });
}

function fitText(text: string, font: PDFFont, size: number, maxWidth: number) {
  if (font.widthOfTextAtSize(text, size) <= maxWidth) return text;
  let shortened = text;
  while (shortened.length > 1 && font.widthOfTextAtSize(`${shortened}…`, size) > maxWidth) {
    shortened = shortened.slice(0, -1);
  }
  return `${shortened}…`;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("ru-RU").format(value);
}
