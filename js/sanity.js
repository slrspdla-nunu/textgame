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

  // 씬 서술: 단계형(stages) > 이성 변형(textVariants) > 기본 text. (+ appendIf: 조건부 덧붙임)
  function sceneText(state, scene) {
    let base;
    // 단계형 서술 — 숨은 수치(예: 최종 대면의 상대 '의지')에 따라 지문 자체가 바뀐다.
    // (숫자 UI 대신, 상황 변화를 묘사로 보여 주기 위함) stages는 atLeast 내림차순.
    if (scene.stages && scene.stages.length) {
      const key = scene.stageMeter || "resolve";
      const v = (state.meters && state.meters[key] != null)
        ? state.meters[key] : (scene.stageMax != null ? scene.stageMax : 100);
      base = scene.stages[scene.stages.length - 1].text;
      for (let i = 0; i < scene.stages.length; i++) {
        if (v >= scene.stages[i].atLeast) { base = scene.stages[i].text; break; }
      }
    } else {
      const t = tier(state);
      base = (scene.textVariants && scene.textVariants[t]) ? scene.textVariants[t] : scene.text;
    }
    // appendIf — 조건(플래그 등) 충족 시 본문 뒤에 한 줄씩 덧붙인다(예: 마을 음식을 먹은 대가 회수).
    if (scene.appendIf && scene.appendIf.length) {
      const S = window.Game && window.Game.State;
      scene.appendIf.forEach(function (a) {
        if (a && a.text && (!a.requires || (S && S.checkConditions(state, a.requires)))) {
          base += "\n" + a.text;
        }
      });
    }
    return base;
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
