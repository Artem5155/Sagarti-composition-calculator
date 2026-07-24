import { readFile } from "node:fs/promises";
import path from "node:path";

import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, type PDFFont, type PDFImage, type PDFPage, rgb } from "pdf-lib";

import {
  formatMillimeters,
  prepareSuspensionReportData,
  type SuspensionReportData,
  type SuspensionReportInput,
  type SuspensionReportTableRow,
} from "@/lib/pdf/suspension-report-data";

export type SuspensionReportFormat = "a4" | "mobile";

const FONT_PATH = path.join(process.cwd(), "public", "fonts");
const paper = rgb(1, 1, 1);
const ink = rgb(0.031, 0.031, 0.031);
const muted = rgb(0.427, 0.416, 0.392);
const line = rgb(0.91, 0.9, 0.87);
const strongLine = rgb(0.76, 0.745, 0.71);
const surface = rgb(0.961, 0.953, 0.933);
const drawingSurface = rgb(0.914, 0.898, 0.863);

const A4 = {
  width: 595.28,
  height: 841.89,
  margin: 42,
  footerY: 24,
  firstPageBottom: 72,
  continuationPageBottom: 48,
  tableHeaderHeight: 21,
  tableRowHeight: 21,
} as const;

const MOBILE = {
  width: 360,
  height: 720,
  margin: 24,
  footerY: 19,
  firstPageBottom: 47,
  continuationPageBottom: 42,
  elementHeaderHeight: 27,
  pointHeight: 48,
} as const;

let fontFilesPromise: Promise<[Buffer, Buffer]> | undefined;

function loadFontFiles() {
  fontFilesPromise ??= Promise.all([
    readFile(path.join(FONT_PATH, "MacanPanWeb-Regular.ttf")),
    readFile(path.join(FONT_PATH, "Sharp Serif Text PanEuro Light.ttf")),
  ]);
  return fontFilesPromise;
}

async function createDocument(input: SuspensionReportInput) {
  const [regularFontBytes, boldFontBytes] = await loadFontFiles();
  const document = await PDFDocument.create();
  document.registerFontkit(fontkit);

  const regular = await document.embedFont(regularFontBytes, { subset: true });
  const bold = await document.embedFont(boldFontBytes, { subset: true });
  document.setTitle(`Расчёт длины подвесов — ${input.compositionName}`);
  document.setAuthor("Sagarti");
  document.setSubject("Расчёт длины подвесов декоративной композиции");
  document.setCreator("Sagarti Composition Calculator");
  document.setCreationDate(input.calculatedAt);

  const drawing = await embedDrawing(document, input);
  return { document, regular, bold, drawing, report: prepareSuspensionReportData(input) };
}

export async function generateA4SuspensionReportPdf(input: SuspensionReportInput) {
  const { document, regular, bold, drawing, report } = await createDocument(input);
  const contentWidth = A4.width - A4.margin * 2;
  const columnWidths = [contentWidth * 0.36, contentWidth * 0.2, contentWidth * 0.22, contentWidth * 0.22];
  let page = document.addPage([A4.width, A4.height]);
  let y = drawA4FirstHeader(page, regular, bold, report);
  let isFirstPage = true;
  let formulaPage = page;
  if (drawing) {
    drawA4Drawing(page, regular, bold, drawing, y);
    page = document.addPage([A4.width, A4.height]);
    y = drawA4ContinuationHeader(page, regular, bold);
    isFirstPage = false;
    formulaPage = page;
  }
  y = drawA4TableHeader(page, regular, y, columnWidths);
  let hasRowsOnPage = false;

  for (const row of report.tableRows) {
    if (row.isFirstInElement) {
      const rowsToKeep = Math.min(2, countGroupRows(report.tableRows, row));
      const bottom = isFirstPage ? A4.firstPageBottom : A4.continuationPageBottom;
      if (y - rowsToKeep * A4.tableRowHeight < bottom) {
        page = document.addPage([A4.width, A4.height]);
        y = drawA4ContinuationHeader(page, regular, bold);
        y = drawA4TableHeader(page, regular, y, columnWidths);
        isFirstPage = false;
        hasRowsOnPage = false;
      }
    }

    const bottom = isFirstPage ? A4.firstPageBottom : A4.continuationPageBottom;
    if (y - A4.tableRowHeight < bottom) {
      page = document.addPage([A4.width, A4.height]);
      y = drawA4ContinuationHeader(page, regular, bold);
      y = drawA4TableHeader(page, regular, y, columnWidths);
      isFirstPage = false;
      hasRowsOnPage = false;
    }

    if (row.isFirstInElement && hasRowsOnPage) drawA4ElementDivider(page, y);
    y = drawA4TableRow(page, regular, bold, y, columnWidths, row);
    hasRowsOnPage = true;
  }

  drawA4Formula(formulaPage, regular);
  drawFooters(document, regular, A4.width, A4.margin, A4.footerY, true);
  return document.save();
}

