/* =========================================================
   case_village_well.js — 사건: 「폐우물의 공물」 (EP.2 마을 '미명골')
   -----------------------------------------------------------
   ★ 표준 형식(case_school_music.js)을 그대로 따른다.
   - window.GameData._cases.<caseId> 에 사건 1개를 등록(조립기가 에피소드로 묶음).
   - 씬(조사 지점) id 는 caseId 로 prefix 해 충돌을 막는다.
   - 단서 획득: effect {type:"clue", case:"village_well", id:"<clueId>"}
   - 같은 단서 재획득 방지/재시도: requires {notClue:[{case,id}]}
   - 판정 분기(success/fail/crit)의 이동은 반드시 '분기 안'에 goto 를 둔다(choice 레벨 goto는 무시됨).
   - 'back' 류 이동과 추격 종료는 meta.hub("village_hub")로 간다.
   - 사건 해결은 추리(engine.solveDeduction)가 처리 → 별도 종결 씬 불필요.
   ========================================================= */
window.GameData = window.GameData || {};
window.GameData._cases = window.GameData._cases || {};

window.GameData._cases.village_well = {
  meta: {
    id: "village_well",
    episode: "village",
    name: "폐우물의 흰 손",
    rumor: "밤에 마을 폐우물 곁을 지나면, 우물 속에서 흙투성이 흰 손들이 뻗어 나와 옷자락을 붙든다고 한다. 붙들린 이는 우물 속으로 끌려 들어가, 다시는 떠오르지 않는다.",
    persons: ["폐우물에 묻힌 외지인들", "그 일을 덮은 마을 사람들"],
    location: "마을 한복판 폐우물",
    difficulty: "중",
    startSpot: "village_well_side",
    hub: "village_hub"
  },

  clues: {
    offering_bowl: { name: "우물가의 공물 그릇", desc: "우물가에 놓인 낡은 놋그릇. 말라붙은 흰밥과 나물이 들러붙어 있다. 외지인에게 먹였을, 마지막 한 끼." },
    child_shoe:    { name: "외지인의 신발 한 짝", desc: "우물 둘레돌 틈에 끼인 낯선 신발 한 짝. 이 마을 사람의 것이 아니다. 짝을 잃은 채 흙에 절어 있다." },
    rope:          { name: "우물 속으로 드리운 밧줄", desc: "우물 안으로 길게 늘어뜨려진 삭은 밧줄. 두레박은 없다. 무언가를 끌어올리려던 것일까, 끌어내리려던 것일까." },
    lid_key:       { name: "우물 뚜껑 자물쇠 열쇠", desc: "'미명(未明)'이라 새겨진 무쇠 열쇠. 우물 뚜껑의 녹슨 자물쇠와 꼭 맞물린다." },
    bundle:        { name: "천에 싼 무언가", desc: "우물 바닥에서 끌어올린, 삼베에 칭칭 동여맨 보따리. 사람의 몸피만 하고, 들면 묵직하게 가라앉는다." }
  },

  deduction: {
    question: "밤마다 마른 폐우물에서 들리는 소리와, 흰 손에 끌려갔다는 이들의 행방은?",
    requiredClues: 4,
    solution: ["offering_bowl", "child_shoe", "bundle"],
    hint: "흩어진 단서가 아직 하나로 맞물리지 않는다. 누군가에게 '먹인 것'과 '신었던 것', 그리고 우물 '바닥'의 것을 잇는 단서를 다시 보라.",
    truth: "미명골은 마을을 찾아온 외지인을 폐우물에 산 제물로 바쳐, 가뭄과 흉년을 면해 왔다.\n우물가의 공물 그릇과 외지인의 신발 한 짝, 그리고 우물 바닥에서 끌어올린 천 보따리가 그 진실을 말한다 — 마지막 한 끼를 먹이고, 신을 벗기고, 산 채로 우물에 내려보낸 것이다.\n밤마다 마른 우물에서 올라오는 소리는, 끝내 마을을 벗어나지 못한 제물들이다.\n검은 산신에게 바쳐진 외지인들은 지금도 그 바닥에서, 누군가 자신을 끌어올려 주기를 기다리고 있다."
  },

  spots: {
    /* 진입 지점: 우물가 */
    village_well_side: {
      id: "village_well_side",
      location: "우물가",
      text: "마을 한복판, 오래전 말라 버린 폐우물. 둘레돌은 이끼에 절었고, 무쇠 뚜껑은 녹슨 자물쇠로 단단히 잠겨 있다. 우물가에는 누가 차려 둔 듯한 그릇과, 안으로 드리운 삭은 밧줄이 보인다.\n조사관의 눈으로, 이 우물이 감춘 것들을 찬찬히 살핀다.",
      textVariants: {
        confused: "잠긴 우물 안쪽에서, 마른 바닥을 긁는 손톱 소리가 또렷하다. 분명 물도 사람도 없을 텐데."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -2 }],
      choices: [
        {
          id: "examine_bowl",
          text: "우물가에 놓인 그릇을 살핀다.",
          requires: { notClue: [{ case: "village_well", id: "offering_bowl" }] },
          check: {
            stat: "관찰", difficulty: -5,
            crit:    { log: "낡은 놋그릇에 말라붙은 흰밥과 나물. 누군가에게 차려 먹인 마지막 한 끼다 — 그것도, 우물에 바치기 직전에. [단서: 우물가의 공물 그릇]", effects: [{ type: "clue", case: "village_well", id: "offering_bowl" }] },
            success: { log: "우물가의 놋그릇에 말라붙은 음식이 남아 있다. 누군가에게 차린 마지막 끼니다. [단서: 우물가의 공물 그릇]", effects: [{ type: "clue", case: "village_well", id: "offering_bowl" }] },
            fail:    { log: "그릇을 들추자 쉰내가 훅 끼친다. 등 뒤 우물 속에서, 마른 입맛 다시는 소리가 난 것 같다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "examine_shoe",
          text: "우물 둘레돌 틈을 더듬는다.",
          requires: { notClue: [{ case: "village_well", id: "child_shoe" }] },
          check: {
            stat: "관찰", difficulty: -5,
            crit:    { log: "둘레돌 틈에서 낯선 신발 한 짝이 빠진다. 이 마을 것이 아니다 — 외지인이, 짝을 잃은 채 끌려 내려간 흔적. [단서: 외지인의 신발 한 짝]", effects: [{ type: "clue", case: "village_well", id: "child_shoe" }] },
            success: { log: "둘레돌 틈에 낀 낯선 신발 한 짝을 찾았다. 마을 사람 것이 아니다. [단서: 외지인의 신발 한 짝]", effects: [{ type: "clue", case: "village_well", id: "child_shoe" }] },
            fail:    { log: "이끼에 손이 미끄러진다. 무언가 손끝에 닿았다 사라졌지만, 잡지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "examine_rope",
          text: "우물 안으로 드리운 밧줄을 살핀다.",
          requires: { notClue: [{ case: "village_well", id: "rope" }] },
          check: {
            stat: "관찰", difficulty: -3,
            crit:    { log: "삭은 밧줄이 우물 깊이 늘어져 있다. 두레박은 없다. 사람을 묶어 내리던 것인지, 끌어올리려던 것인지 — 매듭만이 굵고 단단하다. [단서: 우물 속으로 드리운 밧줄]", effects: [{ type: "clue", case: "village_well", id: "rope" }] },
            success: { log: "우물 안으로 드리운 삭은 밧줄. 두레박은 없고, 굵은 매듭만 남아 있다. [단서: 우물 속으로 드리운 밧줄]", effects: [{ type: "clue", case: "village_well", id: "rope" }] },
            fail:    { log: "밧줄을 당기자 묵직한 무게가 잠깐 걸렸다 풀린다. 더 보지 못하고 손을 놓는다.", effects: [{ type: "stat", stat: "이성", delta: -1 }] }
          }
        },
        {
          id: "find_lid_key",
          text: "잠긴 뚜껑 둘레와 둘레돌 밑을 뒤진다.",
          requires: { notClue: [{ case: "village_well", id: "lid_key" }] },
          check: {
            stat: "관찰", difficulty: -6,
            crit:    { log: "둘레돌 하나가 들썩인다. 그 밑에 '미명(未明)'이라 새긴 무쇠 열쇠가 감춰져 있다 — 뚜껑 자물쇠와 꼭 맞는다. [단서: 우물 뚜껑 자물쇠 열쇠]", effects: [{ type: "clue", case: "village_well", id: "lid_key" }, { type: "flag", flag: "well_open" }] },
            success: { log: "둘레돌 밑에서 '미명'이라 새긴 무쇠 열쇠가 나온다. 뚜껑 자물쇠에 맞는다. [단서: 우물 뚜껑 자물쇠 열쇠]", effects: [{ type: "clue", case: "village_well", id: "lid_key" }, { type: "flag", flag: "well_open" }] },
            fail:    { log: "돌 틈에 손가락이 끼여 비명을 삼킨다. 열쇠는 아직 찾지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "to_well_bottom",
          text: "자물쇠를 열고, 우물 뚜껑을 들어 안으로 내려간다.",
          requires: { flag: ["well_open"] },
          goto: "village_well_bottom"
        },
        { id: "back", text: "마을 어귀(거점)로 돌아간다.", goto: "village_hub" }
      ]
    },

    /* 우물 안/바닥 (뚜껑 개방 필요) */
    village_well_bottom: {
      id: "village_well_bottom", awaken: 4,
      location: "우물 안 — 바닥",
      text: "밧줄을 타고 내려선 우물 바닥은 마르고 비좁다. 곰팡내와 흙내가 코를 찌른다. 손전등을 비추자 — 바닥 한쪽에, 삼베로 칭칭 동여맨 보따리가 사람처럼 웅크려 있다.",
      textVariants: {
        confused: "위에서 뚜껑이 스르르 닫히는 소리. 어둠 속에서, 마른 입술이 당신의 이름을 부르는 듯하다."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -4 }],
      choices: [
        {
          id: "examine_bundle",
          text: "삼베 보따리를 끌어올려 풀어 본다.",
          requires: { notClue: [{ case: "village_well", id: "bundle" }] },
          check: {
            stat: "담력", difficulty: -8,
            crit:    { log: "묵직한 보따리를 끌어올린다. 삼베를 풀자, 사람의 몸피만 한 것이 — 외지인에게서 벗긴 옷가지와 함께 가지런히 싸여 있다. 바쳐진 것의 정체다. [단서: 천에 싼 무언가]", effects: [{ type: "clue", case: "village_well", id: "bundle" }] },
            success: { log: "바닥의 삼베 보따리를 끌어올렸다. 사람 몸피만 하고, 묵직하게 가라앉는다. [단서: 천에 싼 무언가]", effects: [{ type: "clue", case: "village_well", id: "bundle" }] },
            fail:    { log: "보따리에 손을 대는 순간, 안에서 무언가 꿈틀한 것 같다. 손이 떨려 풀지 못하고 물러선다.", effects: [{ type: "stat", stat: "이성", delta: -5 }] }
          }
        },
        { id: "leave_bottom", text: "밧줄을 잡고 우물 위로 빠져나간다.", goto: "village_well_chase" }
      ]
    },

    /* 추격: 우물에서 올라오는 것 */
    village_well_chase: {
      id: "village_well_chase",
      location: "우물가 — 한밤",
      text: "밧줄을 타고 오르는 순간, 발밑 마른 바닥에서 흙 긁는 소리가 일제히 인다. 한둘이 아니다.\n그리고 어둠 속에서 — 젖은 머리채와 흙투성이 손들이, 우물 벽을 타고 당신을 따라 기어오른다.",
      noEvent: true,
      choices: [
        {
          id: "hide", text: "둘레돌 그늘에 몸을 붙이고 숨을 죽인다.",
          check: {
            stat: "담력", difficulty: -10,
            crit:    { log: "숨을 죽인 채 그것들이 지나가길 기다린다. 그 발치에 떨어진 신발 한 짝을 몰래 줍는다 — 또 다른 외지인의 것이다. [단서 보강]", effects: [{ type: "clue", case: "village_well", id: "child_shoe" }, { type: "stat", stat: "담력", delta: 2 }], goto: "village_hub" },
            success: { log: "둘레돌 그늘에서 숨을 죽인다. 흙투성이 손들이 코앞을 스쳐, 어둠 속으로 흩어진다.", effects: [{ type: "stat", stat: "이성", delta: -3 }], goto: "village_hub" },
            fail:    { log: "숨은 곳을 들켰다. 차갑게 젖은 손이 발목을 붙들고, 귓가에 '같이 가자' 하고 속삭인다.", effects: [{ type: "stat", stat: "체력", delta: -10 }, { type: "stat", stat: "이성", delta: -8 }], goto: "village_hub" }
          }
        },
        {
          id: "run", text: "마을 어귀로 무작정 달려 나간다.",
          check: {
            stat: "체력", difficulty: -5,
            success: { log: "우물을 등지고 마을 어귀로 뛰쳐나온다. 등 뒤에서 흙 긁는 소리가 뚝 멎는다.", effects: [{ type: "stat", stat: "이성", delta: -4 }], goto: "village_hub" },
            fail:    { log: "어둠 속 늘어진 밧줄에 발이 걸려 넘어진다. 일어났을 땐, 옷자락이 무엇엔가 붙들려 찢겨 있다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -4 }], goto: "village_hub" }
          }
        },
        {
          id: "confront", text: "돌아서서, 우물에서 올라오는 것을 똑바로 마주한다.",
          check: {
            stat: "담력", difficulty: -16,
            crit:    { log: "우물 턱에 걸터앉은 창백한 외지인들. 당신이 도망치지 않자, 그들은 처음으로 안도한 듯 — 자신들이 묻힌 보따리의 매듭을 가만히 풀어 보인다. [단서: 천에 싼 무언가]", effects: [{ type: "clue", case: "village_well", id: "bundle" }, { type: "stat", stat: "이성", delta: 4 }], goto: "village_hub" },
            success: { log: "마주한 것들은, 마을을 벗어나지 못한 외지인의 형상이다. 잠시 당신을 바라보다 우물 속으로 스며 사라진다.", effects: [{ type: "stat", stat: "이성", delta: -5 }], goto: "village_hub" },
            fail:    { log: "마주한 순간 그들의 얼굴이 — 진흙처럼 뭉개져 있다. 비명이 목에 걸린 채, 당신은 뒷걸음친다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -12 }], goto: "village_hub" }
          }
        }
      ]
    }
  }
};
