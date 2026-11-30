# SmartLedger product engineering overhaul

**Baseline reviewed:** 30 November 2026  
**Repository:** `naveed795113-bit/SMART_-LEDGER`

This document is the acceptance map for the full product overhaul. It is deliberately capability-based: a menu item, local-only mock, draft screen, or unconfigured integration does not count as a completed capability.

## Product direction

Build a hybrid of the strengths identified in the product brief:

- **Offline-first retail and accounting core:** reliable local transactions, stock, cash, double-entry journals, chart of accounts, returns, batch/expiry, manufacturing and delivery workflows.
- **Cloud collaboration layer:** secure business tenancy, simultaneous staff access, branch-scoped permissions, conflict-safe sync, audit history and shared reports.
- **Cross-platform client:** responsive browser/PWA first, installable Android/iOS experiences, and packaged Windows/macOS desktop clients where platform-specific capabilities justify them.
- **Shareable business operations:** customer-facing invoices, WhatsApp sharing, CA-ready exports, controlled data backup and recovery.

The existing dashboard overview is a protected design surface: preserve its information architecture and appearance while improving the rest of the application.

## Baseline audit

The repository already contains a large set of working or partially working modules: sales and purchase invoices, stock movements, customer/supplier registers, receipts/payments, expenses, sales/purchase returns, accounting journals, reports, unit conversions, batch/expiry workflows, quotations/orders, multi-location stock, cash/bank registers, CSV bank reconciliation, document workflows, offline OCR, JSON backup/restore, WhatsApp invoice sharing on Android, Firebase authentication, Firestore branch storage, and Android WebView packaging.

The following are material limitations in the current implementation and must not be represented as finished:

- Cloud synchronisation in `smartledger-cloud-v79.js` is **manual**, not real-time. It compares local and remote record hashes and blocks detected concurrent conflicts.
- Firebase staff membership and branch permissions exist, but the README documents incomplete per-record/per-field read isolation and lack of a production security audit.
- Business data is locally partitioned by signed-in user. A complete owner-managed multi-business tenancy and business switcher has not been demonstrated end-to-end.
- Branch stock/location workflows exist, but branch management is not yet a verified, continuously synchronised multi-branch deployment.
- Android has a native WebView shell and native file/WhatsApp/OCR bridges. The iOS, Windows and macOS experiences are currently web/PWA-oriented; native parity and packaging have not been verified.
- Offline-first storage and an offline Android bundle exist. A robust multi-device offline merge protocol and background sync guarantees are not yet complete.
- A GST working-paper/provider foundation exists. Direct CA portal access, authorised GST filing, IRN generation and e-waybill submission require approved provider APIs, credentials and taxpayer authorisation.
- Tally-specific export/import compatibility needs explicit format fixtures and round-trip tests; generic CSV export is not equivalent.
- Browser/PWA sharing and Android-native WhatsApp attachment sharing are different capabilities; verify each target separately.
- An app-level PIN/staff lock with secure local key handling is not yet evidenced as a complete security feature.

## Capability acceptance matrix

| Capability | Baseline status | Completion evidence required |
|---|---|---|
| Android | Native WebView shell and APK workflow exist | Signed release APK, emulator/device regression, offline install/update and file/share tests |
| iOS | PWA/web path only | iOS Safari/PWA regression; native wrapper only if required for platform APIs |
| Windows desktop | Browser/PWA path only | Installable PWA verification; packaged desktop client and OS integration tests if promised |
| macOS desktop | Browser/PWA path only | Safari/PWA verification; packaged desktop client and OS integration tests if promised |
| WhatsApp sharing | Android native bridge exists | PDF and HD image verified on device; browser share fallback tested |
| Multi-business | Partial account scoping only | Owner business registry, safe business switch, isolated data/backup/sync and migration tests |
| Data backup | Local JSON backup/restore and Drive-related code exist | Versioned encrypted backup, preflight validation, restore rollback, export/import and recovery drill |
| 100% offline mode | Local-first core and Android asset bundling exist | Cold-start airplane-mode tests for every core workflow and all required assets |
| Offline-to-online sync | Manual conflict-safe sync exists | Durable outbox, retry/backoff, idempotency, conflict UI and crash/restart recovery |
| PIN / staff lock | Authentication and cloud roles exist | Local PIN lock, secure secret storage, retry throttling, session expiry and role enforcement tests |
| Browser access | PWA/browser app exists | Cross-browser responsive and accessibility test suite |
| Real-time multi-device sync | Not implemented; manual sync only | Authenticated change stream/listener, reconnect, ordering, idempotency and conflict tests |
| Simultaneous multi-user login | Firebase identity and membership foundation exists | Two or more users posting concurrently with server-enforced roles and audit trail |
| CA direct portal access | Not implemented | Approved portal/provider integration, consent, credentials, sandbox and production certification |
| Multi-branch management | Branch/location foundation exists | Server-enforced tenant/branch isolation, branch switching and stock/accounting consistency tests |
| Tally export | Not verified as Tally-compatible | Tally import fixtures for ledgers, vouchers, inventory, GST and reconciliation |

