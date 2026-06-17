/* =========================================================
   awareness_events.js — 관측도(노출도) 방해 이벤트 풀
   - messages: 환청·불길한 메시지(로그만 주입, 씬 이동 없음)
   - chases:   추격 이벤트(임시 씬, 선택지 + goto:"@return")
       · fx:"chase" 인 씬은 추격 모드 연출(쿵쿵 심장박동·조여드는 어둠).
       · escalation:true 인 씬(코앞)은 직접 발생하지 않고, 추격 실패 분기에서만 진입.
       · {type:"fx",kind:"lunge"} 효과로 '덮침' 순간 줌-펀치 스케어.
   각 항목 minTier(calm/noticed/watched/approached/caught) 이상 + types 일치 시 후보.
   엔진(maybeInterfere)이 관측도 단계·난이도·유형에 따라 사건 스팟 진입 시 발생.
   ========================================================= */
window.GameData = window.GameData || {};

/* 이벤트 여운(aftermath) — 이벤트 직후 1~2개 장면의 지문 앞에 얹히는 한 줄.
   각 태그 [강(turns≥2), 약(turns==1)]. 누락 태그는 shaken 폴백. */
window.GameData.aftermath = {
  lines: {
    chased: [
      "아직도 심장이 쿵쿵 뛴다. 등 뒤가 자꾸 신경 쓰여, 발걸음이 저도 모르게 빨라진다.",
      "겨우 숨을 고른다. 그래도 자꾸, 어깨 너머를 돌아보게 된다."
    ],
    grabbed: [
      "어깨를 움켜쥐던 차가운 손의 감촉이 가시지 않는다. 자꾸 옷깃을 매만지게 된다.",
      "아직 어깨가 시리다. 무엇이 스치기만 해도 소스라칠 것 같다."
    ],
    saw: [
      "방금 본 그 얼굴이 눈앞에 어른거린다. 어둠을 자꾸 곁눈질하게 된다.",
      "잔상이 좀처럼 지워지지 않는다. 한곳에 시선을 두기가 어렵다."
    ],
    mob: [
      "사방에서 좁혀 오던 눈빛들이 아직 따라붙는 듯하다. 작은 인기척에도 멈칫한다.",
      "골목마다 누군가 지켜보는 것 같다. 저도 모르게 발소리를 죽이게 된다."
    ],
    shaken: [
      "방금 일을 떠올리자 손끝이 가늘게 떨린다. 숨을 고르고, 다시 집중한다.",
      "아직 가슴이 두근거린다. 그래도, 계속해야 한다."
    ]
  }
};

/* 조사관 파일 — 관측도가 '접근(75)'을 넘으면 보관소에 생겨나는, 주체가 당신을 적은 기록.
   초반엔 내가 사건을 조사하지만, 이때부턴 사건이 나를 조사한다. tier로 escalate. */
window.GameData.observerFile = {
  approached: {
    title: "조사관 — 신원 미상",
    head: "보관소 깊숙한 곳, 당신의 손으로 만들지 않은 파일이 하나 끼어 있다.",
    lines: [
      "이름: ____  (적다 만 듯, 빈칸으로 남아 있다.)",
      "그는 마을과 학교의 괴담을 차례로 들쑤시고 다닌다.",
      "그는 무서워한다. 그런데도, 멈추지 않는다.",
      "그는 자꾸 뒤를 돌아본다. — 이제, 누가 누구를 쫓는 걸까."
    ]
  },
  caught: {
    title: "조사관 — 너",
    head: "파일은 어느새 더 두꺼워져 있다. 펼치자, 첫 줄에 또렷이 — 당신의 이름이 적혀 있다.",
    lines: [
      "그는 진실에 너무 가까이 왔다.",
      "그는 왜, 이렇게까지 하는 걸까. 누구의 부탁도 아니었는데.",
      "그는 곧, 자신이 무엇을 마주하게 될지 안다.",
      "그리고 나는 — 그를, 아주 오래 기다렸다."
    ]
  }
};

