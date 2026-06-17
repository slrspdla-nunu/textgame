/* =========================================================
   case_school_science.js — 사건: 「과학실의 인체모형」 (EP.1 학교)
   -----------------------------------------------------------
   ★ 정본 case_school_music.js 의 구조를 그대로 따른다.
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

window.GameData._cases.school_science = {
  meta: {
    id: "school_science",
    episode: "school",
    name: "과학실의 인체모형",
    rumor: "밤이면 과학실 인체모형이 자리를 옮긴다. 그 텅 빈 눈과 마주친 학생은, 다음 날 모형의 빈자리를 대신 채우게 된다.",
    persons: ["인체모형이 된 학생", "준비실의 그림자"],
    location: "본관 3층 과학실",
    difficulty: "상",
    startSpot: "school_science_room",
    hub: "school_floor3"
  },

  clues: {
    model_part:    { name: "인체모형의 빠진 부속",  desc: "인체모형에서 떨어져 나온 부속. 밤마다 위치가 바뀌는 듯, 어제와 놓인 자리가 다르다." },
    formaldehyde:  { name: "포르말린 표본 병",      desc: "누렇게 변색된 포르말린 표본 병. 오래되어 섬뜩하지만, 사건과는 무관해 보인다." },
    scratch_floor: { name: "바닥에 끌린 자국",      desc: "과학실 바닥에 길게 패인 자국. 무언가를 질질 끌고 간 흔적이 준비실 쪽으로 이어진다." },
    lab_journal:   { name: "실험 일지",            desc: "20년 전 과학부 실험 일지. 마지막 장에 한 학생의 사고와, 그것을 '덮으라'는 지시가 적혀 있다." },
    name_tag:      { name: "실내화에 적힌 이름표",  desc: "준비실 구석에서 발견한 낡은 실내화. 안쪽에 한 학생의 이름이 또렷이 적혀 있다." }
  },

  deduction: {
    question: "밤마다 복도를 걷는 과학실 인체모형, 그 안에 무엇이 있나?",
    requiredClues: 4,
    solution: ["model_part", "scratch_floor", "name_tag"],
    hint: "흩어진 단서가 아직 하나로 맞물리지 않는다. 모형이 '왜 움직이는지'와 준비실에 남은 '이름'을 잇는 단서를 다시 보라.",
    truth: "20년 전, 한 학생이 과학실에서 사고로 죽었다.\n학교는 그 죽음을 덮기 위해, 시신과 사건을 표본과 모형 사이에 숨겨 은폐했다.\n밤마다 위치가 바뀌는 모형 부속, 무언가를 끈 바닥 자국, 준비실에 남은 그 애의 이름표가 진실을 가리킨다.\n밤마다 복도를 걷는 인체모형은, 자기 자리로 돌아가려는 그 애다."
  },

  spots: {
    /* 진입 지점: 과학실 */
    school_science_room: {
      id: "school_science_room",
      location: "과학실",
      text: "어둠에 잠긴 과학실. 인체모형이 실험대 위에 서서, 텅 빈 눈으로 문 쪽을 응시하고 있다. 선반에는 누렇게 변색된 표본 병들이 줄지어 있고, 바닥에는 무언가를 끌고 간 듯한 자국이 길게 패여 있다.\n조사관의 눈으로, 이 방이 감춘 것들을 찬찬히 살핀다.",
      textVariants: {
        confused: "인체모형의 고개가, 어느새 당신 쪽으로 돌아가 있다. 분명 아까는 문을 보고 있었는데."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -2 }, { type: "item", item: "silver_knife" }],
      choices: [
        {
          id: "examine_model",
          text: "인체모형과 그 주변을 살핀다.",
          requires: { notClue: [{ case: "school_science", id: "model_part" }] },
          check: {
            stat: "관찰", difficulty: -5,
            crit:    { log: "모형 발치에서 떨어져 나온 부속을 찾아낸다. 먼지 자국을 보니 — 어제와 놓인 자리가 다르다. 밤마다 움직인 것이다. [단서: 인체모형의 빠진 부속]", effects: [{ type: "clue", case: "school_science", id: "model_part" }] },
            success: { log: "인체모형에서 떨어진 부속을 발견했다. 놓인 자리가 매일 바뀌는 듯하다. [단서: 인체모형의 빠진 부속]", effects: [{ type: "clue", case: "school_science", id: "model_part" }] },
            fail:    { log: "모형은 미동도 없다. 다만, 등을 돌린 순간 관절 삐걱이는 소리가 들린 것 같다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "look_specimen",
          text: "선반의 포르말린 표본 병들을 살핀다.",
          requires: { notClue: [{ case: "school_science", id: "formaldehyde" }] },
          check: {
            stat: "관찰", difficulty: -3,
            crit:    { log: "표본 병 하나하나를 들여다본다. 섬뜩하지만, 사건과 이어질 만한 단서는 보이지 않는다. [단서: 포르말린 표본 병]", effects: [{ type: "clue", case: "school_science", id: "formaldehyde" }] },
            success: { log: "누렇게 변색된 포르말린 표본 병들을 확인했다. 오래됐을 뿐, 특별한 것은 없어 보인다. [단서: 포르말린 표본 병]", effects: [{ type: "clue", case: "school_science", id: "formaldehyde" }] },
            fail:    { log: "병 속 표본이, 잠깐 당신 쪽으로 몸을 트는 듯했다. 비위가 상해 더 보지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "examine_floor",
          text: "바닥에 패인 끌린 자국을 따라간다.",
          requires: { notClue: [{ case: "school_science", id: "scratch_floor" }] },
          check: {
            stat: "관찰", difficulty: -6,
            crit:    { log: "자국은 무언가 무거운 것을 질질 끌고 간 흔적이다. 자국 끝은 준비실 문 아래로 곧장 이어진다. [단서: 바닥에 끌린 자국]", effects: [{ type: "clue", case: "school_science", id: "scratch_floor" }] },
            success: { log: "바닥의 자국은 무언가를 끌고 간 흔적이다. 준비실 쪽으로 향해 있다. [단서: 바닥에 끌린 자국]", effects: [{ type: "clue", case: "school_science", id: "scratch_floor" }] },
            fail:    { log: "자국을 따라가다 보니, 어느새 인체모형 바로 앞이다. 등골이 서늘해 발을 멈춘다.", effects: [{ type: "stat", stat: "이성", delta: -3 }] }
          }
        },
        {
          id: "find_journal",
          text: "교탁 서랍과 실험 기록을 뒤진다.",
          requires: { notClue: [{ case: "school_science", id: "lab_journal" }] },
          check: {
            stat: "관찰", difficulty: -8,
            crit:    { log: "서랍 이중바닥에서 낡은 실험 일지를 찾아낸다. 마지막 장 — 한 학생의 사고, 그리고 '덮으라'는 지시. 학교가 모든 것을 은폐했다. [단서: 실험 일지]", effects: [{ type: "clue", case: "school_science", id: "lab_journal" }, { type: "flag", flag: "science_open" }] },
            success: { log: "낡은 실험 일지를 발견했다. 마지막 장에 한 학생의 사고와, 그것을 덮으라는 지시가 적혀 있다. [단서: 실험 일지]", effects: [{ type: "clue", case: "school_science", id: "lab_journal" }, { type: "flag", flag: "science_open" }] },
            fail:    { log: "서랍은 텅 비어 있다. 닫는 순간, 어디선가 종이 넘기는 소리가 났다. 일지는 아직 찾지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -4 }] }
          }
        },
        {
          id: "to_prep",
          text: "잠긴 준비실 문을 연다.",
          requires: { flag: ["science_open"] },
          goto: "school_science_prep"
        },
        { id: "back", text: "중앙 복도(거점)로 돌아간다.", goto: "school_floor3" }
      ]
    },

    /* 준비실 (실험 일지 필요) */
    school_science_prep: {
      id: "school_science_prep", awaken: 4,
      location: "준비실",
      text: "비좁고 캄캄한 준비실. 깨진 비커와 약품 냄새, 그리고 구석에 쌓인 잡동사니. 끌린 자국은 이 방 한가운데서 뚝 끊겨 있다. 손전등을 비추자 — 먼지 더미 사이로 작고 낡은 무언가가 보인다.",
      textVariants: {
        confused: "준비실 문이 등 뒤에서 스르르 닫힌다. 어둠 속에서, 또각또각 복도를 걷는 발소리가 가까워진다."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -4 }],
      choices: [
        {
          id: "find_nametag",
          text: "구석의 잡동사니 더미를 뒤진다.",
          requires: { notClue: [{ case: "school_science", id: "name_tag" }] },
          check: {
            stat: "담력", difficulty: -8,
            crit:    { log: "먼지 더미 속에서 낡은 실내화 한 짝을 집어 든다. 안쪽에 또렷이 적힌 이름 — 일지 속, 사고로 죽은 그 학생이다. [단서: 실내화에 적힌 이름표]", effects: [{ type: "clue", case: "school_science", id: "name_tag" }] },
            success: { log: "잡동사니 속에서 낡은 실내화를 찾았다. 안쪽에 한 학생의 이름이 적혀 있다. [단서: 실내화에 적힌 이름표]", effects: [{ type: "clue", case: "school_science", id: "name_tag" }] },
            fail:    { log: "더미에 손을 넣는 순간, 차가운 손가락이 당신 손을 맞잡는 듯했다. 비명을 삼키며 손을 뺀다.", effects: [{ type: "stat", stat: "이성", delta: -5 }] }
          }
        },
        { id: "leave_prep", text: "준비실을 빠져나간다.", goto: "school_science_chase" }
      ]
    },

    /* 추격: 또각또각 걸어오는 인체모형 */
    school_science_chase: {
      id: "school_science_chase",
      location: "과학실 — 자정",
      text: "준비실을 나서는 순간, 실험대 위가 텅 비어 있다. 인체모형이, 사라졌다.\n그리고 어둠 속 복도에서 — 또각, 또각, 관절을 삐걱이며 무언가가 당신을 향해 걸어온다.",
      noEvent: true,
      choices: [
        {
          id: "hide", text: "실험대 밑에 숨어 숨을 죽인다.",
          check: {
            stat: "담력", difficulty: -10,
            crit:    { log: "실험대 밑에서 숨을 죽인다. 그것이 지나간 자리에 떨어진 부속 하나를 몰래 줍는다 — 자리가 또 바뀌어 있다. [단서 보강]", effects: [{ type: "clue", case: "school_science", id: "model_part" }, { type: "stat", stat: "담력", delta: 2 }], goto: "school_floor3" },
            success: { log: "실험대 밑에서 숨을 죽인다. 또각이는 소리가 코앞을 스쳐, 과학실 밖으로 멀어진다.", effects: [{ type: "stat", stat: "이성", delta: -3 }], goto: "school_floor3" },
            fail:    { log: "숨은 곳을 들켰다. 차가운 손이 어깨를 짚고, 귓가에 '내 자리로… 돌아가야 해' 하고 속삭인다.", effects: [{ type: "stat", stat: "체력", delta: -10 }, { type: "stat", stat: "이성", delta: -8 }], goto: "school_floor3" }
          }
        },
        {
          id: "run", text: "복도로 무작정 달려 나간다.",
          check: {
            stat: "체력", difficulty: -5,
            success: { log: "또각이는 소리를 등지고 복도로 뛰쳐나온다. 등 뒤에서 발소리가 뚝 멎는다.", effects: [{ type: "stat", stat: "이성", delta: -4 }], goto: "school_floor3" },
            fail:    { log: "어둠 속 끌린 자국에 발이 걸려 넘어진다. 일어났을 땐, 발목을 무엇엔가 붙들린 듯 멍이 들어 있다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -4 }], goto: "school_floor3" }
          }
        },
        {
          id: "confront", text: "돌아서서, 다가오는 것을 똑바로 마주한다.",
          check: {
            stat: "담력", difficulty: -16,
            crit:    { log: "어둠 속에 선 인체모형. 그 텅 빈 눈에 한순간 그 애의 얼굴이 겹친다. 당신이 도망치지 않자, 그것은 끌린 자국을 따라 제 자리로 천천히 돌아간다. [단서: 바닥에 끌린 자국]", effects: [{ type: "clue", case: "school_science", id: "scratch_floor" }, { type: "stat", stat: "이성", delta: 4 }], goto: "school_floor3" },
            success: { log: "마주한 그것은, 교복을 걸친 인체모형의 형상이다. 잠시 당신을 바라보다 어둠 속으로 스며 사라진다.", effects: [{ type: "stat", stat: "이성", delta: -5 }], goto: "school_floor3" },
            fail:    { log: "마주한 순간 모형의 텅 빈 눈구멍 속에서 — 누군가 당신을 노려본다. 비명이 목에 걸린 채, 당신은 뒷걸음친다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -12 }], goto: "school_floor3" }
          }
        }
      ]
    }
  }
};
