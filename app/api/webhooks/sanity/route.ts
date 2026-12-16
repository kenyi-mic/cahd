import { parseBody } from "next-sanity/webhook";
import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return new Response(null, { status: 503 });
  try {
    const result = await parseBody(req, secret, true);
    if (result.isValidSignature !== true)
      return new Response(null, { status: 401 });
    revalidateTag("public-content", { expire: 0 });
    return Response.json({ ok: true });
  } catch {
    return new Response(null, { status: 400 });
  }
}
