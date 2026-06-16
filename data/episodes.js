/* =========================================================
   episodes.js — 에피소드 레지스트리 (조사형)
   investigation.js 가 조립한 GameData._schoolInv / _villageInv 를
   에피소드로 등록한다. (각 항목 = { meta, scenes, events, cases, endings })
   ※ 반드시 investigation.js 이후에 로드.
   ========================================================= */
window.GameData = window.GameData || {};

(function () {
  const GD = window.GameData;

  GD.episodes = {
    school: GD._schoolInv,
    village: GD._villageInv
  };
  GD.episodeOrder = ["school", "village"];
})();
