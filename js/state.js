/* =========================================================
   state.js — 플레이어 상태 모델 + 공용 effect/condition 평가기
   엔진/엔딩/선택지 어디서나 동일한 평가기를 재사용한다.
   window.Game.State 에 등록.
   ========================================================= */
window.Game = window.Game || {};

window.Game.State = (function () {
  const cfg = window.GameData.config;

  // override: 커스텀 캐릭터 { stats?, inventory? } — 없으면 에피소드/설정 기본값.
  function createInitialState(override) {
    const ov = override || {};
    return {
      version: 1,
      episode: window.GameData.activeEpisode,   // 진행 중 에피소드 id(세이브 복원용)
      currentScene: cfg.startScene,
      stats: Object.assign({}, ov.stats || cfg.initialStats),
      inventory: (ov.inventory || cfg.initialInventory || []).slice(),   // 커스텀 우선, 없으면 에피소드 기본 장비
      awareness: 0,                                       // 관측도(0~100) — 주체의 인식 정도
      mode: cfg.startMode || "easy",                      // 난이도(easy|hard) — 시작 화면에서 선택
      meters: {},                                         // 최종 대면용 수치(주체 의지/HP 등)
      fxCue: [],                                          // 화면 연출 큐(ui가 소비) — 흔들림/돌진 등
      linger: null,                                       // 이벤트 여운 { tag, turns } — 이후 지문에 반영

      flags: {},
      diceLog: [],
      visited: [],
      tales: [],     // 수집한 괴담 id 목록(괴담 도감)
      clues: {},     // 조사형: 사건별 획득 단서 { caseId: [clueId, ...] }
      solvedCases: [], // 조사형: 추리로 해결한 사건 id 목록
      eventsFired: [],     // 이미 발생한 무작위 돌발 이벤트 id
      placeEventsFired: [], // 이미 발생한 장소 전용 이벤트 id(별도 채널·예산 무관)
      moves: 0,            // 이동 횟수(이벤트 트리거 계산용)
      movesSinceEvent: 0,  // 마지막 이벤트 이후 이동 횟수
      eventReturn: null,   // 이벤트 종료 후 복귀할 씬
      chosen: {},    // 1회성(once) 선택지 사용 기록 { "sceneId::choiceId": true }
      lastRoll: null,// 최근 주사위 결과(애니메이션용) { seq, stat, roll, target, ... }
      ending: null   // 엔딩 id (게임 종료 시 설정)
    };
  }

  function clampStat(v) {
    return Math.max(0, Math.min(cfg.statMax, v));
  }

  /* ---- 단일 effect 적용 ----
     { type:"stat",  stat:"체력", delta:-10 }
     { type:"sanity", delta:-5 }                 // 이성 단축 표기
     { type:"item",  item:"candle" }             // 획득 (op:"remove" 면 제거)
     { type:"flag",  flag:"clue_a", value?:true } */
  function applyEffect(state, eff) {
    if (!eff || !eff.type) return;
    switch (eff.type) {
      case "sanity":
      case "stat": {
        const stat = eff.type === "sanity" ? "이성" : eff.stat;
        if (!stat) break;
        state.stats[stat] = clampStat((state.stats[stat] || 0) + (eff.delta || 0));
        break;
      }
      case "item": {
        if (eff.op === "remove") {
          const i = state.inventory.indexOf(eff.item);
          if (i >= 0) state.inventory.splice(i, 1);
        } else if (!state.inventory.includes(eff.item)) {
          state.inventory.push(eff.item);
        }
        break;
      }
      case "flag":
        state.flags[eff.flag] = eff.value === undefined ? true : eff.value;
        break;
      case "awareness": {
        const a = (state.awareness || 0) + (eff.delta || 0);
        state.awareness = Math.max(0, Math.min(100, a));
        break;
      }
      case "fx": {
        // 화면 연출 요청(표현 계층). ui 렌더가 큐를 소비해 FX 재생.
        if (!eff.kind) break;
        if (!state.fxCue) state.fxCue = [];
        state.fxCue.push(eff.kind);
        break;
      }
      case "linger": {
        // 이벤트 여운 — 이후 몇 장면의 지문 앞에 여운 서술이 얹힌다.
        state.linger = { tag: eff.tag || "shaken", turns: (eff.turns != null ? eff.turns : 2) };
        break;
      }
      case "meter": {
        // 최종 대면 수치(주체 의지/HP 등). id 별로 누적, 0 미만으로 떨어지지 않음.
        if (!eff.id) break;
        if (!state.meters) state.meters = {};
        const base = (state.meters[eff.id] != null) ? state.meters[eff.id] : (eff.init || 0);
        state.meters[eff.id] = Math.max(0, base + (eff.delta || 0));
        break;
      }
      case "tale":
        // 괴담 수집(중복 방지)
        if (eff.id && state.tales.indexOf(eff.id) === -1) state.tales.push(eff.id);
        break;
      case "clue": {
        // 조사형: 사건별 단서 획득(중복 방지)
        if (!eff.case || !eff.id) break;
        if (!state.clues) state.clues = {};
        if (!state.clues[eff.case]) state.clues[eff.case] = [];
        if (state.clues[eff.case].indexOf(eff.id) === -1) state.clues[eff.case].push(eff.id);
        break;
      }
    }
  }

  // 단서 보유 여부
  function hasClue(state, caseId, clueId) {
    return !!(state.clues && state.clues[caseId] && state.clues[caseId].indexOf(clueId) >= 0);
  }

  function applyEffects(state, effects) {
    (effects || []).forEach(function (e) { applyEffect(state, e); });
  }

  /* ---- 조건 검사 (선택지 표시 / 엔딩 판정 공용) ----
     { stat:{관찰:40}, item:["key"], flag:["a"], notFlag:["b"], statZero:["체력"] } */
  function checkConditions(state, cond) {
    if (!cond) return true;
    if (cond.stat) {
      for (const k in cond.stat) {
        if ((state.stats[k] || 0) < cond.stat[k]) return false;
      }
    }
    if (cond.item) {
      for (const it of cond.item) {
        if (!state.inventory.includes(it)) return false;
      }
    }
    if (cond.flag) {
      for (const f of cond.flag) {
        if (!state.flags[f]) return false;
      }
    }
    if (cond.notFlag) {
      for (const f of cond.notFlag) {
        if (state.flags[f]) return false;
      }
    }
    if (cond.statZero) {
      // 하나라도 0 이하이면 매칭 (Bad End 용)
      if (!cond.statZero.some(function (s) { return (state.stats[s] || 0) <= 0; })) return false;
    }
    if (cond.talesAtLeast != null) {
      if ((state.tales ? state.tales.length : 0) < cond.talesAtLeast) return false;
    }
    if (cond.casesAtLeast != null) {
      if ((state.solvedCases ? state.solvedCases.length : 0) < cond.casesAtLeast) return false;
    }
    if (cond.tale) {
      for (const t of cond.tale) {
        if (!state.tales || state.tales.indexOf(t) === -1) return false;
      }
    }
    // 조사형: 단서 보유/미보유 (재시도 가능·중복 차단용)
    if (cond.clue) {
      for (const c of cond.clue) {
        if (!hasClue(state, c.case, c.id)) return false;
      }
    }
    if (cond.notClue) {
      for (const c of cond.notClue) {
        if (hasClue(state, c.case, c.id)) return false;
      }
    }
    // 관측도 구간
    if (cond.awarenessAtLeast != null && (state.awareness || 0) < cond.awarenessAtLeast) return false;
    if (cond.awarenessAtMost != null && (state.awareness || 0) > cond.awarenessAtMost) return false;
    // 최종 대면 수치(주체 의지/HP 등)
    if (cond.meterAtMost) {
      for (const k in cond.meterAtMost) {
        if (((state.meters && state.meters[k]) || 0) > cond.meterAtMost[k]) return false;
      }
    }
    if (cond.meterAtLeast) {
      for (const k in cond.meterAtLeast) {
        if (((state.meters && state.meters[k]) || 0) < cond.meterAtLeast[k]) return false;
      }
    }
    return true;
  }

  return {
    createInitialState: createInitialState,
    clampStat: clampStat,
    applyEffect: applyEffect,
    applyEffects: applyEffects,
    checkConditions: checkConditions,
    hasClue: hasClue
  };
})();
