import { identity } from "../api/auth";
export async function GET(req: Request) {
  if (!(await identity(req)).editor)
    return new Response("An authorised Billi Club account is required.", {
      status: 403,
      headers: { "Cache-Control": "no-store" },
    });
  return Response.redirect(new URL("/#manage", req.url), 303);
}
