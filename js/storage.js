/* =========================================================
   storage.js — LocalStorage 저장 / 불러오기
   window.Game.Storage 에 등록.
   ========================================================= */
window.Game = window.Game || {};

window.Game.Storage = (function () {
  const KEY = "door_memory_save_v1";

  function save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      // 최소 유효성 검사
      if (!data || !data.currentScene || !data.stats) return null;
      return data;
    } catch (e) {
      return null;
    }
  }

  function clear() {
    try { localStorage.removeItem(KEY); } catch (e) {}
  }

  function has() {
    return !!load();
  }

  return { save: save, load: load, clear: clear, has: has };
})();
