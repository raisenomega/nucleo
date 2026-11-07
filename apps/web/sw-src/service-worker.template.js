// NÚCLEO PWA service worker — stale-while-revalidate SOLO para assets estáticos.
// HTML, navegación y llamadas a Supabase van SIEMPRE a la red (nunca se sirve data vieja).
// El id de build (constante CACHE) lo inyecta scripts/inject-sw-version.mjs en cada build → SW byte-distinto
// por deploy → el browser detecta la actualización SIEMPRE → activate purga caches viejos (mata assets stale).
const CACHE = "nucleo-static-__BUILD_ID__";
const ASSET_RE = /\.(?:js|css|woff2?|png|svg|ico|webp|jpg|jpeg)$/;

self.addEventListener("install", () => {
  self.skipWaiting(); // el SW nuevo activa de inmediato, sin esperar a que cierren pestañas
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()), // toma control de las pestañas abiertas ya mismo
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || !ASSET_RE.test(url.pathname)) {
    return; // deja pasar a la red (HTML, API, cross-origin)
  }
  // stale-while-revalidate: responde del cache si hay, pero revalida contra la red en background.
  event.respondWith(
    caches.open(CACHE).then((cache) =>
      cache.match(request).then((hit) => {
        const network = fetch(request).then((res) => {
          if (res.ok) cache.put(request, res.clone());
          return res;
        });
        return hit || network;
      }),
    ),
  );
});

// --- GPS Background Sync (Chrome/Android): descarga el buffer offline aunque la app esté cerrada. ---
// La página deja en "auth" un espejo mínimo de la sesión {access_token, expires_at, user_id} (nunca el refresh_token)
// y en "cfg" el endpoint público {url, key}. El SW no se fía: solo usa un token con >60 s de vida y NUNCA refresca.
// Vencido, de forma vieja o rechazado (401) → no envía, conserva los puntos (los vacía la página) y borra la copia.
const GPS_DB = "nucleo_gps", GPS_STORE = "gps_offline_buffer", GPS_TOKEN_MARGIN_MS = 60000;
function gpsIdb(key, mode, action) {
  return new Promise((resolve) => {
    const o = indexedDB.open(GPS_DB, 1);
    o.onupgradeneeded = () => { try { o.result.createObjectStore(GPS_STORE); } catch (_) { /* existe */ } };
    o.onerror = () => resolve(null);
    o.onsuccess = () => {
      try {
        const req = action(o.result.transaction(GPS_STORE, mode).objectStore(GPS_STORE), key);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) { resolve(null); }
    };
  });
}
async function flushGpsBuffer() {
  const pts = await gpsIdb("all", "readonly", (s, k) => s.get(k));
  const auth = await gpsIdb("auth", "readonly", (s, k) => s.get(k));
  if (!pts || !pts.length || !auth) return;
  const cfg = await gpsIdb("cfg", "readonly", (s, k) => s.get(k));
  const dropAuth = () => gpsIdb("auth", "readwrite", (s, k) => s.delete(k));
  if (!cfg || !auth.access_token || !(auth.expires_at * 1000 > Date.now() + GPS_TOKEN_MARGIN_MS)) return dropAuth();
  const res = await fetch(`${cfg.url}/rest/v1/rpc/batch_insert_gps_logs`, {
    method: "POST",
    headers: { apikey: cfg.key, Authorization: `Bearer ${auth.access_token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_logs: pts }),
  });
  if (res.ok) await gpsIdb("all", "readwrite", (s, k) => s.delete(k));
  else if (res.status === 401) await dropAuth(); // token rechazado: no reintenta; la cola queda para la página
  else throw new Error("gps sync retry"); // red/5xx: el browser reintenta luego
}
self.addEventListener("sync", (event) => {
  if (event.tag === "gps-sync") event.waitUntil(flushGpsBuffer());
});

// Click en una push de notificación → enfoca una pestaña abierta o abre la URL del recurso.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/notifications";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) if ("focus" in c) return c.focus().then(() => c.navigate && c.navigate(url));
      return self.clients.openWindow(url);
    }),
  );
});
