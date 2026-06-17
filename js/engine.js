/* =========================================================
   engine.js — 게임 진행 컨트롤러
   - 씬 전환, 선택지 필터링/판정 실행, 아이템 사용, 엔딩 판정
   - 상태 변경 시 구독자(UI)에게 통지
   window.Game.Engine 에 등록.
   ========================================================= */
window.Game = window.Game || {};

window.Game.Engine = (function () {
  const data = window.GameData;
  const cfg = data.config;
  const S = window.Game.State;
  const Dice = window.Game.Dice;
  const Sanity = window.Game.Sanity;

  let state = null;
  let pending = null;          // 행운 재굴림 대기: { choice, res }
  let listeners = [];
  let rollSeq = 0;             // 주사위 굴림 일련번호(애니메이션 트리거용)

  // 1회성 선택지 기록 키
  function chosenKey(sceneId, choiceId) { return sceneId + "::" + choiceId; }
  function isChosen(choiceId) {
    return !!(state && state.chosen && state.chosen[chosenKey(state.currentScene, choiceId)]);
  }

  /* ---------- 구독 ---------- */
  function onChange(fn) { listeners.push(fn); }
  function emit() { listeners.forEach(function (fn) { fn(state); }); }

  /* ---------- 접근자 ---------- */
  function getState() { return state; }
  function getPending() { return pending; }
  function awarenessChase(id) {
    const ae = window.GameData.awarenessEvents;
    return (ae && ae.chases && ae.chases[id]) || null;
  }
  function sceneById(id) { return data.scenes[id] || (data.events && data.events[id]) || awarenessChase(id) || null; }
  function isEventScene(id) { return !!((data.events && data.events[id]) || awarenessChase(id)); }
  function currentScene() { return sceneById(state.currentScene); }

  /* ---------- 로그 ---------- */
  function log(entry) {
    state.diceLog.push(entry);
    if (state.diceLog.length > 60) state.diceLog.shift();
  }

  /* ---------- 시작 / 복원 ---------- */
  function start(loaded, override) {
    pending = null;
    if (loaded) {
      // 세이브된 에피소드로 먼저 전환(라이브 슬롯/콘피그 일치)
      if (loaded.episode && window.Game.Episodes) window.Game.Episodes.setActive(loaded.episode);
      state = loaded;
      if (!state.chosen) state.chosen = {};   // 구버전 세이브 호환
      if (!state.tales) state.tales = [];
      if (!state.clues) state.clues = {};
      if (!state.solvedCases) state.solvedCases = [];
      if (!state.eventsFired) state.eventsFired = [];
      if (!state.placeEventsFired) state.placeEventsFired = [];
      if (state.moves == null) state.moves = 0;
      if (state.movesSinceEvent == null) state.movesSinceEvent = 0;
      rollSeq = (state.lastRoll && state.lastRoll.seq) || 0;
      emit();
    } else {
      rollSeq = 0;
      state = S.createInitialState(override);   // override = 커스텀 캐릭터(스탯·인벤)
      enterScene(state.currentScene, { silentLog: true });
    }
  }

  /* ---------- 씬 진입 (+ 돌발 이벤트 트리거) ----------
     - goto:"@return" 토큰은 이벤트 종료 후 원래 가려던 씬으로 복귀.
     - 일반 이동 시 확률로 이벤트를 끼워 넣고, 이벤트가 끝나면 목적지로 복귀. */
  function enterScene(id, opts) {
    opts = opts || {};

    // 이벤트 종료 → 원래 목적지로 복귀 (이때는 이벤트 재발생 금지)
    if (id === "@return") {
      const endedScene = sceneById(state.currentScene);   // 방금 끝난 이벤트 씬
      id = state.eventReturn || cfg.hubScene || cfg.startScene;
      state.eventReturn = null;
      opts = { noEvent: true };
      // 이벤트 여운: 분기에서 명시 linger를 안 남겼으면, 씬의 기본 linger(없으면 'shaken')를 남긴다.
      if (!state.linger || (state.linger.turns || 0) <= 0) {
        state.linger = (endedScene && endedScene.linger)
          ? { tag: endedScene.linger.tag, turns: endedScene.linger.turns }
          : { tag: "shaken", turns: 1 };
      }
    }

    // 장소 전용 이벤트(그 스팟의 괴담이 직접 손짓) — 무작위 이벤트보다 먼저, 예산과 무관.
    if (!opts.noEvent && eventEligible(id) && firePlaceEvent(id)) return;

    // 돌발 이벤트 트리거
    if (!opts.noEvent && eventEligible(id)) {
      state.moves += 1;
      state.movesSinceEvent += 1;
      if (rollEventTrigger()) {
        const ev = pickEvent();
        if (ev) {
          state.eventReturn = id;            // 이벤트 후 여기로 복귀
          state.eventsFired.push(ev.id);
          state.movesSinceEvent = 0;
          commitScene(ev.id, {});
          return;
        }
      }
    }

    commitScene(id, opts);
  }

  /* ---------- 관측도(노출도) 상승/감소 ---------- */
  // 관측도는 '위험 게이지'가 아니라 '주체가 당신을 인식하는 정도(=관계)'.
  // 의미 있는 행동만 올린다: 핵심 단서·추리 규명·금지(심층) 장소 진입.
  // 일반 탐색/대화/실패/비핵심 단서는 올리지 않는다(자유 탐색 보장).
  const AWARE = { keyClue: 4, deduce: 6, hubCalm: 2 };
  // 사건 스팟인가(거점/정문/복도/종결·이벤트 씬 제외)
  function isCaseScene(id) {
    const sc = sceneById(id);
    return !!(sc && !sc.noEvent && !sc.resolveEnding && !sc.event && id !== cfg.startScene);
  }
  function gainAwareness(base) {
    if (!base) return;
    const A = window.Game.Awareness;
    const before = state.awareness || 0;
    let delta = base;
    if (base > 0) {                                    // 상승만 난이도 가중(후퇴는 그대로)
      const mult = (A && A.riseMult) ? A.riseMult(state) : 1;
      delta = Math.round(base * mult);
    }
    let next = before + delta;
    // 인식 바닥: 한 번 '접근(75)'에 닿으면, 물러서도 '주시(50)' 아래로는 잊혀지지 않는다.
    if ((state.awarenessSeen || 0) >= 75) next = Math.max(next, 50);
    S.applyEffects(state, [{ type: "awareness", delta: next - before }]);
    const now = state.awareness || 0;
    if (now > (state.awarenessSeen || 0)) state.awarenessSeen = now;
    // 기록 침범: 처음 '접근(75)'에 닿는 순간, 보관소에 「조사관」 파일이 생긴다(1회 알림).
    if (now >= 75 && state.flags && !state.flags.observer_filed) {
      state.flags.observer_filed = true;
      log({ type: "voice", text: "…사건 기록 보관소에, 없던 파일이 하나 늘어 있다. 「조사관」." });
    }
  }
  // 환각/히든 선택지 노출: 이성 낮음(혼란/붕괴) OR 관측도 높음(주시 이상)
  function revealsHidden(state) {
    const A = window.Game.Awareness;
    return Sanity.showHallucinations(state) || !!(A && A.reveals && A.reveals(state));
  }

  /* ---------- 관측도 방해(환청·메시지·추격) ----------
     사건 스팟 진입 시, 관측도 단계 × 난이도 × 주체 유형에 따라 발생. */
  const TIER_RANK = { calm: 0, noticed: 1, watched: 2, approached: 3, caught: 4 };
  function awareItems(kind) {
    const ae = window.GameData.awarenessEvents;
    const arr = (ae && ae[kind]) || [];
    return Array.isArray(arr) ? arr : Object.keys(arr).map(function (k) { return arr[k]; });
  }
  function matchInterference(it, type, rank) {
    if (it.escalation) return false;          // 격화(코앞) 씬은 직접 발생 안 함(추격 분기에서만)
    const minRank = TIER_RANK[it.minTier] != null ? TIER_RANK[it.minTier] : 1;
    if (rank < minRank) return false;
    const types = it.types || ["*"];
    return types.indexOf("*") >= 0 || types.indexOf(type) >= 0;
  }
  function pick(arr) { return arr.length ? arr[Math.floor(Math.random() * arr.length)] : null; }

  function maybeInterfere(id, opts) {
    if (state.ending || opts.noEvent) return false;
    const A = window.Game.Awareness; if (!A) return false;
    const key = A.key(state);
    const rank = TIER_RANK[key] || 0;
    if (rank < 1) return false;                              // 잠잠: 방해 없음
    const hard = state.mode === "hard";
    const prob = ({ noticed: hard ? 0.45 : 0.24, watched: hard ? 0.65 : 0.4, approached: hard ? 0.85 : 0.6, caught: 1 })[key] || 0;
    if (Math.random() > prob) return false;
    const type = (window.GameData.activeCore && window.GameData.activeCore.type) || "*";

    // 접근(75)+ 단계: 일정 확률로 추격 이벤트(임시 씬)
    if (rank >= 3 && Math.random() < (hard ? 0.7 : 0.5)) {
      const chase = pick(awareItems("chases").filter(function (c) { return matchInterference(c, type, rank); }));
      if (chase) {
        state.eventReturn = id;
        commitScene(chase.id, {});                          // 추격 씬 진입(이벤트 씬 → 방해 재귀 없음)
        return true;
      }
    }
    // 그 외: 환청·불길한 메시지(로그 주입, 씬 이동 없음)
    const msg = pick(awareItems("messages").filter(function (m) { return matchInterference(m, type, rank); }));
    if (msg) log({ type: msg.voice ? "voice" : "event", text: msg.text });
    return false;
  }

  // 실제 씬 진입(onEnter/사망/엔딩 처리)
  function commitScene(id, opts) {
    opts = opts || {};
    const prevScene = state.currentScene;
    const sc = sceneById(id);
    if (!sc) {
      // 씬을 못 찾음(데이터 미로딩 등) → 빈 화면에 갇히지 않게 복귀처/거점으로 회복
      const fallback = state.eventReturn || cfg.hubScene || cfg.startScene;
      state.eventReturn = null;
      if (fallback && fallback !== id) { commitScene(fallback, { noEvent: true }); return; }
      state.currentScene = id; emit(); return;
    }
    state.currentScene = id;

    // 관측도: 거점(계단실)으로 물러서면 한숨 돌린다(약하게). 일반 스팟 진입만으로는 오르지 않는다.
    if (id === cfg.hubScene && (state.awareness || 0) > 0) gainAwareness(-AWARE.hubCalm);
    // 금지/심층 장소(awaken 태그) 첫 진입 — 주체의 흔적에 닿아 인식이 깊어진다.
    if (sc.awaken && state.visited.indexOf(id) === -1) gainAwareness(sc.awaken);

    // 이벤트 여운 감쇠 — 일반 이동으로 새 비이벤트 씬에 들어설 때마다 약해지다 사라진다.
    // (@return 복귀 씬은 noEvent라 감쇠하지 않음 → 그 장면이 가장 진한 여운)
    if (state.linger && !opts.noEvent && !sc.event && id !== prevScene) {
      state.linger.turns -= 1;
      if (state.linger.turns <= 0) state.linger = null;
    }

    const first = state.visited.indexOf(id) === -1;
    if (first) {
      state.visited.push(id);
      if (sc.onEnter) {
        const before = snapshotStats();
        S.applyEffects(state, sc.onEnter);
        if (!opts.silentLog) logStatDelta(before);
      }
    }

    if (checkDeath()) return;          // 진입 효과로 사망했는지
    if (sc.resolveEnding) { resolveEnding(); return; }
    if (isCaseScene(id) && maybeInterfere(id, opts)) return;   // 추격이 발생하면 그쪽이 화면을 잡는다
    emit();
  }

  /* ---------- 돌발 이벤트 판정 ---------- */
  function eventEligible(id) {
    const sc = sceneById(id);
    if (!sc || isEventScene(id)) return false;
    if (id === cfg.startScene || sc.resolveEnding || sc.noEvent) return false;
    return true;
  }

  function eventPool() {
    if (!data.events) return [];
    return Object.keys(data.events).filter(function (eid) {
      // 장소 전용(at) 이벤트는 무작위 풀에서 제외 — 별도 채널(firePlaceEvent)로만 발동.
      if (data.events[eid].at) return false;
      return state.eventsFired.indexOf(eid) === -1;
    });
  }

  /* ---------- 장소 전용 이벤트 ----------
     스팟 진입 시, 그 스팟(at) 전용 이벤트가 아직 안 떴으면 높은 확률로 발동(예산 무관). */
  function firePlaceEvent(id) {
    if (!data.events) return false;
    const hit = Object.keys(data.events).filter(function (eid) {
      return data.events[eid].at === id && state.placeEventsFired.indexOf(eid) === -1;
    });
    if (!hit.length) return false;
    const prob = (state.mode === "hard") ? 0.95 : 0.85;
    if (Math.random() > prob) return false;             // 이번엔 안 뜸 → 재진입 때 다시 기회
    const eid = hit[0];
    state.eventReturn = id;
    state.placeEventsFired.push(eid);
    state.movesSinceEvent = 0;
    commitScene(eid, {});
    return true;
  }

  function rollEventTrigger() {
    if (!eventPool().length) return false;
    const evcfg = cfg.events || {};
    const st = window.Game.Settings;
    const minOv = st ? st.get("eventMin") : null;
    const maxOv = st ? st.get("eventMax") : null;
    const target = (minOv != null) ? minOv : (evcfg.minPerGame != null ? evcfg.minPerGame : 3);
    const cap = (maxOv != null) ? maxOv : (evcfg.maxPerGame != null ? evcfg.maxPerGame : 5);
    if (state.eventsFired.length >= cap) return false;   // 상한 도달 시 더는 발생 안 함
    // 마지막 이벤트 이후 이동이 길수록 확률↑(pity)
    let p = 0.30 + 0.30 * (state.movesSinceEvent - 1);
    // 최소 발생수(3) 채우기 전엔 가중치↑, 이후엔 크게 낮춰 드물게
    p += (state.eventsFired.length < target) ? 0.30 : -0.35;
    p = Math.max(0.04, Math.min(1, p));
    return Math.random() < p;
  }

  function pickEvent() {
    const pool = eventPool();
    if (!pool.length) return null;
    const id = pool[Math.floor(Math.random() * pool.length)];
    return Object.assign({ id: id }, data.events[id]);
  }

  /* ---------- 선택지 필터링 ---------- */
  function availableChoices() {
    const sc = currentScene();
    if (!sc || !sc.choices) return [];
    const force = !!(window.Game.Settings && window.Game.Settings.get("forceHidden"));
    return sc.choices.filter(function (c) {
      // 1회성 선택지(once): 이미 사용했다면 목록에서 제거(다 쓴 증거 등이 죽은 버튼으로 남지 않게)
      if (c.once && isChosen(c.id)) return false;
      // 환각/히든 선택지: 이성<40(혼란/붕괴) 또는 관리자 강제표시일 때만 노출
      if ((c.hallucination || c.hidden) && !revealsHidden(state) && !force) return false;
      if (c.requires && !S.checkConditions(state, c.requires)) return false;
      return true;
    });
  }

  /* ---------- 선택 처리 ---------- */
  function choose(choiceId) {
    if (state.ending) return;
    const sc = currentScene();
    const c = (sc.choices || []).find(function (x) { return x.id === choiceId; });
    if (!c) return;

    // 보이지 않아야 할 선택지(조건 미충족)는 차단
    if (c.requires && !S.checkConditions(state, c.requires)) return;
    const force = !!(window.Game.Settings && window.Game.Settings.get("forceHidden"));
    if ((c.hallucination || c.hidden) && !revealsHidden(state) && !force) return;

    // 1회성 선택지: 이미 선택했다면 차단 + 사용 기록
    if (c.once) {
      if (isChosen(c.id)) return;
      state.chosen[chosenKey(sc.id, c.id)] = true;
    }

    if (c.hallucination) {
      log({ type: "event", text: "환각이 당신을 끌어당긴다…" });
    }

    if (c.check) {
      rollFor(c, false);
    } else {
      applyOutcome(c);
    }
  }

  /* ---------- 주사위 판정 ---------- */
  function rollFor(choice, isReroll) {
    // 관리자 난이도 보정(음수=어려움)을 판정 목표에 합산
    const mod = (window.Game.Settings && window.Game.Settings.get("difficultyMod")) || 0;
    const chk = mod ? Object.assign({}, choice.check, { difficulty: (choice.check.difficulty || 0) + mod }) : choice.check;
    const res = Dice.resolve(state, chk);
    rollSeq += 1;
    state.lastRoll = {
      seq: rollSeq, stat: res.stat, roll: res.roll, target: res.target,
      success: res.success, crit: res.crit, fumble: res.fumble
    };
    log({
      type: "roll",
      success: res.success,
      crit: res.crit,
      fumble: res.fumble,
      text: "[" + res.stat + "] " + res.roll + " / " + res.target + (res.gearBonus ? " (장비 +" + res.gearBonus + ")" : "") + " → " + Dice.label(res)
    });

    // 일반 실패 + 행운 충분 + 첫 굴림이면 재굴림 제안
    if (!res.success && !res.fumble && !isReroll &&
        (state.stats["행운"] || 0) >= cfg.dice.luckThreshold) {
      pending = { choice: choice, res: res };
      emit();
      return;
    }

    pending = null;
    resolveBranch(choice, res);
  }

  function luckReroll() {
    if (!pending) return;
    const choice = pending.choice;
    state.stats["행운"] = S.clampStat((state.stats["행운"] || 0) - cfg.dice.luckRerollCost);
    log({ type: "event", text: "행운을 소모해 운명을 다시 굴린다. (행운 -" + cfg.dice.luckRerollCost + ")" });
    rollFor(choice, true);
  }

  function declineReroll() {
    if (!pending) return;
    const p = pending;
    pending = null;
    resolveBranch(p.choice, p.res);
  }

  // 굴림 결과 → 분기(success/fail/crit/fumble) 선택 후 적용
  function resolveBranch(choice, res) {
    let branch = res.success ? choice.check.success : choice.check.fail;
    if (res.crit && choice.check.crit) branch = choice.check.crit;
    if (res.fumble && choice.check.fumble) branch = choice.check.fumble;

    // 펌블 공통 페널티(분기에서 별도 처리하지 않은 경우)
    if (res.fumble && !(choice.check.fumble)) {
      S.applyEffects(state, [{ type: "stat", stat: "이성", delta: -cfg.dice.fumblePenalty }]);
      log({ type: "event", text: "펌블! 정신이 크게 흔들린다. (이성 -" + cfg.dice.fumblePenalty + ")" });
    }
    applyOutcome(branch || {});
  }

  /* ---------- 결과(outcome) 적용 ----------
     outcome: { log?, effects?, goto? } — 선택지/분기/아이템 사용 공용 */
  function applyOutcome(outcome) {
    if (outcome.log) log({ type: "event", text: outcome.log });
    if (outcome.effects) S.applyEffects(state, outcome.effects);
    // 관측도: '핵심 단서(정답 조합)'를 캐낼 때만 — 진실에 다가설수록 주체가 당신을 알아챈다.
    if (outcome.effects) outcome.effects.forEach(function (e) {
      if (e.type !== "clue" || !e.case || !e.id) return;
      const cs = data.cases && data.cases[e.case];
      const sol = (cs && cs.deduction && cs.deduction.solution) || [];
      if (sol.indexOf(e.id) >= 0) gainAwareness(AWARE.keyClue);
    });
    if (checkDeath()) return;
    if (outcome.goto) enterScene(outcome.goto);
    else emit();
  }

  /* ---------- 아이템 사용 ---------- */
  function useItem(itemId) {
    if (state.ending) return;
    if (state.inventory.indexOf(itemId) === -1) return;
    const item = data.items[itemId];
    if (!item || !item.use) return;
    const u = item.use;

    if (u.usableScenes && u.usableScenes.indexOf(state.currentScene) === -1) {
      log({ type: "event", text: "지금 여기서는 " + item.name + "을(를) 쓸 곳이 없다." });
      emit();
      return;
    }

    if (u.log) log({ type: "event", text: u.log });
    if (u.effects) S.applyEffects(state, u.effects);
    if (u.consume) {
      const i = state.inventory.indexOf(itemId);
      if (i >= 0) state.inventory.splice(i, 1);
    }
    if (checkDeath()) return;
    if (u.goto) enterScene(u.goto);
    else emit();
  }

  /* ---------- 사망 판정 ---------- */
  function checkDeath() {
    if ((state.stats["체력"] || 0) <= 0 || (state.stats["이성"] || 0) <= 0) {
      resolveEnding("bad");
      return true;
    }
    return false;
  }

  /* ---------- 엔딩 판정 ---------- */
  function resolveEnding(forcedId) {
    let ending = null;
    if (forcedId) {
      ending = data.endings.find(function (e) { return e.id === forcedId; });
    }
    if (!ending) {
      for (const e of data.endings) {
        if (S.checkConditions(state, e.conditions)) { ending = e; break; }
      }
    }
    if (!ending) ending = data.endings[data.endings.length - 1];
    state.ending = ending.id;
    pending = null;
    emit();
  }

  function endingData() {
    if (!state || !state.ending) return null;
    return data.endings.find(function (e) { return e.id === state.ending; }) || null;
  }

  /* ---------- 관리자(디버그) 훅 ---------- */
  function setStat(name, val) {
    if (!state) return;
    state.stats[name] = S.clampStat(val | 0);
    emit();
  }
  function forceEvent(id) {
    if (!state || !data.events) return;
    const ids = Object.keys(data.events);
    if (!ids.length) return;
    let eid = (id && data.events[id]) ? id : ids[Math.floor(Math.random() * ids.length)];
    if (!isEventScene(state.currentScene)) state.eventReturn = state.currentScene;
    else if (!state.eventReturn) state.eventReturn = cfg.startScene;
    if (state.eventsFired.indexOf(eid) === -1) state.eventsFired.push(eid);
    state.movesSinceEvent = 0;
    commitScene(eid, {});
  }
  function gotoScene(id) {
    if (!state || !sceneById(id)) return;
    state.eventReturn = null;
    commitScene(id, {});
  }
  function revealAllTales() {
    if (!state) return;
    Object.keys(data.tales || {}).forEach(function (tid) {
      if (data.tales[tid].category !== "금기" && state.tales.indexOf(tid) === -1) state.tales.push(tid);
    });
    emit();
  }
  function clearTales() {
    if (!state) return;
    state.tales = [];
    emit();
  }
  function eventIds() { return Object.keys(data.events || {}); }
  function sceneIds() { return Object.keys(data.scenes || {}); }

  // 관측도 디버그 훅
  function setAwareness(n) {
    if (!state) return;
    state.awareness = Math.max(0, Math.min(100, n | 0));
    emit();
  }
  function setMode(m) {
    if (!state) return;
    state.mode = (m === "hard") ? "hard" : "easy";
    emit();
  }
  function awarenessMessages() {
    const ae = window.GameData.awarenessEvents;
    return ((ae && ae.messages) || []).map(function (m, i) {
      return { i: i, minTier: m.minTier, types: (m.types || ["*"]).join(","), text: m.text };
    });
  }
  function awarenessChaseList() {
    const ae = window.GameData.awarenessEvents;
    const c = (ae && ae.chases) || {};
    return Object.keys(c).map(function (id) {
      return { id: id, minTier: c[id].minTier, types: (c[id].types || ["*"]).join(",") };
    });
  }
  function forceAwarenessMessage(idx) {
    const ae = window.GameData.awarenessEvents;
    const msgs = (ae && ae.messages) || [];
    if (!msgs.length || !state) return;
    const m = (idx != null && msgs[idx]) ? msgs[idx] : msgs[Math.floor(Math.random() * msgs.length)];
    if (m) { log({ type: m.voice ? "voice" : "event", text: m.text }); emit(); }
  }
  function forceAwarenessChase(id) {
    const ae = window.GameData.awarenessEvents;
    const chases = (ae && ae.chases) || {};
    const ids = Object.keys(chases);
    if (!ids.length || !state) return;
    const cid = (id && chases[id]) ? id : ids[Math.floor(Math.random() * ids.length)];
    if (!isEventScene(state.currentScene)) state.eventReturn = state.currentScene;
    else if (!state.eventReturn) state.eventReturn = cfg.hubScene || cfg.startScene;
    commitScene(cid, {});
  }

  /* ---------- 조사형: 단서 / 추리 ---------- */
  function getCase(caseId) { return (data.cases && data.cases[caseId]) || null; }
  function caseIds() { return data.cases ? Object.keys(data.cases) : []; }
  function getClues(caseId) {
    return (state && state.clues && state.clues[caseId]) ? state.clues[caseId].slice() : [];
  }
  function cluesCount(caseId) { return getClues(caseId).length; }
  function isSolved(caseId) {
    return !!(state && state.solvedCases && state.solvedCases.indexOf(caseId) >= 0);
  }
  function canDeduce(caseId) {
    const c = getCase(caseId);
    if (!c || !c.deduction || isSolved(caseId)) return false;
    return cluesCount(caseId) >= (c.deduction.requiredClues || 1);
  }
  // 단서 조합형 추리: 선택한 단서 집합이 정답 조합과 일치하면 진실 규명
  function solveDeduction(caseId, selected) {
    const c = getCase(caseId);
    if (!c || !c.deduction || !state) return { ok: false, reason: "no-case" };
    if (isSolved(caseId)) return { ok: true, already: true, truth: c.deduction.truth };

    const sol = c.deduction.solution || [];
    const owned = getClues(caseId);
    const valid = (selected || []).filter(function (id) { return owned.indexOf(id) >= 0; });
    const setEqual = valid.length === sol.length &&
      sol.every(function (id) { return valid.indexOf(id) >= 0; });

    if (setEqual) {
      if (state.solvedCases.indexOf(caseId) === -1) state.solvedCases.push(caseId);
      state.flags[caseId + "_solved"] = true;   // 예: music_piano_solved
      log({ type: "event", text: "[추리 성공] 「" + c.name + "」의 진실을 규명했다." });
      gainAwareness(AWARE.deduce);               // 진실 규명 — 주체가 당신을 또렷이 인식한다
      emit();
      return { ok: true, truth: c.deduction.truth };
    }
    // 오답: 이성 소모 + 힌트
    state.stats["이성"] = S.clampStat((state.stats["이성"] || 0) - 2);
    log({ type: "event", text: "[추리] 단서들이 아직 하나로 들어맞지 않는다. (이성 -2)" });
    emit();
    if (checkDeath()) return { ok: false, dead: true };
    return { ok: false, hint: c.deduction.hint };
  }

  /* ---------- 보조: 스탯 변화 로그 ---------- */
  function snapshotStats() { return Object.assign({}, state.stats); }
  function logStatDelta(before) {
    cfg.statOrder.forEach(function (k) {
      const d = (state.stats[k] || 0) - (before[k] || 0);
      if (d !== 0) {
        log({ type: "event", text: k + (d > 0 ? " +" : " ") + d });
      }
    });
  }

  return {
    onChange: onChange,
    start: start,
    getState: getState,
    getPending: getPending,
    currentScene: currentScene,
    availableChoices: availableChoices,
    isChosen: isChosen,
    choose: choose,
    luckReroll: luckReroll,
    declineReroll: declineReroll,
    useItem: useItem,
    endingData: endingData,
    // 관리자 훅
    setStat: setStat,
    forceEvent: forceEvent,
    gotoScene: gotoScene,
    revealAllTales: revealAllTales,
    clearTales: clearTales,
    eventIds: eventIds,
    sceneIds: sceneIds,
    setAwareness: setAwareness,
    setMode: setMode,
    awarenessMessages: awarenessMessages,
    awarenessChaseList: awarenessChaseList,
    forceAwarenessMessage: forceAwarenessMessage,
    forceAwarenessChase: forceAwarenessChase,
    // 조사형
    getCase: getCase,
    caseIds: caseIds,
    getClues: getClues,
    cluesCount: cluesCount,
    isSolved: isSolved,
    canDeduce: canDeduce,
    solveDeduction: solveDeduction
  };
})();
