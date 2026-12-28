import { seedProducts } from "@/lib/seed";
import { requireUser } from "@/lib/auth";
import { checkOrigin, handle } from "@/lib/http";
export function POST(request: Request) {
  return handle(async () => {
    checkOrigin(request);
    await requireUser(true);
    return Response.json(await seedProducts());
  });
}