export async function generateMobileSuspensionReportPdf(input: SuspensionReportInput) {
  const { document, regular, bold, drawing, report } = await createDocument(input);
  let page = document.addPage([MOBILE.width, MOBILE.height]);
  let y = drawMobileFirstHeader(page, regular, bold, report);
  let isFirstPage = true;

  if (drawing) y = drawMobileDrawing(page, regular, bold, drawing, y);

  for (const element of report.elements) {
    const minimumRows = Math.min(6, element.mountPoints.length);
    const requiredHeight = MOBILE.elementHeaderHeight + minimumRows * MOBILE.pointHeight;
    const bottom = isFirstPage ? MOBILE.firstPageBottom : MOBILE.continuationPageBottom;

    if (y - requiredHeight < bottom) {
      page = document.addPage([MOBILE.width, MOBILE.height]);
      y = drawMobileContinuationHeader(page, regular, bold);
      isFirstPage = false;
    }

    y = drawMobileElementHeader(page, regular, bold, y, element.name);

    for (const mountPoint of element.mountPoints) {
      const pageBottom = isFirstPage ? MOBILE.firstPageBottom : MOBILE.continuationPageBottom;
      if (y - MOBILE.pointHeight < pageBottom) {
        page = document.addPage([MOBILE.width, MOBILE.height]);
        y = drawMobileContinuationHeader(page, regular, bold);
        y = drawMobileElementHeader(page, regular, bold, y, `${element.name} — продолжение`);
        isFirstPage = false;
      }

      y = drawMobilePoint(page, regular, bold, y, mountPoint.label, mountPoint.offsetFromProjectHeightMm, mountPoint.lengthMm);
    }

    y -= 8;
  }

  drawFooters(document, regular, MOBILE.width, MOBILE.margin, MOBILE.footerY, false);
  return document.save();
}

function countGroupRows(rows: SuspensionReportTableRow[], firstRow: SuspensionReportTableRow) {
  const firstIndex = rows.indexOf(firstRow);
  let count = 0;
  for (let index = firstIndex; index < rows.length && (index === firstIndex || !rows[index].isFirstInElement); index += 1) count += 1;
  return count;
}

function drawPageBase(page: PDFPage, width: number, height: number) {
  page.drawRectangle({ x: 0, y: 0, width, height, color: paper });
}

