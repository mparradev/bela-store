import { readFile } from "node:fs/promises";
import { getProductImagePath } from "@/lib/product-images";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params;
  const imagePath = getProductImagePath(filename);
  if (!imagePath) return new Response("Not found", { status: 404 });

  try {
    const image = await readFile(imagePath);
    return new Response(new Uint8Array(image), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return new Response("Not found", { status: 404 });
    console.error("No se pudo leer la imagen del producto.", error);
    return new Response("Internal server error", { status: 500 });
  }
}
