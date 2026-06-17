/* =========================================================
   case_school_broadcast.js — 사건: 「방송실의 새벽 방송」 (EP.1 학교)
   -----------------------------------------------------------
   ★ case_school_music.js 의 표준 형식을 그대로 따른다.
   - window.GameData._cases.<caseId> 에 사건 1개를 등록(조립기가 에피소드로 묶음).
   - 씬(조사 지점) id 는 caseId 로 prefix 해 충돌을 막는다.
   - 단서 획득: effect {type:"clue", case:"<caseId>", id:"<clueId>"}
   - 같은 단서 재획득 방지/재시도: requires {notClue:[{case,id}]}
   - 판정 분기(success/fail/crit)의 이동은 반드시 '분기 안'에 goto 를 둔다(choice 레벨 goto는 무시됨).
   - 'back' 류 이동과 추격 종료는 meta.hub("school_floor1")로 간다.
   - 사건 해결은 추리(engine.solveDeduction)가 처리 → 별도 종결 씬 불필요.
   ========================================================= */
window.GameData = window.GameData || {};
window.GameData._cases = window.GameData._cases || {};

window.GameData._cases.school_broadcast = {
  meta: {
    id: "school_broadcast",
    episode: "school",
    name: "방송실의 새벽 방송",
    rumor: "새벽 네 시, 꺼져 있어야 할 교내 방송이 지직거리며 켜져 한 명씩 이름을 부른다. 호명된 학생은, 그 길로 사라진다.",
    persons: ["새벽 방송의 학생", "명단에서 지워진 이름"],
    location: "본관 1층 방송실",
    difficulty: "중",
    startSpot: "school_broadcast_room",
    hub: "school_floor1"
  },

  clues: {
    tape:         { name: "낡은 카세트 테이프",   desc: "라벨이 벗겨진 카세트 테이프. 재생하면, 잡음 너머로 한 아이가 또박또박 출석을 부르는 목소리가 새어 나온다." },
    mic_note:     { name: "마이크에 붙은 메모",   desc: "방송용 마이크 받침대에 붙은 빛바랜 메모. '다 끝나면, 내 이름도 불러 줘.' — 떨리는 글씨다." },
    broken_clock: { name: "4시 44분에 멈춘 벽시계", desc: "방송실 벽에 걸린 시계. 새벽 4시 44분을 가리킨 채 멈춰 있다. 초침만, 가끔 혼자 까딱인다." },
    logbook:      { name: "방송 일지",           desc: "방송부의 일일 방송 일지. 20년 전 어느 새벽 페이지에서 기록이 뚝 끊겨 있고, 그 아래 다른 손글씨로 '사고. 아무에게도.' 라고만 적혀 있다." },
    student_list: { name: "방송부 명단",         desc: "방송부 부원 명단. 새벽 방송 담당란의 한 이름만, 잉크가 번지도록 박박 지워져 있다." }
  },

  deduction: {
    question: "매일 새벽 4시, 빈 방송실에서 출석을 부르는 목소리의 정체는?",
    requiredClues: 4,
    solution: ["tape", "mic_note", "student_list"],
    hint: "흩어진 단서가 아직 하나로 맞물리지 않는다. 누구의 '목소리'가 남았고, 누구의 '이름'이 지워졌는지를 잇는 단서를 다시 보라.",
    truth: "20년 전, 방송부의 한 학생이 있었다. 매일 가장 먼저 와 새벽 방송을 준비하던 아이.\n그 새벽, 그 애는 방송 준비 중 사고로 죽었다. 그러나 학교는 이 일을 덮었다 — 일지의 기록은 끊기고, 명단의 이름은 지워졌다.\n테이프엔 그 애의 목소리가, 마이크의 메모엔 그 애가 끝내 남긴 마지막 말이 남았다. '내 이름도 불러 줘.'\n매일 새벽 4시, 빈 방송실에서 출석을 부르는 건 — 누군가 자기 이름을 다시 불러 주기를, 20년째 기다리는 그 애다."
  },

  spots: {
    /* 진입 지점: 방송실 */
    school_broadcast_room: {
      id: "school_broadcast_room",
      location: "방송실",
      text: "낡은 콘솔과 먼지 앉은 마이크, 벽에 늘어선 스피커. 한쪽 벽시계는 새벽 어디쯤에서 멈춰 있다. 'ON AIR' 램프가, 꺼진 채로 희미하게 깜빡이는 것 같다.\n조사관의 눈으로, 이 방이 감춘 것들을 찬찬히 살핀다.",
      textVariants: {
        confused: "꺼진 스피커에서 지직, 하는 잡음이 샌다. 그 너머로 누군가 아주 작게, 이름을 하나하나 부르고 있다."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -2 }],
      choices: [
        {
          id: "search_tape",
          text: "콘솔 서랍과 테이프 더미를 뒤진다.",
          requires: { notClue: [{ case: "school_broadcast", id: "tape" }] },
          check: {
            stat: "관찰", difficulty: -5,
            crit:    { log: "서랍 맨 밑에서 라벨이 벗겨진 카세트 테이프를 찾아낸다. 재생하자, 잡음 너머로 한 아이가 또박또박 출석을 부른다. [단서: 낡은 카세트 테이프]", effects: [{ type: "clue", case: "school_broadcast", id: "tape" }] },
            success: { log: "낡은 카세트 테이프를 발견했다. 재생하면 출석을 부르는 아이의 목소리가 새어 나온다. [단서: 낡은 카세트 테이프]", effects: [{ type: "clue", case: "school_broadcast", id: "tape" }] },
            fail:    { log: "테이프 더미만 와르르 무너진다. 그 순간, 스피커에서 짧게 '딸깍' 재생음이 들린 것 같다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "check_mic_note",
          text: "마이크 받침대에 붙은 메모를 살핀다.",
          requires: { notClue: [{ case: "school_broadcast", id: "mic_note" }] },
          check: {
            stat: "관찰", difficulty: -3,
            crit:    { log: "마이크 받침대에 빛바랜 메모가 붙어 있다. '다 끝나면, 내 이름도 불러 줘.' — 떨리는 글씨가, 마지막 말처럼 남았다. [단서: 마이크에 붙은 메모]", effects: [{ type: "clue", case: "school_broadcast", id: "mic_note" }] },
            success: { log: "마이크에 붙은 메모를 발견했다. '다 끝나면, 내 이름도 불러 줘.' [단서: 마이크에 붙은 메모]", effects: [{ type: "clue", case: "school_broadcast", id: "mic_note" }] },
            fail:    { log: "메모는 빛이 바래 잘 읽히지 않는다. 읽으려 다가서자, 마이크가 미세하게 떨린 듯하다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "check_clock",
          text: "멈춘 벽시계를 살핀다.",
          requires: { notClue: [{ case: "school_broadcast", id: "broken_clock" }] },
          check: {
            stat: "관찰", difficulty: -3,
            success: { log: "벽시계는 새벽 4시 44분을 가리킨 채 멈춰 있다. 초침만, 가끔 혼자 까딱인다. [단서: 4시 44분에 멈춘 벽시계]", effects: [{ type: "clue", case: "school_broadcast", id: "broken_clock" }] },
            fail:    { log: "시계를 올려다본 순간, 초침이 잠깐 거꾸로 돈 것 같다. 착각이겠지.", effects: [{ type: "stat", stat: "이성", delta: -1 }] }
          }
        },
        {
          id: "search_logbook",
          text: "콘솔 위에 펼쳐진 방송 일지를 살핀다.",
          requires: { notClue: [{ case: "school_broadcast", id: "logbook" }] },
          check: {
            stat: "관찰", difficulty: -6,
            crit:    { log: "일지를 넘기다, 20년 전 어느 새벽 페이지에서 기록이 뚝 끊긴 걸 본다. 그 아래 다른 손글씨 — '사고. 아무에게도.' 일지 사이로, 안쪽 자료실로 통하는 문 열쇠가 떨어진다. [단서: 방송 일지]", effects: [{ type: "clue", case: "school_broadcast", id: "logbook" }, { type: "flag", flag: "broadcast_open" }] },
            success: { log: "방송 일지에서 끊긴 기록과, '사고. 아무에게도.'라는 글귀를 찾았다. 일지 사이에서 안쪽 자료실 문 열쇠가 나온다. [단서: 방송 일지]", effects: [{ type: "clue", case: "school_broadcast", id: "logbook" }, { type: "flag", flag: "broadcast_open" }] },
            fail:    { log: "일지의 글씨가 자꾸 번져 읽히지 않는다. 페이지를 넘기는 손끝이, 누군가 함께 넘기는 듯 떨린다.", effects: [{ type: "stat", stat: "이성", delta: -3 }] }
          }
        },
        {
          id: "to_archive",
          text: "일지에서 나온 열쇠로 안쪽 자료실 문을 연다.",
          requires: { flag: ["broadcast_open"] },
          goto: "school_broadcast_archive"
        },
        { id: "back", text: "중앙 복도(거점)로 돌아간다.", goto: "school_floor1" }
      ]
    },

    /* 방송 자료실 (방송 일지 획득 시 개방) */
    school_broadcast_archive: {
      id: "school_broadcast_archive", awaken: 4,
      location: "방송 자료실",
      text: "방송실 안쪽, 빛 한 줄기 들지 않는 자료실. 곰팡내 나는 테이프 상자와 빛바랜 서류철이 천장까지 쌓여 있다. 손전등을 비추자 — 한 서류철만, 누군가 자주 꺼내 본 듯 모서리가 닳아 있다.",
      textVariants: {
        confused: "자료실 문이 등 뒤에서 스르르 닫힌다. 상자 더미 깊은 곳에서, 누군가 숨을 죽이고 당신을 지켜보는 기척."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -4 }],
      choices: [
        {
          id: "find_student_list",
          text: "닳은 서류철 — 방송부 명단을 꺼내 살핀다.",
          requires: { notClue: [{ case: "school_broadcast", id: "student_list" }] },
          check: {
            stat: "담력", difficulty: -8,
            crit:    { log: "방송부 명단이다. 새벽 방송 담당란의 한 이름만, 잉크가 번지도록 박박 지워져 있다. 누군가 그 애를 없던 사람으로 만들려 한 흔적이다. [단서: 방송부 명단]", effects: [{ type: "clue", case: "school_broadcast", id: "student_list" }] },
            success: { log: "방송부 명단을 찾았다. 새벽 방송 담당란의 한 이름만 박박 지워져 있다. [단서: 방송부 명단]", effects: [{ type: "clue", case: "school_broadcast", id: "student_list" }] },
            fail:    { log: "명단에 손을 대는 순간, 자료실 깊은 곳에서 가느다란 숨소리가 새어 나온다. 손이 떨려 제대로 읽지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -5 }] }
          }
        },
        { id: "leave_archive", text: "자료실을 나선다.", goto: "school_broadcast_chase" }
      ]
    },

    /* 추격: 새벽의 방송 */
    school_broadcast_chase: {
      id: "school_broadcast_chase",
      location: "방송실 — 새벽 4시",
      text: "자료실을 나서는 순간, 꺼져 있던 스피커가 일제히 살아난다. 지직거리는 잡음 너머로 — 한 아이가 출석을 부르기 시작한다. 한 명, 또 한 명.\n그리고 어둠 속에서, 무언가가 당신을 향해 또박또박 다가오며 묻는다. '네 이름은, 아직 안 불렀지.'",
      noEvent: true,
      choices: [
        {
          id: "hide", text: "콘솔 밑에 숨어 숨을 죽인다.",
          check: {
            stat: "담력", difficulty: -10,
            crit:    { log: "숨을 죽인 채, 그것이 출석을 마저 부르길 기다린다. 그 발치에 떨어진 테이프 하나를 몰래 줍는다 — 끊긴 그 새벽의 녹음이다. [단서 보강]", effects: [{ type: "clue", case: "school_broadcast", id: "tape" }, { type: "stat", stat: "담력", delta: 2 }], goto: "school_floor1" },
            success: { log: "콘솔 밑에서 숨을 죽인다. 출석을 부르는 목소리가 코앞을 스쳐, 방송실 밖으로 멀어진다.", effects: [{ type: "stat", stat: "이성", delta: -3 }], goto: "school_floor1" },
            fail:    { log: "숨은 곳을 들켰다. 차가운 손이 어깨를 짚고, 귓가에 '내 이름, 불러 줄래' 하고 속삭인다.", effects: [{ type: "stat", stat: "체력", delta: -10 }, { type: "stat", stat: "이성", delta: -8 }], goto: "school_floor1" }
          }
        },
        {
          id: "run", text: "복도로 무작정 달려 나간다.",
          check: {
            stat: "체력", difficulty: -5,
            success: { log: "출석 부르는 소리를 등지고 복도로 뛰쳐나온다. 등 뒤에서 방송이 뚝 멎는다.", effects: [{ type: "stat", stat: "이성", delta: -4 }], goto: "school_floor1" },
            fail:    { log: "어둠 속 마이크 선에 발이 걸려 넘어진다. 일어났을 땐, 옷자락이 무엇엔가 붙들려 찢겨 있다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -4 }], goto: "school_floor1" }
          }
        },
        {
          id: "confront", text: "돌아서서, 다가오는 것을 똑바로 마주한다.",
          check: {
            stat: "담력", difficulty: -16,
            crit:    { log: "마이크 앞에 선 창백한 학생. 당신이 도망치지 않자, 그 애는 처음으로 안도한 듯 웃고 — 마이크 받침대에 붙은 마지막 메모를 가리킨다. [단서: 마이크에 붙은 메모]", effects: [{ type: "clue", case: "school_broadcast", id: "mic_note" }, { type: "stat", stat: "이성", delta: 4 }], goto: "school_floor1" },
            success: { log: "마주한 그것은, 교복 입은 학생의 형상이다. 잠시 당신을 바라보다 스피커의 잡음 속으로 스며 사라진다.", effects: [{ type: "stat", stat: "이성", delta: -5 }], goto: "school_floor1" },
            fail:    { log: "마주한 순간 그 애의 얼굴이 — 명단처럼 뭉개져 지워져 있다. 비명이 목에 걸린 채, 당신은 뒷걸음친다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -12 }], goto: "school_floor1" }
          }
        }
      ]
    }
  }
};
