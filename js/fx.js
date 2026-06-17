/* =========================================================
   fx.js — 호러/스릴러 분위기 & 긴장 효과 (표현 계층 전용)
   - 타자기 효과 / 화면 흔들림 / 피해 플래시 / 심장박동 비네트
   엔진/데이터와 무관. window.Game.FX 에 등록.
   ========================================================= */
window.Game = window.Game || {};

window.Game.FX = (function () {
  let game = null;   // #game
  let story = null;  // #story
  let typeTimer = null;
  let full = "";     // 현재 타이핑 대상 전체 텍스트
  let shakeTimer = null;
  let flashTimer = null;

  const reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function init(refs) {
    game = refs.game;
    story = refs.story;
  }

  /* ---------- 타자기 효과 ---------- */
  // 줄바꿈(\n)을 보존하며 한 글자씩 출력. 끝나면 캐럿 제거.
  function typeStory(text, tier) {
    full = String(text || "");
    if (typeTimer) { clearInterval(typeTimer); typeTimer = null; }

    if (reduceMotion) { renderFull(); return; }

    // 이성 단계가 낮을수록 느리고 불규칙하게(불안정한 호흡)
    const baseSpeed = tier === "broken" ? 42 : tier === "confused" ? 34 : 22;
    story.classList.add("typing");
    let i = 0;
    const tick = function () {
      i += 1;
      story.textContent = full.slice(0, i);
      if (i >= full.length) {
        clearInterval(typeTimer);
        typeTimer = null;
        story.classList.remove("typing");
        return;
      }
      // 약간의 jitter — 낮은 단계일수록 흔들리는 타이밍
      if (tier === "confused" || tier === "broken") {
        clearInterval(typeTimer);
        typeTimer = setInterval(tick, baseSpeed + Math.floor(Math.random() * 70));
      }
    };
    story.textContent = "";
    typeTimer = setInterval(tick, baseSpeed);
  }

  // 진행 중인 타이핑을 즉시 끝낸다(클릭 건너뛰기 / 새 텍스트 진입).
  function skipTyping() {
    if (!typeTimer) return false;
    clearInterval(typeTimer);
    typeTimer = null;
    renderFull();
    return true;
  }

  function renderFull() {
    if (!story) return;
    story.textContent = full;
    story.classList.remove("typing");
  }

  function isTyping() { return !!typeTimer; }

  /* ---------- 화면 흔들림 ---------- */
  function shake() {
    if (reduceMotion || !game) return;
    game.classList.remove("shake");
    // reflow 강제 후 재적용(연속 호출에도 다시 흔들리도록)
    void game.offsetWidth;
    game.classList.add("shake");
    if (shakeTimer) clearTimeout(shakeTimer);
    shakeTimer = setTimeout(function () { game.classList.remove("shake"); }, 520);
  }

  /* ---------- 피해 플래시 ---------- */
  function flash() {
    if (!game) return;
    game.classList.remove("damage");
    void game.offsetWidth;
    game.classList.add("damage");
    if (flashTimer) clearTimeout(flashTimer);
    flashTimer = setTimeout(function () { game.classList.remove("damage"); }, 480);
  }

  /* ---------- 심장박동 비네트 ----------
     level 0(평온)~3(위급): 체력·이성이 낮을수록 빠르고 진하게. */
  function setPulse(level) {
    if (!game) return;
    const L = Math.max(0, Math.min(3, level | 0));
    game.dataset.pulse = String(L);
    // 단계별 박동 주기/세기 (CSS 변수)
    const rate = [0, 2.4, 1.5, 0.85][L];   // 초
    const alpha = [0, 0.16, 0.30, 0.46][L];
    game.style.setProperty("--pulse-rate", rate + "s");
    game.style.setProperty("--pulse-alpha", String(alpha));
  }

  /* ---------- 추격 모드(지속) ----------
     추격 씬 동안 화면이 '쿵쿵' 뛰고 붉은 어둠이 조여든다. 매 렌더마다 호출(idempotent). */
  function setChase(on) {
    if (!game) return;
    game.classList.toggle("chasing", !!on);
    if (on && !reduceMotion) {
      // 추격 박동 — setPulse(3) 이후 호출되어 주기를 덮어쓴다. (멀미 방지로 너무 빠르지 않게)
      game.style.setProperty("--pulse-rate", "0.78s");
      game.style.setProperty("--pulse-alpha", "0.46");
    }
  }

  /* ---------- 돌진 스케어(일회성) ----------
     코앞에서 덮칠 때: 큰 흔들림 + 줌-펀치 암전 + 박동 스파이크. */
  let lungeTimer = null;
  function lunge() {
    shake();
    if (reduceMotion || !game) return;
    game.classList.remove("lunge");
    void game.offsetWidth;
    game.classList.add("lunge");
    if (lungeTimer) clearTimeout(lungeTimer);
    lungeTimer = setTimeout(function () { game.classList.remove("lunge"); }, 620);
  }

  /* ---------- 하드 선택 스케어(일회성) ----------
     시작 화면에서 하드를 고르는 순간, 붉은 심장박동 암전을 짧게.
     ※ #game 변형(shake/lunge)은 전체 페이지(min-height:100vh)를 scale 해서
        특히 모바일에서 '화면이 통째로 위로 튀는' 점프가 생기므로 쓰지 않는다.
     붉은 박동만 body 직속 .hard-flash 레이어(z9999)로 — 오버레이 위·전체화면·레이아웃 불변. */
  let hardTimer = null;
  function hardScare() {
    if (reduceMotion) return;
    // 붉은 전체화면 박동(body 직속, 레이아웃 불변)
    const flash = document.createElement("div");
    flash.className = "hard-flash";
    document.body.appendChild(flash);
    setTimeout(function () { if (flash.parentNode) flash.parentNode.removeChild(flash); }, 1400);
    // 임팩트: 화면이 순간 어두워졌다 돌아오는 '플릭'(filter — paint-only라 transform 점프 없음)
    if (game) {
      game.classList.remove("hardflick"); void game.offsetWidth; game.classList.add("hardflick");
      if (hardTimer) clearTimeout(hardTimer);
      hardTimer = setTimeout(function () { game.classList.remove("hardflick"); }, 520);
    }
  }

  return {
    init: init,
    typeStory: typeStory,
    skipTyping: skipTyping,
    isTyping: isTyping,
    shake: shake,
    flash: flash,
    setPulse: setPulse,
    setChase: setChase,
    lunge: lunge,
    hardScare: hardScare,
    // 데이터(fxCue)에서 호출 가능한 효과 맵
    cue: { shake: shake, flash: flash, lunge: lunge, thud: function () { setChase(true); shake(); } }
  };
})();
