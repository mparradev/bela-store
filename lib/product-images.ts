import "server-only";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const bucket = "product-images";
const maxUploadBytes = 8 * 1024 * 1024;
const maxPixels = 40_000_000;
const acceptedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const acceptedFormats = new Set(["jpeg", "png", "webp", "avif"]);
const supabaseImagePath = new RegExp(`/storage/v1/object/public/${bucket}/([^?]+)$`);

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

  const optimized = await processor.rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 82, effort: 5 }).toBuffer();
  const path = `${randomUUID()}.webp`;
  const { data, error } = await getSupabaseAdmin().storage.from(bucket).upload(path, optimized, {
    contentType: "image/webp", cacheControl: "31536000", upsert: false,
  });
  if (error) throw new Error(`No se pudo guardar la imagen en Supabase Storage: ${error.message}`);
  return getSupabaseAdmin().storage.from(bucket).getPublicUrl(data.path).data.publicUrl;
}

export async function removeProductImage(imageUrl: string) {
  let path: string | undefined;
  try {
    const url = new URL(imageUrl);
    const match = supabaseImagePath.exec(url.pathname);
    if (match) path = decodeURIComponent(match[1]);
  } catch {
    return;
  }
  if (!path) return;
  const { error } = await getSupabaseAdmin().storage.from(bucket).remove([path]);
  if (error) throw new Error(`No se pudo eliminar la imagen de Supabase Storage: ${error.message}`);
}

export const maxProductImageUploadBytes = maxUploadBytes;
