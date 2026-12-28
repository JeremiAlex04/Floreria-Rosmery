export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function handle(action: () => Promise<Response>) {
  try {
    return await action();
  } catch (error) {
    if (error instanceof HttpError) return Response.json({ error: error.message }, { status: error.status });
    console.error("Error de la tienda", error instanceof Error ? error.name : "Error");
    return Response.json({ error: "No se pudo completar la operación." }, { status: 500 });
  }
}

export function checkOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return;
  const host = request.headers.get("host") || new URL(request.url).host;
  const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0].trim() || new URL(request.url).protocol.slice(0, -1);
  if (origin !== `${protocol}://${host}`) throw new HttpError(403, "Origen no permitido.");
}

export function positiveId(value: unknown) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) throw new HttpError(400, "Identificador inválido.");
  return id;
}
