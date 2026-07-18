import { randomUUID } from "node:crypto";

const YANDEX_API_URL = "https://cloud-api.yandex.net/v1/disk";
const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

const imageExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export type YandexImageKind = "collections" | "compositionPreviews" | "compositionDrawings";

export class YandexDiskError extends Error {}

function getConfig() {
  const token = process.env.YANDEX_DISK_TOKEN?.trim();
  const configuredFolder = process.env.YANDEX_DISK_FOLDER?.trim() || "/Sagarti";
  const folder = `/${configuredFolder.replace(/^\/+|\/+$/g, "")}`;

  if (!token) {
    throw new YandexDiskError("Загрузка изображений пока не настроена. Добавьте YANDEX_DISK_TOKEN в файл .env.");
  }

  return { token, folder };
}

function authorizationHeaders(token: string) {
  return { Authorization: `OAuth ${token}` };
}

async function yandexRequest(url: string, init: RequestInit, errorMessage: string) {
  let response: Response;

  try {
    response = await fetch(url, init);
  } catch (error) {
    console.error("Yandex Disk request failed", error);
    throw new YandexDiskError(errorMessage);
  }

  if (!response.ok) {
    console.error("Yandex Disk API error", response.status, await response.text());
    throw new YandexDiskError(errorMessage);
  }

  return response;
}

async function ensureDirectory(path: string, token: string) {
  const response = await fetch(`${YANDEX_API_URL}/resources?path=${encodeURIComponent(path)}`, {
    method: "PUT",
    headers: authorizationHeaders(token),
  });

  if (response.ok || response.status === 409) return;

  console.error("Could not create Yandex Disk directory", response.status, await response.text());
  throw new YandexDiskError("Не удалось подготовить папку на Яндекс Диске.");
}

function imageDirectory(kind: YandexImageKind, folder: string) {
  if (kind === "collections") return `${folder}/collections`;
  if (kind === "compositionPreviews") return `${folder}/compositions/previews`;
  return `${folder}/compositions/drawings`;
}

function imagePath(file: File, kind: YandexImageKind, folder: string) {
  const extension = imageExtensions[file.type];
  if (!extension) {
    throw new YandexDiskError("Поддерживаются изображения JPG, PNG, WebP и AVIF.");
  }

  if (file.size === 0) throw new YandexDiskError("Выберите файл изображения.");
  if (file.size > MAX_IMAGE_SIZE_BYTES) throw new YandexDiskError("Размер изображения не должен превышать 10 МБ.");

  return `${imageDirectory(kind, folder)}/${randomUUID()}.${extension}`;
}

export async function uploadImageToYandexDisk(file: File, kind: YandexImageKind) {
  const { token, folder } = getConfig();
  const path = imagePath(file, kind, folder);
  const directory = imageDirectory(kind, folder);

  await ensureDirectory(folder, token);
  if (kind !== "collections") await ensureDirectory(`${folder}/compositions`, token);
  await ensureDirectory(directory, token);

  const uploadResponse = await yandexRequest(
    `${YANDEX_API_URL}/resources/upload?path=${encodeURIComponent(path)}&overwrite=true`,
    { headers: authorizationHeaders(token) },
    "Не удалось получить ссылку для загрузки на Яндекс Диск.",
  );
  const uploadData = (await uploadResponse.json()) as { href?: string };

  if (!uploadData.href) throw new YandexDiskError("Яндекс Диск не вернул ссылку для загрузки.");

  await yandexRequest(
    uploadData.href,
    {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: await file.arrayBuffer(),
    },
    "Не удалось загрузить изображение на Яндекс Диск.",
  );

  return `/api/images/yandex?path=${encodeURIComponent(path)}`;
}

export function isManagedYandexDiskPath(path: string) {
  try {
    const { folder } = getConfig();
    return path.startsWith(`${folder}/`);
  } catch {
    return false;
  }
}

export async function getYandexDiskDownloadUrl(path: string) {
  const { token } = getConfig();
  const response = await yandexRequest(
    `${YANDEX_API_URL}/resources/download?path=${encodeURIComponent(path)}`,
    { headers: authorizationHeaders(token) },
    "Не удалось получить изображение с Яндекс Диска.",
  );
  const data = (await response.json()) as { href?: string };

  if (!data.href) throw new YandexDiskError("Яндекс Диск не вернул ссылку на изображение.");
  return data.href;
}

function getManagedPathFromImageUrl(imageUrl: string | null) {
  if (!imageUrl) return null;

  try {
    const url = new URL(imageUrl, "http://localhost");
    if (url.pathname !== "/api/images/yandex") return null;

    const path = url.searchParams.get("path");
    return path && isManagedYandexDiskPath(path) ? path : null;
  } catch {
    return null;
  }
}

export async function deleteImageFromYandexDisk(imageUrl: string | null) {
  const path = getManagedPathFromImageUrl(imageUrl);
  if (!path) return;

  const { token } = getConfig();
  await yandexRequest(
    `${YANDEX_API_URL}/resources?path=${encodeURIComponent(path)}&permanently=true`,
    { method: "DELETE", headers: authorizationHeaders(token) },
    "Не удалось удалить изображение с Яндекс Диска.",
  );
}
