import { EVENT } from "@/lib/mock-data";

export function GET() {
  return Response.json({
    ok: true,
    slug: EVENT.slug,
    mode: "mock",
  });
}