function drawA4FirstHeader(page: PDFPage, regular: PDFFont, bold: PDFFont, report: SuspensionReportData) {
  drawPageBase(page, A4.width, A4.height);
  const top = A4.height - A4.margin;
  const contentWidth = A4.width - A4.margin * 2;
  const detailsTop = top - 70;
  const leftWidth = contentWidth * 0.62;

  page.drawText("SAGARTI", { x: A4.margin, y: top, size: 9, font: bold, color: ink });
  drawRightText(page, regular, "МОНТАЖНЫЙ РАСЧЁТ", A4.width - A4.margin, top + 1, 7, muted);
  drawHorizontalLine(page, A4.margin, A4.width - A4.margin, top - 12, 0.6, line);
  page.drawText("Расчёт подвесов", { x: A4.margin, y: top - 48, size: 24, font: bold, color: ink });

  drawMeta(page, regular, bold, "КОЛЛЕКЦИЯ", report.collectionName, A4.margin, detailsTop, leftWidth);
  drawMeta(page, regular, bold, "КОМПОЗИЦИЯ", report.compositionName, A4.margin, detailsTop - 25, leftWidth);
  drawMeta(page, regular, bold, "ПРОЕКТНАЯ ВЫСОТА", formatMillimeters(report.projectHeightMm), A4.margin + leftWidth + 18, detailsTop, contentWidth - leftWidth - 18);
  drawMeta(page, regular, bold, "ДАТА РАСЧЁТА", report.calculatedAtLabel, A4.margin + leftWidth + 18, detailsTop - 25, contentWidth - leftWidth - 18);
  drawHorizontalLine(page, A4.margin, A4.width - A4.margin, detailsTop - 61, 0.6, line);
  return detailsTop - 76;
}

function drawA4Drawing(page: PDFPage, regular: PDFFont, bold: PDFFont, drawing: PDFImage, y: number) {
  const labelY = y - 8;
  const top = y - 24;
  const bottom = A4.firstPageBottom;
  page.drawText("ЧЕРТЁЖ КОМПОЗИЦИИ", { x: A4.margin, y: labelY, size: 6.5, font: regular, color: muted });
  drawHorizontalLine(page, A4.margin, A4.width - A4.margin, labelY - 7, 0.6, line);
  drawContainedImage(page, drawing, A4.margin, bottom, A4.width - A4.margin * 2, top - bottom);
}

function drawMobileDrawing(page: PDFPage, regular: PDFFont, bold: PDFFont, drawing: PDFImage, y: number) {
  const contentWidth = MOBILE.width - MOBILE.margin * 2;
  const labelY = y - 7;
  const availableHeight = Math.min(280, labelY - MOBILE.firstPageBottom - 14);
  page.drawText("ЧЕРТЁЖ КОМПОЗИЦИИ", { x: MOBILE.margin, y: labelY, size: 6.4, font: regular, color: muted });
  const dimensions = containedDimensions(drawing, contentWidth, availableHeight);
  const imageY = labelY - 14 - dimensions.height;
  page.drawRectangle({ x: MOBILE.margin, y: imageY, width: contentWidth, height: dimensions.height, color: drawingSurface });
  page.drawImage(drawing, {
    x: MOBILE.margin + (contentWidth - dimensions.width) / 2,
    y: imageY,
    width: dimensions.width,
    height: dimensions.height,
  });
  drawHorizontalLine(page, MOBILE.margin, MOBILE.width - MOBILE.margin, imageY - 10, 0.6, line);
  return imageY - 22;
}

function drawA4ContinuationHeader(page: PDFPage, regular: PDFFont, bold: PDFFont) {
  drawPageBase(page, A4.width, A4.height);
  const top = A4.height - A4.margin;
  page.drawText("SAGARTI", { x: A4.margin, y: top, size: 9, font: bold, color: ink });
  drawRightText(page, regular, "Расчёт подвесов — продолжение", A4.width - A4.margin, top + 1, 8, muted);
  drawHorizontalLine(page, A4.margin, A4.width - A4.margin, top - 12, 0.6, line);
  return top - 31;
}

function drawA4TableHeader(page: PDFPage, regular: PDFFont, y: number, widths: number[]) {
  const labels = ["ЭЛЕМЕНТ", "ТОЧКА", "СМЕЩЕНИЕ ОТ HПР", "ДЛИНА ПОДВЕСА"];
  let x = A4.margin;
  labels.forEach((label, index) => {
    const size = 6.5;
    page.drawText(label, { x: index < 2 ? x : x + widths[index] - regular.widthOfTextAtSize(label, size), y: y - 9, size, font: regular, color: muted });
    x += widths[index];
  });
  drawHorizontalLine(page, A4.margin, A4.width - A4.margin, y - 16, 0.7, line);
  return y - A4.tableHeaderHeight;
}

