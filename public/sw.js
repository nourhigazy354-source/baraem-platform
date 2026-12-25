/* منصة براعم إتقان — service worker بسيط وآمن:
   شبكة أولاً دائماً، ولا يُخزَّن إلا ملفات ثابتة (أيقونات/شعار/أصول البناء).
   لا تُخزَّن طلبات Supabase ولا تسجيل الدخول ولا النتائج ولا صفحات الطلاب. */
const CACHE = "baraem-static-v1";
self.addEventListener("install", () => { self.skipWaiting(); });
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // أي طلب خارج موقعنا (Supabase/Google...) يمرّ كما هو دون تدخل أو تخزين
  if (url.origin !== self.location.origin) return;
  const isStatic =
    url.pathname.startsWith("/_next/static/") ||
    /\.(png|jpg|jpeg|svg|ico|webmanifest)$/.test(url.pathname);
  if (!isStatic) return; // الصفحات والدخول والنتائج: شبكة مباشرة، بلا تخزين
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
