/* =========================================================
   dice.js — d100 주사위 + 성공/대성공/펌블 판정
   window.Game.Dice 에 등록.
   판정: roll(1~100) <= (스탯 + 난이도보정) 이면 성공.
   ========================================================= */
window.Game = window.Game || {};

window.Game.Dice = (function () {
  const cfg = window.GameData.config;

  function d100() {
    return Math.floor(Math.random() * 100) + 1;
  }

  // roll/target 으로 결과 등급 판정
  function grade(roll, target) {
    const d = cfg.dice;
    if (roll <= d.critMax) return { success: true, crit: true, fumble: false };
    if (roll >= d.fumbleMin) return { success: false, crit: false, fumble: true };
    return { success: roll <= target, crit: false, fumble: false };
  }

  // 소지 장비 보정: 인벤 중 edge.stat === 판정 스탯인 것들의 bonus 합(스탯별 상한 클램프)
  function gearEdge(state, stat) {
    const items = window.GameData.items || {};
    const inv = (state && state.inventory) || [];
    let sum = 0;
    for (let i = 0; i < inv.length; i++) {
      const it = items[inv[i]];
      if (it && it.edge && it.edge.stat === stat) sum += (it.edge.bonus || 0);
    }
    const cap = (cfg.charCreate && cfg.charCreate.gearStatCap != null) ? cfg.charCreate.gearStatCap : 15;
    return Math.max(0, Math.min(cap, sum));
  }

  // check: { stat, difficulty } → 굴림 결과 객체
  function resolve(state, check) {
    const base = state.stats[check.stat] || 0;
    const gear = gearEdge(state, check.stat);   // 소지 장비 보정
    const target = Math.max(1, Math.min(99, base + (check.difficulty || 0) + gear));
    const roll = d100();
    const g = grade(roll, target);
    return {
      stat: check.stat,
      roll: roll,
      target: target,
      gearBonus: gear,
      success: g.success,
      crit: g.crit,
      fumble: g.fumble
    };
  }

  function label(res) {
    if (res.crit) return "대성공";
    if (res.fumble) return "대실패";
    return res.success ? "성공" : "실패";
  }

  return { d100: d100, resolve: resolve, grade: grade, label: label };
})();
