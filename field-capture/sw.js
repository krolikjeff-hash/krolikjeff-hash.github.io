// Field Capture service worker: receives files shared from other Android apps (share_target) and hands
// them to the page. No offline caching of the app itself (always loads the latest version).
let pending = [];

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method === "POST" && url.pathname.endsWith("/share")) {
    e.respondWith((async () => {
      const form = await e.request.formData();
      pending = form.getAll("files").filter(f => f && f.size !== undefined);
      const text = [form.get("title"), form.get("text"), form.get("url")].filter(Boolean).join("\n");
      if (text) pending.push(new File([text], "shared text.txt", { type: "text/plain" }));
      return Response.redirect(new URL("./?share=1", self.registration.scope).href, 303);
    })());
  }
});

self.addEventListener("message", e => {
  if (e.data && e.data.type === "get-share" && e.ports[0]) { e.ports[0].postMessage(pending); pending = []; }
});
