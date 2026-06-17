/* =========================================================
   case_school_library.js — 사건: 「도서관의 열세 번째 서가」 (EP.1 학교)
   -----------------------------------------------------------
   ★ case_school_music.js(정본) 구조를 그대로 따른다.
   - window.GameData._cases.<caseId> 에 사건 1개를 등록(조립기가 에피소드로 묶음).
   - 씬(조사 지점) id 는 caseId 로 prefix 해 충돌을 막는다.
   - 단서 획득: effect {type:"clue", case:"<caseId>", id:"<clueId>"}
   - 같은 단서 재획득 방지/재시도: requires {notClue:[{case,id}]}
   - 판정 분기(success/fail/crit)의 이동은 반드시 '분기 안'에 goto 를 둔다(choice 레벨 goto는 무시됨).
   - 'back' 류 이동과 추격 종료는 meta.hub("school_floor4")로 간다.
   - 사건 해결은 추리(engine.solveDeduction)가 처리 → 별도 종결 씬 불필요.
   ========================================================= */
window.GameData = window.GameData || {};
window.GameData._cases = window.GameData._cases || {};

window.GameData._cases.school_library = {
  meta: {
    id: "school_library",
    episode: "school",
    name: "도서관의 열세 번째 서가",
    rumor: "도서관엔 있을 리 없는 열세 번째 서가가 있다. 거기서 꺼낸 책을 끝까지 읽은 학생은, 책 속으로 사라져 영영 반납되지 못한다.",
    persons: ["13번 서가의 여학생", "끝내 책을 반납 못한 대출자"],
    location: "본관 4층 도서관",
    difficulty: "중",
    startSpot: "school_library_hall",
    hub: "school_floor4"
  },

  clues: {
    overdue_card:   { name: "반납되지 않은 대출카드", desc: "한 학생이 빌린 채 끝내 돌려주지 못한 대출카드. 반납란만, 20년째 비어 있다." },
    shelf_label:    { name: "13번 서가 표찰",         desc: "서가 끝에 붙은 '13' 표찰. 이 도서관 서가는 원래 12번까지뿐인데, 13번이 존재한다." },
    pressed_flower: { name: "책 속에 눌린 마른 꽃",   desc: "오래된 책장 사이에서 떨어진, 바싹 마른 꽃 한 송이. 누군가의 책갈피였던 듯하다." },
    ledger:         { name: "도서 대장",              desc: "도서관 전체 대출·반납을 적은 낡은 대장. 마지막 장이 칼로 도려내진 채 비어 있다." },
    forbidden_book: { name: "대출 금지된 책",         desc: "표지도 제목도 지워진 금서. 마지막 대출 기록란에, 사라진 학생의 이름이 또렷이 적혀 있다." }
  },

  deduction: {
    question: "불 꺼진 도서관에 나타나는 '열세 번째 서가'와 사라진 학생의 정체는?",
    requiredClues: 4,
    solution: ["overdue_card", "shelf_label", "forbidden_book"],
    hint: "흩어진 단서가 아직 하나로 맞물리지 않는다. '있을 수 없는 자리'와 그 애가 마지막으로 남긴 '기록'을 잇는 단서를 다시 보라.",
    truth: "20년 전, 한 학생이 도서관 깊은 서고에서 사라졌다. 학교는 그 일을 단순 가출로 처리해 조용히 은폐했다.\n반납되지 않은 대출카드, 있을 수 없는 13번 서가 표찰, 그리고 그 애 이름이 마지막으로 적힌 금서가 묻어 둔 진실을 가리킨다.\n밤마다 불 꺼진 도서관에 생겨나는 열세 번째 서가는, 다른 어디도 아닌 — 그 애가 갇힌 자리다.\n그 애는 20년째, 누군가 자신을 그 서가에서 찾아내 주기를 기다리고 있다."
  },

  spots: {
    /* 진입 지점: 도서관 열람실 */
    school_library_hall: {
      id: "school_library_hall",
      location: "도서관 열람실",
      text: "줄지어 늘어선 서가와 먼지 앉은 열람대. 반납함 옆 대출대에는 낡은 도서 대장이 펼쳐져 있고, 어딘가에서 책장 넘기는 소리가 혼자 사락인다.\n조사관의 눈으로, 이 도서관이 감춘 것들을 찬찬히 살핀다.",
      textVariants: {
        confused: "서가 끝, 분명 12번까지뿐이던 자리에 '13'이라 적힌 표찰이 보인다. 다시 세어 봐도, 서가가 하나 더 늘어 있다."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -2 }],
      choices: [
        {
          id: "search_return_box",
          text: "반납함과 대출카드 더미를 뒤진다.",
          requires: { notClue: [{ case: "school_library", id: "overdue_card" }] },
          check: {
            stat: "관찰", difficulty: -5,
            crit:    { log: "카드 더미 맨 밑에서 반납란만 텅 빈 대출카드 한 장을 찾아낸다. 한 학생이 빌린 채, 끝내 돌려주지 못했다. [단서: 반납되지 않은 대출카드]", effects: [{ type: "clue", case: "school_library", id: "overdue_card" }] },
            success: { log: "반납되지 않은 대출카드를 발견했다. 반납란만 20년째 비어 있다. [단서: 반납되지 않은 대출카드]", effects: [{ type: "clue", case: "school_library", id: "overdue_card" }] },
            fail:    { log: "먼지만 풀썩인다. 재채기 끝에, 등 뒤 서가에서 책 한 권이 툭 떨어진 것 같다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "check_shelf_label",
          text: "서가 끝의 번호 표찰들을 세어 본다.",
          requires: { notClue: [{ case: "school_library", id: "shelf_label" }] },
          check: {
            stat: "관찰", difficulty: -3,
            crit:    { log: "1번부터 세어 나간다. 12번에서 끝나야 할 서가 끝에, 분명 '13' 표찰이 붙어 있다. 있을 수 없는 자리다. [단서: 13번 서가 표찰]", effects: [{ type: "clue", case: "school_library", id: "shelf_label" }] },
            success: { log: "원래 12번까지뿐인 서가에, '13'이라 적힌 표찰이 붙어 있다. [단서: 13번 서가 표찰]", effects: [{ type: "clue", case: "school_library", id: "shelf_label" }] },
            fail:    { log: "세다 보면 자꾸 숫자가 어긋난다. 서가 사이 그늘이, 당신을 향해 조용히 깊어진다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "search_old_book",
          text: "오래된 책장 사이를 한 권씩 들춰 본다.",
          requires: { notClue: [{ case: "school_library", id: "pressed_flower" }] },
          check: {
            stat: "관찰", difficulty: -3,
            crit:    { log: "낡은 시집 사이에서 바싹 마른 꽃 한 송이가 떨어진다. 누군가 오래전 끼워 둔 책갈피였던 듯하다. [단서: 책 속에 눌린 마른 꽃]", effects: [{ type: "clue", case: "school_library", id: "pressed_flower" }] },
            success: { log: "책장 사이에서 눌려 마른 꽃 한 송이를 발견했다. [단서: 책 속에 눌린 마른 꽃]", effects: [{ type: "clue", case: "school_library", id: "pressed_flower" }] },
            fail:    { log: "책장을 넘기는 손끝에 곰팡내가 묻어난다. 손에 잡히는 건 없다.", effects: [{ type: "stat", stat: "이성", delta: -1 }] }
          }
        },
        {
          id: "examine_ledger",
          text: "대출대에 펼쳐진 도서 대장을 살핀다.",
          requires: { notClue: [{ case: "school_library", id: "ledger" }] },
          check: {
            stat: "관찰", difficulty: -8,
            crit:    { log: "대장의 마지막 장이 칼로 깔끔히 도려내져 있다. 누군가 어떤 기록을 통째로 지웠다 — 그러나 서고로 통하는 문이, 그제야 스르르 열린다. [단서: 도서 대장]", effects: [{ type: "clue", case: "school_library", id: "ledger" }, { type: "flag", flag: "library_open" }] },
            success: { log: "도서 대장의 마지막 장이 도려내진 채 비어 있다. 무언가 지워졌다. 그 순간, 서고 문이 열린다. [단서: 도서 대장]", effects: [{ type: "clue", case: "school_library", id: "ledger" }, { type: "flag", flag: "library_open" }] },
            fail:    { log: "대장을 넘기는 순간, 펼쳐진 페이지가 저 혼자 사락 넘어간다. 손이 떨려 제대로 읽지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -3 }] }
          }
        },
        {
          id: "to_stacks",
          text: "열린 서고 — 열세 번째 서가로 들어선다.",
          requires: { flag: ["library_open"] },
          goto: "school_library_stacks"
        },
        { id: "back", text: "중앙 복도(거점)로 돌아간다.", goto: "school_floor4" }
      ]
    },

    /* 서고 — 열세 번째 서가 (library_open 필요) */
    school_library_stacks: {
      id: "school_library_stacks", awaken: 4,
      location: "서고 — 열세 번째 서가",
      text: "도서 대장이 가리킨 끝에서, 도면에도 없는 서가가 어둠 속에 솟아 있다. '13'. 다른 서가보다 한 뼘 더 깊고, 한 뼘 더 차갑다. 책등 사이로, 누군가의 숨결 같은 바람이 새어 나온다.",
      textVariants: {
        confused: "서고 문이 등 뒤에서 스르르 닫힌다. 어둠 속, 책장 너머에서 누군가 당신과 함께 숨죽이고 있는 기척."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -4 }],
      choices: [
        {
          id: "search_forbidden_book",
          text: "13번 서가에 꽂힌 책들을 한 권씩 빼 본다.",
          requires: { notClue: [{ case: "school_library", id: "forbidden_book" }] },
          check: {
            stat: "담력", difficulty: -8,
            crit:    { log: "표지도 제목도 지워진 금서 한 권. 마지막 대출 기록란에, 사라진 그 학생의 이름이 또렷이 적혀 있다. 그 애가 마지막으로 펼친 책이다. [단서: 대출 금지된 책]", effects: [{ type: "clue", case: "school_library", id: "forbidden_book" }] },
            success: { log: "대출 금지된 금서를 찾았다. 마지막 기록란에 사라진 학생의 이름이 적혀 있다. [단서: 대출 금지된 책]", effects: [{ type: "clue", case: "school_library", id: "forbidden_book" }] },
            fail:    { log: "책을 빼는 순간, 서가 깊은 곳에서 가느다란 숨소리가 새어 나온다. 손이 떨려 끝까지 살피지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -5 }] }
          }
        },
        { id: "leave_stacks", text: "서고를 빠져나간다.", goto: "school_library_chase" }
      ]
    },

    /* 추격: 불 꺼진 도서관 */
    school_library_chase: {
      id: "school_library_chase",
      location: "도서관 — 불 꺼진 밤",
      text: "서고를 나서는 순간, 열람실의 불이 일제히 꺼진다. 어둠 속에서 서가들이 저 혼자 삐걱이며 자리를 바꾸고, 책장 넘기는 소리가 사방을 메운다.\n그리고 13번 서가 쪽에서 — 무언가가 당신을 향해, 책을 한 권씩 떨어뜨리며 다가온다.",
      noEvent: true,
      choices: [
        {
          id: "hide", text: "서가 사이에 몸을 숨기고 숨을 죽인다.",
          check: {
            stat: "담력", difficulty: -10,
            crit:    { log: "숨을 죽인 채, 그것이 지나가길 기다린다. 발치에 떨어진 카드 한 장을 몰래 줍는다 — 끝내 반납되지 못한 그 카드다. [단서 보강]", effects: [{ type: "clue", case: "school_library", id: "overdue_card" }, { type: "stat", stat: "담력", delta: 2 }], goto: "school_floor4" },
            success: { log: "서가 사이에서 숨을 죽인다. 책 떨어지는 소리가 코앞을 스쳐, 도서관 깊은 곳으로 멀어진다.", effects: [{ type: "stat", stat: "이성", delta: -3 }], goto: "school_floor4" },
            fail:    { log: "숨은 곳을 들켰다. 차가운 손이 어깨를 짚고, 귓가에 '나를, 찾아 줘' 하고 속삭인다.", effects: [{ type: "stat", stat: "체력", delta: -10 }, { type: "stat", stat: "이성", delta: -8 }], goto: "school_floor4" }
          }
        },
        {
          id: "run", text: "출입문을 향해 무작정 달린다.",
          check: {
            stat: "체력", difficulty: -5,
            success: { log: "쏟아지는 책들을 등지고 복도로 뛰쳐나온다. 등 뒤에서 서가 삐걱이는 소리가 뚝 멎는다.", effects: [{ type: "stat", stat: "이성", delta: -4 }], goto: "school_floor4" },
            fail:    { log: "어둠 속 쓰러진 책더미에 발이 걸려 넘어진다. 일어났을 땐, 옷자락이 무엇엔가 붙들려 찢겨 있다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -4 }], goto: "school_floor4" }
          }
        },
        {
          id: "confront", text: "돌아서서, 다가오는 것을 똑바로 마주한다.",
          check: {
            stat: "담력", difficulty: -16,
            crit:    { log: "13번 서가 앞에 선 창백한 여학생. 당신이 도망치지 않자, 그 애는 처음으로 안도한 듯 웃고 — 손에 든 금서를 당신에게 내민다. [단서: 대출 금지된 책]", effects: [{ type: "clue", case: "school_library", id: "forbidden_book" }, { type: "stat", stat: "이성", delta: 4 }], goto: "school_floor4" },
            success: { log: "마주한 그것은, 교복 입은 여학생의 형상이다. 잠시 당신을 바라보다 13번 서가 속으로 스며 사라진다.", effects: [{ type: "stat", stat: "이성", delta: -5 }], goto: "school_floor4" },
            fail:    { log: "마주한 순간 그 애의 얼굴이 — 도려낸 대장의 빈 페이지처럼 뭉개져 있다. 비명이 목에 걸린 채, 당신은 뒷걸음친다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -12 }], goto: "school_floor4" }
          }
        }
      ]
    }
  }
};
