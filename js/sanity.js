/* =========================================================
   sanity.js — 이성(정신력) 시스템  ★ 핵심 기믹
   - 현재 이성으로 단계(tier)를 계산
   - 단계에 따라 서술 변형 / 환각 선택지 노출 / 위치명 왜곡 결정
   window.Game.Sanity 에 등록.
   ========================================================= */
window.Game = window.Game || {};

window.Game.Sanity = (function () {
  const cfg = window.GameData.config;

  // 현재 이성 → 단계 key ("stable"|"unstable"|"confused"|"broken")
  function tier(state) {
    const s = state.stats["이성"] || 0;
    for (const t of cfg.sanityTiers) {
      if (s >= t.min) return t.key;
    }
    return cfg.sanityTiers[cfg.sanityTiers.length - 1].key;
  }

  // 씬 서술: 단계별 변형이 있으면 그것을, 없으면 기본 text
  function sceneText(state, scene) {
    const t = tier(state);
    if (scene.textVariants && scene.textVariants[t]) return scene.textVariants[t];
    return scene.text;
  }

  // 위치명: '붕괴' 단계에서 왜곡된 이름이 정의돼 있으면 그것을 표시
  function locationLabel(state, scene) {
    if (tier(state) === "broken" && scene.locationBroken) return scene.locationBroken;
    return scene.location;
  }

  // 환각(가짜) 선택지를 노출할지 — 혼란/붕괴 단계에서만
  function showHallucinations(state) {
    const t = tier(state);
    return t === "confused" || t === "broken";
  }

  return {
    tier: tier,
    sceneText: sceneText,
    locationLabel: locationLabel,
    showHallucinations: showHallucinations
  };
})();
