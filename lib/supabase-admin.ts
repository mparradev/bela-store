import "server-only";
import { createClient } from "@supabase/supabase-js";

let adminClient: ReturnType<typeof createClient> | undefined;

export function getSupabaseAdmin() {
  if (adminClient) return adminClient;
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || url.includes("[SENSITIVE]") || key.includes("[SENSITIVE]") || key.startsWith("sb_publishable_") || key.startsWith("<")) {
    throw new Error("Configura SUPABASE_URL y una clave sb_secret_ (o service_role) en SUPABASE_SECRET_KEY para subir imágenes.");
  }
  adminClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return adminClient;
}
