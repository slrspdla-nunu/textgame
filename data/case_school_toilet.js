/* =========================================================
   case_school_toilet.js — 사건: 「3층 여자 화장실의 셋째 칸」 (EP.1 학교)
   -----------------------------------------------------------
   ★ case_school_music.js 의 표준 형식을 그대로 따른다.
   - window.GameData._cases.<caseId> 에 사건 1개를 등록(조립기가 에피소드로 묶음).
   - 씬(조사 지점) id 는 caseId 로 prefix 해 충돌을 막는다.
   - 단서 획득: effect {type:"clue", case:"<caseId>", id:"<clueId>"}
   - 같은 단서 재획득 방지/재시도: requires {notClue:[{case,id}]}
   - 판정 분기(success/fail/crit)의 이동은 반드시 '분기 안'에 goto 를 둔다(choice 레벨 goto는 무시됨).
   - 'back' 류 이동과 추격 종료는 meta.hub("school_floor3")로 간다.
   - 사건 해결은 추리(engine.solveDeduction)가 처리 → 별도 종결 씬 불필요.
   ========================================================= */
window.GameData = window.GameData || {};
window.GameData._cases = window.GameData._cases || {};

window.GameData._cases.school_toilet = {
  meta: {
    id: "school_toilet",
    episode: "school",
    name: "3층 여자 화장실의 셋째 칸",
    rumor: "셋째 칸 문을 두드리면, 빨간 종이 줄까 파란 종이 줄까 묻는 목소리가 답한다. 어느 쪽을 골라도 끝이 좋지 않다 — 빨강은 피로, 파랑은 질식으로.",
    persons: ["셋째 칸의 여학생", "빨강·파랑 종이를 묻던 아이들"],
    location: "본관 3층 여자 화장실",
    difficulty: "중",
    startSpot: "school_toilet_room",
    hub: "school_floor3"
  },

  clues: {
    ribbon:     { name: "찢긴 머리 리본",      desc: "셋째 칸 문틈에 끼인 빨간 머리 리본. 반쯤 찢겨, 누군가 붙들렸던 듯 끝이 너덜거린다." },
    complaint:  { name: "구겨진 신고 쪽지",    desc: "휴지통 깊숙이 구겨 박힌 쪽지. '제발 도와주세요, 더는 못 견디겠어요'—따돌림을 호소하는 글씨가 떨리고 있다." },
    drain_hair: { name: "배수구의 머리카락 뭉치", desc: "바닥 배수구를 틀어막은 검은 머리카락 뭉치. 한 사람 머리에서 통째로 뜯겨 나온 양이다." },
    stall_key:  { name: "셋째 칸 잠금 열쇠",   desc: "셋째 칸 문에 채워진 낡은 자물쇠의 열쇠. 세면대 거울 뒤에 테이프로 숨겨져 있었다." },
    carving:    { name: "칸 안쪽에 새긴 이름", desc: "셋째 칸 '안쪽' 벽을 손톱으로 긁어 새긴 이름 석 자. 마지막 획은 끝까지 긋지 못한 채 끊겨 있다." }
  },

  deduction: {
    question: "셋째 칸에서 빨간 종이·파란 종이를 묻는 목소리의 정체는?",
    requiredClues: 4,
    solution: ["complaint", "drain_hair", "carving"],
    hint: "흩어진 단서가 아직 하나로 맞물리지 않는다. 누가 '갇혔는지', 그리고 그 애가 남긴 '흔적'을 잇는 단서를 다시 보라.",
    truth: "20년 전, 이 화장실엔 따돌림당하던 한 여학생이 있었다. 매일 셋째 칸에서 숨죽여 울던 아이.\n어느 날 그 애는 셋째 칸에 갇혔고, 끝내 그 안에서 변을 당했다. 학교는 모든 걸 단순 사고로 덮어 버렸다.\n휴지통의 신고 쪽지도, 배수구를 틀어막은 머리카락도, 칸 안쪽에 손톱으로 새긴 제 이름도—모두 그 애가 살아 있었다는, 갇혀 있었다는 증거다.\n빨간 종이냐 파란 종이냐 묻는 그 괴담은, 그 애가 아직도 누군가에게 도움을 청하는 마지막 방식이다."
  },

  spots: {
    /* 진입 지점: 3층 여자 화장실 */
    school_toilet_room: {
      id: "school_toilet_room",
      location: "3층 여자 화장실",
      text: "깨진 거울과 녹슨 세면대. 네 칸 중 셋째 칸 문에만 낡은 자물쇠가 채워져 있다. 환기구에서 새어 드는 바람에, 잠긴 칸 안쪽에서 누군가 훌쩍이는 소리가 들리는 것도 같다.\n조사관의 눈으로, 이 화장실이 감춘 것들을 찬찬히 살핀다.",
      textVariants: {
        confused: "거울 속 당신 뒤로, 셋째 칸 문이 스르르 한 뼘 열린다. 안에서 작은 목소리가 묻는다 — '빨간 종이 줄까, 파란 종이 줄까.'"
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -2 }],
      choices: [
        {
          id: "search_ribbon",
          text: "셋째 칸 문틈을 들여다본다.",
          requires: { notClue: [{ case: "school_toilet", id: "ribbon" }] },
          check: {
            stat: "관찰", difficulty: -3,
            crit:    { log: "문틈에 끼인 빨간 머리 리본. 반쯤 찢긴 채로, 누군가 안으로 끌려 들어가며 붙들렸던 흔적이 또렷하다. [단서: 찢긴 머리 리본]", effects: [{ type: "clue", case: "school_toilet", id: "ribbon" }] },
            success: { log: "셋째 칸 문틈에서 찢긴 빨간 머리 리본을 발견했다. [단서: 찢긴 머리 리본]", effects: [{ type: "clue", case: "school_toilet", id: "ribbon" }] },
            fail:    { log: "문틈은 어둡기만 하다. 들여다본 순간, 안쪽에서 무언가가 문에 '쿵' 부딪힌 것 같다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "search_complaint",
          text: "구석의 휴지통을 뒤진다.",
          requires: { notClue: [{ case: "school_toilet", id: "complaint" }] },
          check: {
            stat: "관찰", difficulty: -5,
            crit:    { log: "휴지통 맨 밑, 구겨 박힌 쪽지 한 장. '제발 도와주세요, 더는 못 견디겠어요'—따돌림을 호소하는 글씨가 손끝에서 떨린다. [단서: 구겨진 신고 쪽지]", effects: [{ type: "clue", case: "school_toilet", id: "complaint" }] },
            success: { log: "휴지통 깊숙이에서 따돌림을 호소하는 구겨진 신고 쪽지를 찾아냈다. [단서: 구겨진 신고 쪽지]", effects: [{ type: "clue", case: "school_toilet", id: "complaint" }] },
            fail:    { log: "휴지통에선 곰팡내만 훅 끼친다. 손에 잡히는 건 없다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "search_drain",
          text: "바닥 배수구를 살핀다.",
          requires: { notClue: [{ case: "school_toilet", id: "drain_hair" }] },
          check: {
            stat: "관찰", difficulty: -5,
            crit:    { log: "배수구를 통째로 틀어막은 검은 머리카락 뭉치. 한 사람 머리에서 한꺼번에 뜯겨 나온 양이다. 손대자 물이 역류하듯 울컥인다. [단서: 배수구의 머리카락 뭉치]", effects: [{ type: "clue", case: "school_toilet", id: "drain_hair" }] },
            success: { log: "배수구를 막은 검은 머리카락 뭉치를 발견했다. 한 사람 분량이 통째로 뜯겨 있다. [단서: 배수구의 머리카락 뭉치]", effects: [{ type: "clue", case: "school_toilet", id: "drain_hair" }] },
            fail:    { log: "배수구에 손을 대는 순간, 차가운 물이 발등을 적신다. 제대로 보지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "find_key_toilet",
          text: "깨진 거울 뒤를 더듬는다.",
          requires: { notClue: [{ case: "school_toilet", id: "stall_key" }] },
          check: {
            stat: "관찰", difficulty: -3,
            crit:    { log: "거울 뒤에 테이프로 숨겨 둔 낡은 열쇠가 손에 잡힌다. 셋째 칸 자물쇠의 열쇠다. 누군가 일부러 숨겼다. [단서: 셋째 칸 잠금 열쇠]", effects: [{ type: "clue", case: "school_toilet", id: "stall_key" }, { type: "flag", flag: "toilet_open" }] },
            success: { log: "거울 뒤에서 셋째 칸 자물쇠를 여는 낡은 열쇠가 나온다. [단서: 셋째 칸 잠금 열쇠]", effects: [{ type: "clue", case: "school_toilet", id: "stall_key" }, { type: "flag", flag: "toilet_open" }] },
            fail:    { log: "거울 뒤는 끈적이고 차갑다. 손끝에 무언가 닿았다 사라진다. 열쇠는 아직 찾지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -1 }] }
          }
        },
        {
          id: "to_stall",
          text: "열쇠로 셋째 칸 자물쇠를 연다.",
          requires: { flag: ["toilet_open"] },
          goto: "school_toilet_stall"
        },
        { id: "back", text: "중앙 복도(거점)로 돌아간다.", goto: "school_floor3" }
      ]
    },

    /* 셋째 칸 (열쇠 필요) */
    school_toilet_stall: {
      id: "school_toilet_stall", awaken: 4,
      location: "셋째 칸",
      text: "자물쇠를 풀자 문이 끼익 열린다. 칸 안은 비좁고 축축하다. 변기 위로 환기구만 뻥 뚫려 있고 — 문 '안쪽' 벽에, 무언가가 손톱으로 긁어 새겨져 있다.",
      textVariants: {
        confused: "칸 문이 등 뒤에서 스르르 닫힌다. 좁은 어둠 속, 당신 말고 누군가가 함께 숨죽이고 있는 기척."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -4 }],
      choices: [
        {
          id: "examine_carving",
          text: "칸 안쪽 벽에 새겨진 자국을 살핀다.",
          requires: { notClue: [{ case: "school_toilet", id: "carving" }] },
          check: {
            stat: "담력", difficulty: -8,
            crit:    { log: "칸 안쪽 벽을 손톱으로 긁어 새긴 이름 석 자. 마지막 획은 끝내 긋지 못한 채 끊겨 있다. 그 애가 여기 갇혀 있었다. [단서: 칸 안쪽에 새긴 이름]", effects: [{ type: "clue", case: "school_toilet", id: "carving" }] },
            success: { log: "벽 안쪽에 손톱으로 새긴 이름 석 자를 찾아냈다. 마지막 획이 끊겨 있다. [단서: 칸 안쪽에 새긴 이름]", effects: [{ type: "clue", case: "school_toilet", id: "carving" }] },
            fail:    { log: "글자에 손을 대는 순간, 환기구에서 가느다란 울음소리가 새어 나온다. 손이 떨려 제대로 읽지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -5 }] }
          }
        },
        { id: "leave_stall", text: "칸을 빠져나간다.", goto: "school_toilet_chase" }
      ]
    },

    /* 추격: 셋째 칸의 목소리 */
    school_toilet_chase: {
      id: "school_toilet_chase",
      location: "3층 여자 화장실 — 자정",
      text: "칸을 나서는 순간, 네 칸의 문이 일제히 '쾅쾅쾅' 두드려진다. 형광등이 깜빡이고, 셋째 칸 안에서 그 목소리가 점점 커진다 — '빨간 종이 줄까, 파란 종이 줄까.'\n그리고 어둠 속에서 — 무언가가 젖은 발소리로, 당신을 향해 철벅철벅 다가온다.",
      noEvent: true,
      choices: [
        {
          id: "hide", text: "옆 칸에 들어가 문을 잠그고 숨을 죽인다.",
          check: {
            stat: "담력", difficulty: -10,
            crit:    { log: "옆 칸에서 숨을 죽인 채, 그것이 지나가길 기다린다. 문틈으로, 그 애가 흘리고 간 벽의 이름이 또렷이 눈에 들어온다. [단서 보강]", effects: [{ type: "clue", case: "school_toilet", id: "carving" }, { type: "stat", stat: "담력", delta: 2 }], goto: "school_floor3" },
            success: { log: "옆 칸에서 숨을 죽인다. 젖은 발소리가 문 앞을 철벅이며 스쳐, 복도 밖으로 멀어진다.", effects: [{ type: "stat", stat: "이성", delta: -3 }], goto: "school_floor3" },
            fail:    { log: "숨은 칸의 문이 위에서부터 천천히 열린다. 젖은 손이 어깨를 짚고, 귓가에 '같이 있어 줄래' 하고 속삭인다.", effects: [{ type: "stat", stat: "체력", delta: -10 }, { type: "stat", stat: "이성", delta: -8 }], goto: "school_floor3" }
          }
        },
        {
          id: "run", text: "복도로 무작정 달려 나간다.",
          check: {
            stat: "체력", difficulty: -5,
            success: { log: "목소리를 등지고 복도로 뛰쳐나온다. 등 뒤에서 문 두드리는 소리가 뚝 멎는다.", effects: [{ type: "stat", stat: "이성", delta: -4 }], goto: "school_floor3" },
            fail:    { log: "젖은 바닥에 발이 미끄러져 넘어진다. 일어났을 땐, 발목을 무엇엔가 붙들렸다 놓인 자국이 시퍼렇다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -4 }], goto: "school_floor3" }
          }
        },
        {
          id: "confront", text: "돌아서서, 다가오는 것을 똑바로 마주한다.",
          check: {
            stat: "담력", difficulty: -16,
            crit:    { log: "셋째 칸 앞에 선 창백한 여학생. 당신이 도망치지 않자, 그 애는 처음으로 안도한 듯 빨간 종이도 파란 종이도 아닌, 제 이름이 적힌 쪽지를 내민다. [단서: 칸 안쪽에 새긴 이름]", effects: [{ type: "clue", case: "school_toilet", id: "carving" }, { type: "stat", stat: "이성", delta: 4 }], goto: "school_floor3" },
            success: { log: "마주한 그것은, 교복 입은 여학생의 형상이다. 잠시 당신을 바라보다 셋째 칸 안으로 스며 사라진다.", effects: [{ type: "stat", stat: "이성", delta: -5 }], goto: "school_floor3" },
            fail:    { log: "마주한 순간 그 애의 얼굴이 — 젖은 머리카락에 가려 뭉개져 있다. 비명이 목에 걸린 채, 당신은 뒷걸음친다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -12 }], goto: "school_floor3" }
          }
        }
      ]
    }
  }
};
