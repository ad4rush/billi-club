# Running Billi Club on your own Cloudflare account

The current public site continues to use ChatGPT Sites. The standalone build uses the same Worker, D1 tables, photos and Happy Tails archive. Initial cat profiles and the three supplied bill excerpts travel with the code. The surgery list populates an empty database on first use. New edits live in D1. Surgery uploads live in a private R2 bucket. The existing cat editor stores uploads in D1.

## Local rehearsal

Use Node 22.13 or later and the checked-in lockfile. These checks do not publish anything.

```sh
npm run install:ci
npm run cf:check
npx wrangler d1 migrations apply DB --local --config dist/server/cloudflare.json
npx wrangler dev --local --config dist/server/cloudflare.json
```

## Before switching over

1. Choose a domain you control in Cloudflare. You can start with a test subdomain. Create D1 database `billi-club` and a private R2 bucket. Leave public bucket access disabled.
2. In Cloudflare Zero Trust, set up a self-hosted Access application on the chosen hostname at `/admin`. Allow only the two authorised admins listed in `app/api/auth.ts`. Leave the cookie available at the root path so same-origin requests to the public APIs carry the signed Access token. Keep the public website outside the Access application. The Worker verifies issuer, audience, signature, expiry and admin email. The original Sites identity headers are trusted only on the existing managed hostname.
3. Set local environment variables `D1_ID` (UUID), `R2_BUCKET` (bucket name), `ACCESS_TEAM` (team slug only), `ACCESS_AUD` (application audience tag) and `DOMAIN` (hostname only). Keep credentials out of Git. Authenticate Wrangler with the intended account.
4. Run the commands below. The migration command creates tables in the target D1. Review the generated config before deploying. The last command attaches the domain and changes live routing.

```sh
npm run cf:build
npx wrangler d1 migrations apply DB --remote --config dist/server/cloudflare.json
npx wrangler deploy --dry-run --config dist/server/cloudflare.json
# Only when ready to publish
npx wrangler deploy --config dist/server/cloudflare.json
```

Do not use a bare Wrangler deploy or deploy the local check config. Rebuild with `cf:build` after each source change. Store any future Razorpay keys as Worker secrets and update the webhook URL to the final hostname.

## Data and verification

The two hosts have separate databases. The code covers the launch records only. Before cutover pause edits, compare live records with the launch data, and carry forward all changes including confirmations, photos and bills. For a small set, use the admin screens on the new host to apply the changes and re-upload private files. If the managed site has received payment records or substantial changes, export and reconcile those with the hosting provider before switching. A schema migration alone will not copy those records.

Check the general UPI ID, bill totals, adoption contact links and receipt images. Visit `/admin` in an authorised session, save a private draft and confirm neither it nor its images appear in a separate anonymous session. Keep the old host available until verification is complete.

See [D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/), [Access token validation](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/) and [Worker custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/).
