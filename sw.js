// Keeps the app opening offline. The build writes the file list and version (scripts/finalize.mjs). Google requests
// are never cached; the data itself lives in IndexedDB.
const VERSION = "0.10.57-mxsseswa";
const FILES = ["_next/static/AQ3_j4BX4erN2oDdqKJfj/_buildManifest.js","_next/static/AQ3_j4BX4erN2oDdqKJfj/_clientMiddlewareManifest.js","_next/static/AQ3_j4BX4erN2oDdqKJfj/_ssgManifest.js","_next/static/chunks/0cz1d0mv5g_q7.js","_next/static/chunks/103xjnibnc1pz.js","_next/static/chunks/1bu72p0qaf-9o.js","_next/static/chunks/1qy12u-vexjzp.css","_next/static/chunks/24wvt6mxthjd9.js","_next/static/chunks/3607ax5oow3l0.js","_next/static/chunks/3myaqatriw8mi.js","_next/static/chunks/turbopack-21tfvsy3ukhb2.js","engine/b3b9e1280216/_framework/System.Collections.Concurrent.wasm","engine/b3b9e1280216/_framework/System.Collections.wasm","engine/b3b9e1280216/_framework/System.IO.Compression.wasm","engine/b3b9e1280216/_framework/System.IO.Pipelines.wasm","engine/b3b9e1280216/_framework/System.Linq.wasm","engine/b3b9e1280216/_framework/System.Memory.wasm","engine/b3b9e1280216/_framework/System.Net.Http.wasm","engine/b3b9e1280216/_framework/System.Net.Primitives.wasm","engine/b3b9e1280216/_framework/System.Private.CoreLib.wasm","engine/b3b9e1280216/_framework/System.Private.Uri.wasm","engine/b3b9e1280216/_framework/System.Runtime.InteropServices.JavaScript.wasm","engine/b3b9e1280216/_framework/System.Security.Cryptography.wasm","engine/b3b9e1280216/_framework/System.Text.Encodings.Web.wasm","engine/b3b9e1280216/_framework/System.Text.Json.wasm","engine/b3b9e1280216/_framework/System.Text.RegularExpressions.wasm","engine/b3b9e1280216/_framework/TaskDo.Web.wasm","engine/b3b9e1280216/_framework/dotnet.js","engine/b3b9e1280216/_framework/dotnet.native.js","engine/b3b9e1280216/_framework/dotnet.native.wasm","engine/b3b9e1280216/_framework/dotnet.runtime.js","engine/b3b9e1280216/_framework/icudt_CJK.dat","engine/b3b9e1280216/_framework/icudt_EFIGS.dat","engine/b3b9e1280216/_framework/icudt_no_CJK.dat","engine/b3b9e1280216/engine.js","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/icon.svg","./","manifest.webmanifest"];
// Named after the scope, so copies of the app under other paths keep their own caches.
const PREFIX = `taskdo:${self.registration.scope}:`;
const CACHE = PREFIX + VERSION;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

const offline = () => caches.match("./", { cacheName: CACHE });

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  // The page is asked from the network first so an update is seen, and from the cache when the host fails.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then(
        async (response) => (response.ok ? response : ((await offline()) ?? response)),
        () => offline(),
      ),
    );
    return;
  }
  event.respondWith(
    caches.match(request, { cacheName: CACHE, ignoreSearch: true }).then(
      (cached) =>
        cached ??
        fetch(request).then((response) => {
          // Font subsets are fetched as needed and kept for offline use.
          if (response.ok && url.pathname.endsWith(".woff2")) {
            const copy = response.clone();
            event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy)));
          }
          return response;
        }),
    ),
  );
});
