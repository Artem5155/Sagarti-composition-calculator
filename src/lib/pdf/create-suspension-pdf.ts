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

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 46;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const FONT_PATH = path.join(process.cwd(), "public", "fonts");

const paper = rgb(0.984, 0.98, 0.969);
const ink = rgb(0.035, 0.035, 0.035);
const muted = rgb(0.4, 0.39, 0.37);
const line = rgb(0.87, 0.855, 0.825);
const soft = rgb(0.95, 0.94, 0.92);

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

  document.setTitle(`Расчёт длины подвесов — ${input.compositionName}`);
  document.setAuthor("Sagarti");
  document.setSubject("Расчёт длины подвесов декоративной композиции");
  document.setCreator("Sagarti Composition Calculator");
  document.setCreationDate(input.calculatedAt);

  let page = document.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = drawFirstPageHeader(page, regular, bold, input);
  y = drawProjectDetails(page, regular, bold, y, input);
  y -= 24;

  const columnWidths = [CONTENT_WIDTH * 0.35, CONTENT_WIDTH * 0.3, CONTENT_WIDTH * 0.35];

  for (const element of input.elements) {
    if (y < 165) {
      page = document.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      y = drawContinuationHeader(page, regular, bold);
    }

    y = drawElementTitle(page, regular, bold, y, element.name, element.label);
    y = drawTableHeader(page, regular, y, columnWidths);

    for (const mountPoint of element.mountPoints) {
      if (y < 100) {
        page = document.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
        y = drawContinuationHeader(page, regular, bold);
        y = drawElementTitle(page, regular, bold, y, `${element.name} — продолжение`, element.label);
        y = drawTableHeader(page, regular, y, columnWidths);
      }

      y = drawTableRow(page, regular, bold, y, columnWidths, mountPoint);
    }

    y -= 22;
  }

  drawPageNumbers(document, regular);
  return document.save();
}

function drawPageBase(page: PDFPage) {
  page.drawRectangle({ x: 0, y: 0, width: PAGE_WIDTH, height: PAGE_HEIGHT, color: paper });
}

function drawFirstPageHeader(page: PDFPage, regular: PDFFont, bold: PDFFont, input: CreateSuspensionPdfInput) {
  drawPageBase(page);
  const top = PAGE_HEIGHT - MARGIN;

  page.drawText("SAGARTI", { x: MARGIN, y: top, size: 12, font: bold, color: ink });
  page.drawText("КАЛЬКУЛЯТОР ПОДВЕСОВ", {
    x: PAGE_WIDTH - MARGIN - regular.widthOfTextAtSize("КАЛЬКУЛЯТОР ПОДВЕСОВ", 7),
    y: top + 2,
    size: 7,
    font: regular,
    color: muted,
  });
  page.drawLine({ start: { x: MARGIN, y: top - 14 }, end: { x: PAGE_WIDTH - MARGIN, y: top - 14 }, thickness: 0.7, color: line });

  page.drawText("Расчёт длины", { x: MARGIN, y: top - 68, size: 30, font: bold, color: ink });
  page.drawText("подвесов", { x: MARGIN, y: top - 104, size: 30, font: bold, color: ink });
  page.drawText("Подготовлено для интерьерной композиции Sagarti", {
    x: MARGIN,
    y: top - 132,
    size: 9.5,
    font: regular,
    color: muted,
  });

  const date = new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Moscow",
  }).format(input.calculatedAt);
  const dateLabel = `Расчёт от ${date}`;
  page.drawText(dateLabel, {
    x: PAGE_WIDTH - MARGIN - regular.widthOfTextAtSize(dateLabel, 8),
    y: top - 130,
    size: 8,
    font: regular,
    color: muted,
  });

  return top - 172;
}

function drawProjectDetails(
  page: PDFPage,
  regular: PDFFont,
  bold: PDFFont,
  startY: number,
  input: CreateSuspensionPdfInput,
) {
  const height = 95;
  const left = MARGIN + 16;
  page.drawRectangle({ x: MARGIN, y: startY - height, width: CONTENT_WIDTH, height, color: soft });

  drawDetail(page, regular, bold, "КОЛЛЕКЦИЯ", input.collectionName, left, startY - 22, CONTENT_WIDTH - 32);
  drawDetail(page, regular, bold, "КОМПОЗИЦИЯ", input.compositionName, left, startY - 52, CONTENT_WIDTH - 176);

  const projectHeight = `${formatNumber(input.projectHeightMm)} мм`;
  const labelWidth = bold.widthOfTextAtSize(projectHeight, 12);
  const badgeWidth = Math.max(120, labelWidth + 28);
  const badgeX = PAGE_WIDTH - MARGIN - badgeWidth - 16;
  page.drawRectangle({ x: badgeX, y: startY - 72, width: badgeWidth, height: 30, color: ink });
  page.drawText("ПРОЕКТНАЯ ВЫСОТА", { x: badgeX + 12, y: startY - 53, size: 6.2, font: regular, color: rgb(1, 1, 1) });
  page.drawText(projectHeight, { x: badgeX + 12, y: startY - 66, size: 12, font: bold, color: rgb(1, 1, 1) });

  return startY - height;
}

