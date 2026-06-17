/* =========================================================
   case_village_mountain.js — 사건: 「산신당 — 금단의 사당」 (EP. 산골 마을 '미명골')
   -----------------------------------------------------------
   ★ 정본(case_school_music.js) 구조를 그대로 따른다.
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

window.GameData._cases.village_mountain = {
  meta: {
    id: "village_mountain",
    episode: "village",
    name: "산이 부르는 소리",
    rumor: "뒷산에서, 제 이름을 부르는 소리가 들린다고 한다. 그 소리에 홀려 산을 오른 이는, 산신당 너머로 사라져 흔적조차 남기지 않는다.",
    persons: ["산신을 섬기는 마을", "제물이 된 사람들"],
    location: "마을 뒷산 산신당",
    difficulty: "상",
    startSpot: "village_mountain_path",
    hub: "village_hub"
  },

  clues: {
    black_idol:     { name: "검게 옻칠된 신상",   desc: "사람 형상이 아닌, 짐승과 사람을 뒤섞은 듯한 검은 신상. 옻칠 아래로 굳은 핏자국이 비친다." },
    prayer_cloth:   { name: "소원을 적은 천",     desc: "산신당에 매단 빛바랜 천. 마을의 번영을 비는 대가로 '외지인 하나'를 올리겠다는 글귀가 적혀 있다." },
    forbidden_path: { name: "금줄 친 샛길",       desc: "왼쪽 비탈로 갈라지는 샛길. 금줄과 한지를 둘러 막아 놓았다. 마을 사람들이 멧돼지 길이라 둘러대던 곳이다." },
    bell:           { name: "놋방울",             desc: "제단 머리에 매단 검게 변색된 놋방울. 흔들면 산 전체로 울리도록, 제물을 부를 때만 울렸다 한다." },
    bone_offering:  { name: "제단 위의 뼈",       desc: "제단에 가지런히 놓인 흰 뼈. 짐승의 것이 아니다 — 분명한 사람의 손가락뼈와 두개골 조각이다." }
  },

  deduction: {
    question: "뒷산에서 사람을 홀려 부른다는 그 소리와, 소리를 좇아 사라진 이들의 행방은?",
    requiredClues: 4,
    solution: ["black_idol", "bone_offering", "prayer_cloth"],
    hint: "마을이 '무엇에게' 빌었고, 그 대가로 제단에 '무엇을' 올렸는지를 잇는 단서를 다시 보라.",
    truth: "미명골이 모시는 검은 산신은 사람의 피와 목숨을 대가로 마을의 풍요를 지켜 주는 토착신이다.\n사람 형상이 아닌 검은 신상, 번영의 대가를 적은 소원 천, 제단 위의 사람 뼈가 그 진실을 가리킨다.\n마을이 외지인을 제물로 바쳐 온 까닭이 바로 이 신 때문이다."
  },

  spots: {
    /* 진입 지점: 산길 */
    village_mountain_path: {
      id: "village_mountain_path",
      location: "마을 뒷산 산길",
      text: "마을을 등지고 오른 뒷산 길. 길섶마다 검은 천 조각과 작은 돌무더기가 늘어서 있다. 비탈 위로, 이끼 낀 산신당의 처마가 어둑하게 솟아 있다.\n조사관의 눈으로, 이 산길이 감춘 것들을 찬찬히 살핀다.",
      textVariants: {
        confused: "돌무더기 사이에서 낮은 방울 소리가 울린다. 바람도 없는데, 매달린 천들이 일제히 한쪽을 가리키며 나부낀다."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -2 }],
      choices: [
        {
          id: "look_idol",
          text: "길목에 세워진 검은 신상을 살핀다.",
          requires: { notClue: [{ case: "village_mountain", id: "black_idol" }] },
          check: {
            stat: "관찰", difficulty: -5,
            crit:    { log: "옻칠 아래를 들여다본다. 사람 형상이 아니다 — 짐승과 사람을 뒤섞은 얼굴, 그 입가에 굳은 핏자국이 또렷하다. [단서: 검게 옻칠된 신상]", effects: [{ type: "clue", case: "village_mountain", id: "black_idol" }] },
            success: { log: "길목의 검은 신상. 사람의 모습이 아닌 기이한 형상에, 검은 옻칠이 두껍게 발려 있다. [단서: 검게 옻칠된 신상]", effects: [{ type: "clue", case: "village_mountain", id: "black_idol" }] },
            fail:    { log: "신상의 눈과 마주친 것 같다. 등줄기가 서늘해져 더는 들여다보지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "read_cloth",
          text: "처마에 매달린 천 조각들을 들춰 본다.",
          requires: { notClue: [{ case: "village_mountain", id: "prayer_cloth" }] },
          check: {
            stat: "관찰", difficulty: -6,
            crit:    { log: "빛바랜 천 하나에 또렷한 글귀가 남아 있다. 마을의 번영을 비는 대가로 '외지인 하나'를 올리겠노라고. 누군가의 손이 또박또박 적었다. [단서: 소원을 적은 천]", effects: [{ type: "clue", case: "village_mountain", id: "prayer_cloth" }] },
            success: { log: "천 조각에 소원을 적은 글귀가 보인다. 마을의 풍요를 비는 대가가 적혀 있다. [단서: 소원을 적은 천]", effects: [{ type: "clue", case: "village_mountain", id: "prayer_cloth" }] },
            fail:    { log: "천에 손을 대자 글씨가 번져 흐릿해진다. 손끝에 끈적한 무언가가 묻어난다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "check_sidepath",
          text: "왼쪽으로 갈라지는 샛길을 살핀다.",
          requires: { notClue: [{ case: "village_mountain", id: "forbidden_path" }] },
          check: {
            stat: "관찰", difficulty: -3,
            crit:    { log: "금줄과 한지로 단단히 막은 샛길. 멧돼지 길이라 둘러댔지만, 사람 발길에 닳은 흔적뿐이다. 다만 이 길 끝엔 빈 움막만 있을 뿐이다. [단서: 금줄 친 샛길]", effects: [{ type: "clue", case: "village_mountain", id: "forbidden_path" }] },
            success: { log: "금줄을 둘러 막아 놓은 샛길을 발견한다. 마을 사람들이 들어가지 말라던 그 길이다. [단서: 금줄 친 샛길]", effects: [{ type: "clue", case: "village_mountain", id: "forbidden_path" }] },
            fail:    { log: "샛길 안쪽이 캄캄해 아무것도 분간되지 않는다. 금줄이 바람에 흔들리는 소리만 들린다.", effects: [{ type: "stat", stat: "이성", delta: -1 }] }
          }
        },
        {
          id: "find_bell",
          text: "제단 머리에 매달린 놋방울을 살핀다.",
          requires: { notClue: [{ case: "village_mountain", id: "bell" }] },
          check: {
            stat: "관찰", difficulty: -7,
            crit:    { log: "검게 변색된 놋방울. 살며시 흔들자 산 전체가 깨어나듯 울린다 — 제물을 부르는 소리다. 그 울림에 산신당의 빗장이 스르르 풀린다. [단서: 놋방울]", effects: [{ type: "clue", case: "village_mountain", id: "bell" }, { type: "flag", flag: "mountain_open" }] },
            success: { log: "제단 머리의 놋방울을 흔들자, 깊고 낮은 울림이 산을 타고 번진다. 그 소리에 응하듯 사당 문이 열린다. [단서: 놋방울]", effects: [{ type: "clue", case: "village_mountain", id: "bell" }, { type: "flag", flag: "mountain_open" }] },
            fail:    { log: "방울이 손에서 미끄러져 한 번 '딸랑' 울리고 만다. 산 어딘가에서 무언가가 그 소리에 답한 것 같다.", effects: [{ type: "stat", stat: "이성", delta: -3 }] }
          }
        },
        {
          id: "to_shrine",
          text: "빗장 풀린 산신당 안으로 들어선다.",
          requires: { flag: ["mountain_open"] },
          goto: "village_mountain_shrine"
        },
        { id: "back", text: "마을 어귀(거점)로 돌아간다.", goto: "village_hub" }
      ]
    },

    /* 산신당 내부 (놋방울로 빗장이 풀려야 진입) */
    village_mountain_shrine: {
      id: "village_mountain_shrine", awaken: 4,
      location: "산신당 내부",
      text: "비좁고 캄캄한 사당 안. 향내와 비릿한 피 냄새가 뒤엉켜 코를 찌른다. 한가운데 검은 제단이 놓이고, 그 위로 무언가 하얗게 가지런히 늘어서 있다.",
      textVariants: {
        confused: "사당 문이 등 뒤에서 스르르 닫힌다. 어둠 속 제단 위에서, 하얀 것들이 가만히 당신 쪽으로 돌아눕는 기척."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -4 }],
      choices: [
        {
          id: "examine_altar",
          text: "제단 위에 놓인 흰 것들을 살핀다.",
          requires: { notClue: [{ case: "village_mountain", id: "bone_offering" }] },
          check: {
            stat: "담력", difficulty: -8,
            crit:    { log: "제단 위에 가지런히 놓인 흰 뼈. 짐승의 것이 아니다 — 사람의 손가락뼈, 그리고 두개골 조각. 한둘이 아니다. 오랜 세월 쌓아 온 제물이다. [단서: 제단 위의 뼈]", effects: [{ type: "clue", case: "village_mountain", id: "bone_offering" }] },
            success: { log: "제단 위의 흰 뼈를 들여다본다. 짐승의 것이라기엔 너무도 사람을 닮았다. [단서: 제단 위의 뼈]", effects: [{ type: "clue", case: "village_mountain", id: "bone_offering" }] },
            fail:    { log: "뼈에 손을 뻗는 순간, 제단 안쪽에서 가느다란 신음이 새어 나온다. 손이 떨려 제대로 보지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -5 }] }
          }
        },
        { id: "leave_shrine", text: "사당을 빠져나간다.", goto: "village_mountain_chase" }
      ]
    },

    /* 추격: 산을 내려오는 검은 것 */
    village_mountain_chase: {
      id: "village_mountain_chase",
      location: "산신당 앞 — 어스름",
      text: "사당을 나서는 순간, 산 위 어둠 속에서 놋방울 소리가 저 혼자 울리기 시작한다. 느리고, 무겁게, 점점 가까워진다.\n그리고 산마루에서 — 검은 무언가가 사람도 짐승도 아닌 걸음으로, 당신을 향해 산을 내려온다.",
      noEvent: true,
      choices: [
        {
          id: "hide", text: "돌무더기 뒤에 몸을 숨기고 숨을 죽인다.",
          check: {
            stat: "담력", difficulty: -10,
            crit:    { log: "숨을 죽인 채 그것이 지나가길 기다린다. 그 발치에 떨어진 천 한 조각을 몰래 줍는다 — 또 다른 소원의 글귀다. [단서 보강]", effects: [{ type: "clue", case: "village_mountain", id: "prayer_cloth" }, { type: "stat", stat: "담력", delta: 2 }], goto: "village_hub" },
            success: { log: "돌무더기 뒤에서 숨을 죽인다. 검은 것이 코앞을 스쳐, 산 아래로 무겁게 멀어진다.", effects: [{ type: "stat", stat: "이성", delta: -3 }], goto: "village_hub" },
            fail:    { log: "숨은 자리가 들켰다. 차가운 손이 머리채를 짚고, 귓가에 '네가 올해 몫이냐' 하고 묻는다.", effects: [{ type: "stat", stat: "체력", delta: -10 }, { type: "stat", stat: "이성", delta: -8 }], goto: "village_hub" }
          }
        },
        {
          id: "run", text: "산길을 따라 무작정 달려 내려간다.",
          check: {
            stat: "체력", difficulty: -5,
            success: { log: "방울 소리를 등지고 산길을 굴러 내려온다. 마을 불빛이 보이자 등 뒤의 울림이 뚝 멎는다.", effects: [{ type: "stat", stat: "이성", delta: -4 }], goto: "village_hub" },
            fail:    { log: "어둠 속 금줄에 발이 걸려 나뒹군다. 일어났을 땐, 옷자락이 무엇엔가 붙들려 찢겨 있다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -4 }], goto: "village_hub" }
          }
        },
        {
          id: "confront", text: "돌아서서, 내려오는 검은 것을 똑바로 마주한다.",
          check: {
            stat: "담력", difficulty: -16,
            crit:    { log: "검은 것이 당신 앞에 멈춰 선다. 도망치지 않자, 그것은 천천히 머리를 숙여 — 제 모습이 새겨진 검은 신상의 정체를 당신 눈에 새긴다. [단서: 검게 옻칠된 신상]", effects: [{ type: "clue", case: "village_mountain", id: "black_idol" }, { type: "stat", stat: "이성", delta: 4 }], goto: "village_hub" },
            success: { log: "마주한 그것은, 사람 형상을 흉내 낸 검은 그림자다. 잠시 당신을 굽어보다 산 위 어둠으로 스며 사라진다.", effects: [{ type: "stat", stat: "이성", delta: -5 }], goto: "village_hub" },
            fail:    { log: "마주한 순간 그것의 얼굴이 — 신상처럼 사람도 짐승도 아니게 뭉개진다. 비명이 목에 걸린 채, 당신은 뒷걸음친다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -12 }], goto: "village_hub" }
          }
        }
      ]
    }
  }
};
