import { authenticate, currentUser, logout } from "@/lib/auth";
import { checkOrigin, handle } from "@/lib/http";

export function GET() {
  return handle(async () => Response.json({ user: await currentUser() }));
}
export function POST(req: Request) {
  return handle(async () => {
    checkOrigin(req);
    return Response.json(await authenticate(await req.json(), (req.headers.get("origin") || req.url).startsWith("https://")));
  });
}
export function DELETE(req: Request) {
  return handle(async () => {
    checkOrigin(req);
    await logout();
    return Response.json({ ok: true });
  });
}
