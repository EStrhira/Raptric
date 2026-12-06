# RAPTRIC Mobility

The React and TypeScript storefront for [raptric.in](https://raptric.in) uses Sanity for product content, Firebase for authentication and customer data, and Netlify Functions for checkout, contact, and warranty requests.

## Local development

Use Node.js 22, which matches the Netlify build configuration.

```bash
npm ci
npm run dev
```

The frontend runs at [localhost:3000](http://localhost:3000). To test routes backed by Netlify Functions, run `npm run netlify:dev` with the Netlify CLI available. Use test credentials and an authorized test mailbox for requests that send email or open payment checkout.

- `npm test -- --watchAll=false` runs the storefront tests.
- `npm run build` writes the production site to `build/` and fetches the published Sanity catalog. It needs network access to Sanity.
- The [Sanity client](src/lib/sanity.ts) identifies the catalog project and dataset. The Sanity Studio is maintained separately from this checkout.

## Configuration

Use the [environment template](.env.example) as a reference. Use a local `.env.local` for development and set deployed values in Netlify. Keep private keys and email-provider secrets server-side. Create React App exposes variables prefixed with `REACT_APP_` to the browser.

| Feature | Configuration |
| --- | --- |
| Firebase browser client | Use the `REACT_APP_FIREBASE_*` names read by [the Firebase client](src/firebase/config.ts) when targeting a different Firebase project. The client and server must use the same project for authenticated checkout. |
| Firebase server | `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` for Netlify Functions. |
| Razorpay | `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` for Netlify Functions. Use credentials for the intended Razorpay mode and enable automatic capture. Rotate any key previously exposed in client code before going live. |
| Contact and warranty email | `BREVO_API_KEY` for the current Netlify handlers. Check the sender and recipient configured in each handler before testing. |
| Analytics | Optional `REACT_APP_GA_MEASUREMENT_ID` enables GA4 events for product views, cart additions, checkout, purchases, and test-ride enquiries. |

## Storefront and integrations

| Area | Where to make changes |
| --- | --- |
| Routes, shop, and account | [App routes](src/App.tsx), [page components](src/pages/), and [shared cart](src/utils/cart.ts). Cart lines use a product ID and selected color. Quantity changes use the same storage key as checkout. |
| Catalog and search | [Catalog metadata](src/lib/catalogSeo.js), [SEO component](src/components/SEO.tsx), and [storefront build script](scripts/build-storefront.cjs). They generate route metadata, product HTML, the sitemap, and Netlify's 404 behavior. |
| Checkout and orders | [Order creation](netlify/functions/create-order.js) rechecks the published price, selected color, and stock. [Payment verification](netlify/functions/verify-payment-fixed.js) verifies capture and saves the order in Firestore. [Firestore rules](firestore.rules) control customer access. |
| Contact and test rides | The homepage and contact form call [the Netlify contact handler](netlify/functions/contact.js). The test-ride link opens the contact form with the subject filled in. |
| Warranty, QR code, and manual | [Warranty activation](src/components/WarrantyActivation.tsx) calls [its Netlify handler](netlify/functions/warranty-activation.js). [Netlify redirects](public/_redirects) preserve the old eSthira QR links to `/raptric`, which links to the manual and warranty activation. |
| Reviews and business details | The live homepage and reviews page link to RAPTRIC's Google reviews through [the review component](src/components/GoogleReviewsSection.tsx). The [business details](src/constants/businessInfo.ts) hold the address, phone number, and showroom and service schedules. |
| Separate email integrations | The [standalone email backend](email-backend/README.md) has its own setup guide. [Firebase Functions](functions/src/index.js) also contains separate reviews and Resend integrations. The active storefront contact and warranty forms use Netlify Functions. |

## Deploy and verify

1. Deploy [the Firestore rules](firestore.rules) for the intended Firebase project. Use `firebase deploy --only firestore:rules` when deploying rules separately. Configure a Firestore TTL policy on `checkoutSessions.expiresAt` to remove old sessions.
2. Deploy through [Netlify's project configuration](netlify.toml), including both the generated site and Netlify Functions. Connect a Netlify build hook to Sanity publishing and unpublishing so the generated product pages and sitemap stay current.
3. Open an e-bike, a cycle, and an accessory by direct URL. Check their prices, availability, images, and social previews. Verify that an unknown URL returns an HTTP 404 and that cart and account pages have a `noindex` directive.
4. Confirm GST and delivery terms before verifying the payment total. In Razorpay test mode, check quantity persistence after reload and sign-in, separate cart lines for different colors, and the amount shown in the payment modal. Confirm that a captured order appears in order history and a cancelled payment preserves the cart.
5. Check the contact form, test-ride enquiry, warranty activation, manual download, and old QR links. Verify any GA4 events in the configured property.
6. Submit [the production sitemap](https://raptric.in/sitemap.xml) in Search Console and inspect a product URL for its Google-selected canonical and structured data.

## Troubleshooting

- **Catalog or build failure** — Check Sanity connectivity and the published product slugs. Check the project's allowed CORS origins if the browser reports a CORS error.
- **Payment, sign-in, or order history failure** — Check the Firebase project on both sides, the deployed rules, the Netlify function logs, and the Razorpay environment. For a Firestore missing-index error, use the index link that Firestore provides for that query.
- **Form responds with HTML or fails to parse JSON** — Check the request URL, status, and content type. An HTML response usually means the request went to the storefront or a 404 page. Use Netlify Dev when testing functions locally.
- **Email is missing** — First identify which handler was called. Then check its function logs, provider credentials, sender verification, recipient, and attachment limits where applicable.
- **Stale search results** — Check the deployed sitemap and HTML first, then use Search Console to inspect the live URL and request recrawling after deployment.

## Documentation history

[Archived Markdown originals](docs/legacy-markdown.zip) contains the original setup guides, incident notes, and both previous READMEs. Some procedures in the archive describe earlier implementations. Use this README and the standalone email guide for current setup.
