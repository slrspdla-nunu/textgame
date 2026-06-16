/* =========================================================
   episodes.js (매니저) — 활성 에피소드 전환
   활성 에피소드의 scenes/events/endings 를 라이브 슬롯으로 복사하고,
   config 의 에피소드별 필드(title/startScene/taleGoal/events 등)를 갱신.
   ※ config 객체는 '교체'하지 않고 '필드 변경'만 한다(다른 모듈이 참조 보관).
   window.Game.Episodes 에 등록.
   ========================================================= */
window.Game = window.Game || {};

window.Game.Episodes = (function () {
  const GD = window.GameData;

  function get(id) { return GD.episodes[id] || null; }

  function setActive(id) {
    const ep = get(id);
    if (!ep) return false;

    // 라이브 슬롯 교체(엔진은 GameData.scenes/events/endings 를 런타임에 읽음)
    GD.scenes = ep.scenes;
    GD.events = ep.events;
    GD.endings = ep.endings;
    GD.cases = ep.cases || {};            // 조사형: 사건 레지스트리
    GD.activeMode = ep.meta.mode || "collection";

    // config 필드 갱신(객체 교체 금지 — 필드만 변경)
    const m = ep.meta, cfg = GD.config;
    cfg.title = m.title;
    cfg.subtitle = m.subtitle;
    cfg.intro = m.intro;
    cfg.startScene = m.startScene;
    cfg.hubScene = m.hubScene;
    cfg.taleGoal = m.taleGoal;
    cfg.initialInventory = m.startItems ? m.startItems.slice() : [];   // 시작 기본 장비
    cfg.events = { minPerGame: m.events.minPerGame, maxPerGame: m.events.maxPerGame };

    GD.activeCore = m.core || null;       // 중심 사건(근원) 정보 — 보관소/최종 추리에서 사용
    GD.activeEpisode = id;
    return true;
  }

  function current() { return get(GD.activeEpisode); }
  function next() {
    const c = current();
    return (c && c.meta.next) ? get(c.meta.next) : null;
  }
  function list() {
    return GD.episodeOrder.map(function (id) { return GD.episodes[id].meta; });
  }

  // 부트: 기본 에피소드(첫 번째) 즉시 활성화 → main.validate 전에 슬롯/콘피그 준비
  setActive(GD.episodeOrder[0]);

  return { setActive: setActive, current: current, next: next, list: list };
})();
