const CACHE = "smartledger-v108.0";
const APP_SHELL = ["./", "./index.html", "./vendor/xlsx.full.min.js", "./vendor/html2canvas.min.js", "./vendor/jspdf.umd.min.js", "./manifest.webmanifest", "./icon.svg", "./vyapar-classic-v1.js?v=1", "./units-conversions-v2.js?v=1", "./vyapar-android-interface-v2.js?v=2", "./smartledger-v81-complete-vyapar.js?v=82.2", "./smartledger-integrations-v82.js?v=82.2", "./account-storage-v1.js?v=2", "./accounting.js", "./business-suite-v40.js", "./theme-v42.js", "./theme-v43-contrast.js", "./theme-v44-global-contrast.js", "./theme-v45-contrast.js", "./theme-v46-complete-contrast.js", "./theme-v47-theme-aware-text.js", "./theme-v48-more-theme.js", "./google-drive-v49.js", "./login-gate-v50.js?v=65", "./login-gate-loader-v60.js?v=66", "./ai-assistant-v52.js", "./interaction-fix-v56.js", "./smartledger-enhancements-v67.js?v=67.1", "./offline-ocr-v69.js?v=69.0", "./smartledger-v73-fixes.js?v=73.0", "./smartledger-v74-upgrades.js?v=74.0", "./smartledger-v75-quality-fixes.js?v=75.0", "./smartledger-v77-unified-upgrade.js?v=77.0", "./smartledger-enterprise-v78.js?v=78.0", "./smartledger-cloud-v79.js?v=79.0", "./smartledger-v81-complete-vyapar.js?v=82.2", "./smartledger-integrations-v82.js?v=82.2", "./smartledger-vyapar-transformation-v83.js?v=83.0", "./smartledger-batch-workflow-v84.js?v=84.0", "./smartledger-document-workflow-v85.js?v=85.0", "./smartledger-v86-parity-engine.js?v=107.0", "./smartledger-v87-loan-settlements.js?v=87.0", "./smartledger-v88-vyapar-navigation-dashboard.js?v=106.0", "./smartledger-v89-operational-completion.js?v=89.0", "./smartledger-v90-reconciliation-hardening.js?v=90.0", "./smartledger-v92-dashboard-ios-icons.js?v=97.0", "./smartledger-v97-unified-pro-workspace.js?v=98.0", "./smartledger-v99-complete-redesign.js?v=99.0", "./smartledger-v100-module-themes.js?v=100.0", "./smartledger-v101-invoice-payments.js?v=107.0"];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith("smartledger-") && key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then(cache => cache.put("./index.html", copy));
          }
          return response;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      const network = fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(request, copy));
        }
        return response;
      }).catch(() => cached);
      return cached || network;
    })
  );
});