function drawDetail(page: PDFPage, regular: PDFFont, bold: PDFFont, label: string, value: string, x: number, y: number, maxWidth: number) {
  page.drawText(label, { x, y, size: 6.5, font: regular, color: muted });
  page.drawText(fitText(value, bold, 11, maxWidth), { x, y: y - 14, size: 11, font: bold, color: ink });
}

function drawContinuationHeader(page: PDFPage, regular: PDFFont, bold: PDFFont) {
  drawPageBase(page);
  const top = PAGE_HEIGHT - MARGIN;
  page.drawText("SAGARTI", { x: MARGIN, y: top, size: 11, font: bold, color: ink });
  const label = "Расчёт длины подвесов · продолжение";
  page.drawText(label, { x: PAGE_WIDTH - MARGIN - regular.widthOfTextAtSize(label, 8), y: top + 1, size: 8, font: regular, color: muted });
  page.drawLine({ start: { x: MARGIN, y: top - 14 }, end: { x: PAGE_WIDTH - MARGIN, y: top - 14 }, thickness: 0.7, color: line });
  return top - 46;
}

function drawElementTitle(page: PDFPage, regular: PDFFont, bold: PDFFont, y: number, name: string, label: string) {
  page.drawText("ЭЛЕМЕНТ КОМПОЗИЦИИ", { x: MARGIN, y, size: 6.5, font: regular, color: muted });
  page.drawText(fitText(name, bold, 16, CONTENT_WIDTH - 90), { x: MARGIN, y: y - 20, size: 16, font: bold, color: ink });
  const labelText = fitText(label, regular, 8, 78);
  page.drawText(labelText, { x: PAGE_WIDTH - MARGIN - regular.widthOfTextAtSize(labelText, 8), y: y - 16, size: 8, font: regular, color: muted });
  page.drawLine({ start: { x: MARGIN, y: y - 30 }, end: { x: PAGE_WIDTH - MARGIN, y: y - 30 }, thickness: 0.7, color: line });
  return y - 42;
}

function drawTableHeader(page: PDFPage, regular: PDFFont, y: number, widths: number[]) {
  const labels = ["ТОЧКА КРЕПЛЕНИЯ", "СМЕЩЕНИЕ ОТ ВЫСОТЫ", "ДЛИНА ПОДВЕСА"];
  let x = MARGIN;
  labels.forEach((label, index) => {
    const size = 6.5;
    const textWidth = regular.widthOfTextAtSize(label, size);
    page.drawText(label, {
      x: index === 0 ? x : x + widths[index] - textWidth,
      y: y - 10,
      size,
      font: regular,
      color: muted,
    });
    x += widths[index];
  });
  page.drawLine({ start: { x: MARGIN, y: y - 18 }, end: { x: PAGE_WIDTH - MARGIN, y: y - 18 }, thickness: 0.7, color: line });
  return y - 18;
}

function drawTableRow(
  page: PDFPage,
  regular: PDFFont,
  bold: PDFFont,
  y: number,
  widths: number[],
  mountPoint: SuspensionElementResult["mountPoints"][number],
) {
  const height = 34;
  const values = [
    fitText(mountPoint.label, bold, 10, widths[0] - 12),
    `${formatNumber(mountPoint.offsetFromProjectHeightMm)} мм`,
    `${formatNumber(mountPoint.lengthMm)} мм`,
  ];
  let x = MARGIN;

  values.forEach((value, index) => {
    const font = index === 2 ? bold : regular;
    const size = index === 2 ? 11 : 9.5;
    const textWidth = font.widthOfTextAtSize(value, size);
    page.drawText(value, {
      x: index === 0 ? x : x + widths[index] - textWidth,
      y: y - 22,
      size,
      font,
      color: ink,
    });
    x += widths[index];
  });

  page.drawLine({ start: { x: MARGIN, y: y - height }, end: { x: PAGE_WIDTH - MARGIN, y: y - height }, thickness: 0.5, color: line });
  return y - height;
}

function drawPageNumbers(document: PDFDocument, font: PDFFont) {
  const pages = document.getPages();
  pages.forEach((page, index) => {
    const label = `${index + 1} / ${pages.length}`;
    page.drawText(label, {
      x: PAGE_WIDTH - MARGIN - font.widthOfTextAtSize(label, 8),
      y: 24,
      size: 8,
      font,
      color: muted,
    });
    page.drawText("Sagarti", { x: MARGIN, y: 24, size: 8, font, color: muted });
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
