import { getYandexDiskDownloadUrl, isManagedYandexDiskPath } from "@/lib/yandex-disk";

import type { SuspensionReportDrawing } from "./suspension-report-data";

const MAX_DRAWING_BYTES = 12 * 1024 * 1024;
const DOWNLOAD_TIMEOUT_MS = 12_000;

function getManagedYandexPath(imageUrl: string) {
  try {
    const url = new URL(imageUrl, "http://localhost");
    if (url.pathname !== "/api/images/yandex") return null;

    const path = url.searchParams.get("path");
    return path && isManagedYandexDiskPath(path) ? path : null;
  } catch {
    return null;
  }
}

function getExternalHttpsUrl(imageUrl: string) {
  try {
    const url = new URL(imageUrl);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function imageFormat(contentType: string | null): SuspensionReportDrawing["format"] | null {
  const normalized = contentType?.split(";", 1)[0]?.trim().toLowerCase();
  if (normalized === "image/jpeg" || normalized === "image/jpg") return "jpeg";
  if (normalized === "image/png") return "png";
  return null;
}

export async function loadCompositionDrawingForPdf(imageUrl: string | null): Promise<SuspensionReportDrawing | null> {
  if (!imageUrl) return null;

  try {
    const managedPath = getManagedYandexPath(imageUrl);
    const downloadUrl = managedPath
      ? await getYandexDiskDownloadUrl(managedPath)
      : getExternalHttpsUrl(imageUrl);
    if (!downloadUrl) return null;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), DOWNLOAD_TIMEOUT_MS);
    let response: Response;
    try {
      response = await fetch(downloadUrl, { signal: controller.signal });
    } finally {
      clearTimeout(timeout);
    }

    if (!response.ok) return null;
    const format = imageFormat(response.headers.get("content-type"));
    const contentLength = Number(response.headers.get("content-length"));
    if (!format || (Number.isFinite(contentLength) && contentLength > MAX_DRAWING_BYTES)) return null;

    const bytes = new Uint8Array(await response.arrayBuffer());
    return bytes.byteLength <= MAX_DRAWING_BYTES ? { bytes, format } : null;
  } catch (error) {
    console.warn("Could not load composition drawing for PDF", error);
    return null;
  }
}
