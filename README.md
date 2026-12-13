# Billi Club

Run `npm ci` and `npm run dev` for local development. The Sites build helper packages the Vinext Worker and D1 migrations from `drizzle`. Apply these in order to a new local DB after the first build with `node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001_payments.sql`, then repeat with 0002_cats.sql.

## Profiles

Sign into the hosted site as its original owner and open Manage cats in the footer. The server checks the platform email against the owner digest. No local identity is trusted. Only publish photos and contact details approved for sharing. Coordinates are public so use neighbourhood centres only. Hidden profiles leave the listing but their photo URLs still work. Adopted profiles join Happy tails. Use a new profile for a new fundraiser so its payments have a unique campaign ID.

The supplied gallery is in public and app/content.ts. Each category with no real records shows labelled samples while staging. Remove sample entries from the cats array in app/content.ts before opening to the public. The same file contains the application form, wishlist and care links.

## Donations

One-time UPI links in app/support.tsx use the supplied address. Reconcile direct gifts separately. They never increment online campaign totals. Check recipient identity in your UPI app before public launch.

Razorpay remains disabled until RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET and RAZORPAY_WEBHOOK_SECRET are all configured as runtime secrets. Keep them out of Git. Test with a merchant test account first. Configure payment capture, subscriptions and a payment.captured webhook to the public HTTPS /api/payments endpoint with its own matching signing secret. An owner-only site cannot receive external webhooks. Check provider eligibility and account settings, test the full payment, refund and cancellation process, and confirm policies before going live.

Monthly gifts are 12 monthly charges. Covering fees adds 3% of the gift. Only a verified captured Razorpay payment on a treatment order counts towards its total. The progress total is gross gifts excluding the fee, with no automatic refund adjustments. Review refunds separately. The site shows the ten latest donor names or Anonymous and amounts. No donor tax or bank details are stored here.