function drawA4TableRow(page: PDFPage, regular: PDFFont, bold: PDFFont, y: number, widths: number[], row: SuspensionReportTableRow) {
  const values = [row.isFirstInElement ? fitText(row.elementName, bold, 8.5, widths[0] - 8) : "", fitText(row.pointLabel, regular, 8.5, widths[1] - 8), formatMillimeters(row.offsetMm), formatMillimeters(row.lengthMm)];
  let x = A4.margin;
  values.forEach((value, index) => {
    const font = index === 0 ? bold : regular;
    const size = 8.5;
    page.drawText(value, { x: index < 2 ? x : x + widths[index] - font.widthOfTextAtSize(value, size), y: y - 14, size, font, color: ink });
    x += widths[index];
  });
  drawHorizontalLine(page, A4.margin, A4.width - A4.margin, y - A4.tableRowHeight, 0.35, line);
  return y - A4.tableRowHeight;
}

function drawA4ElementDivider(page: PDFPage, y: number) {
  drawHorizontalLine(page, A4.margin, A4.width - A4.margin, y, 1.05, strongLine);
}

function drawA4Formula(page: PDFPage, regular: PDFFont) {
  drawHorizontalLine(page, A4.margin, A4.width - A4.margin, 55, 0.5, line);
  page.drawText("L = Hпр - смещение", { x: A4.margin, y: 43, size: 7.5, font: regular, color: muted });
}

function drawMobileFirstHeader(page: PDFPage, regular: PDFFont, bold: PDFFont, report: SuspensionReportData) {
  drawPageBase(page, MOBILE.width, MOBILE.height);
  const top = MOBILE.height - MOBILE.margin;
  const contentWidth = MOBILE.width - MOBILE.margin * 2;
  page.drawText("SAGARTI", { x: MOBILE.margin, y: top, size: 8.5, font: bold, color: ink });
  drawHorizontalLine(page, MOBILE.margin, MOBILE.width - MOBILE.margin, top - 11, 0.6, line);
  page.drawText("Расчёт подвесов", { x: MOBILE.margin, y: top - 41, size: 20, font: bold, color: ink });
  drawMeta(page, regular, bold, "КОЛЛЕКЦИЯ", report.collectionName, MOBILE.margin, top - 65, contentWidth);
  drawMeta(page, regular, bold, "КОМПОЗИЦИЯ", report.compositionName, MOBILE.margin, top - 88, contentWidth);
  page.drawRectangle({ x: MOBILE.margin, y: top - 145, width: contentWidth, height: 32, color: surface });
  page.drawText("ПРОЕКТНАЯ ВЫСОТА", { x: MOBILE.margin + 10, y: top - 127, size: 6.5, font: regular, color: muted });
  drawRightText(page, regular, formatMillimeters(report.projectHeightMm), MOBILE.width - MOBILE.margin - 10, top - 130, 11, ink);
  page.drawText(report.calculatedAtLabel, { x: MOBILE.margin, y: top - 161, size: 7, font: regular, color: muted });
  return top - 183;
}

function drawMobileContinuationHeader(page: PDFPage, regular: PDFFont, bold: PDFFont) {
  drawPageBase(page, MOBILE.width, MOBILE.height);
  const top = MOBILE.height - MOBILE.margin;
  page.drawText("SAGARTI", { x: MOBILE.margin, y: top, size: 8.5, font: bold, color: ink });
  drawRightText(page, regular, "Продолжение расчёта", MOBILE.width - MOBILE.margin, top + 1, 7, muted);
  drawHorizontalLine(page, MOBILE.margin, MOBILE.width - MOBILE.margin, top - 11, 0.6, line);
  return top - 28;
}

function drawMobileElementHeader(page: PDFPage, regular: PDFFont, bold: PDFFont, y: number, elementName: string) {
  page.drawText("ЭЛЕМЕНТ", { x: MOBILE.margin, y: y - 7, size: 6.4, font: regular, color: muted });
  page.drawText(fitText(elementName, bold, 11, MOBILE.width - MOBILE.margin * 2), { x: MOBILE.margin, y: y - 21, size: 11, font: bold, color: ink });
  drawHorizontalLine(page, MOBILE.margin, MOBILE.width - MOBILE.margin, y - MOBILE.elementHeaderHeight, 0.9, strongLine);
  return y - MOBILE.elementHeaderHeight;
}

