import { readFile } from "node:fs/promises";
import path from "node:path";

import fontkit from "@pdf-lib/fontkit";
import {
  PDFDocument,
  type PDFFont,
  type PDFPage,
  rgb,
} from "pdf-lib";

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
const MARGIN = 48;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const FONT_PATH = path.join(process.cwd(), "public", "fonts");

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
  let y = PAGE_HEIGHT - MARGIN;

  y = drawDocumentHeader(page, regular, bold, y);
  y = drawMetadata(page, regular, bold, y, input);
  y -= 10;

  const columnWidths = [CONTENT_WIDTH * 0.34, CONTENT_WIDTH * 0.33, CONTENT_WIDTH * 0.33];

  for (const element of input.elements) {
    if (y < 150) {
      page = document.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      y = drawContinuationHeader(page, regular, bold);
    }

    y = drawElementTitle(page, bold, y, element.name, element.label);
    y = drawTableHeader(page, bold, y, columnWidths);

    for (const [index, mountPoint] of element.mountPoints.entries()) {
      if (y < 104) {
        page = document.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
        y = drawContinuationHeader(page, regular, bold);
        y = drawElementTitle(page, bold, y, `${element.name} — продолжение`, element.label);
        y = drawTableHeader(page, bold, y, columnWidths);
      }

      y = drawTableRow(page, regular, y, columnWidths, mountPoint, index);
    }

    y -= 18;
  }

  drawPageNumbers(document, regular);

  return document.save();
}

function drawDocumentHeader(page: PDFPage, regular: PDFFont, bold: PDFFont, startY: number) {
  page.drawText("SAGARTI", {
    x: MARGIN,
    y: startY - 4,
    size: 13,
    font: bold,
    color: rgb(0.05, 0.32, 0.25),
  });
  page.drawText("интерьерные композиции", {
    x: MARGIN + 76,
    y: startY - 3,
    size: 8,
    font: regular,
    color: rgb(0.42, 0.48, 0.46),
  });
  page.drawLine({
    start: { x: MARGIN, y: startY - 16 },
    end: { x: PAGE_WIDTH - MARGIN, y: startY - 16 },
    thickness: 1,
    color: rgb(0.82, 0.87, 0.85),
  });

  page.drawText("Расчёт длины подвесов", {
    x: MARGIN,
    y: startY - 62,
    size: 24,
    font: bold,
    color: rgb(0.08, 0.13, 0.12),
  });

  return startY - 94;
}

function drawMetadata(
  page: PDFPage,
  regular: PDFFont,
  bold: PDFFont,
  startY: number,
  input: CreateSuspensionPdfInput,
) {
  let y = startY;
  y = drawMetadataLine(page, regular, bold, "Коллекция", input.collectionName, y);
  y = drawMetadataLine(page, regular, bold, "Композиция", input.compositionName, y);
  y = drawMetadataLine(
    page,
    regular,
    bold,
    "Проектная высота",
    `${formatNumber(input.projectHeightMm)} мм`,
    y,
  );
  y = drawMetadataLine(
    page,
    regular,
    bold,
    "Дата расчёта",
    new Intl.DateTimeFormat("ru-RU", {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "Europe/Moscow",
    }).format(input.calculatedAt),
    y,
  );
  return y;
}

function drawMetadataLine(
  page: PDFPage,
  regular: PDFFont,
  bold: PDFFont,
  label: string,
  value: string,
  y: number,
) {
  page.drawText(label, {
    x: MARGIN,
    y,
    size: 9,
    font: regular,
    color: rgb(0.43, 0.47, 0.46),
  });
  const lines = wrapText(value, bold, 10.5, CONTENT_WIDTH - 136);
  lines.forEach((line, index) => {
    page.drawText(line, {
      x: MARGIN + 136,
      y: y - index * 14,
      size: 10.5,
      font: bold,
      color: rgb(0.11, 0.16, 0.15),
    });
  });
  return y - Math.max(24, lines.length * 14 + 8);
}

function drawContinuationHeader(page: PDFPage, regular: PDFFont, bold: PDFFont) {
  const y = PAGE_HEIGHT - MARGIN;
  page.drawText("SAGARTI", {
    x: MARGIN,
    y,
    size: 11,
    font: bold,
    color: rgb(0.05, 0.32, 0.25),
  });
  page.drawText("Расчёт длины подвесов — продолжение", {
    x: MARGIN + 78,
    y,
    size: 8,
    font: regular,
    color: rgb(0.42, 0.48, 0.46),
  });
  return y - 30;
}

function drawElementTitle(page: PDFPage, bold: PDFFont, y: number, name: string, label: string) {
  const title = fitText(`${name} (${label})`, bold, 11, CONTENT_WIDTH - 20);
  page.drawRectangle({
    x: MARGIN,
    y: y - 27,
    width: CONTENT_WIDTH,
    height: 27,
    color: rgb(0.94, 0.97, 0.96),
  });
  page.drawText(title, {
    x: MARGIN + 10,
    y: y - 18,
    size: 11,
    font: bold,
    color: rgb(0.05, 0.32, 0.25),
  });
  return y - 27;
}

function drawTableHeader(
  page: PDFPage,
  bold: PDFFont,
  y: number,
  widths: number[],
) {
  const height = 31;
  page.drawRectangle({
    x: MARGIN,
    y: y - height,
    width: CONTENT_WIDTH,
    height,
    color: rgb(0.05, 0.32, 0.25),
  });

  const labels = ["Точка крепления", "Смещение от Hпр", "Длина подвеса"];
  let x = MARGIN;
  labels.forEach((label, index) => {
    const textWidth = bold.widthOfTextAtSize(label, 8.5);
    page.drawText(label, {
      x: index === 0 ? x + 10 : x + widths[index] - textWidth - 10,
      y: y - 20,
      size: 8.5,
      font: bold,
      color: rgb(1, 1, 1),
    });
    x += widths[index];
  });

  return y - height;
}

function drawTableRow(
  page: PDFPage,
  font: PDFFont,
  y: number,
  widths: number[],
  mountPoint: SuspensionElementResult["mountPoints"][number],
  index: number,
) {
  const height = 29;
  if (index % 2 === 0) {
    page.drawRectangle({
      x: MARGIN,
      y: y - height,
      width: CONTENT_WIDTH,
      height,
      color: rgb(0.96, 0.97, 0.97),
    });
  }

  const values = [
    fitText(mountPoint.label, font, 9.5, widths[0] - 20),
    `${formatNumber(mountPoint.offsetFromProjectHeightMm)} мм`,
    `${formatNumber(mountPoint.lengthMm)} мм`,
  ];
  let x = MARGIN;

  values.forEach((value, columnIndex) => {
    const textWidth = font.widthOfTextAtSize(value, 9.5);
    page.drawText(value, {
      x: columnIndex === 0 ? x + 10 : x + widths[columnIndex] - textWidth - 10,
      y: y - 19,
      size: 9.5,
      font,
      color: rgb(0.15, 0.2, 0.19),
    });
    x += widths[columnIndex];
  });

  page.drawLine({
    start: { x: MARGIN, y: y - height },
    end: { x: PAGE_WIDTH - MARGIN, y: y - height },
    thickness: 0.4,
    color: rgb(0.84, 0.87, 0.86),
  });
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
      color: rgb(0.5, 0.53, 0.52),
    });
  });
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      currentLine = candidate;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = fitText(word, font, size, maxWidth);
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines.length > 0 ? lines : [""];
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
