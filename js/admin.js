/* =========================================================
   admin.js — 관리자(디버그) 설정 패널
   상단 "관리자" 버튼으로 열고, 스탯/난이도/히든/이벤트/괴담/이동을 제어.
   window.Game.Admin 에 등록. (엔진 관리자 훅 + Settings 사용)
   ========================================================= */
window.Game = window.Game || {};

window.Game.Admin = (function () {
  let E, S, UI, panel, btn, open = false;

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function init() {
    E = window.Game.Engine; S = window.Game.Settings; UI = window.Game.UI;
    panel = document.getElementById("admin-panel");
    btn = document.getElementById("btn-admin");
    if (!panel || !btn) return;
    btn.addEventListener("click", toggle);
    panel.addEventListener("click", onClick);
    panel.addEventListener("change", onChange);
    panel.addEventListener("input", onInput);
  }

  function toggle() {
    open = !open;
    if (open) { render(); panel.classList.remove("hidden"); }
    else panel.classList.add("hidden");
  }
  function close() { open = false; panel.classList.add("hidden"); }

  function reRender() {
    const st = E.getState();
    if (st) UI.render(st);
  }

  function render() {
    const cfg = window.GameData.config;
    const st = E.getState() || {};
    const stats = st.stats || {};
    const s = S.all();

    const statRows = (cfg.statOrder || []).map(function (k) {
      return '<label class="adm-row"><span>' + esc(k) + '</span>' +
        '<input type="number" class="adm-stat" data-stat="' + esc(k) + '" value="' +
        (stats[k] || 0) + '" min="0" max="' + (cfg.statMax || 100) + '"></label>';
    }).join("");

    const evOpts = E.eventIds().map(function (id) {
      return '<option value="' + esc(id) + '">' + esc(id) + '</option>';
    }).join("");
    const scOpts = E.sceneIds().map(function (id) {
      return '<option value="' + esc(id) + '">' + esc(id) + '</option>';
    }).join("");

    const taleInfo = st.tales ? (st.tales.length + " / " + (cfg.taleGoal || "?")) : "-";

    // 관측도 / 방해
    const A = window.Game.Awareness;
    const aw = Math.round(st.awareness || 0);
    const awTier = (A && st.stats) ? A.label(st) : "";
    const mode = st.mode || "easy";
    const msgOpts = (E.awarenessMessages ? E.awarenessMessages() : []).map(function (m) {
      return '<option value="' + m.i + '">[' + esc(m.minTier) + '·' + esc(m.types) + '] ' + esc(m.text.slice(0, 22)) + '…</option>';
    }).join("");
    const chaseOpts = (E.awarenessChaseList ? E.awarenessChaseList() : []).map(function (c) {
      return '<option value="' + esc(c.id) + '">' + esc(c.id) + ' [' + esc(c.minTier) + '·' + esc(c.types) + ']</option>';
    }).join("");

    panel.innerHTML =
      '<div class="adm-head"><h2>관리자 설정</h2><button class="adm-x" data-act="close" type="button">✕</button></div>' +
      '<div class="adm-body">' +
        '<section><h3>스탯</h3>' + statRows +
          '<button class="adm-btn" data-act="applyStats" type="button">스탯 적용</button></section>' +

        '<section><h3>난이도 보정 <small>(음수 = 어려움)</small></h3>' +
          '<div class="adm-inline"><input type="range" class="adm-range" data-set="difficultyMod" min="-30" max="30" step="1" value="' + s.difficultyMod + '">' +
          '<span class="adm-val" id="adm-diff-val">' + s.difficultyMod + '</span></div></section>' +

        '<section><h3>히든 선택지</h3>' +
          '<label class="adm-check"><input type="checkbox" data-set="forceHidden"' + (s.forceHidden ? " checked" : "") + '> 항상 표시 (저이성 아니어도 노출)</label></section>' +

        '<section><h3>돌발 이벤트</h3>' +
          '<label class="adm-row"><span>최소 / 판</span><input type="number" class="adm-num" data-set="eventMin" value="' + (s.eventMin == null ? "" : s.eventMin) + '" placeholder="' + cfg.events.minPerGame + '" min="0" max="20"></label>' +
          '<label class="adm-row"><span>최대 / 판</span><input type="number" class="adm-num" data-set="eventMax" value="' + (s.eventMax == null ? "" : s.eventMax) + '" placeholder="' + cfg.events.maxPerGame + '" min="0" max="20"></label>' +
          '<div class="adm-inline"><select class="adm-sel" id="adm-ev"><option value="">(랜덤)</option>' + evOpts + '</select>' +
          '<button class="adm-btn" data-act="forceEvent" type="button">지금 발생</button></div></section>' +

        '<section><h3>관측도 / 방해 <small>(' + aw + '% · ' + esc(awTier) + ')</small></h3>' +
          '<div class="adm-inline"><input type="range" class="adm-range" data-set="awareness" min="0" max="100" step="1" value="' + aw + '">' +
          '<span class="adm-val" id="adm-aware-val">' + aw + '</span></div>' +
          '<div class="adm-inline"><span class="adm-q">난이도</span>' +
            '<button class="adm-btn' + (mode === "easy" ? " on" : "") + '" data-act="modeEasy" type="button">이지</button>' +
            '<button class="adm-btn' + (mode === "hard" ? " on" : "") + '" data-act="modeHard" type="button">하드</button></div>' +
          '<div class="adm-inline"><select class="adm-sel" id="adm-amsg"><option value="">(랜덤 환청)</option>' + msgOpts + '</select>' +
            '<button class="adm-btn" data-act="forceMsg" type="button">메시지</button></div>' +
          '<div class="adm-inline"><select class="adm-sel" id="adm-achase"><option value="">(랜덤 추격)</option>' + chaseOpts + '</select>' +
            '<button class="adm-btn" data-act="forceChase" type="button">추격 발생</button></div>' +
          '<div class="adm-inline"><span class="adm-q">연출</span>' +
            '<button class="adm-btn" data-act="fxLunge" type="button">돌진 스케어</button>' +
            '<button class="adm-btn" data-act="fxShake" type="button">화면 흔들림</button></div>' +
          '<label class="adm-check"><input type="checkbox" data-set="forceHidden"' + (s.forceHidden ? " checked" : "") + '> 환각/이상(히든) 선택지 항상 표시</label>' +
        '</section>' +

        '<section><h3>괴담 도감 <small>(' + taleInfo + ')</small></h3>' +
          '<div class="adm-inline"><button class="adm-btn" data-act="revealTales" type="button">전부 수집</button>' +
          '<button class="adm-btn" data-act="clearTales" type="button">초기화</button></div></section>' +

        '<section><h3>씬 이동 / 기타</h3>' +
          '<div class="adm-inline"><select class="adm-sel" id="adm-sc">' + scOpts + '</select>' +
          '<button class="adm-btn" data-act="goto" type="button">이동</button></div>' +
          '<div class="adm-inline"><button class="adm-btn" data-act="resetSettings" type="button">설정 초기화</button>' +
          '<button class="adm-btn" data-act="newGame" type="button">새 게임</button></div></section>' +
      '</div>';
  }

  function onClick(e) {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    switch (b.dataset.act) {
      case "close": close(); break;
      case "applyStats":
        panel.querySelectorAll(".adm-stat").forEach(function (inp) {
          E.setStat(inp.dataset.stat, parseInt(inp.value, 10) || 0);
        });
        break;
      case "forceEvent": {
        const id = (panel.querySelector("#adm-ev") || {}).value || undefined;
        E.forceEvent(id); close();
        break;
      }
      case "revealTales": E.revealAllTales(); render(); break;
      case "clearTales": E.clearTales(); render(); break;
      case "modeEasy": E.setMode("easy"); render(); break;
      case "modeHard": E.setMode("hard"); render(); break;
      case "forceMsg": {
        const v = (panel.querySelector("#adm-amsg") || {}).value;
        E.forceAwarenessMessage(v === "" ? undefined : (parseInt(v, 10) || 0));
        break;
      }
      case "forceChase": {
        const v = (panel.querySelector("#adm-achase") || {}).value || undefined;
        E.forceAwarenessChase(v); close();
        break;
      }
      case "fxLunge": close(); if (window.Game.FX) window.Game.FX.lunge(); break;
      case "fxShake": close(); if (window.Game.FX) window.Game.FX.shake(); break;
      case "goto": {
        const sid = (panel.querySelector("#adm-sc") || {}).value;
        if (sid) { E.gotoScene(sid); close(); }
        break;
      }
      case "resetSettings": S.reset(); reRender(); render(); break;
      case "newGame": E.start(); UI.hideOverlay(); close(); break;
    }
  }

  function onChange(e) {
    const t = e.target;
    if (!t.dataset || !t.dataset.set) return;
    if (t.dataset.set === "forceHidden") { S.set("forceHidden", t.checked); reRender(); }
    else if (t.dataset.set === "eventMin") { S.set("eventMin", t.value === "" ? null : (parseInt(t.value, 10) || 0)); }
    else if (t.dataset.set === "eventMax") { S.set("eventMax", t.value === "" ? null : (parseInt(t.value, 10) || 0)); }
  }

  function onInput(e) {
    const t = e.target;
    if (!t.dataset) return;
    if (t.dataset.set === "difficultyMod") {
      S.set("difficultyMod", parseInt(t.value, 10) || 0);
      const v = document.getElementById("adm-diff-val");
      if (v) v.textContent = t.value;
    } else if (t.dataset.set === "awareness") {
      E.setAwareness(parseInt(t.value, 10) || 0);
      const v = document.getElementById("adm-aware-val");
      if (v) v.textContent = t.value;
    }
  }

  document.addEventListener("DOMContentLoaded", init);
  return { init: init, render: render, toggle: toggle, close: close };
})();
