import { env } from "cloudflare:workers";
import { z } from "zod";
import { canWrite, identity } from "../auth";
import bill524 from "./524.jpg?inline";
import bill575 from "./575.jpg?inline";
import bill590 from "./590.jpg?inline";

import cat524 from "./cat524.jpg?inline";
import cat575 from "./cat575.jpg?inline";
import cat590 from "./cat590.jpg?inline";
import preview524 from "./cat524.webp?inline";
import preview575 from "./cat575.webp?inline";
import preview590 from "./cat590.webp?inline";

// Include the three small legacy previews in the list response. New uploads
// use lazy R2 thumbnails so the list stays small as the archive grows.
const previews: Record<string, string> = {
  cat524: preview524,
  cat575: preview575,
  cat590: preview590,
};
const thumbnailKey = (key: string) => key.replace(/\.jpg$/, ".thumb.jpg");

const { DB, BUCKET } = env as unknown as { DB: D1Database; BUCKET: R2Bucket };
const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};
const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers });
type RecordRow = {
  id: string;
  cat: string;
  performed: string;
  procedure_type: string;
  total: number;
  covered: number;
  photo: string | null;
  bill: string | null;
  share_bill: number;
  published: number;
  edited: number;
};
const originals: Record<string, string> = {
  "524": bill524,
  "575": bill575,
  "590": bill590,
  cat524,
  cat575,
  cat590,
};
// The rescuer’s latest update supersedes the initial voice notes. The handwritten day on bill 524 is unclear.
const firstBills = [
  ["590", "2026-12-12", 5000, 5000, "Grey tabby", "cat590"],
  ["575", "2026-12-06", 4500, 4500, "Community cat", "cat575"],
  ["524", "2026-11", 5500, 5500, "Calico cat", "cat524"],
] as const;
async function list() {
  const rows = await DB.prepare(
    "SELECT * FROM surgeries ORDER BY performed DESC, id DESC",
  ).all<RecordRow>();
  // Version 2 records the confirmed coverage and the photo for 575.
  // Editor saves use timestamps and always take precedence over seed updates.
  if (rows.results.length && !rows.results.some((r) => r.edited === 1))
    return rows.results;
  await DB.batch(
    firstBills.map(([id, date, total, covered, cat, photo]) =>
      DB.prepare(
        `INSERT INTO surgeries(id,cat,performed,procedure_type,total,covered,bill,photo,share_bill,published,edited)
         VALUES(?,?,?,?,?,?,?,?,1,1,2)
         ON CONFLICT(id) DO UPDATE SET
           covered=excluded.covered, photo=COALESCE(surgeries.photo,excluded.photo), edited=2
         WHERE surgeries.edited=1`,
      ).bind(id, cat, date, "Sterilization", total, covered, id, photo),
    ),
  );
  return (
    await DB.prepare(
      "SELECT * FROM surgeries ORDER BY performed DESC, id DESC",
    ).all<RecordRow>()
  ).results;
}
const read = (id: string) =>
  DB.prepare("SELECT * FROM surgeries WHERE id=?").bind(id).first<RecordRow>();
