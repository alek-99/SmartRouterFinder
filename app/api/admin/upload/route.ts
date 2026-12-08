import { createAdminClient } from "@/lib/supabase/client";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { publicEnv } from "@/lib/env";
import { jsonError, jsonOk } from "@/lib/security/http";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return jsonError("File gambar wajib dipilih.", 400);
    }
    if (!ALLOWED_MIME.has(file.type)) {
      return jsonError("Format file harus JPG, PNG, WebP, atau AVIF.", 400);
    }
    if (file.size > MAX_FILE_SIZE) {
      return jsonError("Ukuran file maksimal 5MB.", 400);
    }

    const db = createAdminClient();
    const bucket = publicEnv.storageBucket;

    // Ensure bucket exists
    const { data: buckets } = await db.storage.listBuckets();
    if (!buckets?.some((b) => b.name === bucket)) {
      await db.storage.createBucket(bucket, { public: true });
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const fileName = `wisata-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadError } = await db.storage
      .from(bucket)
      .upload(fileName, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return jsonError(`Gagal mengunggah gambar: ${uploadError.message}`, 500);
    }

    const { data: publicUrlData } = db.storage
      .from(bucket)
      .getPublicUrl(fileName);

    return jsonOk({ url: publicUrlData.publicUrl }, 201);
  } catch (err) {
    console.error("POST /api/admin/upload error:", err);
    return jsonError("Gagal memproses unggahan gambar.", 500);
  }
}
