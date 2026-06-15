import { createClient } from "@/lib/supabase/server";

/**
 * Private buckets need signed URLs to display. Returns a temporary URL for a
 * stored path, or null. Used server-side when rendering images.
 */
export async function signedUrl(
  bucket: string,
  path: string | null,
  expiresIn = 3600
): Promise<string | null> {
  if (!path) return null;
  const supabase = await createClient();
  const { data } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresIn);
  return data?.signedUrl ?? null;
}
