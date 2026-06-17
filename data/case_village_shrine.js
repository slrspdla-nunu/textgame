/* =========================================================
   case_village_shrine.js — 사건: 「마을 당집의 제사」 (EP. 마을 '미명골')
   -----------------------------------------------------------
   ★ 정본(case_school_music.js)의 구조를 그대로 따른다.
   - window.GameData._cases.<caseId> 에 사건 1개를 등록(조립기가 에피소드로 묶음).
   - 씬(조사 지점) id 는 caseId 로 prefix 해 충돌을 막는다.
   - 단서 획득: effect {type:"clue", case:"<caseId>", id:"<clueId>"}
   - 같은 단서 재획득 방지/재시도: requires {notClue:[{case,id}]}
   - 판정 분기(success/fail/crit)의 이동은 반드시 '분기 안'에 goto 를 둔다(choice 레벨 goto는 무시됨).
   - 'back' 류 이동과 추격 종료는 meta.hub("village_hub")로 간다.
   - 사건 해결은 추리(engine.solveDeduction)가 처리 → 별도 종결 씬 불필요.
   ========================================================= */
window.GameData = window.GameData || {};
window.GameData._cases = window.GameData._cases || {};

window.GameData._cases.village_shrine = {
  meta: {
    id: "village_shrine",
    episode: "village",
    name: "당집의 탈 쓴 제관",
    rumor: "마을 당집엔 함부로 들어선 안 된다. 발을 들인 이의 뒤로 탈을 쓴 검은 그림자가 소리 없이 따라붙어, 끝내 어디론가 데려가 버린다고 한다.",
    persons: ["탈을 쓴 제관", "산에 바쳐진 이들"],
    location: "마을 어귀 당집",
    difficulty: "중",
    startSpot: "village_shrine_yard",
    hub: "village_hub"
  },

  clues: {
    mask:         { name: "제관이 쓰는 탈",     desc: "당집 제사를 주관하는 제관이 쓰는 검은 탈. 눈구멍 안쪽에 거뭇한 손때가 배어 있다." },
    straw_doll:   { name: "외지인을 본뜬 짚 인형", desc: "외지인의 모습을 본떠 만든 짚 인형. 가슴께에 누군가의 머리카락 한 줌이 끼워져 있다." },
    incense:      { name: "타다 만 향",         desc: "제단 앞에 꺾인 채 타다 만 향. 매캐한 냄새만 남았을 뿐, 이렇다 할 것은 없다." },
    shrine_key:   { name: "당집 안채 열쇠",     desc: "당집 안채를 여는 녹슨 열쇠. 제단 밑 흙 속에 깊이 묻혀 있었다." },
    ledger_names: { name: "제물 명부",          desc: "당집 안채에 숨겨진 두루마리. 외지인들의 이름이 줄줄이 적혀, 한 명 한 명 붉은 선이 그어져 있다." }
  },

  deduction: {
    question: "당집에 발을 들인 이를 데려간다는, 탈 쓴 그림자의 정체는?",
    requiredClues: 4,
    solution: ["ledger_names", "mask", "straw_doll"],
    hint: "의식에 '쓰는 것'과 외지인을 '본뜬 것', 그리고 안채에 숨겨진 '기록'을 잇는 단서를 다시 보라.",
    truth: "미명골 사람들은 당집에서 외지인을 산 위 토착신 — 검은 산신에게 제물로 바치는 의식을 대대로 치러 왔다.\n제관이 쓰는 검은 탈, 외지인의 머리카락을 끼운 짚 인형, 그리고 안채에 숨겨진 제물 명부가 그 진실을 드러낸다.\n명부에 줄줄이 그어진 이름들은 모두, 이 마을에 들어왔다 끝내 사라진 외지인들이다."
  },

  spots: {
    /* 진입 지점: 당집 마당 */
    village_shrine_yard: {
      id: "village_shrine_yard",
      location: "당집 마당",
      text: "마을 어귀, 검은 기와를 인 당집이 산을 등지고 서 있다. 마당 한가운데 낡은 제단, 그 위에 타다 만 향과 누군가의 손길이 닿은 제물들. 안채로 통하는 문은 굳게 잠겨 있다.\n조사관의 눈으로, 이 마당이 감춘 것들을 찬찬히 살핀다.",
      textVariants: {
        confused: "산 위에서 불어온 바람에 당집 처마의 풍경이 운다. 누군가, 산등성이에서 당신을 내려다보는 기척."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -2 }],
      choices: [
        {
          id: "search_mask",
          text: "제단 옆에 걸린 검은 탈을 살핀다.",
          requires: { notClue: [{ case: "village_shrine", id: "mask" }] },
          check: {
            stat: "관찰", difficulty: -5,
            crit:    { log: "제단 옆 못에 걸린 검은 탈. 눈구멍 안쪽에 배인 손때가, 이것을 오래도록 쓴 자가 있었음을 말한다. 제관의 탈이다. [단서: 제관이 쓰는 탈]", effects: [{ type: "clue", case: "village_shrine", id: "mask" }] },
            success: { log: "제관이 쓰는 검은 탈을 찾았다. 누군가 이 탈을 쓰고 제사를 주관해 왔다. [단서: 제관이 쓰는 탈]", effects: [{ type: "clue", case: "village_shrine", id: "mask" }] },
            fail:    { log: "탈의 눈구멍이, 잠깐 당신을 마주 본 것 같다. 손이 굳어 제대로 살피지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "search_straw_doll",
          text: "제단 위 짚 인형 더미를 뒤진다.",
          requires: { notClue: [{ case: "village_shrine", id: "straw_doll" }] },
          check: {
            stat: "관찰", difficulty: -6,
            crit:    { log: "짚 인형 하나의 가슴께에, 누군가의 머리카락 한 줌이 끼워져 있다. 외지인을 본떠 만든 것이다. [단서: 외지인을 본뜬 짚 인형]", effects: [{ type: "clue", case: "village_shrine", id: "straw_doll" }] },
            success: { log: "머리카락이 끼워진 짚 인형을 찾았다. 외지인의 모습을 본뜬 것이다. [단서: 외지인을 본뜬 짚 인형]", effects: [{ type: "clue", case: "village_shrine", id: "straw_doll" }] },
            fail:    { log: "짚 더미를 헤집자 마른 짚 부스러기가 풀썩인다. 그 속에서, 가는 신음 같은 소리가 새어 나온 듯하다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "search_incense",
          text: "제단 앞 타다 만 향을 들여다본다.",
          requires: { notClue: [{ case: "village_shrine", id: "incense" }] },
          check: {
            stat: "관찰", difficulty: -3,
            success: { log: "제단 앞에 꺾인 채 타다 만 향. 매캐한 냄새뿐, 이렇다 할 것은 없다. [단서: 타다 만 향]", effects: [{ type: "clue", case: "village_shrine", id: "incense" }] },
            fail:    { log: "향내가 코를 찌른다. 머리가 핑 돌아, 잠깐 제단이 흔들려 보였다.", effects: [{ type: "stat", stat: "이성", delta: -1 }] }
          }
        },
        {
          id: "find_key_shrine",
          text: "제단 밑 흙바닥을 손으로 헤집는다.",
          requires: { notClue: [{ case: "village_shrine", id: "shrine_key" }] },
          check: {
            stat: "관찰", difficulty: -4,
            crit:    { log: "제단 밑 흙 속 깊이, 녹슨 열쇠가 묻혀 있다. '당집 안채'를 여는 열쇠다. 누군가 일부러 숨긴 것이다. [단서: 당집 안채 열쇠]", effects: [{ type: "clue", case: "village_shrine", id: "shrine_key" }, { type: "flag", flag: "shrine_open" }] },
            success: { log: "흙 속에서 당집 안채를 여는 녹슨 열쇠가 나온다. [단서: 당집 안채 열쇠]", effects: [{ type: "clue", case: "village_shrine", id: "shrine_key" }, { type: "flag", flag: "shrine_open" }] },
            fail:    { log: "손끝에 차가운 흙과, 무언가 단단한 것이 닿았다 미끄러진다. 열쇠는 아직 찾지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -1 }] }
          }
        },
        {
          id: "to_inner",
          text: "잠긴 당집 안채로 들어간다.",
          requires: { flag: ["shrine_open"] },
          goto: "village_shrine_inner"
        },
        { id: "back", text: "마을 한복판(거점)으로 돌아간다.", goto: "village_hub" }
      ]
    },

    /* 당집 안채 (열쇠/플래그 필요) */
    village_shrine_inner: {
      id: "village_shrine_inner", awaken: 4,
      location: "당집 안채",
      text: "열쇠로 연 안채는 어둡고 향내가 짙다. 벽을 빙 둘러 걸린 빛바랜 위패들, 그 아래 봉인된 궤짝 하나. 산신을 모신다는 검은 신상이 어둠 속에서 당신을 굽어본다.",
      textVariants: {
        confused: "안채 문이 등 뒤에서 스르르 닫힌다. 어둠 속 신상의 눈이, 천천히 당신 쪽으로 돌아간 것만 같다."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -4 }],
      choices: [
        {
          id: "open_ledger",
          text: "봉인된 궤짝을 열고 안을 뒤진다.",
          requires: { notClue: [{ case: "village_shrine", id: "ledger_names" }] },
          check: {
            stat: "담력", difficulty: -8,
            crit:    { log: "궤짝 안 두루마리를 펼친다 — 외지인들의 이름이 줄줄이, 한 명 한 명 붉은 선으로 그어져 있다. 제물의 명부다. [단서: 제물 명부]", effects: [{ type: "clue", case: "village_shrine", id: "ledger_names" }] },
            success: { log: "궤짝 속에서 제물 명부를 찾았다. 외지인들의 이름이 줄줄이 적혀 있다. [단서: 제물 명부]", effects: [{ type: "clue", case: "village_shrine", id: "ledger_names" }] },
            fail:    { log: "궤짝에 손을 대는 순간, 위패들이 일제히 달그락인다. 손이 떨려 두루마리를 펼치지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -5 }] }
          }
        },
        { id: "leave_inner", text: "안채를 빠져나간다.", goto: "village_shrine_chase" }
      ]
    },

    /* 추격: 탈 쓴 마을 사람들 */
    village_shrine_chase: {
      id: "village_shrine_chase",
      location: "당집 마당 — 어스름",
      text: "안채를 나서는 순간, 마당은 어느새 횃불로 둘러싸여 있다. 검은 탈을 쓴 마을 사람들이 말없이, 당신을 빙 둘러싸며 좁혀 온다.\n산등성이 너머에서, 무언가 거대한 것이 천천히 내려오는 소리가 들린다.",
      noEvent: true,
      choices: [
        {
          id: "hide", text: "위패 그늘과 궤짝 뒤로 숨어 숨을 죽인다.",
          check: {
            stat: "담력", difficulty: -10,
            crit:    { log: "숨을 죽인 채 그들이 지나가길 기다린다. 발치에 떨어진 짚 인형 하나를 몰래 줍는다 — 머리카락이 끼워진 그것. [단서 보강]", effects: [{ type: "clue", case: "village_shrine", id: "straw_doll" }, { type: "stat", stat: "담력", delta: 2 }], goto: "village_hub" },
            success: { log: "그늘 속에서 숨을 죽인다. 탈 쓴 이들의 발걸음이 코앞을 스쳐, 산 쪽으로 멀어진다.", effects: [{ type: "stat", stat: "이성", delta: -3 }], goto: "village_hub" },
            fail:    { log: "숨은 곳을 들켰다. 탈 너머의 눈들이 당신을 향하고, 누군가 낮게 읊조린다 — '또 하나 들었구나.'", effects: [{ type: "stat", stat: "체력", delta: -10 }, { type: "stat", stat: "이성", delta: -8 }], goto: "village_hub" }
          }
        },
        {
          id: "run", text: "포위가 좁혀지기 전, 마을 길로 달려 나간다.",
          check: {
            stat: "체력", difficulty: -5,
            success: { log: "탈 쓴 이들 사이 좁은 틈을 비집고 마을 길로 뛰쳐나온다. 등 뒤에서 횃불이 일제히 멎는다.", effects: [{ type: "stat", stat: "이성", delta: -4 }], goto: "village_hub" },
            fail:    { log: "어둠 속 누군가의 발에 걸려 넘어진다. 일어났을 땐, 옷자락이 거친 손에 붙들려 찢겨 있다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -4 }], goto: "village_hub" }
          }
        },
        {
          id: "confront", text: "돌아서서, 탈 쓴 마을 사람들을 똑바로 마주한다.",
          check: {
            stat: "담력", difficulty: -16,
            crit:    { log: "당신이 물러서지 않자, 둘러싼 이들이 잠시 멈칫한다. 그 틈에 제관의 탈이 바닥에 떨어지고 — 당신은 그것을 집어 든다. [단서: 제관이 쓰는 탈]", effects: [{ type: "clue", case: "village_shrine", id: "mask" }, { type: "stat", stat: "이성", delta: 4 }], goto: "village_hub" },
            success: { log: "마주 선 탈들 사이로, 제관이 손을 들어 행렬을 멈춘다. '아직 때가 아니다.' 둘러싼 이들이 천천히 길을 연다.", effects: [{ type: "stat", stat: "이성", delta: -5 }], goto: "village_hub" },
            fail:    { log: "마주한 순간, 산등성이의 거대한 그림자가 당집을 덮는다. 비명이 목에 걸린 채, 당신은 뒷걸음친다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -12 }], goto: "village_hub" }
          }
        }
      ]
    }
  }
};
