/* =========================================================
   case_school_rooftop.js — 사건: 「옥상에서 떨어지는 그림자」 (EP.1 학교)
   -----------------------------------------------------------
   ★ case_school_music.js 의 표준 형식을 그대로 따른다.
   - window.GameData._cases.<caseId> 에 사건 1개를 등록(조립기가 에피소드로 묶음).
   - 씬(조사 지점) id 는 caseId 로 prefix 해 충돌을 막는다.
   - 단서 획득: effect {type:"clue", case:"<caseId>", id:"<clueId>"}
   - 같은 단서 재획득 방지/재시도: requires {notClue:[{case,id}]}
   - 판정 분기(success/fail/crit)의 이동은 반드시 '분기 안'에 goto 를 둔다(choice 레벨 goto는 무시됨).
   - 'back' 류 이동과 추격 종료는 meta.hub("school_floorR")로 간다.
   - 사건 해결은 추리(engine.solveDeduction)가 처리 → 별도 종결 씬 불필요.
   ========================================================= */
window.GameData = window.GameData || {};
window.GameData._cases = window.GameData._cases || {};

window.GameData._cases.school_rooftop = {
  meta: {
    id: "school_rooftop",
    episode: "school",
    name: "옥상에서 떨어지는 그림자",
    rumor: "밤마다 옥상에서 누군가 떨어지는 그림자가 보인다. 떨어지는 소리는 나는데 바닥엔 아무것도 없고 — 그 장면을 본 학생은, 얼마 뒤 같은 자리에서 떨어진다.",
    persons: ["옥상에서 떨어진 학생", "그 자리에 함께 있던 누군가"],
    location: "본관 옥상",
    difficulty: "상",
    startSpot: "school_rooftop_stairs",
    hub: "school_floorR"
  },

  clues: {
    shoe:          { name: "가지런히 벗어 둔 실내화 한 켤레", desc: "계단참 끝에 누가 일부러 맞춰 놓은 듯 가지런한 실내화. 주인은 여태 돌아오지 않았다." },
    shadow_stain:  { name: "바닥의 그림자 얼룩",            desc: "사람이 엎드린 듯한 검은 얼룩. 아무리 닦아도, 다시 와 보면 또렷하게 되살아나 있다." },
    push_note:     { name: "유서로 위장된 쪽지",            desc: "'미안하다'는 짧은 글. 그러나 필체가, 학생의 다른 글씨와는 전혀 다르다." },
    padlock_key:   { name: "옥상 자물쇠 열쇠",              desc: "옥상 철문 자물쇠에 맞는 낡은 열쇠. 화분 밑에 일부러 숨겨 둔 듯 처박혀 있었다." },
    railing_marks: { name: "난간의 긁힌 자국",              desc: "난간 바깥쪽을 손톱으로 그어 댄 깊은 자국. 떨어지지 않으려, 끝까지 붙들었던 흔적이다." }
  },

  deduction: {
    question: "밤마다 옥상에서 떨어지는 그림자, 그 학생에게 무슨 일이 있었나?",
    requiredClues: 4,
    solution: ["shoe", "push_note", "railing_marks"],
    hint: "스스로 뛰어내린 게 아니라는 '몸의 흔적'과, 위장된 '글'을 잇는 단서를 다시 보라.",
    truth: "20년 전, 한 학생이 옥상에서 떠밀려 떨어졌다. 그러나 학교는 유서를 위장해, 그 죽음을 스스로 뛰어내린 투신 자살로 은폐했다.\n가지런히 벗어 둔 실내화, 학생의 것이 아닌 필체의 유서, 그리고 난간에 남은 긁힌 자국 — 떨어지지 않으려 끝까지 붙들었던 그 흔적이, 위장된 진실을 말한다.\n밤마다 옥상에서 떨어지는 그림자는, 그 마지막 순간을 끝없이 되풀이하고 있다."
  },

  spots: {
    /* 진입 지점: 옥상으로 가는 계단참 */
    school_rooftop_stairs: {
      id: "school_rooftop_stairs",
      location: "옥상 계단참",
      text: "옥상으로 오르는 마지막 계단참. 철문은 굵은 자물쇠로 잠겨 있고, 창문으로 든 달빛이 바닥에 길게 깔린다. 계단 끝에는 누군가 가지런히 벗어 둔 실내화 한 켤레가, 주인을 기다리듯 놓여 있다.\n조사관의 눈으로, 이 좁은 공간이 감춘 것들을 찬찬히 살핀다.",
      textVariants: {
        confused: "철문 너머에서, 무언가가 바닥에 '툭' 떨어지는 둔탁한 소리. 그리고 또. 또. 일정한 간격으로 되풀이된다."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -2 }],
      choices: [
        {
          id: "examine_shoe",
          text: "가지런히 놓인 실내화를 살핀다.",
          requires: { notClue: [{ case: "school_rooftop", id: "shoe" }] },
          check: {
            stat: "관찰", difficulty: -4,
            crit:    { log: "실내화는 누가 자로 잰 듯 가지런히 맞춰 놓여 있다. 급히 뛰어내린 사람이, 이렇게 신발을 정리할 리 없다. [단서: 가지런히 벗어 둔 실내화 한 켤레]", effects: [{ type: "clue", case: "school_rooftop", id: "shoe" }] },
            success: { log: "계단 끝에 가지런히 벗어 둔 실내화 한 켤레. 주인은 끝내 돌아오지 않았다. [단서: 가지런히 벗어 둔 실내화 한 켤레]", effects: [{ type: "clue", case: "school_rooftop", id: "shoe" }] },
            fail:    { log: "실내화에 손을 뻗는 순간, 차가운 바람이 계단을 타고 올라온다. 신발이 한 뼘쯤 움직인 것 같다. 착각이겠지.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "examine_stain",
          text: "바닥에 번진 검은 얼룩을 살핀다.",
          requires: { notClue: [{ case: "school_rooftop", id: "shadow_stain" }] },
          check: {
            stat: "관찰", difficulty: -3,
            crit:    { log: "사람이 엎드린 듯한 형상의 검은 얼룩. 손수건으로 문질러도 지워지지 않고, 오히려 더 진해지는 것만 같다. [단서: 바닥의 그림자 얼룩]", effects: [{ type: "clue", case: "school_rooftop", id: "shadow_stain" }] },
            success: { log: "바닥에 사람 형상의 검은 얼룩이 번져 있다. 아무리 닦아도 지지 않는다. [단서: 바닥의 그림자 얼룩]", effects: [{ type: "clue", case: "school_rooftop", id: "shadow_stain" }] },
            fail:    { log: "얼룩을 들여다보자, 그 검은 형상이 잠깐 꿈틀한 것 같다. 등줄기가 서늘해 시선을 거둔다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "examine_note",
          text: "벽 틈에 끼인 쪽지를 꺼내 읽는다.",
          requires: { notClue: [{ case: "school_rooftop", id: "push_note" }] },
          check: {
            stat: "관찰", difficulty: -6,
            crit:    { log: "'미안하다'는 짧은 유서. 그러나 자음의 삐침과 받침의 모양이, 학생의 다른 글씨와는 전혀 다른 사람의 필체다. 누군가 대신 썼다. [단서: 유서로 위장된 쪽지]", effects: [{ type: "clue", case: "school_rooftop", id: "push_note" }] },
            success: { log: "유서처럼 보이는 쪽지. 그런데 필체가, 죽은 학생의 것이 아니다. [단서: 유서로 위장된 쪽지]", effects: [{ type: "clue", case: "school_rooftop", id: "push_note" }] },
            fail:    { log: "쪽지의 글씨가 번져 잘 읽히지 않는다. 종이를 쥔 손끝이, 까닭 모르게 떨린다.", effects: [{ type: "stat", stat: "이성", delta: -3 }] }
          }
        },
        {
          id: "find_padlock_key",
          text: "복도 끝 화분 밑을 더듬어 본다.",
          requires: { notClue: [{ case: "school_rooftop", id: "padlock_key" }] },
          check: {
            stat: "관찰", difficulty: -7,
            crit:    { log: "화분 밑 깊이 처박힌 낡은 열쇠. 옥상 자물쇠에 꼭 맞는다. 누군가 옥상을 잠그고, 열쇠를 일부러 감췄던 것이다. [단서: 옥상 자물쇠 열쇠]", effects: [{ type: "clue", case: "school_rooftop", id: "padlock_key" }, { type: "flag", flag: "rooftop_open" }] },
            success: { log: "화분 밑에서 옥상 자물쇠 열쇠가 나온다. 일부러 숨겨 둔 듯하다. [단서: 옥상 자물쇠 열쇠]", effects: [{ type: "clue", case: "school_rooftop", id: "padlock_key" }, { type: "flag", flag: "rooftop_open" }] },
            fail:    { log: "흙 속을 더듬는 손끝에 차가운 무언가가 닿았다 미끄러진다. 열쇠는 아직 찾지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "to_rooftop_top",
          text: "열쇠로 옥상 철문을 연다.",
          requires: { flag: ["rooftop_open"] },
          goto: "school_rooftop_top"
        },
        { id: "back", text: "중앙 복도(거점)로 돌아간다.", goto: "school_floorR" }
      ]
    },

    /* 옥상 (열쇠/플래그 필요) */
    school_rooftop_top: {
      id: "school_rooftop_top", awaken: 4,
      location: "옥상",
      text: "철문을 열자, 차가운 밤바람이 한꺼번에 밀려든다. 텅 빈 옥상, 낮은 난간 너머로 까마득한 아래가 펼쳐진다. 달빛 아래 난간 한 곳만, 무언가에 긁힌 듯 거칠게 패여 있다.",
      textVariants: {
        confused: "난간 끝에 누군가 등을 보이고 서 있다. 다가가려 하자 — 그 형상이 소리 없이, 난간 너머로 기울어진다."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -4 }],
      choices: [
        {
          id: "examine_railing",
          text: "난간에 패인 자국을 살핀다.",
          requires: { notClue: [{ case: "school_rooftop", id: "railing_marks" }] },
          check: {
            stat: "담력", difficulty: -8,
            crit:    { log: "난간 바깥쪽을 손톱으로 깊게 그어 댄 자국. 떨어지지 않으려 마지막까지 붙들었던, 살고자 했던 사람의 흔적이다. 스스로 뛰어내린 게 아니다. [단서: 난간의 긁힌 자국]", effects: [{ type: "clue", case: "school_rooftop", id: "railing_marks" }] },
            success: { log: "난간 바깥쪽에 손톱으로 그은 깊은 자국. 떨어지지 않으려 붙든 흔적이다. [단서: 난간의 긁힌 자국]", effects: [{ type: "clue", case: "school_rooftop", id: "railing_marks" }] },
            fail:    { log: "난간에 손을 짚는 순간, 아래에서 누가 발목을 잡아끄는 듯한 힘이 느껴진다. 황급히 손을 뗀다.", effects: [{ type: "stat", stat: "이성", delta: -5 }] }
          }
        },
        { id: "leave_top", text: "옥상을 빠져나간다.", goto: "school_rooftop_chase" }
      ]
    },

    /* 추격: 떨어지는 그림자 */
    school_rooftop_chase: {
      id: "school_rooftop_chase",
      location: "옥상 — 자정",
      text: "돌아서는 순간, 난간 위에 검은 형상이 솟아오른다. 그것은 난간 너머로 떨어지고 — 다시 솟아오르고 — 또 떨어진다. 끝없이 되풀이되는 그 마지막 순간.\n그러다 형상이 뚝 멈추고, 텅 빈 눈으로 당신을 향해 다가오기 시작한다.",
      noEvent: true,
      choices: [
        {
          id: "hide", text: "급수탱크 뒤에 몸을 숨긴다.",
          check: {
            stat: "담력", difficulty: -10,
            crit:    { log: "숨을 죽인 채 기다린다. 그것이 스쳐 간 자리에, 떨어진 실내화 한 짝이 놓여 있다 — 가지런했던 그 한 켤레의 나머지. [단서 보강]", effects: [{ type: "clue", case: "school_rooftop", id: "shoe" }, { type: "stat", stat: "담력", delta: 2 }], goto: "school_floorR" },
            success: { log: "급수탱크 뒤에서 숨을 죽인다. 검은 형상이 코앞을 지나, 다시 난간 쪽으로 멀어진다.", effects: [{ type: "stat", stat: "이성", delta: -3 }], goto: "school_floorR" },
            fail:    { log: "숨은 곳을 들켰다. 차가운 손이 등을 떠밀고, 귓가에 '나도 떠밀렸어' 하고 속삭인다.", effects: [{ type: "stat", stat: "체력", delta: -10 }, { type: "stat", stat: "이성", delta: -8 }], goto: "school_floorR" }
          }
        },
        {
          id: "run", text: "계단 쪽으로 무작정 달린다.",
          check: {
            stat: "체력", difficulty: -5,
            success: { log: "형상을 등지고 계단으로 뛰어내려 간다. 등 뒤에서, 떨어지는 둔탁한 소리가 뚝 멎는다.", effects: [{ type: "stat", stat: "이성", delta: -4 }], goto: "school_floorR" },
            fail:    { log: "어둠 속 무언가에 발이 걸려 넘어진다. 일어났을 땐, 발목에 차갑게 패인 손자국이 남아 있다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -4 }], goto: "school_floorR" }
          }
        },
        {
          id: "confront", text: "돌아서서, 떨어지는 그림자를 똑바로 마주한다.",
          check: {
            stat: "담력", difficulty: -16,
            crit:    { log: "난간 위 창백한 학생. 당신이 도망치지 않자, 그 애는 처음으로 떨어지길 멈추고 — 난간 안쪽으로, 천천히 내려선다. [단서: 난간의 긁힌 자국]", effects: [{ type: "clue", case: "school_rooftop", id: "railing_marks" }, { type: "stat", stat: "이성", delta: 4 }], goto: "school_floorR" },
            success: { log: "마주한 그것은, 교복 입은 학생의 형상이다. 잠시 당신을 바라보다, 난간 너머 어둠 속으로 스며 사라진다.", effects: [{ type: "stat", stat: "이성", delta: -5 }], goto: "school_floorR" },
            fail:    { log: "마주한 순간, 그 애의 몸이 또 한 번 난간 너머로 기울어진다. 떨어지는 그 손이 당신의 손목을 움켜쥔다. 비명이 목에 걸린다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -12 }], goto: "school_floorR" }
          }
        }
      ]
    }
  }
};
