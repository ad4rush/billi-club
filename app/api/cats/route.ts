import { canWrite, identity, onSites } from "../auth";
import { initialCats } from "./profiles";
import { env } from "cloudflare:workers";
import { z } from "zod";
const { DB } = env as unknown as { DB: D1Database };
const json = (value: unknown, status = 200) =>
  Response.json(value, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
type Row = { id: string; profile: string; edited: number };
function profileFor(row: Row) {
  const p = JSON.parse(row.profile);
  const images: string[] = p.images ?? [
    "/api/cats?photo=" + row.id + "&v=" + row.edited,
  ];
  return { ...p, images, image: images[0] || "", id: row.id };
}
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams,
    id = params.get("photo"),
    asset = params.get("asset");
  const { editor, signedIn } = await identity(req);
  if (id) {
    const field =
      params.get("preview") === "1"
        ? "COALESCE(p.thumbnail, p.photo)"
        : "p.photo";
    const sql = asset
      ? "SELECT " +
        field +
        " AS photo FROM cat_photos p JOIN cats c ON p.cat_id=c.id WHERE c.id=? AND p.id=?"
      : "SELECT c.photo FROM cats c WHERE c.id=?";
    const img = await DB.prepare(
      sql +
        (editor ? "" : " AND json_extract(c.profile,'$.status') != 'hidden'"),
    )
      .bind(...(asset ? [id, asset] : [id]))
      .first<ArrayBuffer>("photo");
    return img?.byteLength
      ? new Response(img, {
          headers: {
            "Content-Type": "image/jpeg",
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "private, no-store",
          },
        })
      : json({}, 404);
  }
  const { results } = await DB.prepare(
    "SELECT id,profile,edited FROM cats ORDER BY edited DESC",
  ).all<Row>();
  const profiles = results.map(profileFor);
  for (const cat of initialCats) {
    const saved = profiles.find((p) => p.id === cat.id);
    if (!saved) profiles.push({ ...cat, image: cat.images[0] });
    else if ("video" in cat) saved.video = cat.video;
  }
  return json({
    editor,
    signedIn,
    cloudflare: !onSites(req),
    profiles: editor
      ? profiles
      : profiles
          .filter((p) => p.status !== "hidden")
          .map((p) =>
            p.status === "adopted"
              ? {
                  id: p.id,
                  status: p.status,
                  image: p.image,
                  posted: p.posted,
                  post: p.post,
                  happyStory: p.happyStory,
                }
              : p,
          ),
  });
}
const short = z.string().trim().max(100).default("");
const schema = z.object({
  name: z.string().trim().min(1).max(100),
  bio: z.string().trim().max(2500).default(""),
  story: z.string().trim().max(5000).default(""),
  age: short,
  sex: short,
  location: short,
  contact: short,
  kittenCount: z.number().int().min(2).max(30).optional(),
  bondedPair: z.boolean().default(false),
  whatsappOnly: z.boolean().default(false),
  contactName: short,
  secondName: short,
  secondPhone: short,
  posted: z
    .string()
    .regex(/^$|^20[0-9]{2}-(0[1-9]|1[0-2])$/)
    .default(""),
  post: z
    .string()
    .trim()
    .regex(
      /^$|^https:\/\/(?:www\.)?instagram\.com\/(?:catadoptdelhi\/)?(?:p|reel)\/[a-zA-Z0-9_-]+\/?$/,
    )
    .default(""),
  happyStory: z.string().trim().max(600).default(""),
  vaccinated: short,
  surgery: short,
  dewormed: short,
  litter: short,
  instagram: z
    .string()
    .trim()
    .regex(/^@?[a-zA-Z0-9_.]{0,30}$/)
    .default(""),
  coords: z
    .tuple([z.number().min(-90).max(90), z.number().min(-180).max(180)])
    .optional(),
  status: z.enum(["adopt", "virtual", "treatment", "adopted", "hidden"]),
  goal: z.number().positive().int().max(10000000).optional(),
});
export async function POST(req: Request) {
  if (!(await canWrite(req))) return json({}, 403);
  if (Number(req.headers.get("content-length")) > 23000000)
    return json({}, 413);
  const form = await req.formData();
  const input = String(form.get("id") || ""),
    id = input || crypto.randomUUID();
  let result, order;
  try {
    result = schema.parse(JSON.parse(String(form.get("profile"))));
    order = z
      .array(z.string())
      .max(20)
      .parse(JSON.parse(String(form.get("order") || "[]")));
  } catch {
    return json({}, 400);
  }
  if (result.status === "treatment" && !result.goal) return json({}, 400);
  const row = input
    ? await DB.prepare("SELECT id,profile,edited FROM cats WHERE id=?")
        .bind(id)
        .first<Row>()
    : null;
  const initial = initialCats.find((c) => c.id === id);
  if (input && !row && !initial) return json({}, 404);
  const before: string[] = row
    ? profileFor(row).images
    : (initial?.images ?? []);
  if (!form.has("order")) order = form.has("photo") ? ["photo"] : before;
  if (
    order.length > 20 ||
    new Set(order).size !== order.length ||
    !order.length
  )
    return json({}, 400);
  const images: string[] = [];
  const writes = [];
  for (const item of order) {
    if (before.includes(item)) {
      images.push(item);
      continue;
    }
    const file = form.get(item);
    if (
      !(file instanceof File) ||
      file.type !== "image/jpeg" ||
      !file.size ||
      file.size > 950000
    )
      return json({}, 400);
    const thumbnail = form.get(item + "-preview");
    if (
      thumbnail &&
      (!(thumbnail instanceof File) ||
        thumbnail.type !== "image/jpeg" ||
        thumbnail.size > 160000 ||
        !thumbnail.size)
    )
      return json({}, 400);
    const key = crypto.randomUUID();
    images.push("/api/cats?photo=" + id + "&asset=" + key);
    writes.push(
      DB.prepare(
        "INSERT INTO cat_photos (id,cat_id,photo,thumbnail) VALUES(?,?,?,?)",
      ).bind(
        key,
        id,
        await file.arrayBuffer(),
        thumbnail instanceof File ? await thumbnail.arrayBuffer() : null,
      ),
    );
  }
  for (const old of before) {
    if (images.includes(old)) continue;
    const key = new URL(old, req.url).searchParams.get("asset");
    if (key)
      writes.push(
        DB.prepare("DELETE FROM cat_photos WHERE cat_id=? AND id=?").bind(
          id,
          key,
        ),
      );
    else if (old.startsWith("/api/cats?"))
      writes.push(
        DB.prepare("UPDATE cats SET photo=zeroblob(0) WHERE id=?").bind(id),
      );
  }
  const profile = JSON.stringify({ ...result, images });
  const save = row
    ? DB.prepare("UPDATE cats SET profile=?,edited=? WHERE id=?").bind(
        profile,
        Date.now(),
        id,
      )
    : DB.prepare(
        "INSERT INTO cats(id,profile,edited,photo) VALUES(?,?,?,zeroblob(0))",
      ).bind(id, profile, Date.now());
  await DB.batch([save, ...writes]);
  return json({ ok: true });
}
