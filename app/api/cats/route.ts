import { env } from "cloudflare:workers";
import { z } from "zod";
const { DB } = env as unknown as { DB: D1Database };
const json = (value: unknown, status = 200) =>
  Response.json(value, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
async function canManage(req: Request) {
  const email = req.headers
    .get("oai-authenticated-user-email")
    ?.trim()
    .toLowerCase();
  if (!email || !req.headers.get("oai-authenticated-user-id")) return false;
  if (["adarsh22024@iiitd.ac.in", "catadoptdelhi@gmail.com"].includes(email))
    return true;
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(email),
  );
  return (
    Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("") ===
    "41f68b74b2db87e4a6526cf4656b42b532347579459225b4e4660696d9c9b4d4"
  );
}
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("photo");
  if (id) {
    const img = await DB.prepare(
      (await canManage(req))
        ? "SELECT photo FROM cats WHERE id=?"
        : "SELECT photo FROM cats WHERE id=? AND json_extract(profile,'$.status') != 'hidden'",
    )
      .bind(id)
      .first<ArrayBuffer>("photo");
    return img
      ? new Response(img, {
          headers: {
            "Content-Type": "image/jpeg",
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "private, no-store",
          },
        })
      : json({}, 404);
  }
  const editor = await canManage(req);
  const result = await DB.prepare(
    "SELECT id,profile,edited FROM cats ORDER BY edited DESC",
  ).all<{ id: string; profile: string; edited: number }>();
  const profiles = result.results.map((row) => ({
    ...JSON.parse(row.profile),
    id: row.id,
    sample: false,
    image: "/api/cats?photo=" + row.id + "&v=" + row.edited,
  }));
  return json({
    editor,
    signedIn: Boolean(req.headers.get("oai-authenticated-user-id")),
    profiles: editor
      ? profiles
      : profiles
          .filter((p) => p.status !== "hidden")
          .map((p) =>
            p.status === "adopted"
              ? { image: p.image, id: p.id, status: p.status }
              : p,
          ),
  });
}
const short = z.string().trim().min(1).max(100);
const schema = z.object({
  name: short,
  bio: z.string().trim().min(1).max(2000),
  age: short,
  sex: short,
  location: short,
  coords: z.tuple([z.number().min(-90).max(90), z.number().min(-180).max(180)]),
  vaccinated: short,
  surgery: short,
  contact: short,
  status: z.enum(["adopt", "virtual", "treatment", "adopted", "hidden"]),
  goal: z.number().positive().int().max(10000000).optional(),
});
export async function POST(req: Request) {
  if (
    !(await canManage(req)) ||
    req.headers.get("origin") !== new URL(req.url).origin
  )
    return json({}, 403);
  if (Number(req.headers.get("content-length")) > 1100000) return json({}, 413);
  const form = await req.formData(),
    id = String(form.get("id") || ""),
    photo = form.get("photo");
  const result = schema.safeParse(JSON.parse(String(form.get("profile"))));
  if (
    !result.success ||
    (result.data.status === "treatment" && !result.data.goal)
  )
    return json({}, 400);
  const profile = JSON.stringify(result.data),
    now = Date.now();
  let bytes;
  if (photo instanceof File) {
    if (photo.size > 950000 || photo.type !== "image/jpeg")
      return json({}, 400);
    bytes = await photo.arrayBuffer();
  }
  if (id) {
    const update = bytes
      ? DB.prepare(
          "UPDATE cats SET profile=?,edited=?,photo=? WHERE id=?",
        ).bind(profile, now, bytes, id)
      : DB.prepare("UPDATE cats SET profile=?,edited=? WHERE id=?").bind(
          profile,
          now,
          id,
        );
    const saved = await update.run();
    if (!saved.meta.changes) return json({}, 404);
  } else {
    if (!bytes) return json({}, 400);
    await DB.prepare("INSERT INTO cats VALUES(?,?,?,?)")
      .bind(crypto.randomUUID(), profile, bytes, now)
      .run();
  }
  return json({ ok: true });
}
