/* =========================================================
   sw.js — PWA 서비스 워커
   전략: 네트워크 우선(online이면 항상 최신 → 스크립트/데이터 버전 불일치 방지),
         실패(오프라인) 시 캐시 폴백. 새 배포 때 CACHE 버전을 올리면 옛 캐시 정리.
   GitHub Pages 하위경로(/textgame/)에서도 동작하도록 모든 경로는 상대 경로.
   ========================================================= */
var CACHE = "door-mem-v1";

// 오프라인 보장을 위해 미리 담아 둘 앱 셸(핵심). 이미지는 방문 시 런타임 캐시.
var CORE = [
  "./", "index.html", "manifest.webmanifest", "css/style.css",
  "assets/icons/icon-192.png", "assets/icons/icon-512.png",
  "assets/icons/icon-512-maskable.png", "assets/icons/apple-touch-icon.png",
  // 데이터
  "data/config.js", "data/awareness_events.js", "data/items.js",
  "data/case_school_music.js", "data/case_school_toilet.js", "data/case_school_broadcast.js",
  "data/case_school_mirror.js", "data/case_school_rooftop.js", "data/case_school_library.js",
  "data/case_school_science.js", "data/case_village_well.js", "data/case_village_shrine.js",
  "data/case_village_house.js", "data/case_village_fog.js", "data/case_village_mountain.js",
  "data/investigation.js", "data/episodes.js",
  // 엔진/UI
  "js/settings.js", "js/episodes.js", "js/state.js", "js/dice.js", "js/sanity.js",
  "js/awareness.js", "js/engine.js", "js/storage.js", "js/fx.js", "js/ui.js",
  "js/admin.js", "js/main.js"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      // 핵심 셸은 반드시(addAll), 실패하면 설치 실패하지 않게 개별 add로 관대하게.
      return Promise.all(CORE.map(function (u) {
        return c.add(u).catch(function () { /* 일부 404여도 설치 진행 */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE) return caches.delete(k);   // 옛 버전 정리
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;                 // 비GET은 그대로
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;  // 외부 출처는 개입 안 함

  e.respondWith(
    fetch(req).then(function (res) {
      // 성공 시 캐시 갱신(다음 오프라인 대비)
      if (res && res.status === 200 && res.type === "basic") {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      // 오프라인 → 캐시. 페이지 내비게이션은 index.html로 폴백.
      return caches.match(req).then(function (hit) {
        return hit || (req.mode === "navigate" ? caches.match("index.html") : undefined);
      });
    })
  );
});
