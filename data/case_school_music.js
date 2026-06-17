/* =========================================================
   case_school_music.js — 정본(템플릿) 사건: 「음악실의 피아노」 (EP.1 학교)
   -----------------------------------------------------------
   ★ 이 파일이 모든 조사형 사건의 표준 형식이다. 새 사건은 이 구조를 그대로 따른다.
   - window.GameData._cases.<caseId> 에 사건 1개를 등록(조립기가 에피소드로 묶음).
   - 씬(조사 지점) id 는 caseId 로 prefix 해 충돌을 막는다.
   - 단서 획득: effect {type:"clue", case:"<caseId>", id:"<clueId>"}
   - 같은 단서 재획득 방지/재시도: requires {notClue:[{case,id}]}
   - 판정 분기(success/fail/crit)의 이동은 반드시 '분기 안'에 goto 를 둔다(choice 레벨 goto는 무시됨).
   - 'back' 류 이동과 추격 종료는 meta.hub("school_floor3"/"village_hub")로 간다.
   - 사건 해결은 추리(engine.solveDeduction)가 처리 → 별도 종결 씬 불필요.
   ========================================================= */
window.GameData = window.GameData || {};
window.GameData._cases = window.GameData._cases || {};

window.GameData._cases.school_music = {
  meta: {
    id: "school_music",
    episode: "school",
    name: "음악실의 피아노",
    rumor: "자정이 지나면, 아무도 없는 음악실에서 피아노 소리가 들린다. 끝까지 그 연주를 들은 학생은 다음 날 자취를 감추고 — 그 자리만, 출석부에서 지워진다.",
    persons: ["콩쿠르를 앞둔 음악부 여학생", "그 애를 창고에 가둔 동급생"],
    location: "본관 3층 음악실",
    difficulty: "중",
    startSpot: "school_music_room",
    hub: "school_floor3"
  },

  clues: {
    torn_score:       { name: "찢어진 악보",      desc: "콩쿠르 자유곡 '월광' 악보. 누군가 반으로 거칠게 찢어 놓았다." },
    attendance:       { name: "낡은 출석부",      desc: "20년 전 음악부 출석부. 단 한 학생의 이름만, 칼로 깊게 그어져 있다." },
    photo:            { name: "빛바랜 단체사진",  desc: "음악부 단체사진. 맨 앞줄 한 명만 얼굴이 손톱으로 긁혀 지워졌다." },
    storage_key:      { name: "음악 창고 열쇠",   desc: "'음악 창고'라 새겨진 낡은 열쇠. 피아노 의자 밑에 떨어져 있었다." },
    scratch_marks:    { name: "안쪽의 손톱자국",  desc: "창고 문 '안쪽'을 가득 메운 손톱자국. 누군가 안에서 필사적으로 긁어 댄 흔적." },
    broken_metronome: { name: "멈춘 메트로놈",    desc: "12시 정각을 가리킨 채 멈춰 버린 메트로놈. 태엽은 아직 감겨 있다." }
  },

  deduction: {
    question: "자정마다 음악실 피아노가 저절로 울리는, 진짜 이유는?",
    requiredClues: 4,
    solution: ["attendance", "photo", "scratch_marks"],
    hint: "흩어진 단서가 아직 하나로 맞물리지 않는다. 누가 '지워졌는지', 그리고 어디에 '갇혔는지'를 잇는 단서를 다시 보라.",
    truth: "20년 전, 콩쿠르를 앞둔 한 여학생이 있었다. 자유곡 '월광'을 가장 잘 치던 아이.\n전날 밤, 그 애를 시샘한 누군가가 음악 창고에 그 애를 가두고 열쇠를 감췄다. 출석부의 그어진 이름도, 사진 속 긁힌 얼굴도, 모두 그 아이를 지우려는 흔적이었다.\n창고 안쪽 가득한 손톱자국이 말해 준다 — 그 애는 끝내 그 문을 열지 못했다.\n자정마다 울리는 피아노는, 그 애가 끝끝내 무대에서 치지 못한 자유곡이다. 누군가 자신을 기억해 주기를, 20년째 기다리며."
  },

  spots: {
    /* 진입 지점: 음악실 */
    school_music_room: {
      id: "school_music_room",
      location: "음악실",
      text: "먼지 앉은 그랜드 피아노와 부서진 보면대들. 벽에는 빛바랜 음악부 사진과, 박자를 세다 멈춘 메트로놈이 걸려 있다. 복도 쪽 사물함 하나가 비스듬히 열려 있다.\n조사관의 눈으로, 이 방이 감춘 것들을 찬찬히 살핀다.",
      textVariants: {
        confused: "피아노 뚜껑이 스르르 열린다. 건반 위에 누군가의 손가락 자국이, 막 연주를 끝낸 듯 또렷하다."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -2 }],
      choices: [
        {
          id: "search_scores",
          text: "흩어진 악보 더미를 뒤진다.",
          requires: { notClue: [{ case: "school_music", id: "torn_score" }] },
          check: {
            stat: "관찰", difficulty: -5,
            crit:    { log: "악보 더미 맨 밑에서 반으로 찢긴 자유곡 악보를 찾아낸다. '월광' — 누군가 일부러 찢었다. [단서: 찢어진 악보]", effects: [{ type: "clue", case: "school_music", id: "torn_score" }] },
            success: { log: "찢어진 자유곡 '월광' 악보를 발견했다. [단서: 찢어진 악보]", effects: [{ type: "clue", case: "school_music", id: "torn_score" }] },
            fail:    { log: "먼지만 풀썩인다. 재채기 끝에, 등 뒤에서 건반 하나가 '딩' 울린 것 같다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "look_photo",
          text: "벽에 걸린 음악부 단체사진을 살핀다.",
          requires: { notClue: [{ case: "school_music", id: "photo" }] },
          check: {
            stat: "관찰", difficulty: -3,
            crit:    { log: "사진 맨 앞줄, 한 명만 얼굴이 손톱으로 박박 긁혀 지워져 있다. 지우려 한 자국이 분명하다. [단서: 빛바랜 단체사진]", effects: [{ type: "clue", case: "school_music", id: "photo" }] },
            success: { log: "단체사진 속 한 학생의 얼굴만 긁혀 지워져 있다. [단서: 빛바랜 단체사진]", effects: [{ type: "clue", case: "school_music", id: "photo" }] },
            fail:    { log: "빛이 바래 잘 보이지 않는다. 사진 속 학생들이, 일제히 당신을 보는 듯하다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "search_locker_music",
          text: "복도 쪽 열린 사물함을 뒤진다.",
          requires: { notClue: [{ case: "school_music", id: "attendance" }] },
          check: {
            stat: "관찰", difficulty: -5,
            crit:    { log: "사물함 깊숙이 낡은 음악부 출석부가 있다. 단 한 학생의 이름만, 칼로 깊게 그어져 있다. [단서: 낡은 출석부]", effects: [{ type: "clue", case: "school_music", id: "attendance" }] },
            success: { log: "음악부 출석부를 찾았다. 한 학생의 이름만 칼로 그어져 있다. [단서: 낡은 출석부]", effects: [{ type: "clue", case: "school_music", id: "attendance" }] },
            fail:    { log: "사물함 안에서 곰팡내가 훅 끼친다. 손에 잡히는 건 없다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "find_key_music",
          text: "피아노 의자와 그 밑을 더듬는다.",
          requires: { notClue: [{ case: "school_music", id: "storage_key" }] },
          check: {
            stat: "관찰", difficulty: 0,
            success: { log: "의자 밑에서 '음악 창고'라 새겨진 낡은 열쇠가 나온다. [단서: 음악 창고 열쇠]", effects: [{ type: "clue", case: "school_music", id: "storage_key" }, { type: "flag", flag: "music_has_key" }] },
            fail:    { log: "손끝에 차가운 무언가가 닿았다 사라진다. 열쇠는 아직 찾지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -1 }] }
          }
        },
        {
          id: "check_metronome",
          text: "멈춘 메트로놈을 살핀다.",
          requires: { notClue: [{ case: "school_music", id: "broken_metronome" }] },
          check: {
            stat: "관찰", difficulty: -3,
            success: { log: "메트로놈은 12시 정각을 가리킨 채 멈춰 있다. 태엽은 아직 팽팽하다. [단서: 멈춘 메트로놈]", effects: [{ type: "clue", case: "school_music", id: "broken_metronome" }] },
            fail:    { log: "메트로놈 바늘이 잠깐, 혼자 까딱인 것 같다. 착각이겠지.", effects: [{ type: "stat", stat: "이성", delta: -1 }] }
          }
        },
        {
          id: "to_storage",
          text: "잠긴 음악 창고를 연다.",
          requires: { flag: ["music_has_key"] },
          goto: "school_music_storage"
        },
        { id: "back", text: "중앙 복도(거점)로 돌아간다.", goto: "school_floor3" }
      ]
    },

    /* 음악 창고 (열쇠 필요) */
    school_music_storage: {
      id: "school_music_storage", awaken: 4,
      location: "음악 창고",
      text: "열쇠로 연 창고는 비좁고 캄캄하다. 부서진 악기와 곰팡이 핀 악보 더미. 손전등을 비추자 — 문 '안쪽'에 무언가가 가득 새겨져 있다.",
      textVariants: {
        confused: "창고 문이 등 뒤에서 스르르 닫힌다. 어둠 속에서, 누군가 당신과 함께 숨죽이고 있는 기척."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -4 }],
      choices: [
        {
          id: "examine_door",
          text: "문 안쪽에 새겨진 자국을 살핀다.",
          requires: { notClue: [{ case: "school_music", id: "scratch_marks" }] },
          check: {
            stat: "담력", difficulty: -8,
            crit:    { log: "문 안쪽을 가득 메운 손톱자국. 누군가 안에서, 손톱이 빠지도록 긁어 댄 흔적이다. 갇힌 사람이 있었다. [단서: 안쪽의 손톱자국]", effects: [{ type: "clue", case: "school_music", id: "scratch_marks" }] },
            success: { log: "문 안쪽 가득한 손톱자국. 누군가 안에서 필사적으로 긁어 댄 것이다. [단서: 안쪽의 손톱자국]", effects: [{ type: "clue", case: "school_music", id: "scratch_marks" }] },
            fail:    { log: "자국에 손을 대는 순간, 창고 깊은 곳에서 가느다란 숨소리가 새어 나온다. 손이 떨려 제대로 보지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -5 }] }
          }
        },
        { id: "leave_storage", text: "창고를 빠져나간다.", goto: "school_music_chase" }
      ]
    },

    /* 추격: 자정의 피아노 */
    school_music_chase: {
      id: "school_music_chase",
      location: "음악실 — 자정",
      text: "창고를 나서는 순간, 음악실의 피아노가 저 혼자 '월광'을 울리기 시작한다. 느리고, 슬프고, 점점 빨라진다.\n그리고 어둠 속에서 — 무언가가 당신을 향해, 건반을 두드리듯 또각또각 다가온다.",
      noEvent: true,
      choices: [
        {
          id: "hide", text: "보면대 뒤에 숨어 숨을 죽인다.",
          check: {
            stat: "담력", difficulty: -10,
            crit:    { log: "숨을 죽인 채, 그것이 지나가길 기다린다. 그 발치에 떨어진 사진 한 장을 몰래 줍는다 — 사라진 얼굴의 정체다. [단서 보강]", effects: [{ type: "clue", case: "school_music", id: "photo" }, { type: "stat", stat: "담력", delta: 2 }], goto: "school_floor3" },
            success: { log: "보면대 뒤에서 숨을 죽인다. 또각이는 소리가 코앞을 스쳐, 음악실 밖으로 멀어진다.", effects: [{ type: "stat", stat: "이성", delta: -3 }], goto: "school_floor3" },
            fail:    { log: "숨은 곳을 들켰다. 차가운 손이 어깨를 짚고, 귓가에 '내 곡, 들어 줄래' 하고 속삭인다.", effects: [{ type: "stat", stat: "체력", delta: -10 }, { type: "stat", stat: "이성", delta: -8 }], goto: "school_floor3" }
          }
        },
        {
          id: "run", text: "복도로 무작정 달려 나간다.",
          check: {
            stat: "체력", difficulty: -5,
            success: { log: "피아노 소리를 등지고 복도로 뛰쳐나온다. 등 뒤에서 곡이 뚝 멎는다.", effects: [{ type: "stat", stat: "이성", delta: -4 }], goto: "school_floor3" },
            fail:    { log: "어둠 속 무언가에 발이 걸려 넘어진다. 일어났을 땐, 옷자락이 무엇엔가 붙들려 찢겨 있다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -4 }], goto: "school_floor3" }
          }
        },
        {
          id: "confront", text: "돌아서서, 다가오는 것을 똑바로 마주한다.",
          check: {
            stat: "담력", difficulty: -16,
            crit:    { log: "피아노 앞에 앉은 창백한 여학생. 당신이 도망치지 않자, 그 애는 처음으로 안도한 듯 웃고 — 못다 친 마지막 소절을 들려준다. [단서: 안쪽의 손톱자국]", effects: [{ type: "clue", case: "school_music", id: "scratch_marks" }, { type: "stat", stat: "이성", delta: 4 }], goto: "school_floor3" },
            success: { log: "마주한 그것은, 교복 입은 여학생의 형상이다. 잠시 당신을 바라보다 피아노 속으로 스며 사라진다.", effects: [{ type: "stat", stat: "이성", delta: -5 }], goto: "school_floor3" },
            fail:    { log: "마주한 순간 그 애의 얼굴이 — 사진처럼 뭉개져 있다. 비명이 목에 걸린 채, 당신은 뒷걸음친다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -12 }], goto: "school_floor3" }
          }
        }
      ]
    }
  }
};
