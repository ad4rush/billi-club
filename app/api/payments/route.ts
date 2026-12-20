import { initialCats } from "../cats/profiles";
import { findCase, pledged } from "../cases/route";
import { surgerySponsorship } from "../../content";
import { env } from "cloudflare:workers";
/** What a gift can go towards. “due” is the most a bill can still take. */
async function purpose(id: unknown) {
  if (typeof id !== "string" || !id || id.length > 60) return null;
  const bill = await findCase(id);
  if (bill) {
    if (!bill.published) return null;
    const { total, covered } = bill.record;
    const due = total - covered - ((await pledged())[id] ?? 0);
    return { kind: "case" as const, due };
  }
  const first = initialCats.find((c) => c.id === id);
  const entry = await cfg.DB.prepare("SELECT profile FROM cats WHERE id=?")
    .bind(id)
    .first<string>("profile");
  const cat = entry ? JSON.parse(entry) : first;
  const virtual =
    cat?.virtual ?? (first && "virtual" in first && first.virtual);
  return cat?.status === "virtual" || (cat?.status === "adopt" && virtual)
    ? { kind: "virtual" as const, due: 0 }
    : null;
}
type Config = {
  DB: D1Database;
  RAZORPAY_KEY_ID?: string;
  RAZORPAY_KEY_SECRET?: string;
  RAZORPAY_WEBHOOK_SECRET?: string;
};
const cfg = env as unknown as Config;
const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const enabled = () =>
  !!(
    cfg.RAZORPAY_KEY_ID &&
    cfg.RAZORPAY_KEY_SECRET &&
    cfg.RAZORPAY_WEBHOOK_SECRET
  );
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("case");
  if (!id) return json({ enabled: enabled() });
  if ((await purpose(id))?.kind !== "case") return json({}, 404);
  const from = " FROM pledges WHERE campaign=? AND confirmed_at IS NOT NULL";
  const total = await cfg.DB.prepare(
    "SELECT COALESCE(SUM(amount),0) AS total" + from,
  )
    .bind(id)
    .first("total");
  const donors = await cfg.DB.prepare(
    "SELECT display_name AS name,amount" +
      from +
      " ORDER BY confirmed_at DESC LIMIT 10",
  )
    .bind(id)
    .all();
  return json({ total, donors: donors.results });
}
async function razorpay(resource: string, body: unknown) {
  const response = await fetch("https://api.razorpay.com/v1/" + resource, {
    method: "POST",
    headers: {
      Authorization:
        "Basic " + btoa(cfg.RAZORPAY_KEY_ID + ":" + cfg.RAZORPAY_KEY_SECRET),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw Error("Provider unavailable");
  return (await response.json()) as { id: string };
}
async function webhook(raw: string, signature: string) {
  if (!/^[a-f0-9]{64}$/i.test(signature)) return json({}, 403);
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(cfg.RAZORPAY_WEBHOOK_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );
  const ok = await crypto.subtle.verify(
    "HMAC",
    key,
    Uint8Array.from(signature.match(/../g)!, (s) => parseInt(s, 16)),
    enc.encode(raw),
  );
  if (!ok) return json({}, 403);
  const event = JSON.parse(raw),
    p = event.payload?.payment?.entity;
  if (
    event.event === "payment.captured" &&
    p?.status === "captured" &&
    p.currency === "INR" &&
    p.order_id &&
    p.id
  ) {
    await cfg.DB.prepare(
      "UPDATE pledges SET payment=?,confirmed_at=unixepoch() WHERE reference=? AND total_paise=? AND confirmed_at IS NULL",
    )
      .bind(p.id, p.order_id, p.amount)
      .run();
  }
  return json({ received: true });
}
export async function POST(request: Request) {
  if (!enabled()) return json({ error: "Checkout is not connected" }, 503);
  const raw = await request.text();
  if (raw.length > 65536) return json({}, 413);
  const signature = request.headers.get("x-razorpay-signature");
  if (signature) return webhook(raw, signature);
  if (
    request.headers.get("origin") !== new URL(request.url).origin ||
    !request.headers.get("content-type")?.startsWith("application/json")
  )
    return json({}, 403);
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    return json({}, 400);
  }
  const { id, monthly, base, cover, name } = input || {};
  const target = await purpose(id);
  const valid =
    id === "general" ||
    (id === "surgery" && !monthly && base === surgerySponsorship) ||
    (target?.kind === "virtual" && base === 3000) ||
    (target?.kind === "case" && !monthly && base <= target.due);
  if (
    !valid ||
    !Number.isInteger(base) ||
    base < 1 ||
    base > 100000 ||
    typeof cover !== "boolean" ||
    typeof monthly !== "boolean" ||
    typeof name !== "string"
  )
    return json({}, 400);
  const amount = base * (cover ? 103 : 100),
    currency = "INR",
    notes = { campaign: id, base: String(base) };
  try {
    if (monthly) {
      const plan = await razorpay("plans", {
        period: "monthly",
        interval: 1,
        item: { name: "Cat Adopt Delhi " + id, amount, currency },
      });
      const sub = await razorpay("subscriptions", {
        plan_id: plan.id,
        total_count: 12,
        quantity: 1,
        customer_notify: 1,
        notes,
      });
      return json({ key: cfg.RAZORPAY_KEY_ID, subscription_id: sub.id });
    }
    const order = await razorpay("orders", {
      amount,
      currency,
      receipt: crypto.randomUUID(),
      notes,
    });
    if (target?.kind === "case")
      await cfg.DB.prepare(
        "INSERT INTO pledges(reference,campaign,display_name,amount,total_paise) VALUES(?,?,?,?,?)",
      )
        .bind(
          order.id,
          id,
          name.trim().slice(0, 50) || "Anonymous",
          base,
          amount,
        )
        .run();
    return json({
      key: cfg.RAZORPAY_KEY_ID,
      order_id: order.id,
      amount,
      currency,
    });
  } catch {
    return json({ error: "Could not start checkout" }, 502);
  }
}
