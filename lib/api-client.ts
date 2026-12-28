export interface User { id: number; email: string; name: string | null; role: string }

export async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch("/api/" + path, { cache: "no-store", ...options });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || "No se pudo completar la operación.");
  return body;
}

export function json(method: string, body: unknown): RequestInit {
  return { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

export async function result<T>(request: Promise<T>) {
  try { return { data: await request, error: null }; }
  catch (cause) { return { data: null, error: cause instanceof Error ? cause : new Error("Error de conexión.") }; }
}
