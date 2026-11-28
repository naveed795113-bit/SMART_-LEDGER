# SmartLedger online store and GST integration

This release provides a Firebase-hosted public catalogue and order-request workflow without an online payment gateway. Customers submit orders; the store owner confirms or cancels them in SmartLedger. Stock is deducted only when the owner accepts an order, using a Firestore transaction.

## Public online store

Firebase Hosting serves `/store/{store-slug}` from `public/store/index.html`. The page reads the public catalogue through `getSmartLedgerStore`. Store publication is performed by the authenticated `publishSmartLedgerStore` function.

After Firebase Hosting is deployed, the public base URL is:

`https://smart-ledger-288a4.web.app/store/{store-slug}`

Customers can submit an order with their contact and delivery details. No online payment is collected or processed. The owner reviews the order in SmartLedger → Online Store and accepts or cancels it. Acceptance checks current stock and deducts quantities atomically; an order is not accepted if stock is insufficient.

## Firebase deployment

Configure the GitHub Actions repository secret `FIREBASE_SERVICE_ACCOUNT_SMART_LEDGER_288A4` with a Firebase service-account JSON key that has permissions to deploy Hosting, Firestore rules and Cloud Functions.

Run **Deploy SmartLedger Firebase services** from GitHub Actions. The workflow deploys Hosting, Firestore rules, and the public-store order endpoints. The Firebase project must have billing enabled for Cloud Functions (Blaze plan) and the required Google Cloud APIs enabled.

The GST lookup function is deployed separately after FinAGG onboarding and the required secret/configuration are available.

## FinAGG / GST

The current adapter implements authenticated GSTIN lookup only. Configure the Firebase Functions secret:

```sh
firebase functions:secrets:set FINAGG_API_KEY --project smart-ledger-288a4
```

Add the exact provider-confirmed `FINAGG_VERSION` and `FINAGG_GSP_VERSION` values as GitHub Actions repository secrets with those exact names. The GST deployment workflow passes them to Firebase Functions at deploy time. The endpoint/version path and authentication header must be confirmed against the merchant's FinAGG onboarding pack before use. Do not guess provider API versions. After setting `FINAGG_API_KEY` in Firebase Secret Manager and both version secrets in GitHub, run **Deploy SmartLedger FinAGG GST lookup** from GitHub Actions.

**GST return filing, e-invoice IRN generation and e-waybill generation are not implemented or authorised by this lookup endpoint.** Those workflows require the exact GSP API specifications, sandbox credentials, GSTIN authorisation/consent, testing and production enablement from FinAGG/GSTN. Until then, GST screens remain preparation/working-paper tools and must not display a filed/submitted status.

## Endpoints

- `publishSmartLedgerStore` — authenticated catalogue publication.
- `getSmartLedgerStore?slug=...` — public catalogue retrieval.
- `createSmartLedgerStoreOrder` — public order request creation, without payment.
- `listSmartLedgerStoreOrders?slug=...` — authenticated store-owner order list.
- `updateSmartLedgerStoreOrder` — owner accepts/cancels an order; stock is deducted only on acceptance.
- `smartLedgerGstLookup` — authenticated GSTIN lookup adapter.

## Activation checklist

- [ ] Firebase service-account deployment secret is configured in GitHub Actions.
- [ ] Firebase project is on the Blaze plan and required APIs are enabled.
- [ ] Firebase Hosting deployment succeeds.
- [ ] Firestore database is enabled and rules deploy successfully.
- [ ] Public store can be published and opened.
- [ ] Customer order appears in the owner's Online Store order list.
- [ ] Owner can accept/cancel orders; stock changes only after acceptance.
- [ ] FinAGG onboarding and API specifications are received.
- [ ] FinAGG secret and provider-confirmed API versions are configured.
- [ ] GSTIN lookup is tested in sandbox before production activation.
- [ ] GST filing APIs are separately specified, authorised and tested before adding submission workflows.
