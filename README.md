# Cat Adopt Delhi

**Live site: [catadoptdelhi.org](https://catadoptdelhi.org)**

A website for Shivam's independent cat rescue in Delhi. Visitors can meet cats looking for a home, find the nearest ones, follow treatment and surgery costs with the bills, and donate. An admin page manages every listing.

Built with React, TypeScript and Vinext. It runs on Cloudflare Workers with a D1 database, R2 photo storage and Cloudflare Access for admin sign-in. Hosting and deploy steps are in [CLOUDFLARE.md](CLOUDFLARE.md).

## Development

Run `npm ci` and `npm run dev` for local development. The Sites build helper packages the Vinext Worker and D1 migrations from `drizzle`. Apply these in order to a new local DB after the first build with `node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001_payments.sql`, then repeat with the remaining files in number order.

## Listings

Open Admin sign in in the footer. Manage listings has three parts: Adoption, Treatment and Surgeries. Nothing on the forms is compulsory, and empty boxes stay off the public page. The server checks the platform identity against the admin list or original owner digest. No local identity is trusted. Only publish photos and contact details approved for sharing. Hidden listings and their photos are available only to administrators.

All three sections use one card and one profile layout (`ProfileView` in app/portrait.tsx). Treatment and surgery pages add totals at the top, and adoption does not. Bills are never shown among the photos. They only appear as links. A listing can have up to 20 bills, and its total covers all of them. The first photo is the main photo. Photos marked Blur need a tap to view.

Introductions, stories and contact messages are written from the boxes by app/words.ts whenever a page opens, unless the administrator writes their own. A listing without a phone number shows Shivam's, labelled as Shivam's number. Run `npm test` after changing the wording rules.

Each listing's link comes from its name, such as `#cat/fanta-rumi`, with `-2` added when another listing has the name. It stays the same after the listing is public. Older links that use an id still open. The rules are in app/slug.ts.

Delete listing removes a listing and its uploads for good. Starting records leave a marker in the database so they don't come back.

Virtual adoption is a separate choice on each cat. Adoptable cats don't get it automatically.

The Adopt page can show cats within 15 km, nearest first, of the visitor's location or a chosen area. It uses the neighbourhood named in the cat's area, matched against app/areas.ts. Add missing neighbourhoods there. Use area centres only, never a home address. Adopted profiles join Happy tails.

Photos are shrunk in the browser, get a small preview and are stored in R2. Older cat photos stay in D1 and still work. Treatment and surgery records live in the `cases` table. The starting records are in app/api/cases/records.ts until an administrator edits them.

The supplied gallery is in public and app/content.ts. Empty categories link to the form, contact email or general rescue instead. The same file contains the application form, wishlist and care links.

## Donations

One-time UPI links in app/support.tsx use the supplied address. Reconcile direct gifts separately. They never increment online campaign totals. Check recipient identity in your UPI app before public launch.

Razorpay remains disabled until RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET and RAZORPAY_WEBHOOK_SECRET are all configured as runtime secrets. Keep them out of Git. Test with a merchant test account first. Configure payment capture, subscriptions and a payment.captured webhook to the public HTTPS /api/payments endpoint with its own matching signing secret. An owner-only site cannot receive external webhooks. Check provider eligibility and account settings, test the full payment, refund and cancellation process, and confirm policies before going live.

Monthly gifts are 12 monthly charges. Covering fees adds 3% of the gift. The covered amount is what the administrator entered plus verified captured Razorpay payments for that listing, so never type Razorpay gifts in by hand. Online gifts are counted before the fee, with no automatic refund adjustments. Review refunds separately. The site shows the ten latest donor names or Anonymous and amounts. No donor tax or bank details are stored here.
