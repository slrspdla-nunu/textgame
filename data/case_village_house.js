/* =========================================================
   case_village_house.js — 조사형 사건: 「폐가의 외지인」 (EP.산골 마을 '미명골')
   -----------------------------------------------------------
   ★ case_school_music.js 의 정본 구조를 그대로 따른다.
   - window.GameData._cases.<caseId> 에 사건 1개를 등록(조립기가 에피소드로 묶음).
   - 씬(조사 지점) id 는 caseId 로 prefix 해 충돌을 막는다.
   - 단서 획득: effect {type:"clue", case:"village_house", id:"<clueId>"}
   - 같은 단서 재획득 방지/재시도: requires {notClue:[{case,id}]}
   - 판정 분기(success/fail/crit)의 이동은 반드시 '분기 안'에 goto 를 둔다(choice 레벨 goto는 무시됨).
   - 'back' 류 이동과 추격 종료는 meta.hub("village_hub")로 간다.
   - 사건 해결은 추리(engine.solveDeduction)가 처리 → 별도 종결 씬 불필요.
   ========================================================= */
window.GameData = window.GameData || {};
window.GameData._cases = window.GameData._cases || {};

window.GameData._cases.village_house = {
  meta: {
    id: "village_house",
    episode: "village",
    name: "폐가의 마지막 손님",
    rumor: "마을 끝 폐가에서 하룻밤을 묵은 이는, 아침이 오기 전에 흔적도 없이 사라진다. 짐만 덩그러니 남고 — 안방 벽엔, 끌려가지 않으려 손톱으로 긁은 자국만 깊게 남는다.",
    persons: ["폐가로 끌려간 외지인", "마지막까지 본 마을 노인"],
    location: "마을 끝 폐가",
    difficulty: "중",
    startSpot: "village_house_main",
    hub: "village_hub"
  },

  clues: {
    travel_bag:  { name: "외지인의 여행 가방", desc: "마루 한구석에 버려진 낡은 여행 가방. 챙겨 떠난 흔적 없이, 주인만 사라졌다." },
    camera:      { name: "필름 사진기",        desc: "마룻바닥에 떨어진 오래된 필름 사진기. 뒷판이 열려 있어, 필름은 빛에 타 아무것도 남지 않았다." },
    scratch_wall:{ name: "벽을 긁은 손톱자국", desc: "안방으로 향하는 벽을, 손톱이 빠지도록 긁어 낸 자국. 누군가 끌려가지 않으려 발버둥 친 흔적이다." },
    room_key:    { name: "안방 열쇠",          desc: "'안방'이라 새겨진 녹슨 열쇠. 여행 가방 안감을 뜯어 깊이 숨겨 두었다." },
    diary_last:  { name: "외지인의 마지막 일기", desc: "급히 갈겨쓴 일기. '마을이 나를 노린다. 밤마다 누군가 나를 지켜본다'고 적혀 있다." }
  },

  deduction: {
    question: "이 폐가에서 하룻밤 묵은 이들이 흔적도 없이 사라진, 그날 밤의 진실은?",
    requiredClues: 4,
    solution: ["travel_bag", "diary_last", "scratch_wall"],
    hint: "외지인이 '두고 간 것'과 '필사적으로 남긴 것'(벽의 자국, 일기)을 잇는 단서를 다시 보라.",
    truth: "직전에 마을을 찾은 외지인이 이 폐가에 묵었다가, 끝내 산 위로 제물로 끌려갔다.\n남겨진 여행 가방은 그가 제 발로 떠난 게 아님을, 벽을 긁은 손톱자국은 그가 끌려가지 않으려 발버둥 쳤음을 말한다.\n그리고 안방에 숨겨진 마지막 일기에는, 마을 사람들이 밤마다 자신을 지켜보며 '날을 정하고 있다'는 두려움이 또렷이 적혀 있었다.\n미명골은 외지인을 토착신에게 바쳐 왔고, 이 외지인은 그 마지막 제물이었다."
  },

  spots: {
    /* 진입 지점: 폐가 마루 */
    village_house_main: {
      id: "village_house_main",
      location: "폐가 마루",
      text: "마을 끝, 사람 떠난 폐가의 마루. 곰팡이와 흙먼지 냄새가 코를 찌른다. 한구석에 주인 없는 여행 가방이 나뒹굴고, 안방으로 통하는 문은 굳게 잠겨 있다.\n조사관의 눈으로, 이 폐가가 감춘 것들을 찬찬히 살핀다.",
      textVariants: {
        confused: "잠긴 안방 문 너머에서, 누군가 벽을 긁는 소리가 사그락사그락 새어 나온다. 분명 아무도 없는데."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -2 }, { type: "item", item: "camera" }],
      choices: [
        {
          id: "search_bag",
          text: "버려진 여행 가방을 뒤진다.",
          requires: { notClue: [{ case: "village_house", id: "travel_bag" }] },
          check: {
            stat: "관찰", difficulty: -5,
            crit:    { log: "여행 가방엔 옷가지와 노잣돈이 그대로다. 떠날 사람이 이걸 두고 갈 리 없다 — 주인은 끌려간 것이다. [단서: 외지인의 여행 가방]", effects: [{ type: "clue", case: "village_house", id: "travel_bag" }] },
            success: { log: "주인 없는 여행 가방을 발견했다. 챙겨 떠난 흔적 없이, 짐만 고스란히 남아 있다. [단서: 외지인의 여행 가방]", effects: [{ type: "clue", case: "village_house", id: "travel_bag" }] },
            fail:    { log: "가방 속에서 곰팡내가 훅 끼친다. 손에 잡히는 건 없고, 등 뒤에서 마루가 삐걱 운다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "look_camera",
          text: "마룻바닥에 떨어진 사진기를 살핀다.",
          requires: { notClue: [{ case: "village_house", id: "camera" }] },
          check: {
            stat: "관찰", difficulty: -3,
            crit:    { log: "오래된 필름 사진기. 뒷판이 활짝 열려, 필름은 빛에 타 새카맣다. 마지막으로 무엇을 찍었는지는 영영 알 수 없다. [단서: 필름 사진기]", effects: [{ type: "clue", case: "village_house", id: "camera" }] },
            success: { log: "필름 사진기를 주워 든다. 뒷판이 열린 채라, 필름은 빛에 타 아무것도 남지 않았다. [단서: 필름 사진기]", effects: [{ type: "clue", case: "village_house", id: "camera" }] },
            fail:    { log: "셔터가 헛돌며 '철컥' 울린다. 텅 빈 뷰파인더 너머로, 잠깐 사람 그림자가 스친 듯하다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "examine_wall",
          text: "안방 문 옆 벽의 긁힌 자국을 살핀다.",
          requires: { notClue: [{ case: "village_house", id: "scratch_wall" }] },
          check: {
            stat: "관찰", difficulty: -5,
            crit:    { log: "벽을 따라 안방 쪽으로, 손톱이 빠지도록 긁어 낸 자국이 길게 이어진다. 누군가 끌려가지 않으려 벽을 움켜쥐며 버틴 흔적이다. [단서: 벽을 긁은 손톱자국]", effects: [{ type: "clue", case: "village_house", id: "scratch_wall" }] },
            success: { log: "벽에 손톱으로 깊게 긁어 낸 자국이 안방 쪽으로 이어진다. 누군가 필사적으로 버틴 흔적. [단서: 벽을 긁은 손톱자국]", effects: [{ type: "clue", case: "village_house", id: "scratch_wall" }] },
            fail:    { log: "자국에 손을 대는 순간, 손끝이 까닭 없이 시리다. 제대로 살피지 못하고 손을 거둔다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "find_room_key",
          text: "여행 가방의 안감과 바닥을 더듬는다.",
          requires: { notClue: [{ case: "village_house", id: "room_key" }] },
          check: {
            stat: "관찰", difficulty: -6,
            crit:    { log: "뜯긴 안감 속 깊은 곳에서 녹슨 열쇠가 나온다. '안방'이라 새겨져 있다. 외지인이 무언가를 숨기려 안방에 들었던 게 분명하다. [단서: 안방 열쇠]", effects: [{ type: "clue", case: "village_house", id: "room_key" }, { type: "flag", flag: "house_open" }] },
            success: { log: "가방 안감을 뜯어내자, 숨겨 둔 '안방' 열쇠가 떨어진다. [단서: 안방 열쇠]", effects: [{ type: "clue", case: "village_house", id: "room_key" }, { type: "flag", flag: "house_open" }] },
            fail:    { log: "손끝에 차가운 무언가가 닿았다 사라진다. 열쇠는 아직 찾지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -1 }] }
          }
        },
        {
          id: "to_room",
          text: "안방 열쇠로 잠긴 문을 연다.",
          requires: { flag: ["house_open"] },
          goto: "village_house_room"
        },
        { id: "back", text: "마을 어귀(거점)로 돌아간다.", goto: "village_hub" }
      ]
    },

    /* 안방 (열쇠 필요) */
    village_house_room: {
      id: "village_house_room", awaken: 4,
      location: "폐가 안방",
      text: "열쇠로 연 안방은 햇빛 한 줌 들지 않아 캄캄하다. 벽지는 곰팡이로 검게 얼룩지고, 방 한가운데 누군가 급히 앉았다 떠난 자리가 남아 있다. 그 자리 밑, 마루청 사이에 무언가 끼워져 있다.",
      textVariants: {
        confused: "방문이 등 뒤에서 스르르 닫힌다. 어둠 속에서, 누군가 당신의 숨소리를 세고 있는 기척."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -4 }],
      choices: [
        {
          id: "find_diary",
          text: "마루청 사이에 끼워진 것을 꺼내 살핀다.",
          requires: { notClue: [{ case: "village_house", id: "diary_last" }] },
          check: {
            stat: "담력", difficulty: -8,
            crit:    { log: "낡은 수첩 한 권. 외지인의 마지막 일기다. '마을이 나를 노린다. 밤마다 그들이 나를 지켜보며 날을 정하고 있다'고 떨리는 글씨로 적혀 있다. [단서: 외지인의 마지막 일기]", effects: [{ type: "clue", case: "village_house", id: "diary_last" }] },
            success: { log: "마루청 밑에서 외지인의 일기를 찾아낸다. 마을이 자신을 노린다는 두려움이 빼곡히 적혀 있다. [단서: 외지인의 마지막 일기]", effects: [{ type: "clue", case: "village_house", id: "diary_last" }] },
            fail:    { log: "수첩에 손을 뻗는 순간, 방 바깥에서 여러 사람의 발소리가 다가온다. 손이 떨려 제대로 읽지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -5 }] }
          }
        },
        { id: "leave_room", text: "안방을 빠져나간다.", goto: "village_house_chase" }
      ]
    },

    /* 추격: 폐가에서 따라붙는 것 */
    village_house_chase: {
      id: "village_house_chase",
      location: "폐가 — 밤",
      text: "안방을 나서는 순간, 폐가의 마루가 사방에서 삐걱이기 시작한다. 잠겨 있던 문틈마다, 어둠 속 여러 쌍의 눈이 당신을 지켜본다.\n그리고 무언가가 — 외지인을 끌고 갔던 그것이 — 당신을 향해 마루를 밟으며 다가온다.",
      noEvent: true,
      choices: [
        {
          id: "hide", text: "쌓인 가재도구 뒤에 숨어 숨을 죽인다.",
          check: {
            stat: "담력", difficulty: -10,
            crit:    { log: "숨을 죽인 채, 그것이 지나가길 기다린다. 발치에서 빛바랜 사진 한 장을 줍는다 — 외지인이 마지막으로 찍은 마을의 얼굴들이다. [단서 보강]", effects: [{ type: "clue", case: "village_house", id: "camera" }, { type: "stat", stat: "담력", delta: 2 }], goto: "village_hub" },
            success: { log: "가재도구 뒤에서 숨을 죽인다. 마루를 밟는 소리가 코앞을 스쳐, 폐가 밖으로 멀어진다.", effects: [{ type: "stat", stat: "이성", delta: -3 }], goto: "village_hub" },
            fail:    { log: "숨은 곳을 들켰다. 차가운 손들이 사방에서 어깨를 짚고, 귓가에 '다음은 너로구나' 하고 속삭인다.", effects: [{ type: "stat", stat: "체력", delta: -10 }, { type: "stat", stat: "이성", delta: -8 }], goto: "village_hub" }
          }
        },
        {
          id: "run", text: "마당으로 무작정 달려 나간다.",
          check: {
            stat: "체력", difficulty: -5,
            success: { log: "어둠을 등지고 마당으로 뛰쳐나온다. 등 뒤에서 폐가의 삐걱임이 뚝 멎는다.", effects: [{ type: "stat", stat: "이성", delta: -4 }], goto: "village_hub" },
            fail:    { log: "어둠 속 무언가에 발이 걸려 넘어진다. 일어났을 땐, 옷자락이 무엇엔가 붙들려 찢겨 있다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -4 }], goto: "village_hub" }
          }
        },
        {
          id: "confront", text: "돌아서서, 다가오는 것을 똑바로 마주한다.",
          check: {
            stat: "담력", difficulty: -16,
            crit:    { log: "마주한 것은, 끌려간 외지인의 형상이다. 당신이 도망치지 않자 그는 떨리는 손으로 벽을 가리키고 — 제 마지막을 보여 준다. [단서: 벽을 긁은 손톱자국]", effects: [{ type: "clue", case: "village_house", id: "scratch_wall" }, { type: "stat", stat: "이성", delta: 4 }], goto: "village_hub" },
            success: { log: "마주한 그것은, 흙투성이 외지인의 형상이다. 잠시 당신을 바라보다 어둠 속으로 스며 사라진다.", effects: [{ type: "stat", stat: "이성", delta: -5 }], goto: "village_hub" },
            fail:    { log: "마주한 순간 그 얼굴이 — 산 위 토착신의 탈처럼 뭉개져 있다. 비명이 목에 걸린 채, 당신은 뒷걸음친다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -12 }], goto: "village_hub" }
          }
        }
      ]
    }
  }
};
