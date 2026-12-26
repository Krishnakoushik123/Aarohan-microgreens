interface SupabaseErrorLike {
  code?: string | null;
  message?: string | null;
}

export function isMissingTableError(
  error: SupabaseErrorLike | null | undefined
): boolean {
  if (!error) return false;
  const code = error.code || "";
  const msg = (error.message || "").toLowerCase();
  return (
    code === "PGRST205" ||
    code === "42P01" ||
    msg.includes("could not find the table") ||
    (msg.includes("relation") && msg.includes("does not exist"))
  );
}

export function formatSupabaseError(
  error: SupabaseErrorLike | null | undefined,
  fallbackMessage: string
): string {
  if (!error) return fallbackMessage;
  if (isMissingTableError(error)) {
    return `Database table missing (${error.message || "schema cache miss"}). Run supabase/setup_all.sql (or migrations 001–004) in your Supabase SQL Editor.`;
  }
  return error.message ? `${fallbackMessage}: ${error.message}` : fallbackMessage;
}
