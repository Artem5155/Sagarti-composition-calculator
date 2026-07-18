import { NextRequest } from "next/server";

import { getYandexDiskDownloadUrl, isManagedYandexDiskPath, YandexDiskError } from "@/lib/yandex-disk";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const path = request.nextUrl.searchParams.get("path");
  if (!path || !isManagedYandexDiskPath(path)) {
    return Response.json({ message: "Некорректный путь к изображению." }, { status: 400 });
  }

  try {
    const downloadUrl = await getYandexDiskDownloadUrl(path);
    const imageResponse = await fetch(downloadUrl);

    if (!imageResponse.ok) {
      return Response.json({ message: "Изображение недоступно." }, { status: 404 });
    }

    return new Response(await imageResponse.arrayBuffer(), {
      headers: {
        "Content-Type": imageResponse.headers.get("content-type") || "application/octet-stream",
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
      },
    });
  } catch (error) {
    console.error("Yandex Disk image proxy failed", error);
    const status = error instanceof YandexDiskError ? 502 : 500;
    return Response.json({ message: "Не удалось загрузить изображение." }, { status });
  }
}