## Engineering sequence and release gates

### Gate 0 — Stabilise the current baseline
- Resolve stale version assertions in tests without weakening functional assertions.
- Make app version, script cache versions, service-worker cache and release labels derive from one release source.
- Run every existing regression suite and Android build before structural changes.
- Verify the live deployment and the exact APK artifact separately.

### Gate 1 — Core domain and data integrity
- Define canonical entities and IDs for businesses, branches, parties, items, invoices, payments, stock movements, journals, users and audit events.
- Route all financial and stock mutations through validated domain services.
- Enforce atomic posting/reversal, idempotency, immutable posted documents and balanced journals.
- Add migration versions, schema validation and recoverable migrations.
- Preserve existing user records; migrations must be additive and rollback-safe.

### Gate 2 — Product navigation and UX
- Use a consistent workspace model across desktop and mobile.
- Keep the dashboard overview unchanged.
- Organise Sales, Purchases, Inventory, Parties, Accounting, Banking, Manufacturing, Delivery, Reports, Team/Branches, Store/Marketing and Settings as first-class modules.
- Standardise search, filters, pagination, bulk actions, forms, validation, empty states, undo/confirmation and contextual quick actions.
- Ensure readable typography, accessible contrast, keyboard navigation, mobile touch targets and no page-level horizontal overflow.

### Gate 3 — Offline and sync reliability
- Keep local reads and core transaction entry available without network access.
- Add a durable mutation outbox with operation IDs, retry/backoff, server acknowledgements and idempotent application.
- Keep conflict resolution explicit; never silently overwrite concurrent financial records.
- Add reconnect and background sync only where the platform reliably supports it.
- Validate sync after force-close, device restart, token expiry, branch switch and interrupted network.

### Gate 4 — Collaboration and tenancy
- Introduce an explicit business registry and branch registry.
- Enforce tenant and branch access on the server for every read and write.
- Add owner, manager, accountant, cashier and read-only policies with least-privilege access.
- Record actor, timestamp, branch, action and before/after references for sensitive mutations.
- Verify simultaneous posting from multiple authenticated users and prevent duplicate invoices/stock deductions.

### Gate 5 — Platform and integrations
- Verify Android and PWA browser targets first; package desktop clients only with a supported release pipeline.
- Verify iOS installability and sharing constraints independently.
- Complete WhatsApp, PDF, image, print and file export on each supported platform.
- Add CA/GST and Tally integrations only against official, approved specifications and test fixtures. Keep unavailable integrations clearly disabled rather than simulated.

### Gate 6 — Release readiness
- Automated unit, integration, browser, accessibility, offline, migration, security-rule and Android emulator tests.
- Backup/restore drills against representative real datasets.
- Performance checks for large inventories, long ledgers and multi-year reports.
- Successful Pages/PWA deployment, signed APK build and artifact verification.
- Publish a release report separating implemented, tested, deployed and externally blocked features.

## Non-negotiable engineering rules

1. Never report a feature as complete because its screen or button exists.
2. Never silently discard, overwrite or recalculate historical accounting data.
3. Never weaken tests to make a build green; update only assertions that are demonstrably stale.
4. Never claim real-time sync, statutory filing, Tally compatibility, end-to-end encryption or native platform parity without test evidence.
5. External payment gateways and other optional provider integrations remain skipped until separately authorised.
6. Preserve the dashboard overview and all existing working features during redesign.
