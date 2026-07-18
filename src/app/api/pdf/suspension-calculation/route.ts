import { Buffer } from "node:buffer";

import { NextResponse } from "next/server";

import { calculateSuspensionLengths, getMinimumProjectHeight, getMountPointCount } from "@/lib/calculation";
import {
  generateA4SuspensionReportPdf,
  generateMobileSuspensionReportPdf,
} from "@/lib/pdf/create-suspension-pdf";
import { suspensionPdfRequestSchema } from "@/lib/pdf/pdf-validation";
import { loadCompositionDrawingForPdf } from "@/lib/pdf/load-composition-drawing";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let requestBody: unknown;

  try {
    requestBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 });
  }

  const parsed = suspensionPdfRequestSchema.safeParse(requestBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Проверьте данные расчёта." },
      { status: 400 },
    );
  }

  const composition = await prisma.composition.findFirst({
    where: {
      id: parsed.data.compositionId,
      isActive: true,
      collection: { is: { isActive: true } },
    },
    select: {
      name: true,
      slug: true,
      drawingImageUrl: true,
      collection: { select: { name: true } },
      elements: {
        orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
        select: {
          id: true,
          name: true,
          label: true,
          sortOrder: true,
          mountPoints: {
            orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
            select: {
              id: true,
              label: true,
              offsetFromProjectHeightMm: true,
              sortOrder: true,
            },
          },
        },
      },
    },
  });

  if (!composition) {
    return NextResponse.json({ error: "Композиция не найдена или недоступна." }, { status: 404 });
  }
  if (getMountPointCount(composition.elements) === 0) {
    return NextResponse.json({ error: "В композиции нет точек крепления для расчёта." }, { status: 422 });
  }

  const minimumHeight = getMinimumProjectHeight(composition.elements);
  if (parsed.data.projectHeightMm < minimumHeight) {
    return NextResponse.json(
      {
        error: `Проектная высота должна быть не меньше ${minimumHeight.toLocaleString("ru-RU")} мм.`,
      },
      { status: 422 },
    );
  }

  const results = calculateSuspensionLengths(parsed.data.projectHeightMm, composition.elements);

  try {
    const drawing = await loadCompositionDrawingForPdf(composition.drawingImageUrl);
    const reportInput = {
      collectionName: composition.collection.name,
      compositionName: composition.name,
      projectHeightMm: parsed.data.projectHeightMm,
      calculatedAt: new Date(),
      elements: results,
      drawing,
    };
    const pdfBytes =
      parsed.data.reportFormat === "mobile"
        ? await generateMobileSuspensionReportPdf(reportInput)
        : await generateA4SuspensionReportPdf(reportInput);
    const filename = `sagarti-raschet-podvesov-${composition.slug}-${parsed.data.reportFormat}.pdf`;
    const responseBody = Buffer.from(pdfBytes);

    return new Response(responseBody, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(responseBody.byteLength),
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("PDF generation failed", error);
    return NextResponse.json({ error: "Не удалось сформировать PDF." }, { status: 500 });
  }
}
