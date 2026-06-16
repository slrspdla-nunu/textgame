/* =========================================================
   awareness.js — 관측도(노출도) 시스템
   - 조사가 깊어질수록 상승. 괴담의 주체가 플레이어를 인식하는 정도.
   - 단계(tier)에 따라 환청·환각·가짜 단서·추격 등 방해가 강해진다.
   - sanity.js 와 같은 패턴(상태값 → 단계). window.Game.Awareness 에 등록.
   ========================================================= */
window.Game = window.Game || {};

window.Game.Awareness = (function () {
  const cfg = window.GameData.config;

  function tiers() { return cfg.awarenessTiers || []; }

  // 현재 관측도 → 단계(오름차순 min 중 a 이상인 가장 높은 단계)
  function tier(state) {
    const a = (state && state.awareness) || 0;
    const list = tiers();
    let cur = list[0] || { key: "calm", label: "잠잠", min: 0 };
    for (let i = 0; i < list.length; i++) {
      if (a >= list[i].min) cur = list[i];
    }
    return cur;
  }

  function value(state) { return Math.round((state && state.awareness) || 0); }
  function label(state) { return tier(state).label; }
  function key(state) { return tier(state).key; }

  // 환각/이상(히든) 선택지 노출 임계 — 관측도 50(주시) 이상이면 드러난다.
  function reveals(state) { return value(state) >= 50; }

  // 난이도 가중치 — hard 모드에서 관측도 상승·방해가 강해진다.
  function riseMult(state) { return (state && state.mode === "hard") ? 1.6 : 1; }

  return { tier: tier, value: value, label: label, key: key, reveals: reveals, riseMult: riseMult };
})();
