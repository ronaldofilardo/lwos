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

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const ZIP_MAGIC_THIRD_BYTES = new Set([0x03, 0x05, 0x07]);

const MAGIC_VALIDATORS: Record<string, (bytes: Buffer) => boolean> = {
  "application/pdf": bytes => bytes.subarray(0, 5).toString("ascii") === "%PDF-",
  "image/jpeg": bytes => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  "image/png": bytes => bytes.length >= 8 && bytes.subarray(0, 8).equals(PNG_SIGNATURE),
  "image/webp": bytes =>
    bytes.length >= 12 &&
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": bytes =>
    bytes[0] === 0x50 && bytes[1] === 0x4b && ZIP_MAGIC_THIRD_BYTES.has(bytes[2] ?? 0),
};

export function resolveMimeType(fileName: string, mimeType: string): string {
  if (ALLOWED_MIME_TYPES.has(mimeType)) return mimeType;
  if (!mimeType || mimeType === "application/octet-stream") {
    const ext = fileName.toLowerCase().split(".").pop() ?? "";
    return EXT_MIME_MAP[ext] ?? mimeType;
  }
  return mimeType;
}

export function matchesMimeMagicBytes(bytes: Buffer, mimeType: string): boolean {
  if (bytes.length < 4) return false;
  const validator = MAGIC_VALIDATORS[mimeType];
  return validator ? validator(bytes) : false;
}
