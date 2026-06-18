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

  /* ---------- 커스텀 캐릭터 — null=기본 조사관, 아니면 {stats, inventory} ---------- */
  let chosenChar = null;
  let draftStats = null, draftItems = null;   // 캐릭터 생성 중 작업본
  function statSum(s) { return cfg.statOrder.reduce(function (a, k) { return a + (s[k] || 0); }, 0); }
  function openCharCreate() {
    const cc = cfg.charCreate;
    if (chosenChar) { draftStats = Object.assign({}, chosenChar.stats); draftItems = chosenChar.inventory.slice(); }
    // 기본 로드아웃 = 풀 앞 6종(기본 캐릭터 장비)에서 시작 → 거기서 교체.
    else { draftStats = Object.assign({}, cfg.initialStats); draftItems = cc.itemPool.slice(0, cc.maxItems); }
    showCharCreate();
  }

  /* ---------- 캐릭터 생성 화면 (포인트 배분 + 장비 선택) ---------- */
  function showCharCreate() {
    const cc = cfg.charCreate;
    const items = window.GameData.items || {};
    const remaining = cc.statBudget - statSum(draftStats);
    const statRows = cfg.statOrder.map(function (k) {
      const v = draftStats[k] || 0;
      const canDec = v > cc.statMin, canInc = v < cc.statMax && remaining > 0;
      return '<div class="cc-stat">' +
        '<div class="cc-stat-head"><span class="cc-stat-name">' + k + '</span>' +
          '<span class="cc-stat-desc">' + (cfg.statDesc[k] || "") + '</span></div>' +
        '<div class="cc-stepper">' +
          '<button class="cc-step" data-stat-dec="' + k + '"' + (canDec ? "" : " disabled") + '>−</button>' +
          '<input class="cc-stat-val" type="number" inputmode="numeric" data-stat-input="' + k + '" value="' + v + '" min="' + cc.statMin + '" max="' + cc.statMax + '" />' +
          '<button class="cc-step" data-stat-inc="' + k + '"' + (canInc ? "" : " disabled") + '>+</button>' +
        '</div></div>';
    }).join("");
    const full = draftItems.length >= cc.maxItems;
    const itemToggles = cc.itemPool.map(function (id) {
      const it = items[id] || {}; const on = draftItems.indexOf(id) >= 0;
      const edge = it.edge ? '<span class="cc-edge">' + it.edge.stat + ' +' + it.edge.bonus + '</span>' : "";
      const lock = (!on && full);   // 상한 도달 → 미선택 항목 비활성
      return '<button class="cc-item' + (on ? " on" : "") + '" data-item-toggle="' + id + '"' + (lock ? " disabled" : "") + '>' +
        '<span class="cc-item-name">' + (on ? "✓ " : "") + (it.name || id) + edge + '</span>' +
        '<span class="cc-item-desc">' + (it.desc || "") + '</span></button>';
    }).join("");
    const canStart = remaining === 0;
    const html =
      '<div class="overlay-card char-create">' +
        '<h1>캐릭터 만들기</h1>' +
        '<p class="sub">스탯을 배분하고(남은 점수 0까지), 챙길 장비를 고르세요.</p>' +
        '<div class="cc-section">' +
          '<div class="cc-section-title">스탯 <span class="cc-remain' + (canStart ? " done" : "") + '">남은 점수 ' + remaining + '</span></div>' +
          statRows +
        '</div>' +
        '<div class="cc-section">' +
          '<div class="cc-section-title">시작 장비 <small>(' + draftItems.length + ' / ' + cc.maxItems + ')</small></div>' +
          '<div class="cc-items">' + itemToggles + '</div>' +
        '</div>' +
        '<div class="actions">' +
          '<button class="btn" data-char-back="1">‹ 뒤로</button>' +
          '<button class="btn-primary" data-char-done="1"' + (canStart ? "" : " disabled") + '>이 캐릭터로 ✓</button>' +
        '</div>' +
      '</div>';
    // 모바일: 스탯/장비 토글마다 재렌더되며 스크롤이 맨 위로 튀는 것 방지 — 직전 스크롤 위치 보존
    // (스크롤 컨테이너가 카드 안쪽일 수도, 오버레이 바깥일 수도 있어 둘 다 측정·복원)
    const prevCard = document.querySelector(".overlay-card.char-create");
    const ovEl = document.getElementById("overlay");
    const keep = Math.max(prevCard ? prevCard.scrollTop : 0, ovEl ? ovEl.scrollTop : 0);
    UI.showOverlay(html);
    if (keep) {
      const newCard = document.querySelector(".overlay-card.char-create");
      if (newCard) newCard.scrollTop = keep;
      if (ovEl) ovEl.scrollTop = keep;
    }
  }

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

    const charRow =
      '<div class="mode-select char-row">' +
        '<span class="mode-q">캐릭터</span>' +
        '<button class="mode-btn' + (chosenChar ? "" : " on") + '" data-char-default="1">기본 조사관 <small>세계관 주인공</small></button>' +
        '<button class="mode-btn' + (chosenChar ? " on" : "") + '" data-char-open="1">' +
          (chosenChar ? '내 캐릭터 ✓ <small>수정</small>' : '직접 만들기 <small>스탯·장비</small>') +
        '</button>' +
      '</div>';

    const cont = hasSave
      ? '<div class="actions"><button class="btn-primary" data-start="load">이어하기</button></div>'
      : "";

    UI.showOverlay(
      '<div class="overlay-card">' +
        '<h1>괴담 조사관</h1>' +
        '<p class="sub">하룻밤의 조사 — 에피소드를 골라 사건의 근원을 추적하라</p>' +
        modeRow +
        charRow +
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
    // 스탯 직접 입력(숫자 클릭→타이핑) — 포커스 아웃/Enter 시 적용. 범위·예산 내로 클램프.
    document.getElementById("overlay").addEventListener("change", function (e) {
      const inp = e.target.closest("[data-stat-input]");
      if (!inp || !draftStats) return;
      const cc = cfg.charCreate;
      const k = inp.dataset.statInput;
      const remaining = cc.statBudget - statSum(draftStats);   // 변경 전 남은 점수
      let v = parseInt(inp.value, 10);
      if (isNaN(v)) v = draftStats[k];
      v = Math.max(cc.statMin, Math.min(cc.statMax, v));
      v = Math.min(v, draftStats[k] + Math.max(0, remaining));  // 예산 초과 방지(최대 증가 = 남은 점수)
      draftStats[k] = v;
      showCharCreate();
    });
    document.getElementById("overlay").addEventListener("click", function (e) {
      const epBtn = e.target.closest("[data-episode]");
      const nextEpBtn = e.target.closest("[data-next-episode]");
      const beginBtn = e.target.closest("[data-begin]");
      const backBtn = e.target.closest("[data-back]");
      const modeBtn = e.target.closest("[data-mode]");
      const startBtn = e.target.closest("[data-start]");
      const restart = e.target.closest("[data-restart]");

      // ----- 커스텀 캐릭터 -----
      if (e.target.closest("[data-char-open]")) { openCharCreate(); return; }
      if (e.target.closest("[data-char-default]")) { chosenChar = null; showStartScreen(); return; }
      const statInc = e.target.closest("[data-stat-inc]");
      if (statInc) { const k = statInc.dataset.statInc; if (draftStats[k] < cfg.charCreate.statMax && (cfg.charCreate.statBudget - statSum(draftStats)) > 0) draftStats[k]++; showCharCreate(); return; }
      const statDec = e.target.closest("[data-stat-dec]");
      if (statDec) { const k = statDec.dataset.statDec; if (draftStats[k] > cfg.charCreate.statMin) draftStats[k]--; showCharCreate(); return; }
      const itemTog = e.target.closest("[data-item-toggle]");
      if (itemTog) {
        const id = itemTog.dataset.itemToggle; const i = draftItems.indexOf(id);
        if (i >= 0) draftItems.splice(i, 1);
        else if (draftItems.length < cfg.charCreate.maxItems) draftItems.push(id);   // 상한 내에서만 추가
        showCharCreate(); return;
      }
      if (e.target.closest("[data-char-done]")) {
        if (cfg.charCreate.statBudget - statSum(draftStats) !== 0) return;   // 남은 점수 0일 때만
        chosenChar = { stats: Object.assign({}, draftStats), inventory: draftItems.slice() };
        showStartScreen(); return;
      }
      if (e.target.closest("[data-char-back]")) { showStartScreen(); return; }

      // 난이도 선택(시작 화면)
      if (modeBtn) {
        chosenMode = modeBtn.dataset.mode === "hard" ? "hard" : "easy";
        applyMode();
        showStartScreen();
        // 하드를 고른 순간 — 추격 느낌의 화면효과를 짧게 터뜨린다(이지는 없음).
        if (chosenMode === "hard" && G.FX && G.FX.hardScare) G.FX.hardScare();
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
      // 프롤로그 → 실제 게임 시작 (커스텀 캐릭터 있으면 적용)
      if (beginBtn) {
        applyMode();
        Engine.start(null, chosenChar);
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
          Engine.start(null, chosenChar);
        }
        UI.hideOverlay();
      } else if (restart) {
        Engine.start(null, chosenChar);   // 현재 에피소드 처음부터(커스텀 캐릭터 유지)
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
