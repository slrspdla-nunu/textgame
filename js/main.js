/* =========================================================
   main.js — 부트스트랩
   - 데이터 검증 → UI 초기화 → 시작 화면 → 상단 버튼 바인딩
   ========================================================= */
(function () {
  const G = window.Game;
  const cfg = window.GameData && window.GameData.config;

  // ---- 데이터 무결성 간단 검증 ----
  function validate() {
    if (!window.GameData || !cfg) return "config 데이터가 없습니다.";
    if (!window.GameData.scenes || !window.GameData.scenes[cfg.startScene])
      return "시작 씬(" + (cfg && cfg.startScene) + ")을 찾을 수 없습니다.";
    if (!window.GameData.endings || !window.GameData.endings.length)
      return "엔딩 데이터가 없습니다.";
    return null;
  }

  const Engine = G.Engine;
  const UI = G.UI;
  const Storage = G.Storage;

  document.addEventListener("DOMContentLoaded", function () {
    const err = validate();
    if (err) {
      document.getElementById("story").innerHTML =
        '<p style="color:#c0556a">데이터 오류: ' + err + '</p>';
      return;
    }

    UI.init(Engine);
    bindTopbar();
    bindOverlay();
    showStartScreen();
  });

  /* ---------- 난이도(이지/하드) — 플레이별 선택, 관측도 방해 강도 결정 ---------- */
  let chosenMode = "easy";
  function applyMode() { GameData.config.startMode = chosenMode; }

  /* ---------- 시작 화면 (에피소드 선택) ---------- */
  function showStartScreen() {
    const Episodes = G.Episodes;
    const eps = Episodes ? Episodes.list() : [];
    const hasSave = Storage.has();
    applyMode();

    const cards = eps.map(function (m, i) {
      return '<button class="ep-card" data-episode="' + m.id + '">' +
               '<span class="ep-no">EP.' + (i + 1) + '</span>' +
               '<span class="ep-title">' + m.title + '</span>' +
               '<span class="ep-sub">' + (m.subtitle || "") + '</span>' +
             '</button>';
    }).join("");

    const modeRow =
      '<div class="mode-select">' +
        '<span class="mode-q">난이도</span>' +
        '<button class="mode-btn' + (chosenMode === "easy" ? " on" : "") + '" data-mode="easy">이지 <small>차분한 조사</small></button>' +
        '<button class="mode-btn' + (chosenMode === "hard" ? " on" : "") + '" data-mode="hard">하드 <small>거센 방해·추격</small></button>' +
      '</div>';

    const cont = hasSave
      ? '<div class="actions"><button class="btn-primary" data-start="load">이어하기</button></div>'
      : "";

    UI.showOverlay(
      '<div class="overlay-card">' +
        '<h1>괴담 조사관</h1>' +
        '<p class="sub">하룻밤의 조사 — 에피소드를 골라 사건의 근원을 추적하라</p>' +
        modeRow +
        '<div class="ep-list">' + cards + '</div>' +
        cont +
      '</div>'
    );
  }

  /* ---------- 프롤로그 화면 (에피소드 선택 → 게임 진입 사이) ----------
     괴담 조사관이 어쩌다 이곳에 왔는지·무엇을 하는지 서사로 들려준다. */
  function showPrologue() {
    const ep = G.Episodes ? G.Episodes.current() : null;
    if (!ep) { Engine.start(); UI.hideOverlay(); return; }
    const m = ep.meta;
    const startSc = ep.scenes[m.startScene] || ep.scenes[m.hubScene];
    const img = startSc && startSc.image;
    const body = String(m.prologue || m.intro || "").split("\n").map(function (line) {
      return line.trim() ? "<p>" + line + "</p>" : "";
    }).join("");
    UI.showOverlay(
      '<div class="overlay-card prologue-card">' +
        (img ? '<div class="prologue-img" style="background-image:url(\'' + img + '\')"></div>' : "") +
        '<p class="prologue-ep">' + (m.subtitle || "") + '</p>' +
        '<h1>' + m.title + '</h1>' +
        '<div class="body prologue-body">' + body + '</div>' +
        '<div class="actions">' +
          '<button class="btn" data-back="1">‹ 뒤로</button>' +
          '<button class="btn-primary" data-begin="1">조사를 시작한다 ▸</button>' +
        '</div>' +
      '</div>'
    );
  }

  /* ---------- 오버레이 버튼 (시작/엔딩 공용) ---------- */
  function bindOverlay() {
    document.getElementById("overlay").addEventListener("click", function (e) {
      const epBtn = e.target.closest("[data-episode]");
      const nextEpBtn = e.target.closest("[data-next-episode]");
      const beginBtn = e.target.closest("[data-begin]");
      const backBtn = e.target.closest("[data-back]");
      const modeBtn = e.target.closest("[data-mode]");
      const startBtn = e.target.closest("[data-start]");
      const restart = e.target.closest("[data-restart]");

      // 난이도 선택(시작 화면)
      if (modeBtn) {
        chosenMode = modeBtn.dataset.mode === "hard" ? "hard" : "easy";
        applyMode();
        showStartScreen();
        return;
      }

      // 에피소드 선택(시작 화면) → 프롤로그 화면으로
      if (epBtn) {
        if (G.Episodes) G.Episodes.setActive(epBtn.dataset.episode);
        showPrologue();
        return;
      }
      // 엔딩 → 다음 에피소드 선택 → 프롤로그 화면으로
      if (nextEpBtn) {
        if (G.Episodes) G.Episodes.setActive(nextEpBtn.dataset.nextEpisode);
        showPrologue();
        return;
      }
      // 프롤로그 → 실제 게임 시작
      if (beginBtn) {
        applyMode();
        Engine.start();
        UI.hideOverlay();
        return;
      }
      // 프롤로그 → 에피소드 선택 화면으로 되돌아가기
      if (backBtn) {
        showStartScreen();
        return;
      }
      if (startBtn) {
        if (startBtn.dataset.start === "load") {
          Engine.start(Storage.load());
        } else {
          Engine.start();
        }
        UI.hideOverlay();
      } else if (restart) {
        Engine.start();           // 현재 에피소드 처음부터
        UI.hideOverlay();
      }
    });
  }

  /* ---------- 상단 저장/불러오기/새 게임 ---------- */
  function bindTopbar() {
    const btnSave = document.getElementById("btn-save");
    const btnLoad = document.getElementById("btn-load");
    const btnNew = document.getElementById("btn-new");

    btnSave.addEventListener("click", function () {
      const st = Engine.getState();
      if (!st) return;
      flash(btnSave, Storage.save(st) ? "저장됨" : "실패", "저장");
    });

    btnLoad.addEventListener("click", function () {
      const s = Storage.load();
      if (s) {
        Engine.start(s);
        UI.hideOverlay();
      } else {
        flash(btnLoad, "저장 없음", "불러오기");
      }
    });

    btnNew.addEventListener("click", function () {
      if (window.confirm("새 게임을 시작할까요? 현재 진행은 사라집니다.")) {
        showStartScreen();   // 에피소드 선택 화면으로
      }
    });
  }

  // 버튼 라벨을 잠시 바꿔 피드백
  function flash(btn, msg, restore) {
    btn.textContent = msg;
    setTimeout(function () { btn.textContent = restore; }, 1100);
  }
})();
