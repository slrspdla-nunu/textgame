/* =========================================================
   settings.js — 런타임(관리자) 설정
   게임 밸런스/디버그 토글. 세이브와 분리된 별도 localStorage 키에 영속.
   window.Game.Settings 에 등록.
   ========================================================= */
window.Game = window.Game || {};

window.Game.Settings = (function () {
  const KEY = "ghost_admin_settings_v1";

  const defaults = {
    difficultyMod: 0,     // 모든 판정 목표에 가산(음수=어려움)
    forceHidden: false,   // 히든(저이성) 선택지를 항상 노출
    eventMin: null,       // null 이면 config.events.minPerGame 사용
    eventMax: null        // null 이면 config.events.maxPerGame 사용
  };

  let data = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return Object.assign({}, defaults);
      return Object.assign({}, defaults, JSON.parse(raw));
    } catch (e) {
      return Object.assign({}, defaults);
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }

  function get(k) { return data[k]; }
  function set(k, v) { data[k] = v; save(); }
  function all() { return Object.assign({}, data); }
  function reset() { data = Object.assign({}, defaults); save(); }

  return { get: get, set: set, all: all, reset: reset, defaults: defaults };
})();