export async function GET(req: Request) {
  const { editor } = await identity(req);
  const params = new URL(req.url).searchParams;
  const admin = editor && params.has("manage");
  const asset = params.get("asset");
  if (asset) {
    const row = await read(params.get("id") || "");
    if (
      !row ||
      (!row.published && !admin) ||
      (asset === "bill" && !row.share_bill && !admin)
    )
      return json({}, 404);
    const key =
      asset === "bill"
        ? row.bill
        : asset === "photo"
          ? row.photo
          : asset === "preview" && row.photo?.startsWith("surgeries/")
            ? thumbnailKey(row.photo)
            : null;
    if (!key) return json({}, 404);
    const fileHeaders = { ...headers, "Content-Type": "image/jpeg" };
    if (originals[key]) {
      const data = originals[key].split(",")[1];
      return new Response(
        Uint8Array.from(atob(data), (c) => c.charCodeAt(0)),
        { headers: fileHeaders },
      );
    }
    const object = await BUCKET.get(key);
    return object
      ? new Response(object.body, { headers: fileHeaders })
      : json({}, 404);
  }
  const rows = await list();
  return json(
    rows
      .filter((r) => admin || r.published)
      .map((r) => {
        const path =
          "/api/surgeries?id=" + r.id + (admin ? "&manage=1" : "") + "&asset=";
        return {
          ...r,
          photo: r.photo ? path + "photo" : null,
          preview: r.photo ? (previews[r.photo] ?? path + "preview") : null,
          bill: r.bill && (r.share_bill || admin) ? path + "bill" : null,
        };
      }),
  );
}
const money = z.coerce.number().int().min(0).max(1000000);
const schema = z.object({
  cat: z.string().trim().min(1).max(80),
  performed: z
    .string()
    .refine((v) => v === "2026-11" || z.string().date().safeParse(v).success),
  procedure_type: z.enum(["Spay", "Neuter", "Sterilization"]),
  total: money.positive(),
  covered: money,
});
export async function POST(req: Request) {
  if (!(await canWrite(req))) return json({}, 403);
  if (Number(req.headers.get("content-length")) > 6000000) return json({}, 413);
  const form = await req.formData();
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success || parsed.data.covered > parsed.data.total)
    return json({}, 400);
  const { cat, performed, procedure_type, total, covered } = parsed.data;
  const id = String(form.get("id") || "");
  const old = id ? await read(id) : null;
  if (id && !old) return json({}, 404);
  if (performed.length !== 10 && old?.performed !== performed)
    return json({}, 400);
  const files = { photo: old?.photo ?? null, bill: old?.bill ?? null };
  const uploads = new Map<string, ArrayBuffer>();
  for (const field of ["photo", "bill"] as const) {
    if (form.has("remove_" + field)) files[field] = null;
    const file = form.get(field);
    if (!(file instanceof File) || !file.size) continue;
    if (file.size > 2800000 || file.type !== "image/jpeg") return json({}, 400);
    const data = await file.arrayBuffer();
    const head = new Uint8Array(data);
    if (head[0] !== 255 || head[1] !== 216 || head[2] !== 255)
      return json({}, 400);
    const key = "surgeries/" + crypto.randomUUID() + ".jpg";
    files[field] = key;
    if (field === "photo") {
      const preview = form.get("preview");
      if (
        !(preview instanceof File) ||
        preview.type !== "image/jpeg" ||
        preview.size > 100000
      )
        return json({}, 400);
      const bytes = await preview.arrayBuffer();
      const prefix = new Uint8Array(bytes);
      if (prefix[0] !== 255 || prefix[1] !== 216 || prefix[2] !== 255)
        return json({}, 400);
      uploads.set(thumbnailKey(key), bytes);
    }
    uploads.set(key, data);
  }
  const values = [
    cat,
    performed,
    procedure_type,
    total,
    covered,
    files.photo,
    files.bill,
    files.bill && form.has("share_bill") ? 1 : 0,
    form.has("published") ? 1 : 0,
    Date.now(),
  ];
  const save = old
    ? DB.prepare(
        "UPDATE surgeries SET cat=?,performed=?,procedure_type=?,total=?,covered=?,photo=?,bill=?,share_bill=?,published=?,edited=? WHERE id=? AND edited=?",
      ).bind(...values, id, Number(form.get("edited")))
    : DB.prepare(
        "INSERT INTO surgeries(cat,performed,procedure_type,total,covered,photo,bill,share_bill,published,edited,id) VALUES(?,?,?,?,?,?,?,?,?,?,?)",
      ).bind(...values, crypto.randomUUID());
  for (const [key, data] of uploads)
    await BUCKET.put(key, data, {
      httpMetadata: { contentType: "image/jpeg" },
    });
  const result = await save.run();
  if (!result.meta.changes) {
    for (const key of uploads.keys()) await BUCKET.delete(key);
    return json({}, 409);
  }
  for (const field of ["bill", "photo"] as const) {
    const previous = old?.[field];
    if (previous?.startsWith("surgeries/") && previous !== files[field])
      await BUCKET.delete(
        field === "photo" ? [previous, thumbnailKey(previous)] : previous,
      ).catch(() => {});
  }
  return json({ ok: true });
}
