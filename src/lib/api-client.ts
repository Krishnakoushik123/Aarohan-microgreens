export async function readApiJson<T extends { error?: string; details?: string }>(
  response: Response,
  fallbackError: string
): Promise<T> {
  const text = await response.text();
  let data: T | null = null;

  try {
    data = text ? (JSON.parse(text) as T) : null;
  } catch {
    throw new Error(
      response.ok
        ? fallbackError
        : `${fallbackError} (HTTP ${response.status})`
    );
  }

  if (!response.ok) {
    const message = data?.error || `${fallbackError} (HTTP ${response.status})`;
    const details =
      data?.details && !message.includes(data.details)
        ? ` — ${data.details}`
        : "";
    throw new Error(`${message}${details}`);
  }

  if (!data) {
    throw new Error(fallbackError);
  }

  return data;
}
