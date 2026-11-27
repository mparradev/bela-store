import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, unlink } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const imageDirectory = join(process.cwd(), "storage", "product-images");
const maxUploadBytes = 8 * 1024 * 1024;
const maxPixels = 40_000_000;
const acceptedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const acceptedFormats = new Set(["jpeg", "png", "webp", "avif"]);
const managedImagePattern = /^\/api\/product-images\/([\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12})\.webp$/i;

export async function saveProductImage(file: File) {
  if (!acceptedMimeTypes.has(file.type) || file.size <= 0 || file.size > maxUploadBytes) {
    throw new Error("Formato o tamaño de imagen no válido.");
  }

  const input = Buffer.from(await file.arrayBuffer());
  const processor = sharp(input, { failOn: "warning", limitInputPixels: maxPixels });
  const metadata = await processor.metadata();
  if (!metadata.format || !acceptedFormats.has(metadata.format) || !metadata.width || !metadata.height || metadata.width * metadata.height > maxPixels) {
    throw new Error("El archivo no es una imagen compatible o excede la resolución permitida.");
  }

  const filename = `${randomUUID()}.webp`;
  await mkdir(imageDirectory, { recursive: true });
  await processor.rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 82, effort: 5 }).toFile(join(imageDirectory, filename));
  return `/api/product-images/${filename}`;
}

export async function removeProductImage(imageUrl: string) {
  const match = managedImagePattern.exec(imageUrl);
  if (!match) return;
  try {
    await unlink(join(imageDirectory, `${match[1]}.webp`));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}

export function getProductImagePath(filename: string) {
  if (!/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}\.webp$/i.test(filename)) return null;
  return join(imageDirectory, filename);
}

export const maxProductImageUploadBytes = maxUploadBytes;
