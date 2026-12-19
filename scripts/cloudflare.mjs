import { readFile, writeFile } from "node:fs/promises";

// Use Vinext’s production module graph. The managed Sites build stays independent.
const check = process.argv[2] === "--check";
const { D1_ID, R2_BUCKET, ACCESS_TEAM, ACCESS_AUD, DOMAIN } = process.env;
if (!check) {
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(D1_ID || ""))
    throw Error("Set D1_ID to the production D1 UUID.");
  if (!/^[a-z0-9-]{3,63}$/.test(R2_BUCKET || "")) throw Error("Set R2_BUCKET.");
  if (
    !/^[a-z0-9-]+$/.test(ACCESS_TEAM || "") ||
    !/^[a-zA-Z0-9_-]{30,}$/.test(ACCESS_AUD || "")
  )
    throw Error("Set ACCESS_TEAM and ACCESS_AUD from Cloudflare Access.");
  if (!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(DOMAIN || ""))
    throw Error("Set DOMAIN to the hostname only.");
}
const config = JSON.parse(await readFile("dist/server/wrangler.json", "utf8"));
config.name = "billi-club";
config.workers_dev = false;
config.preview_urls = false;
config.d1_databases[0].migrations_dir = "../../drizzle";
if (!check) {
  config.d1_databases[0].database_name = "billi-club";
  config.d1_databases[0].database_id = D1_ID;
  config.r2_buckets[0].bucket_name = R2_BUCKET;
  config.vars = { ACCESS_TEAM, ACCESS_AUD };
  config.routes = [{ pattern: DOMAIN, custom_domain: true }];
}
await writeFile("dist/server/cloudflare.json", JSON.stringify(config, null, 2));
