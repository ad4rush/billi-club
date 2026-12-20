# Running Cat Adopt Delhi on your own Cloudflare account

Live at https://catadoptdelhi.org since 20 December 2026, in the catadoptdelhi@gmail.com Cloudflare account. The older ChatGPT Sites copy is separate and does not share edits.

To publish a code change, sign in with `npx wrangler login` and run:

```sh
export D1_ID=e619d396-37e3-4c4f-9fdb-a4af5257b74c R2_BUCKET=billi-club DOMAIN=catadoptdelhi.org
export ACCESS_TEAM=crimson-block-65b7 ACCESS_AUD=99773ace216099228dd6eebffc3494e5a155b1cf28c1a79b6515728cf8c30d4e
npm run cf:build
npx wrangler d1 migrations apply DB --remote --config dist/server/cloudflare.json
npx wrangler deploy --config dist/server/cloudflare.json
```

These values are identifiers, not passwords. Admin sign-in is the Access application "Cat Adopt Delhi admin" on `/admin`. To add an admin, add the email both there and in `app/api/auth.ts`. The sections below record the original setup.

The standalone build uses the same Worker, D1 tables, photos and Happy Tails archive. Initial cat profiles and the four supplied bills travel with the code. New edits live in D1. All new photos and bills live in a private R2 bucket.

## Local rehearsal

Use Node 22.13 or later and the checked-in lockfile. These checks do not publish anything.

```sh
npm run install:ci
npm run cf:check
npx wrangler d1 migrations apply DB --local --config dist/server/cloudflare.json
npx wrangler dev --local --config dist/server/cloudflare.json
```

## Before switching over

1. Register `catadoptdelhi.org` in Cloudflare. R2 asks for a payment card even though its free allowance covers this site. You can start with a test subdomain. Create D1 database `billi-club` and a private R2 bucket. Leave public bucket access disabled.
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
