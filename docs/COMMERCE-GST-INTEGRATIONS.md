# SmartLedger commerce and GST integrations

This release adds backend endpoints for a hosted public catalogue, Razorpay checkout, and an initial FinAGG GSTIN lookup adapter. It does not activate provider accounts or claim statutory GST filing.

## Public online store

Firebase Hosting serves `/store/{store-slug}` from `public/store/index.html`. The page reads the public catalogue through `getSmartLedgerStore`. Store publication is performed by the authenticated `publishSmartLedgerStore` function.

After Firebase Hosting is deployed, the public base URL is:

`https://smart-ledger-288a4.web.app/store/{store-slug}`

A custom domain can be connected in Firebase Hosting after domain ownership verification and DNS setup.

## Razorpay payments

Create/verify the Razorpay merchant account and complete its KYC before accepting live payments. Configure these Firebase Functions secrets (never put secret values in app code, GitHub commits, or chat):

```sh
firebase functions:secrets:set RAZORPAY_KEY_ID --project smart-ledger-288a4
firebase functions:secrets:set RAZORPAY_KEY_SECRET --project smart-ledger-288a4
firebase functions:secrets:set RAZORPAY_WEBHOOK_SECRET --project smart-ledger-288a4
```

Configure the Razorpay webhook URL:

`https://asia-south1-smart-ledger-288a4.cloudfunctions.net/razorpaySmartLedgerWebhook`

Subscribe to the `payment.captured` event. Deploy functions only after secrets are configured:

```sh
cd functions && npm install && cd ..
firebase deploy --only functions --project smart-ledger-288a4 --non-interactive
```

Checkout creates a server-side Razorpay order. The backend verifies the returned signature and confirms the payment directly with Razorpay before marking the store order paid. A Firestore transaction then deducts the purchased quantities once. If stock changed between checkout and payment, the order is flagged `paid_stock_issue` for manual resolution rather than silently overselling. Test in Razorpay Test Mode before switching to Live Mode.

## FinAGG / GST

Set the FinAGG API key as a Firebase secret:

```sh
firebase functions:secrets:set FINAGG_API_KEY --project smart-ledger-288a4
```

The current adapter implements authenticated GSTIN lookup only. It deliberately requires the provider-confirmed values `FINAGG_VERSION` and `FINAGG_GSP_VERSION` in the Functions runtime environment; the endpoint/version path and authentication header must be confirmed against the merchant's FinAGG onboarding pack before use. Do not guess provider API versions.

**GST return filing, e-invoice IRN generation and e-waybill generation are not implemented or authorised by this lookup endpoint.** Those workflows require the exact GSP API specifications, sandbox credentials, GSTIN authorisation/consent, testing and production enablement from FinAGG/GSTN. Until that is completed, SmartLedger's GST screens remain preparation/working-paper tools and must not display a filed/submitted status.

## Endpoints

- `publishSmartLedgerStore` — authenticated catalogue publication.
- `getSmartLedgerStore?slug=...` — public catalogue retrieval.
- `createSmartLedgerStoreOrder` — creates a Razorpay order from server-priced catalogue lines.
- `verifySmartLedgerStorePayment` — verifies the checkout signature and captured payment.
- `razorpaySmartLedgerWebhook` — verifies Razorpay webhook signatures and processes captured payments.
- `listSmartLedgerStoreOrders?slug=...` — authenticated store-owner order list.
- `smartLedgerGstLookup` — authenticated GSTIN lookup adapter.

## Activation checklist

- [ ] Firebase service-account deployment secret is configured in GitHub Actions.
- [ ] Firebase Hosting deployment succeeds.
- [ ] Firestore database is enabled.
- [ ] Razorpay merchant KYC and Test Mode credentials are ready.
- [ ] Razorpay Firebase secrets are configured and Functions deployed.
- [ ] Razorpay webhook is configured and test payment is captured.
- [ ] FinAGG onboarding and API specifications are received.
- [ ] FinAGG sandbox lookup is tested before production activation.
- [ ] GST filing APIs are separately specified, authorised and tested before adding submission workflows.
