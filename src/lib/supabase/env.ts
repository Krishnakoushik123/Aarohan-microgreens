function cleanEnvValue(raw: string | undefined): string | null {
  if (!raw) return null;
  let cleaned = raw.trim();
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  return cleaned || null;
}

function isPlaceholder(value: string | null): boolean {
  if (!value) return true;
  const lower = value.toLowerCase();
  return (
    lower.includes("your_supabase") ||
    lower.includes("your_") ||
    lower === "placeholder"
  );
}

export function getSupabaseUrl(): string | null {
  const url = cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_URL);
  if (!url || isPlaceholder(url)) return null;
  if (!url.startsWith("https://") && !url.startsWith("http://")) return null;
  return url.replace(/\/+$/, "");
}

export function getSupabaseAnonKey(): string | null {
  const key = cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (!key || isPlaceholder(key) || key.length <= 10) return null;
  return key;
}

export function getSupabaseServiceRoleKey(): string | null {
  const key = cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!key || isPlaceholder(key) || key.length <= 10) return null;
  if (key.startsWith("sb_publishable_")) return null;
  return key;
}

export function getSupabaseServiceRoleIssue(): string | null {
  const raw = cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!raw || isPlaceholder(raw)) {
    return "SUPABASE_SERVICE_ROLE_KEY is not configured on the server.";
  }
  if (raw.startsWith("sb_publishable_")) {
    return "SUPABASE_SERVICE_ROLE_KEY is mistakenly set to a publishable key (sb_publishable_). Use your Supabase service_role or secret (sb_secret_) key instead.";
  }
  if (raw.length <= 10) {
    return "SUPABASE_SERVICE_ROLE_KEY appears incomplete or invalid.";
  }
  return null;
}

export function getAdminEmail(): string | null {
  const email = cleanEnvValue(process.env.ADMIN_EMAIL);
  return email ? email.toLowerCase() : null;
}
