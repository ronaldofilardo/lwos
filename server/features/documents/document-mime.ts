export const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);

const EXT_MIME_MAP: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

export function resolveMimeType(fileName: string, mimeType: string): string {
  if (ALLOWED_MIME_TYPES.has(mimeType)) return mimeType;
  if (!mimeType || mimeType === "application/octet-stream") {
    const ext = fileName.toLowerCase().split(".").pop() ?? "";
    return EXT_MIME_MAP[ext] ?? mimeType;
  }
  return mimeType;
}
