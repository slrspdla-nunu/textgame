/* =========================================================
   ui.js — 상태 → DOM 렌더 + 인게임 이벤트(선택지/아이템/재굴림)
   엔진의 상태만 읽어 화면을 그린다. (단방향: state → view)
   window.Game.UI 에 등록.
   ========================================================= */
window.Game = window.Game || {};

window.Game.UI = (function () {
  const cfg = window.GameData.config;
  const items = window.GameData.items;
  const tales = window.GameData.tales;
  const Sanity = window.Game.Sanity;
  const FX = window.Game.FX;

  // 도감에 집계되는 괴담(금기 제외, 현재 에피소드) id 목록
  // — 에피소드 전환에 따라 달라지므로 매번 동적 계산
  function taleList() {
    return Object.keys(tales).filter(function (id) {
      return tales[id].category !== "금기" && tales[id].episode === window.GameData.activeEpisode;
    });
  }

  let engine = null;
  let el = {};
  let lastAnimatedSeq = 0;   // 마지막으로 연출한 주사위 seq
  let firstRender = true;    // 첫 렌더(로드 직후)엔 주사위 연출 생략
  let rollTimer = null;
  let lastStoryText = null;  // 타자기: 직전 지문(바뀔 때만 재타이핑)
  let lastStoryImage = null; // 배너: 직전 이미지(바뀔 때만 교체/페이드)
  let prevStats = null;      // 피해 감지용 직전 스탯 스냅샷
  let lastTaleCount = 0;     // 괴담 수집 연출 감지용
  let lastSceneId = null;    // 돌발 이벤트 진입 감지용

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function paragraphs(text) {
    return String(text).split("\n").map(function (line) {
      return "<p>" + esc(line) + "</p>";
    }).join("");
  }

  /* ---------- 초기화: DOM 캐시 + 이벤트 위임 ---------- */
  function init(engineRef) {
    engine = engineRef;
    el = {
      game: $("game"),
      location: $("location"),
      eventBanner: $("event-banner"),
      storyImage: $("story-image"),
      awareness: $("awareness"),
      awarenessTier: $("awareness-tier"),
      story: $("story"),
      choices: $("choices"),
      stats: $("stats"),
      inventory: $("inventory"),
      tales: $("tales"),
      talesTitle: $("tales-title"),
      taleCount: $("tale-count"),
      dicelog: $("dicelog"),
      overlay: $("overlay"),
      diceFx: $("dice-fx")
    };

    FX.init({ game: el.game, story: el.story });

    // 지문 클릭 → 타이핑 즉시 건너뛰기
    el.story.addEventListener("click", function () { FX.skipTyping(); });

    // 도감/사건 수첩 항목 클릭
    el.tales.addEventListener("click", function (e) {
      const caseToggle = e.target.closest("[data-case-toggle]");
      if (caseToggle) { toggleCase(caseToggle.dataset.caseToggle); return; }
      const readTale = e.target.closest("[data-tale-read]");
      if (readTale) { renderTaleRead(readTale.dataset.taleRead); return; }
      const deduce = e.target.closest("[data-deduce]");
      if (deduce) { openDeduction(deduce.dataset.deduce); return; }
      const truth = e.target.closest("[data-truth]");
      if (truth) { renderTruth(truth.dataset.truth); return; }
      const clue = e.target.closest("[data-clue-read]");
      if (clue) { renderClueRead(clue.dataset.case, clue.dataset.clueRead); return; }
    });

    // 오버레이 클릭(닫기 + 추리 상호작용)
    el.overlay.addEventListener("click", function (e) {
      if (e.target.closest("[data-tale-close]")) { hideOverlay(); return; }
      const useClose = e.target.closest("[data-use-close]");
      if (useClose) { hideOverlay(); engine.useItem(useClose.dataset.useClose); return; }
      const toggle = e.target.closest("[data-clue-toggle]");
      if (toggle) { toggleDeductionClue(toggle.dataset.clueToggle); return; }
      const submit = e.target.closest("[data-deduce-submit]");
      if (submit) { submitDeduction(); return; }
    });

    // 선택지 / 재굴림 (이벤트 위임)
    el.choices.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-choice], [data-action]");
      if (!btn) return;
      if (btn.dataset.choice) engine.choose(btn.dataset.choice);
      else if (btn.dataset.action === "reroll") engine.luckReroll();
      else if (btn.dataset.action === "decline") engine.declineReroll();
    });

    // 인벤토리 아이템 사용
    el.inventory.addEventListener("click", function (e) {
      const useBtn = e.target.closest("[data-use]");
      if (useBtn) { engine.useItem(useBtn.dataset.use); return; }
      const detail = e.target.closest("[data-item-detail]");
      if (detail) renderItemDetail(detail.dataset.itemDetail);
    });

    engine.onChange(render);
  }

  /* ---------- 메인 렌더 ---------- */
  function render(state) {
    const scene = engine.currentScene();
    const tier = Sanity.tier(state);
    el.game.dataset.sanity = tier;

    // 돌발 이벤트 배너 + 진입 연출(흔들림)
    const isEvent = !!(scene && scene.event);
    const inChase = !!(scene && scene.fx === "chase");
    el.eventBanner.classList.toggle("hidden", !isEvent);
    if (isEvent && state.currentScene !== lastSceneId) FX.shake();
    lastSceneId = state.currentScene;

    renderLocation(state, scene);
    renderStoryImage(scene);
    renderStory(state, scene);
    renderAwareness(state);
    renderStats(state);
    renderTales(state);
    renderInventory(state);
    renderDiceLog(state);
    renderChoices(state, scene);

    // 새 주사위 결과가 있으면 롤 연출 (로드 직후 첫 렌더는 생략)
    if (state.lastRoll) {
      if (firstRender) {
        lastAnimatedSeq = state.lastRoll.seq;
      } else if (state.lastRoll.seq !== lastAnimatedSeq) {
        lastAnimatedSeq = state.lastRoll.seq;
        playDice(state.lastRoll);
        if (state.lastRoll.fumble) FX.shake();   // 대실패 → 화면 흔들림
      }
    }

    applyTension(state, inChase);   // 심장박동 / 피해 플래시·흔들림
    FX.setChase(inChase);           // 추격 모드 — 쿵쿵 박동·조여드는 어둠(박동 주기 덮어쓰기)

    // 데이터가 요청한 화면 연출 큐 소비(흔들림/돌진 등)
    if (state.fxCue && state.fxCue.length) {
      state.fxCue.forEach(function (k) {
        const fn = (FX.cue && FX.cue[k]) || FX[k];
        if (typeof fn === "function") fn();
      });
      state.fxCue = [];
    }

    // 괴담 수집 연출 (새로 수집된 경우 1회) — 엔딩 중엔 생략
    const taleCount = state.tales ? state.tales.length : 0;
    if (!firstRender && !state.ending && taleCount > lastTaleCount) {
      const newId = state.tales[state.tales.length - 1];
      renderTaleReveal(newId);
    }
    lastTaleCount = taleCount;

    firstRender = false;

    if (state.ending) renderEnding(state);
  }

  /* ---------- 긴장 효과: 심장박동 + 피해 감지 ---------- */
  function applyTension(state, inChase) {
    // 심장박동 단계: 추격 중엔 vitals 무관하게 최고, 아니면 체력·이성 중 낮은 쪽 기준
    const vit = Math.min(state.stats["체력"] || 0, state.stats["이성"] || 0);
    const level = inChase ? 3 : (vit > 50 ? 0 : vit > 30 ? 1 : vit > 15 ? 2 : 3);
    FX.setPulse(level);

    // 직전 대비 큰 감소 → 붉은 플래시 + 흔들림
    if (prevStats && !firstRender) {
      const dHp = (state.stats["체력"] || 0) - (prevStats["체력"] || 0);
      const dSan = (state.stats["이성"] || 0) - (prevStats["이성"] || 0);
      if (dHp <= -8 || dSan <= -10) { FX.flash(); FX.shake(); }
    }
    prevStats = Object.assign({}, state.stats);
  }

  function renderLocation(state, scene) {
    el.location.textContent = scene ? Sanity.locationLabel(state, scene) : "—";
  }

  // 장면(거점) 분위기 이미지 — 본문 위 배너. 이미지가 바뀔 때만 교체하고 페이드 재생.
  function renderStoryImage(scene) {
    const fig = el.storyImage;
    if (!fig) return;
    const src = scene && scene.image ? scene.image : null;
    // 이미지 지정이 없는 씬(이벤트 등)은 배너를 비우지 않고 직전 장면 배너를 그대로 유지.
    // (새 콘텐츠마다 이미지를 안 넣어도 빈 칸이 생기지 않게 — 깨진 파일은 아래 onerror로 처리.)
    if (!src) return;
    if (src === lastStoryImage) return;     // 동일 거점 내 이동 시 깜빡임 방지
    lastStoryImage = src;
    const img = fig.querySelector("img");
    if (!src) { fig.classList.add("hidden"); if (img) img.removeAttribute("src"); return; }
    if (img) {
      img.onerror = function () { fig.classList.add("hidden"); };   // 깨진 이미지 → 배너 숨김
      img.onload = function () { fig.classList.remove("hidden"); };
      img.src = src;
    }
    // 페이드 재생: 클래스 토글로 transition 재시작
    fig.classList.remove("fade-in");
    void fig.offsetWidth;          // 리플로우 강제 → 애니메이션 리셋
    fig.classList.add("fade-in");
  }

  function renderStory(state, scene) {
    if (!scene) { el.story.textContent = ""; lastStoryText = ""; return; }
    const body = Sanity.sceneText(state, scene);
    const after = aftermathLine(state, scene);            // 이벤트 여운 도입부(없으면 "")
    const text = after ? (after + "\n\n" + body) : body;
    // 지문이 실제로 바뀐 경우에만 타자기 재생(스탯·로그 갱신 시 재시작 방지)
    if (text === lastStoryText) return;
    lastStoryText = text;
    // 여운이 강하면 타자기를 한 단계 더 불안정하게(떨리게)
    let tForType = Sanity.tier(state);
    if (after && state.linger && (state.linger.turns || 0) >= 2 && tForType === "stable") tForType = "unstable";
    FX.typeStory(text, tForType);
  }

  // 이벤트 여운 — 직후 장면 지문 앞에 얹는 한 줄(태그·남은 turns로 강/약). 이벤트 씬엔 미적용.
  function aftermathLine(state, scene) {
    if (!scene || scene.event) return "";
    const L = state.linger;
    if (!L || (L.turns || 0) <= 0) return "";
    const map = (window.GameData.aftermath && window.GameData.aftermath.lines) || {};
    const lines = map[L.tag] || map.shaken || [];
    if (!lines.length) return "";
    const idx = (L.turns >= 2) ? 0 : (lines.length - 1);   // 강(첫 줄) / 약(마지막 줄)
    return lines[idx];
  }

  // 관측도 바 — 상승할수록 붉게, 단계 라벨 표시. 화면 루트에 data-aware 부여(효과용).
  function renderAwareness(state) {
    const A = window.Game.Awareness;
    if (!el.awareness || !A) return;
    const v = A.value(state);
    const t = A.tier(state);
    el.awareness.innerHTML =
      '<div class="aware-bar"><span style="width:' + v + '%"></span></div>' +
      '<div class="aware-meta"><span class="aware-pct">' + v + '%</span>' +
      '<span class="aware-desc">' + esc(awareDesc(t.key)) + '</span></div>';
    if (el.awarenessTier) {
      el.awarenessTier.textContent = t.label;
      el.awarenessTier.className = "aware-tierlabel " + t.key;
    }
    if (el.game) el.game.dataset.aware = t.key;
  }
  function awareDesc(key) {
    return ({
      calm: "주체는 아직 당신을 모른다.",
      noticed: "무언가 당신을 의식하기 시작했다.",
      watched: "시선이 느껴진다. 기록이 어긋나기 시작한다.",
      approached: "그것이 가까이 왔다. 발소리가 뒤를 따른다.",
      caught: "들켰다. 그것이 당신을 똑바로 본다."
    })[key] || "";
  }

  function renderStats(state) {
    el.stats.innerHTML = cfg.statOrder.map(function (k) {
      const v = state.stats[k] || 0;
      const pct = Math.round((v / cfg.statMax) * 100);
      const low = (k === "이성" && v < 40) || v <= 20 ? " low" : "";
      return '' +
        '<div class="stat-row' + low + '" data-stat="' + esc(k) + '" title="' + esc(cfg.statDesc[k] || "") + '">' +
          '<div class="stat-head"><span class="stat-name">' + esc(k) + '</span>' +
          '<span class="stat-val">' + v + '</span></div>' +
          '<div class="stat-bar"><div class="stat-fill" style="width:' + pct + '%"></div></div>' +
        '</div>';
    }).join("");
  }

  function renderInventory(state) {
    if (!state.inventory.length) {
      el.inventory.innerHTML = '<li class="empty">가진 것이 없다.</li>';
      return;
    }
    el.inventory.innerHTML = state.inventory.map(function (id) {
      const it = items[id];
      if (!it) return "";
      const usable = it.use ? '<button class="inv-use" data-use="' + esc(id) + '">사용</button>' : "";
      // 물품명을 누르면 상세 설명 팝업. 설명은 인라인에서 빼고 팝업으로.
      return '' +
        '<li class="inv-item">' +
          '<button type="button" class="inv-name" data-item-detail="' + esc(id) + '">' + esc(it.name) + '</button>' +
          usable +
        '</li>';
    }).join("");
  }

  // 소지품 상세 설명 팝업 (물품명 클릭 시)
  function renderItemDetail(itemId) {
    const it = items[itemId];
    if (!it) return;
    const useBtn = it.use
      ? '<button class="btn-primary" data-use-close="' + esc(itemId) + '">사용</button>'
      : "";
    showOverlay(
      '<div class="overlay-card tale-card item-detail">' +
        '<span class="ending-tag">소지품</span>' +
        '<h1>' + esc(it.name) + '</h1>' +
        '<div class="body"><p>' + esc(it.desc || "") + '</p></div>' +
        '<div class="actions">' + useBtn +
          '<button class="btn" data-tale-close="1">닫기</button>' +
        '</div>' +
      '</div>'
    );
  }

  function renderDiceLog(state) {
    const rows = state.diceLog.slice(-30).reverse().map(function (e, i) {
      const latest = i === 0 ? " latest" : "";
      if (e.type === "roll") {
        const good = e.crit || e.success;
        const label = e.crit ? "대성공" : e.fumble ? "대실패" : e.success ? "성공" : "실패";
        // 본문에서 "→ 라벨" 꼬리표는 떼고 숫자만 남긴다(배지가 결과를 표시).
        const body = String(e.text).split("→")[0].trim();
        return '<li class="roll ' + (good ? "ok" : "fail") + latest + '">' +
                 '<span class="log-badge">' + esc(label) + '</span>' +
                 '<span class="log-text">' + esc(body) + '</span>' +
               '</li>';
      }
      if (e.type === "voice") {
        // 주체의 발화 — 속삭임체로 구분(이탤릭·탈색).
        return '<li class="event voice' + latest + '"><span class="log-voice">' + esc(e.text) + '</span></li>';
      }
      return '<li class="event' + latest + '"><span class="log-text">' + esc(e.text) + '</span></li>';
    });
    el.dicelog.innerHTML = rows.join("") || '<li class="event">아직 굴린 주사위가 없다.</li>';
  }

  function renderChoices(state, scene) {
    if (state.ending) { el.choices.innerHTML = ""; return; }

    // 행운 재굴림 대기 중이면 그 결정을 우선 표시
    const pending = engine.getPending();
    if (pending) {
      el.choices.innerHTML = '' +
        '<div class="reroll-prompt">' +
          '<p>실패했다… 하지만 아직 운이 남아 있다. 운명을 다시 굴리겠는가? (행운 -' + cfg.dice.luckRerollCost + ')</p>' +
          '<div class="row">' +
            '<button class="btn btn-primary" data-action="reroll">행운으로 재굴림</button>' +
            '<button class="btn" data-action="decline">그대로 받아들인다</button>' +
          '</div>' +
        '</div>';
      return;
    }

    const list = engine.availableChoices();
    el.choices.innerHTML = list.map(function (c) {
      const done = c.once && engine.isChosen(c.id);
      const hall = (c.hallucination || c.hidden) ? " hallucination" : "";
      const tag = c.check ? '<span class="check-tag">[' + esc(c.check.stat) + ' 판정]</span>' : "";
      const badge = c.badge ? '<span class="choice-badge ' + esc(c.badgeClass || "") + '">' + esc(c.badge) + '</span>' : "";
      if (done) {
        // 이미 선택한 1회성 선택지: 표시하되 비활성(클릭 불가)
        return '<button class="btn choice done" disabled>' +
                 '<span class="choice-text">' + esc(c.text) + '</span><span class="check-tag">· 완료</span>' +
               '</button>';
      }
      return '<button class="btn choice' + hall + (badge ? " has-badge" : "") + '" data-choice="' + esc(c.id) + '">' +
               '<span class="choice-text">' + esc(c.text) + '</span>' + tag + badge +
             '</button>';
    }).join("");

    if (!list.length) {
      el.choices.innerHTML = '<p class="empty" style="color:var(--text-dim)">…더 이상 할 수 있는 것이 없다.</p>';
    }
  }

  /* ---------- 주사위 롤 연출 ----------
     숫자가 빠르게 돌다가 실제 결과에서 멈추고, 성공/실패 색으로 번쩍인다.
     게임 로직과 무관한 순수 연출(non-blocking, 클릭 차단 안 함). */
  function playDice(r) {
    const fx = el.diceFx;
    if (!fx) return;
    if (rollTimer) clearInterval(rollTimer);

    fx.className = "dice-fx rolling";
    fx.innerHTML =
      '<div class="die">' +
        '<span class="die-stat">' + esc(r.stat) + ' 판정</span>' +
        '<span class="die-num">00</span>' +
        '<span class="die-target">목표 ' + r.target + ' 이하</span>' +
      '</div>';
    const numEl = fx.querySelector(".die-num");

    let ticks = 0;
    rollTimer = setInterval(function () {
      ticks += 1;
      numEl.textContent = String(Math.floor(Math.random() * 100) + 1).padStart(2, "0");
      if (ticks >= 13) {
        clearInterval(rollTimer);
        rollTimer = null;
        numEl.textContent = String(r.roll).padStart(2, "0");
        const cls = r.crit ? "crit" : r.fumble ? "fumble" : r.success ? "success" : "fail";
        const label = r.crit ? "대성공!" : r.fumble ? "대실패!" : r.success ? "성공" : "실패";
        fx.className = "dice-fx settled " + cls;
        fx.querySelector(".die").insertAdjacentHTML("beforeend",
          '<span class="die-label">' + label + '</span>');
        setTimeout(function () {
          if (!rollTimer) fx.className = "dice-fx hidden";
        }, 1150);
      }
    }, 55);
  }

  /* ---------- 괴담 도감 / 사건 수첩 ---------- */
  function setTalesTitle(text) {
    if (el.talesTitle && el.talesTitle.childNodes[0]) el.talesTitle.childNodes[0].nodeValue = text;
  }

  function renderTales(state) {
    if (window.GameData.activeMode === "investigation") { renderCasebook(state); return; }
    // 수집형 괴담 도감
    setTalesTitle("괴담 도감 ");
    const got = state.tales || [];
    const list = taleList();
    const goal = cfg.taleGoal || list.length;
    el.taleCount.textContent = "(" + got.length + " / " + goal + ")";
    el.tales.innerHTML = list.map(function (id) {
      const t = tales[id];
      if (got.indexOf(id) >= 0) {
        return '<li class="tale got" data-tale-read="' + esc(id) + '">' +
                 '「' + esc(t.title) + '」<small>' + esc(t.category) + '</small></li>';
      }
      return '<li class="tale unknown">???<small>미수집</small></li>';
    }).join("");
  }

  /* ---------- 사건 수첩(조사형) ---------- */
  let expandedCases = {};   // { caseId: true } — 펼쳐진 카드 기억(렌더 간 유지)

  function renderCasebook(state) {
    setTalesTitle("사건 기록 보관소 ");
    const cases = window.GameData.cases || {};
    const ids = Object.keys(cases);
    const solvedN = ids.filter(function (id) { return engine.isSolved(id); }).length;
    el.taleCount.textContent = "(" + solvedN + " / " + ids.length + ")";
    el.tales.innerHTML =
      coreCardHTML(state, solvedN, ids.length) +
      observerCardHTML(state) +
      ids.map(function (id) { return caseCardHTML(cases[id]); }).join("");
  }

  // 조사관 파일 — 관측도가 '접근(75)'을 넘으면 보관소에 생겨난다. 주체가 당신을 적은 기록.
  function observerCardHTML(state) {
    const A = window.Game.Awareness;
    const reg = window.GameData.observerFile;
    if (!A || !reg) return "";
    const key = A.key(state);
    if (key !== "approached" && key !== "caught") return "";
    const f = (key === "caught" && reg.caught) ? reg.caught : reg.approached;
    if (!f) return "";
    const lines = (f.lines || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("");
    return '<li class="observer-card' + (key === "caught" ? ' caught' : '') + '">' +
        '<div class="observer-head">' +
          '<span class="observer-tag">기록 침범</span>' +
          '<span class="observer-title">' + esc(f.title || "조사관") + '</span>' +
        '</div>' +
        '<p class="observer-blurb">' + esc(f.head || "") + '</p>' +
        '<ul class="observer-lines">' + lines + '</ul>' +
      '</li>';
  }

  // 중심 사건(근원) 카드 — 보관소 맨 위. 사건을 풀수록 근원의 윤곽이 드러난다.
  function coreCardHTML(state, solvedN, total) {
    const core = window.GameData.activeCore;
    if (!core) return "";
    const unlocked = total > 0 && solvedN >= total;
    const hints = core.hints || [];
    const reveal = total ? Math.floor((solvedN / total) * hints.length) : 0;
    const shown = hints.slice(0, unlocked ? hints.length : reveal);
    const pct = total ? Math.round((solvedN / total) * 100) : 0;

    const hintHTML = shown.length
      ? '<ul class="core-hints">' + shown.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join("") + '</ul>'
      : '<p class="core-blank">사건을 조사할수록, 모든 괴담을 꿰는 하나의 윤곽이 드러난다.</p>';

    // 약점 공개 — 전 사건 해결 시, 또는 숨겨진 장소에서 주체를 직접 마주했을 때(파트 6-A: source_met)
    const metSource = !!(state.flags && state.flags.source_met);
    const weakHTML = ((unlocked || metSource) && core.weakness)
      ? '<div class="core-weak"><span class="case-field">약점</span> ' + esc(core.weakness) +
        (!unlocked && metSource ? ' <span class="core-weak-src">— 그것과 마주한 뒤, 알게 되었다.</span>' : '') + '</div>'
      : '';

    const foot = unlocked
      ? '<p class="core-foot ready">최종 사건 해금 — 거점에서 「진실을 꿰어맞춘다」로 근원을 마주하라.</p>'
      : (shown.length ? '<p class="core-foot">단서가 한 방향을 가리키기 시작한다…</p>' : '');

    return '<li class="core-card' + (unlocked ? ' unlocked' : '') + '">' +
        '<div class="core-head">' +
          '<span class="core-tag">중심 사건</span>' +
          '<span class="core-title">' + (unlocked ? '근원 — 정체를 마주하라' : '??? — 정체 미상') + '</span>' +
        '</div>' +
        '<p class="core-mystery">' + esc(core.mystery || "") + '</p>' +
        '<div class="core-prog"><span style="width:' + pct + '%"></span></div>' +
        '<div class="core-prog-label">근원 추적 · ' + solvedN + ' / ' + total + '</div>' +
        hintHTML + weakHTML + foot +
      '</li>';
  }

  function toggleCase(id) {
    if (expandedCases[id]) delete expandedCases[id];
    else expandedCases[id] = true;
    renderCasebook(engine.getState());
  }

  function caseCardHTML(c) {
    const clueIds = engine.getClues(c.id);
    const totalClues = Object.keys(c.clues).length;
    const solved = engine.isSolved(c.id);
    const canD = engine.canDeduce(c.id);
    const open = !!expandedCases[c.id];

    // 접힌 상태에서 보이는 한 줄 요약 배지
    let badge;
    if (solved) badge = '<span class="case-stat solved">✓ 해결</span>';
    else if (canD) badge = '<span class="case-stat ready">단서 ' + clueIds.length + '/' + totalClues + ' · 추리 가능</span>';
    else badge = '<span class="case-stat">단서 ' + clueIds.length + ' / ' + totalClues + '</span>';

    const dcls = c.difficulty === "상" ? "high" : c.difficulty === "중" ? "mid" : "low";
    const diffTag = '<span class="case-difftag ' + dcls + '">' + esc(c.difficulty) + '</span>';

    const header =
      '<button class="case-toggle" type="button" data-case-toggle="' + esc(c.id) + '">' +
        '<span class="case-caret">' + (open ? '▾' : '▸') + '</span>' +
        '<span class="case-name">「' + esc(c.name) + '」</span>' +
        badge +
        diffTag +
      '</button>';

    if (!open) {
      return '<li class="case-card' + (solved ? ' solved' : '') + (canD ? ' ready' : '') + '">' + header + '</li>';
    }

    // 펼친 상태: 상세
    const chips = clueIds.map(function (cid) {
      const cl = c.clues[cid];
      if (!cl) return "";
      return '<li class="clue-chip" data-case="' + esc(c.id) + '" data-clue-read="' + esc(cid) + '">' +
               esc(cl.name) + '</li>';
    }).join("");

    let action;
    if (solved) {
      action = '<button class="case-btn truth" data-truth="' + esc(c.id) + '">밝혀진 진실 보기</button>';
    } else if (canD) {
      action = '<button class="case-btn deduce" data-deduce="' + esc(c.id) + '">▶ 추리하기</button>';
    } else {
      const need = (c.deduction && c.deduction.requiredClues) || 0;
      action = '<span class="case-need">단서를 더 모으면 추리 가능 (' + clueIds.length + '/' + need + ')</span>';
    }

    const need = (c.deduction && c.deduction.requiredClues) || 0;
    const progressText = solved
      ? "진실 규명 완료"
      : "단서 " + clueIds.length + " / " + totalClues + (canD ? " · 추리 가능" : (need ? " · 추리까지 " + Math.max(0, need - clueIds.length) + "개" : ""));
    // 괴담 그 자체(떠도는 이야기·피해) — 조사 전부터 보이는 사건의 전제
    const rumor = c.rumor
      ? '<div class="case-rumor"><span class="case-field">괴담</span> ' + esc(c.rumor) + '</div>' : "";
    const overview = (c.deduction && c.deduction.question)
      ? '<div class="case-overview"><span class="case-field">의문</span> ' + esc(c.deduction.question) + '</div>' : "";
    // 관련 인물 — 조사를 시작(단서 1개 이상)하기 전까진 드러나지 않는다.
    // 관측도가 높아지면, 주체가 당신의 기록에서 이들을 하나씩 지운다(접근:취소선/포착:완전 소실).
    const awareKey = (window.Game.Awareness && engine.getState) ? window.Game.Awareness.key(engine.getState()) : "calm";
    function renderPerson(p) {
      if (awareKey === "caught") {
        const blocks = new Array(Math.max(2, Math.min(6, String(p).replace(/\s/g, "").length)) + 1).join("▓");
        return '<span class="person gone"><span class="redact">' + blocks + '</span><span class="gone-tag"> — 행방불명</span></span>';
      }
      if (awareKey === "approached") {
        return '<span class="person fading"><s>' + esc(p) + '</s><span class="gone-tag"> — 행방불명</span></span>';
      }
      return '<span class="person">' + esc(p) + '</span>';
    }
    const persons = (c.persons && c.persons.length && clueIds.length > 0)
      ? '<div class="case-persons' + ((awareKey === "approached" || awareKey === "caught") ? ' tampered' : '') + '">' +
          '<span class="case-field">관련 인물</span> ' + c.persons.map(renderPerson).join('<span class="person-sep"> · </span>') + '</div>'
      : "";

    return '<li class="case-card open' + (solved ? ' solved' : '') + (canD ? ' ready' : '') + '">' +
      header +
      '<div class="case-body">' +
        rumor +
        '<div class="case-loc">발견 장소 · ' + esc(c.location) + '</div>' +
        overview +
        '<div class="case-progress"><span class="case-field">조사 진행</span> ' + esc(progressText) + '</div>' +
        (chips ? '<ul class="clue-list">' + chips + '</ul>' : '<div class="case-noclue">아직 확보한 단서 없음</div>') +
        persons +
        '<div class="case-action">' + action + '</div>' +
      '</div>' +
    '</li>';
  }

  // 단서 전문 읽기
  function renderClueRead(caseId, clueId) {
    const c = engine.getCase(caseId); if (!c) return;
    const cl = c.clues[clueId]; if (!cl) return;
    showOverlay(
      '<div class="overlay-card tale-card">' +
        '<span class="ending-tag">단서</span>' +
        '<h1>' + esc(cl.name) + '</h1>' +
        '<div class="body"><p>' + esc(cl.desc) + '</p></div>' +
        '<div class="actions"><button class="btn-primary" data-tale-close="1">닫기</button></div>' +
      '</div>'
    );
  }

  // 밝혀진 진실 읽기
  function renderTruth(caseId) {
    const c = engine.getCase(caseId); if (!c || !c.deduction) return;
    showOverlay(
      '<div class="overlay-card">' +
        '<span class="ending-tag">밝혀진 진실</span>' +
        '<h1>「' + esc(c.name) + '」</h1>' +
        '<div class="body">' + paragraphs(c.deduction.truth) + '</div>' +
        '<div class="actions"><button class="btn-primary" data-tale-close="1">닫기</button></div>' +
      '</div>'
    );
  }

  /* ---------- 추리(단서 조합) 오버레이 ---------- */
  let deductionCase = null;
  let deductionSel = [];

  function openDeduction(caseId) {
    deductionCase = caseId;
    deductionSel = [];
    renderDeductionOverlay();
  }

  function renderDeductionOverlay(msg) {
    const c = engine.getCase(deductionCase); if (!c) return;
    const owned = engine.getClues(deductionCase);
    const chips = owned.map(function (cid) {
      const cl = c.clues[cid];
      const on = deductionSel.indexOf(cid) >= 0;
      return '<button class="ded-chip' + (on ? ' on' : '') + '" data-clue-toggle="' + esc(cid) + '">' +
               esc(cl ? cl.name : cid) + '</button>';
    }).join("");
    showOverlay(
      '<div class="overlay-card deduce-card">' +
        '<span class="ending-tag">추리</span>' +
        '<h1>사건 추리</h1>' +
        '<p class="sub">' + esc(c.deduction.question) + '</p>' +
        '<div class="ded-guide">진실을 가리키는 <b>핵심 단서들</b>을 골라 조합하세요.</div>' +
        '<div class="ded-chips">' + chips + '</div>' +
        (msg ? '<div class="ded-msg">' + esc(msg) + '</div>' : '') +
        '<div class="actions">' +
          '<button class="btn-primary" data-deduce-submit="1">이 단서들로 추리한다</button>' +
          '<button class="btn-ghost" data-tale-close="1">닫기</button>' +
        '</div>' +
      '</div>'
    );
  }

  function toggleDeductionClue(cid) {
    const i = deductionSel.indexOf(cid);
    if (i >= 0) deductionSel.splice(i, 1); else deductionSel.push(cid);
    renderDeductionOverlay();
  }

  function submitDeduction() {
    if (!deductionCase) return;
    if (!deductionSel.length) { renderDeductionOverlay("단서를 하나 이상 선택하세요."); return; }
    const res = engine.solveDeduction(deductionCase, deductionSel);
    if (res.ok) {
      const caseId = deductionCase;
      deductionCase = null; deductionSel = [];
      renderTruth(caseId);   // 진실 공개(이후 닫기 → 거점에서 '사건 종결' 가능)
    } else if (res.dead) {
      deductionCase = null; deductionSel = [];   // 사망 → 엔딩 렌더가 처리
    } else {
      renderDeductionOverlay(res.hint || "단서들이 아직 들어맞지 않는다.");
    }
  }

  // 새 괴담 수집 연출 (오버레이 카드)
  function renderTaleReveal(id) {
    const t = tales[id];
    if (!t) return;
    showOverlay(
      '<div class="overlay-card tale-card">' +
        '<span class="ending-tag">괴담 수집</span>' +
        '<h1>「' + esc(t.title) + '」</h1>' +
        '<p class="sub">' + esc(t.category) + ' 괴담</p>' +
        '<div class="body">' + paragraphs(t.text) + '</div>' +
        '<div class="actions"><button class="btn-primary" data-tale-close="1">계속 수집한다</button></div>' +
      '</div>'
    );
  }

  // 도감에서 수집한 괴담 전문 읽기
  function renderTaleRead(id) {
    const t = tales[id];
    if (!t) return;
    showOverlay(
      '<div class="overlay-card tale-card">' +
        '<span class="ending-tag">' + esc(t.category) + ' 괴담</span>' +
        '<h1>「' + esc(t.title) + '」</h1>' +
        '<div class="body">' + paragraphs(t.text) + '</div>' +
        '<div class="actions"><button class="btn-primary" data-tale-close="1">닫기</button></div>' +
      '</div>'
    );
  }

  /* ---------- 엔딩 오버레이 ---------- */
  function renderEnding(state) {
    const e = engine.endingData();
    if (!e) return;
    // 다음 에피소드가 있으면 '이어서' 버튼을 우선 노출(에피소드 자동 연결)
    const Episodes = window.Game.Episodes;
    const nextEp = Episodes && Episodes.next();
    let actions = "";
    if (nextEp) {
      actions =
        '<button class="btn-primary" data-next-episode="' + esc(nextEp.meta.id) + '">▶ 다음 이야기: ' + esc(nextEp.meta.subtitle || nextEp.meta.title) + '</button>' +
        '<button class="btn" data-restart="1">이 에피소드 다시</button>';
    } else {
      actions = '<button class="btn-primary" data-restart="1">처음부터 다시</button>';
    }
    showOverlay(
      '<div class="overlay-card ending-card">' +
        '<span class="ending-tag">' + esc(e.tag) + '</span>' +
        '<h1>' + esc(e.title) + '</h1>' +
        '<div class="body">' + paragraphs(e.text) + '</div>' +
        '<div class="actions">' + actions + '</div>' +
      '</div>'
    );
  }

  /* ---------- 오버레이 제어 (시작/엔딩 공용) ---------- */
  function showOverlay(html) {
    el.overlay.innerHTML = html;
    el.overlay.classList.remove("hidden");
  }
  function hideOverlay() {
    el.overlay.classList.add("hidden");
    el.overlay.innerHTML = "";
  }

  return {
    init: init,
    render: render,
    showOverlay: showOverlay,
    hideOverlay: hideOverlay
  };
})();
