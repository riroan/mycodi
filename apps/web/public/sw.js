// 서비스 워커
// - 설치할 때 주요 화면을 미리 받아 두어, 한 번도 안 연 탭도 오프라인에서 열린다.
// - /_next/static 은 파일 이름에 해시가 있어 바뀌지 않으므로 캐시 우선.
// - 화면(HTML·RSC)은 네트워크 우선, 실패하면 캐시. API는 캐시하지 않는다.
// 빌드 버전(?v=)마다 캐시를 따로 두고, 새 버전이 켜지면 예전 캐시는 지운다 (오프라인에서 옛 화면이 남지 않게)
const CACHE = "mycodi-" + (new URL(self.location.href).searchParams.get("v") || "v7");
const ROUTES = ["/today", "/closet", "/looks", "/plan", "/trip", "/care", "/care/skin", "/care/hair", "/care/workout", "/care/body", "/care/sleep", "/care/routine", "/shop", "/history", "/report", "/me"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    (async () => {
      const c = await caches.open(CACHE);
      const assets = new Set();
      await Promise.allSettled(
        ROUTES.map(async (r) => {
          const res = await fetch(r);
          if (!res.ok) return;
          await c.put(r, res.clone());
          // 화면이 쓰는 JS·CSS도 함께 받아 두어야 오프라인에서 화면이 살아난다.
          const html = await res.text();
          for (const m of html.matchAll(/\/_next\/static\/[^"'\s)\\]+?\.(?:js|css)/g)) assets.add(m[0]);
        }),
      );
      await Promise.allSettled([...assets].map((a) => c.add(a)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icon")) {
    e.respondWith(
      caches.match(e.request).then(
        (hit) =>
          hit ||
          fetch(e.request).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(e.request, copy));
            }
            return res;
          }),
      ),
    );
    return;
  }

  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match(url.pathname) || caches.match("/today"))),
  );
});
