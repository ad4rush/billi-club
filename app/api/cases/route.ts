import { env } from "cloudflare:workers";
import { z } from "zod";
import { canWrite, identity } from "../auth";
import { nameLink } from "../links";
import { deletePhotos, hasPhoto, isUpload, servePhoto } from "../photos";
import { bills, billsOf, initialCases, type Stored } from "./records";
import type { Case, Section } from "../../content";

const { DB } = env as unknown as { DB: D1Database };
const json = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
type Row = {
  id: string;
  section: Section;
  record: string;
  published: number;
  edited: number;
};
type Entry = {
  id: string;
  section: Section;
  record: Stored;
  published: boolean;
  edited: number;
};
// Starter records come from the code, so deleting one leaves this marker behind.
const deleted = '{"deleted":true}';
const fromRow = (r: Row): Entry => ({
  ...r,
  record: JSON.parse(r.record),
  published: !!r.published,
});
const starter = (c: (typeof initialCases)[number]): Entry => ({
  ...c,
  published: true,
  edited: 0,
});
export async function findCase(id: string): Promise<Entry | null> {
  const row = await DB.prepare("SELECT * FROM cases WHERE id=?")
    .bind(id)
    .first<Row>();
  const first = initialCases.find((c) => c.id === id);
  if (row?.record === deleted) return null;
  return row ? fromRow(row) : first ? starter(first) : null;
}
/** Confirmed Razorpay gifts, added to the amount the administrator entered. */
export async function pledged(): Promise<Record<string, number>> {
  const { results } = await DB.prepare(
    "SELECT campaign,SUM(amount) AS total FROM pledges WHERE confirmed_at IS NOT NULL GROUP BY campaign",
  ).all<{ campaign: string; total: number }>();
  return Object.fromEntries(results.map((r) => [r.campaign, r.total]));
}
function present(e: Entry, online: number, admin: boolean): Case {
  const { bill, bills, photos, sensitive = [], shareBill, ...rest } = e.record;
  const url = (key: string) =>
    key.startsWith("/")
      ? key
      : "/api/cases?id=" + e.id + "&photo=" + encodeURIComponent(key);
  return {
    ...rest,
    id: e.id,
    section: e.section,
    images: photos.map(url),
    sensitive: sensitive.map(url),
    covered: Math.min(rest.total, rest.covered + online),
    online,
    bills:
      shareBill || admin
        ? billsOf(e.record).map(
            (key) =>
              "/api/cases?id=" + e.id + "&bill=" + encodeURIComponent(key),
          )
        : [],
    shareBill,
    published: e.published,
    edited: e.edited,
  };
}
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const { editor } = await identity(req);
  const id = params.get("id");
  if (id) {
    const entry = await findCase(id);
    if (!entry || (!entry.published && !editor)) return json({}, 404);
    const { photos, shareBill } = entry.record;
    const photo = params.get("photo");
    if (photo)
      return photos.includes(photo)
        ? servePhoto(photo, params.has("preview"))
        : json({}, 404);
    // Links shared before listings had several bills end in “&bill” alone.
    const all = billsOf(entry.record),
      bill = params.get("bill") === "" ? all[0] : params.get("bill");
    if (!bill || !all.includes(bill) || (!shareBill && !editor))
      return json({}, 404);
    if (!bills[bill]) return servePhoto(bill);
    return new Response(
      Uint8Array.from(atob(bills[bill].split(",")[1]), (c) => c.charCodeAt(0)),
      {
        headers: {
          "Content-Type": "image/jpeg",
          "Cache-Control": "private, max-age=3600",
        },
      },
    );
  }
  const [{ results }, gifts] = await Promise.all([
    DB.prepare("SELECT * FROM cases").all<Row>(),
    pledged(),
  ]);
  const entries = results.filter((r) => r.record !== deleted).map(fromRow);
  for (const c of initialCases)
    if (!results.some((r) => r.id === c.id)) entries.push(starter(c));
  return json(
    entries
      .filter((e) => e.published || editor)
      .sort((a, b) =>
        (b.record.date || "").localeCompare(a.record.date || ""),
      )
      .map((e) => present(e, gifts[e.id] ?? 0, editor)),
  );
}
const short = z.string().trim().max(120).default("");
const money = z.number().int().min(0).max(10_000_000).default(0);
// Nothing is compulsory. Blank fields are left off the public page.
const schema = z.object({
  id: z.string().default(""),
  edited: z.number().default(0),
  section: z.enum(["treatment", "surgery"]),
  published: z.boolean().default(false),
  name: z.string().trim().max(80).default(""),
  animal: z.enum(["cat", "dog", "other"]).default("cat"),
  sex: short,
  age: short,
  area: short,
  condition: short,
  clinic: short,
  progress: z
    .enum(["", "In treatment", "Recovering", "Recovered"])
    .default(""),
  date: z
    .string()
    .regex(/^$|^20\d\d-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/)
    .default(""),
  bio: z.string().trim().max(2000).default(""),
  story: z.string().trim().max(5000).default(""),
  total: money,
  covered: money,
  photos: z.array(z.string()).max(20).default([]),
  sensitive: z.array(z.string()).max(20).default([]),
  bills: z.array(z.string()).max(20).optional(),
  // Only sent by an admin page left open since listings had a single bill.
  bill: z.string().nullish(),
  shareBill: z.boolean().default(false),
});
const removable = (k: string) => isUpload(k) || k.startsWith("surgeries/");
export async function POST(req: Request) {
  if (!(await canWrite(req))) return json({}, 403);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({}, 400);
  const {
    id: input,
    edited,
    section,
    published,
    bill: outdated,
    ...data
  } = parsed.data;
  if (outdated !== undefined && !data.bills) return json({}, 409);
  if (data.covered > data.total) return json({}, 400);
  const old = input ? await findCase(input) : null;
  if (input && !old) return json({}, 404);
  const id = input || crypto.randomUUID();

  // The browser sends back the links it was given. Turn them into stored keys.
  const stored = (value: string, name = "photo") =>
    value.startsWith("/api/cases?")
      ? new URL(value, req.url).searchParams.get(name) || ""
      : value;
  const photos = data.photos.map((p) => stored(p));
  const before = old?.record.photos ?? [];
  if (new Set(photos).size !== photos.length) return json({}, 400);
  for (const key of photos)
    if (!before.includes(key) && !(await hasPhoto(key))) return json({}, 400);
  const oldBills = old ? billsOf(old.record) : [];
  const newBills = data.bills?.map((b) => stored(b, "bill")) ?? oldBills;
  if (new Set(newBills).size !== newBills.length) return json({}, 400);
  for (const key of newBills)
    if (!oldBills.includes(key) && !(await hasPhoto(key))) return json({}, 400);

  const animal = data.animal === "other" ? "animal" : data.animal;
  const record: Stored = {
    ...data,
    name: data.name || "Unnamed " + animal,
    photos,
    sensitive: data.sensitive.map((p) => stored(p)).filter((k) => photos.includes(k)),
    bills: newBills,
    // The link follows the name until the listing is public. After that it stays put.
    slug: initialCases.some((c) => c.id === id)
      ? undefined
      : old?.record.slug && old.published
        ? old.record.slug
        : await nameLink(DB, id, data.name, animal),
  };
  const result = await DB.prepare(
    `INSERT INTO cases(id,section,record,published,edited) VALUES(?1,?2,?3,?4,?5)
     ON CONFLICT(id) DO UPDATE SET section=?2,record=?3,published=?4,edited=?5
     WHERE cases.edited=?6`,
  )
    .bind(
      id,
      section,
      JSON.stringify(record),
      published ? 1 : 0,
      Date.now(),
      edited,
    )
    .run();
  if (!result.meta.changes) return json({}, 409);
  const kept = [...photos, ...newBills];
  await deletePhotos(
    [...before, ...oldBills].filter(
      (k) => !kept.includes(k) && removable(k),
    ),
  );
  return json({ id });
}
export async function DELETE(req: Request) {
  if (!(await canWrite(req))) return json({}, 403);
  const id = new URL(req.url).searchParams.get("id") || "";
  const entry = await findCase(id);
  if (!entry) return json({}, 404);
  await (
    initialCases.some((c) => c.id === id)
      ? DB.prepare(
          `INSERT INTO cases(id,section,record,published,edited) VALUES(?1,?2,?3,0,?4)
           ON CONFLICT(id) DO UPDATE SET record=?3,published=0,edited=?4`,
        ).bind(id, entry.section, deleted, Date.now())
      : DB.prepare("DELETE FROM cases WHERE id=?").bind(id)
  ).run();
  await deletePhotos(
    [...entry.record.photos, ...billsOf(entry.record)].filter(removable),
  );
  return json({});
}