function drawMobilePoint(page: PDFPage, regular: PDFFont, bold: PDFFont, y: number, label: string, offsetMm: number, lengthMm: number) {
  const right = MOBILE.width - MOBILE.margin;
  page.drawText(fitText(label, bold, 9.5, 130), { x: MOBILE.margin, y: y - 14, size: 9.5, font: bold, color: ink });
  drawRightText(page, regular, `смещение ${formatMillimeters(offsetMm)}`, right, y - 14, 7.5, muted);
  page.drawText("ДЛИНА ПОДВЕСА", { x: MOBILE.margin, y: y - 32, size: 6.4, font: regular, color: muted });
  drawRightText(page, regular, formatMillimeters(lengthMm), right, y - 34, 14, ink);
  drawHorizontalLine(page, MOBILE.margin, right, y - MOBILE.pointHeight, 0.35, line);
  return y - MOBILE.pointHeight;
}

function drawMeta(page: PDFPage, regular: PDFFont, bold: PDFFont, label: string, value: string, x: number, y: number, maxWidth: number) {
  page.drawText(label, { x, y, size: 6.3, font: regular, color: muted });
  page.drawText(fitText(value, regular, 8.8, maxWidth), { x, y: y - 12, size: 8.8, font: regular, color: ink });
}

function drawFooters(document: PDFDocument, font: PDFFont, pageWidth: number, margin: number, y: number, includeBrand: boolean) {
  const pages = document.getPages();
  pages.forEach((page, index) => {
    if (includeBrand) page.drawText("Sagarti", { x: margin, y, size: 7.5, font, color: muted });
    const label = `${index + 1} / ${pages.length}`;
    drawRightText(page, font, label, pageWidth - margin, y, 7.5, muted);
  });
}

async function embedDrawing(document: PDFDocument, input: SuspensionReportInput): Promise<PDFImage | null> {
  if (!input.drawing) return null;

  try {
    return input.drawing.format === "png"
      ? await document.embedPng(input.drawing.bytes)
      : await document.embedJpg(input.drawing.bytes);
  } catch (error) {
    console.warn("Could not embed composition drawing into PDF", error);
    return null;
  }
}

function containedDimensions(image: PDFImage, maxWidth: number, maxHeight: number) {
  const scale = Math.min(maxWidth / image.width, maxHeight / image.height);
  return { width: image.width * scale, height: image.height * scale };
}

function drawContainedImage(page: PDFPage, image: PDFImage, x: number, y: number, maxWidth: number, maxHeight: number) {
  const dimensions = containedDimensions(image, maxWidth, maxHeight);
  page.drawRectangle({ x, y, width: maxWidth, height: maxHeight, color: drawingSurface });
  page.drawImage(image, {
    x: x + (maxWidth - dimensions.width) / 2,
    y: y + (maxHeight - dimensions.height) / 2,
    width: dimensions.width,
    height: dimensions.height,
  });
}

function drawRightText(page: PDFPage, font: PDFFont, text: string, right: number, y: number, size: number, color: ReturnType<typeof rgb>) {
  page.drawText(text, { x: right - font.widthOfTextAtSize(text, size), y, size, font, color });
}

function drawHorizontalLine(page: PDFPage, startX: number, endX: number, y: number, thickness: number, color: ReturnType<typeof rgb>) {
  page.drawLine({ start: { x: startX, y }, end: { x: endX, y }, thickness, color });
}

function fitText(text: string, font: PDFFont, size: number, maxWidth: number) {
  if (font.widthOfTextAtSize(text, size) <= maxWidth) return text;
  let shortened = text;
  while (shortened.length > 1 && font.widthOfTextAtSize(`${shortened}…`, size) > maxWidth) shortened = shortened.slice(0, -1);
  return `${shortened}…`;
}