window.GameData.awarenessEvents = {
  /* 관측도가 오를수록 — 정체불명의 기척 → 점점 '한 인물'의 목소리로.
     voice:true 인 라인은 주체가 당신에게 직접 거는 말(로그에서 속삭임체로 구분 표시). */
  messages: [
    // --- 인지(25): 기척·환청, 아직은 정체불명 ---
    { minTier: "noticed", types: ["*"], text: "복도 저편에서 누군가 당신의 이름을 부른 것 같다. 돌아보지만, 아무도 없다." },
    { minTier: "noticed", types: ["*"], text: "등 뒤에서 무언가 스치는 기척. 손전등을 돌리면, 빈 어둠뿐이다." },
    { minTier: "noticed", types: ["*"], text: "어딘가에서 똑, 똑 — 물 떨어지는 소리. 분명 조금 전까진 없던 소리다." },
    { minTier: "noticed", types: ["*"], voice: true, text: "…  — 잡음 속에 섞인 한 음절. 말이라기엔 흐릿하고, 환청이라기엔 너무 또렷하다." },
    { minTier: "noticed", types: ["원혼형"], text: "아주 작게, 끊긴 멜로디가 들린다. 분명 아무도 없는데, 누군가 흥얼거린다." },
    { minTier: "noticed", types: ["집단광기형"], text: "처마 밑 누군가의 시선이 닿는다. 고개를 들면, 빈 골목뿐이다." },

    // --- 주시(50): 기록 변조 + 짧게 말을 걸기 시작한다 ---
    { minTier: "watched", types: ["*"], text: "방금 적은 수첩의 글씨가, 쓰지 않은 문장으로 번져 있다 — 「그만 찾아.」" },
    { minTier: "watched", types: ["*"], text: "손전등 불빛이 한 박자 늦게 따라온다. 그림자가, 제 주인을 앞선다." },
    { minTier: "watched", types: ["*"], voice: true, text: "…왜, 찾고 있지?  — 묻는 듯한 속삭임이 귓전에 닿는다. 분명, 당신에게 한 말이다." },
    { minTier: "watched", types: ["*"], voice: true, text: "그만 둬.  어디서랄 것도 없이, 나직한 목소리가 그렇게 말한다." },
    { minTier: "watched", types: ["원혼형"], voice: true, text: "…너도, 어차피 잊어버릴 거잖아.  유리창에 비친 당신 뒤에서, 교복 자락이 스친다." },
    { minTier: "watched", types: ["집단광기형"], voice: true, text: "외지인이…  멀찍이 선 사람들 사이에서, 누군가 당신을 두고 그렇게 중얼거린다." },

    // --- 접근(75): 등 뒤에서, 또렷이 마주 보며 ---
    { minTier: "approached", types: ["*"], text: "등 뒤 발소리가, 당신의 걸음과 정확히 같은 박자로 따라붙는다. 멈추면, 그것도 멈춘다." },
    { minTier: "approached", types: ["*"], voice: true, text: "여기까지… 왔네.  바로 등 뒤에서, 목소리가 또렷하게 당신을 마주한다." },
    { minTier: "approached", types: ["*"], voice: true, text: "돌아가.  이번엔 부탁이 아니다. 경고다." },
    { minTier: "approached", types: ["원혼형"], voice: true, text: "귓가에 축축한 숨이 닿는다.  …같이, 있어 줄래?" },
    { minTier: "approached", types: ["집단광기형"], voice: true, text: "사방의 웅성거림이 한 문장으로 모인다.  외지인은… 산으로." },

    // --- 포착(100): 이름을 부르며, 하나의 인격으로 ---
    { minTier: "caught", types: ["*"], voice: true, text: "넌… 누구 편이야?  목소리가, 처음으로 당신의 이름을 부른다." },
    { minTier: "caught", types: ["원혼형"], voice: true, text: "네가 와 줄 줄, 알았어.  그 애가, 아주 가까이서 웃는다." },
    { minTier: "caught", types: ["집단광기형"], voice: true, text: "마을이 한목소리로 당신의 이름을 부른다.  …이제, 네 차례야." }
  ],

  chases: {
    /* ===== 공용 추격 — 발소리 ===== */
    aware_chase_steps: {
      id: "aware_chase_steps", event: true, fx: "chase", location: "— 추격", minTier: "approached", types: ["*"], linger: { tag: "chased", turns: 2 },
      text: "쿵, 쿵. 등 뒤의 발소리가 당신의 심장 소리와 뒤섞인다. 분명, 아까보다 가깝다. 그것이 당신을 쫓고 있다.",
      choices: [
        { id: "hide", text: "숨을 죽이고 어둠에 몸을 붙인다.",
          check: { stat: "담력", difficulty: -5,
            crit:    { log: "완벽히 숨었다. 그것은 코앞을 지나, 어둠 저편으로 멀어진다.", effects: [{ type: "awareness", delta: -16 }], goto: "@return" },
            success: { log: "그늘에 몸을 붙인다. 젖은 발소리가 바로 옆을 스쳐 지나간다. 숨이 멎는다.", effects: [{ type: "awareness", delta: -10 }, { type: "stat", stat: "이성", delta: -3 }], goto: "@return" },
            fail:    { log: "발밑에서 무언가 밟히는 소리. 발소리가 — 뚝, 멈춘다. 그리고 곧장 이쪽으로.", effects: [{ type: "fx", kind: "lunge" }], goto: "aware_close_grab" } } },
        { id: "lightoff", text: "손전등을 끄고, 벽을 더듬어 움직인다.",
          check: { stat: "관찰", difficulty: -8,
            crit:    { log: "어둠에 눈을 맡긴 채, 소리 없이 빠져나온다. 등 뒤의 기척이 길을 잃는다.", effects: [{ type: "awareness", delta: -20 }], goto: "@return" },
            success: { log: "빛을 죽이자 그것도 잠시 멈칫한다. 그 틈에 모퉁이를 돈다.", effects: [{ type: "awareness", delta: -12 }, { type: "stat", stat: "이성", delta: -4 }], goto: "@return" },
            fail:    { log: "어둠 속에서 방향을 잃는다. 손끝에 — 차갑고 축축한 것이 닿는다.", effects: [{ type: "fx", kind: "lunge" }, { type: "stat", stat: "이성", delta: -3 }], goto: "aware_close_grab" } } },
        { id: "run", text: "뒤도 돌아보지 않고 달린다.",
          log: "심장이 터질 듯 달린다. 등 뒤의 소리가 가까스로 멀어진다 — 아직은.", effects: [{ type: "stat", stat: "체력", delta: -7 }, { type: "awareness", delta: -12 }], goto: "@return" },
        { id: "salt", text: "굵은 소금을 한 줌 뿌린다.", requires: { item: ["salt"] },
          log: "소금이 흩날리자, 쫓던 기척이 비명도 없이 흩어진다. 잠시, 정적.", effects: [{ type: "item", item: "salt", op: "remove" }, { type: "awareness", delta: -22 }], goto: "@return" }
      ]
    },
    /* 코앞 — 어깨를 잡힘(격화) */
    aware_close_grab: {
      id: "aware_close_grab", event: true, fx: "chase", escalation: true, location: "— 코앞", linger: { tag: "grabbed", turns: 2 },
      text: "차갑게 젖은 손이 어깨를 움켜쥔다. 귓가에 들러붙는 숨소리. 돌아보면 안 된다는 걸, 본능이 안다.",
      choices: [
        { id: "wrench", text: "있는 힘껏 뿌리치고 내달린다.",
          check: { stat: "체력", difficulty: -10,
            crit:    { log: "팔을 비틀어 손아귀를 빠져나온다. 한 번도 돌아보지 않고 달린다.", effects: [{ type: "awareness", delta: -14 }, { type: "stat", stat: "체력", delta: -5 }], goto: "@return" },
            success: { log: "손톱이 옷을 긁는다. 천이 찢어지는 소리와 함께, 간신히 떨어져 나온다.", effects: [{ type: "stat", stat: "체력", delta: -9 }, { type: "awareness", delta: -8 }], goto: "@return" },
            fail:    { log: "뿌리치려 할수록 더 깊이 파고든다. 손가락이 — 다섯 개보다, 많다.", effects: [{ type: "fx", kind: "lunge" }, { type: "stat", stat: "체력", delta: -14 }, { type: "stat", stat: "이성", delta: -10 }, { type: "awareness", delta: -6 }], goto: "@return" } } },
        { id: "salt2", text: "남은 소금을 어깨 너머로 흩뿌린다.", requires: { item: ["salt"] },
          log: "어깨 너머로 소금을 뿌리자, 손아귀의 한기가 비명처럼 흩어진다.", effects: [{ type: "item", item: "salt", op: "remove" }, { type: "awareness", delta: -18 }], goto: "@return" },
        { id: "freeze", text: "눈을 질끈 감고, 숨을 멈춘다. 없는 척.",
          check: { stat: "담력", difficulty: -14,
            crit:    { log: "돌처럼 굳은 당신을 한참 들여다보던 그것은 — 흥미를 잃은 듯, 손을 거둔다.", effects: [{ type: "awareness", delta: -16 }, { type: "stat", stat: "이성", delta: -6 }], goto: "@return" },
            success: { log: "심장이 멎을 듯한 시간이 흐르고, 손의 무게가 천천히 사라진다.", effects: [{ type: "stat", stat: "이성", delta: -10 }, { type: "awareness", delta: -6 }], goto: "@return" },
            fail:    { log: "참던 숨이 새어 나온 순간, 그것이 당신을 홱 끌어당긴다. 시야가 검게 꺼진다.", effects: [{ type: "fx", kind: "lunge" }, { type: "stat", stat: "이성", delta: -16 }, { type: "stat", stat: "체력", delta: -8 }], goto: "@return" } } }
      ]
    },

    /* ===== 원혼형 — 그 애가 다가온다 ===== */
    aware_chase_haunt: {
      id: "aware_chase_haunt", event: true, fx: "chase", location: "— 출현", minTier: "approached", types: ["원혼형"], linger: { tag: "saw", turns: 2 },
      text: "거울마다, 복도 끝마다 — 그 애가 서 있다. 눈을 깜빡일 때마다, 한 걸음씩 가까워진다. 다음에 깜빡이면, 코앞일 것이다.",
      choices: [
        { id: "look_away", text: "눈을 마주치지 않고, 부적을 꼭 쥔다.", requires: { item: ["charm"] },
          log: "부적을 쥐자 들끓던 머릿속이 가라앉는다. 다음 순간, 그 애는 사라지고 없다.", effects: [{ type: "awareness", delta: -16 }, { type: "stat", stat: "이성", delta: 4 }], goto: "@return" },
        { id: "call_name", text: "수첩에 적어 둔 그 애의 이름을, 조용히 부른다.",
          check: { stat: "이성", difficulty: -8,
            crit:    { log: "이름을 부르자, 그 애가 처음으로 멈춘다. 잠시 당신을 보던 그 애는, 슬픈 얼굴로 물러난다.", effects: [{ type: "awareness", delta: -18 }, { type: "stat", stat: "담력", delta: 2 }], goto: "@return" },
            success: { log: "이름에 그 애가 흠칫한다. 그 틈에 당신은 시선을 거두고 물러난다.", effects: [{ type: "awareness", delta: -10 }, { type: "stat", stat: "이성", delta: -4 }], goto: "@return" },
            fail:    { log: "틀린 이름이었을까. 그 애의 입이 — 귀밑까지 찢어진다. 눈 깜빡할 새, 코앞이다.", effects: [{ type: "fx", kind: "lunge" }, { type: "stat", stat: "이성", delta: -8 }], goto: "aware_close_face" } } },
        { id: "endure", text: "도망치지 않고, 그 애의 눈을 마주 본다.",
          check: { stat: "담력", difficulty: -12,
            crit:    { log: "당신이 물러서지 않자, 그 애는 천천히 거울 속으로 잠긴다. 한 번, 손을 흔들면서.", effects: [{ type: "awareness", delta: -18 }], goto: "@return" },
            success: { log: "버텨 낸다. 그 애의 형상이 흐려지며 복도 끝으로 물러난다.", effects: [{ type: "awareness", delta: -10 }, { type: "stat", stat: "이성", delta: -6 }], goto: "@return" },
            fail:    { log: "눈을 마주친 순간, 그 애의 얼굴이 당신의 얼굴로 바뀐다. 어느 쪽이 진짜인지 — 코앞에서.", effects: [{ type: "fx", kind: "lunge" }, { type: "stat", stat: "이성", delta: -6 }], goto: "aware_close_face" } } },
        { id: "flee_h", text: "불빛을 등지고 무작정 달아난다.",
          log: "수많은 그 애를 등지고 달린다. 등 뒤에서, 멈춰 선 발소리가 뚝 끊긴다.", effects: [{ type: "stat", stat: "체력", delta: -6 }, { type: "awareness", delta: -12 }], goto: "@return" }
      ]
    },
    /* 코앞 — 얼굴이 코앞(격화, 원혼형) */
    aware_close_face: {
      id: "aware_close_face", event: true, fx: "chase", escalation: true, location: "— 코앞", linger: { tag: "saw", turns: 2 },
      text: "숨결이 닿을 만큼 가까이, 뭉개진 얼굴이 당신을 들여다본다. 텅 빈 눈 속에서, 무언가 당신을 부른다.",
      choices: [
        { id: "charm2", text: "부적을 그 얼굴에 들이민다.", requires: { item: ["charm"] },
          log: "부적이 닿자 얼굴이 일그러지며 빨려 들어가듯 사라진다. 손끝이 새까맣게 그을렸다.", effects: [{ type: "item", item: "charm", op: "remove" }, { type: "awareness", delta: -16 }, { type: "stat", stat: "이성", delta: -4 }], goto: "@return" },
        { id: "pity", text: "두려움을 누르고, 그 애에게 '미안하다'고 말한다.",
          check: { stat: "이성", difficulty: -12,
            crit:    { log: "그 한마디에, 텅 빈 눈에 물기가 어린다. 그 애는 천천히, 당신을 놓아준다.", effects: [{ type: "awareness", delta: -16 }, { type: "stat", stat: "담력", delta: 3 }], goto: "@return" },
            success: { log: "그 애가 멈칫한 사이, 당신은 뒷걸음으로 거리를 벌린다.", effects: [{ type: "stat", stat: "이성", delta: -8 }, { type: "awareness", delta: -6 }], goto: "@return" },
            fail:    { log: "말은 목에 걸려 나오지 않는다. 차가운 손이 당신의 얼굴을 감싼다. 시야가 꺼진다.", effects: [{ type: "fx", kind: "lunge" }, { type: "stat", stat: "이성", delta: -18 }, { type: "stat", stat: "체력", delta: -6 }], goto: "@return" } } },
        { id: "shoveaway", text: "비명을 지르며 밀치고 달아난다.",
          check: { stat: "체력", difficulty: -8,
            success: { log: "허공을 밀치는 감각과 함께, 당신은 복도로 굴러 나온다. 등 뒤에서 곡소리가 멀어진다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -6 }, { type: "awareness", delta: -8 }], goto: "@return" },
            fail:    { log: "손은 그 애를 통과한다. 균형을 잃고 넘어진 당신 위로, 어둠이 덮친다.", effects: [{ type: "fx", kind: "lunge" }, { type: "stat", stat: "체력", delta: -12 }, { type: "stat", stat: "이성", delta: -12 }], goto: "@return" } } }
      ]
    },

    /* ===== 집단광기형 — 등불 행렬 ===== */
    aware_chase_mob: {
      id: "aware_chase_mob", event: true, fx: "chase", location: "— 포위", minTier: "approached", types: ["집단광기형"], linger: { tag: "mob", turns: 2 },
      text: "안개 속, 등불 행렬이 말없이 당신을 향해 좁혀 온다. 얼굴 없는 마을 사람들. 발소리도 없이, 다만 가까워진다.",
      choices: [
        { id: "blend", text: "고개를 숙이고 행렬에 섞여 빠져나간다.",
          check: { stat: "관찰", difficulty: -5,
            crit:    { log: "그들의 걸음에 자연스레 섞여, 아무도 모르게 행렬을 빠져나온다.", effects: [{ type: "awareness", delta: -16 }], goto: "@return" },
            success: { log: "틈을 노려 골목으로 빠진다. 등불들이 잠시 멈칫하더니, 다시 산 쪽으로 향한다.", effects: [{ type: "awareness", delta: -10 }, { type: "stat", stat: "이성", delta: -3 }], goto: "@return" },
            fail:    { log: "낯선 걸음걸이가 들통난다. 일제히 멈춘 등불들이, 한꺼번에 이쪽을 향한다.", effects: [{ type: "fx", kind: "lunge" }], goto: "aware_close_mob" } } },
        { id: "dark_alley", text: "등불을 등지고 가장 어두운 골목으로 숨어든다.",
          check: { stat: "담력", difficulty: -8,
            crit:    { log: "칠흑 같은 고샅에 몸을 숨긴다. 등불 행렬이 코앞을 지나 산으로 사라진다.", effects: [{ type: "awareness", delta: -18 }], goto: "@return" },
            success: { log: "어둠에 몸을 맡긴다. 횃불 빛이 담을 핥고 지나간다. 들키지 않았다.", effects: [{ type: "awareness", delta: -10 }, { type: "stat", stat: "이성", delta: -4 }], goto: "@return" },
            fail:    { log: "막다른 골목이었다. 등불들이 입구를 가득 메운다. 빠져나갈 곳이 없다.", effects: [{ type: "fx", kind: "lunge" }, { type: "stat", stat: "이성", delta: -4 }], goto: "aware_close_mob" } } },
        { id: "run_m", text: "골목을 꺾어 무작정 달린다.",
          log: "좁은 고샅을 내달려 가까스로 따돌린다. 등 뒤로 웅성거림이 멀어진다.", effects: [{ type: "stat", stat: "체력", delta: -7 }, { type: "awareness", delta: -12 }], goto: "@return" }
      ]
    },
    /* 코앞 — 손들이 붙든다(격화, 집단광기형) */
    aware_close_mob: {
      id: "aware_close_mob", event: true, fx: "chase", escalation: true, location: "— 포위", linger: { tag: "mob", turns: 2 },
      text: "수많은 손이 사방에서 옷자락을 붙든다. 탈 너머의 눈들이 당신을 응시한다. 낮은 합창. 「제물은, 산으로.」",
      choices: [
        { id: "breakout", text: "손들을 뿌리치고 포위를 뚫는다.",
          check: { stat: "체력", difficulty: -10,
            success: { log: "몸을 던지듯 손들을 헤치고 나온다. 옷이 찢기고, 살갗이 쓸리지만 — 살았다.", effects: [{ type: "stat", stat: "체력", delta: -10 }, { type: "awareness", delta: -10 }], goto: "@return" },
            fail:    { log: "수십 개의 손이 당신을 들어 올린다. 발이 땅에서 떨어진다. 산 쪽으로, 산 쪽으로.", effects: [{ type: "fx", kind: "lunge" }, { type: "stat", stat: "체력", delta: -14 }, { type: "stat", stat: "이성", delta: -10 }], goto: "@return" } } },
        { id: "salt_m", text: "굵은 소금을 사방에 흩뿌린다.", requires: { item: ["salt"] },
          log: "소금이 흩날리자 손들이 움찔 물러난다. 그 틈으로 몸을 던져 빠져나온다.", effects: [{ type: "item", item: "salt", op: "remove" }, { type: "awareness", delta: -16 }], goto: "@return" },
        { id: "shout", text: "「나는 너희가 무슨 짓을 했는지 안다!」 하고 외친다.",
          check: { stat: "담력", difficulty: -12,
            crit:    { log: "그 한마디에 손들이 일제히 굳는다. 동요한 틈을 노려, 당신은 어둠 속으로 사라진다.", effects: [{ type: "awareness", delta: -14 }, { type: "stat", stat: "담력", delta: 2 }], goto: "@return" },
            success: { log: "잠시 웅성임이 멎는다. 그 짧은 침묵을 틈타 몸을 빼낸다.", effects: [{ type: "stat", stat: "이성", delta: -6 }, { type: "awareness", delta: -6 }], goto: "@return" },
            fail:    { log: "외침은 합창에 묻힌다. 더 많은 손이 당신을 움켜쥔다. 발끝이 땅을 떠난다.", effects: [{ type: "fx", kind: "lunge" }, { type: "stat", stat: "체력", delta: -10 }, { type: "stat", stat: "이성", delta: -12 }], goto: "@return" } } }
      ]
    }
  }
};
