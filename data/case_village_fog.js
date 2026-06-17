/* =========================================================
   case_village_fog.js — 사건: 「안개숲 — 나가지 못하는 길」 (EP. 마을 '미명골')
   -----------------------------------------------------------
   ★ 정본(case_school_music.js)의 구조를 그대로 따른다.
   - window.GameData._cases.village_fog 에 사건 1개를 등록(조립기가 에피소드로 묶음).
   - 씬(조사 지점) id 는 caseId 로 prefix 해 충돌을 막는다.
   - 단서 획득: effect {type:"clue", case:"village_fog", id:"<clueId>"}
   - 같은 단서 재획득 방지/재시도: requires {notClue:[{case,id}]}
   - 판정 분기(success/fail/crit)의 이동은 반드시 '분기 안'에 goto 를 둔다(choice 레벨 goto는 무시됨).
   - 'back' 류 이동과 추격 종료는 meta.hub("village_hub")로 간다.
   - 사건 해결은 추리(engine.solveDeduction)가 처리 → 별도 종결 씬 불필요.
   ========================================================= */
window.GameData = window.GameData || {};
window.GameData._cases = window.GameData._cases || {};

window.GameData._cases.village_fog = {
  meta: {
    id: "village_fog",
    episode: "village",
    name: "안개숲의 등불 행렬",
    rumor: "마을을 둘러싼 안개숲엔 밤마다 등불 행렬이 떠돈다. 그 불빛을 따라 들어선 이는 길을 잃고, 어느새 엉뚱한 곳을 가리키는 이정표를 헤매다 — 두 번 다시 숲을 나오지 못한다.",
    persons: ["안개숲에서 길 잃은 외지인", "이정표를 돌려놓은 자들"],
    location: "마을을 둘러싼 안개숲",
    difficulty: "상",
    startSpot: "village_fog_edge",
    hub: "village_hub"
  },

  clues: {
    red_thread:    { name: "나뭇가지에 묶인 붉은 실", desc: "길마다 나뭇가지에 매인 붉은 실. 출구를 가리키는 표식처럼 보이지만, 따라가면 어디에도 닿지 않는다." },
    turned_signpost: { name: "돌려놓은 이정표",      desc: "'마을 밖'을 가리키던 낡은 이정표. 누군가 기둥째 뽑아, 화살표가 도로 마을 쪽을 향하도록 돌려 박아 놓았다." },
    foot_loop:     { name: "제자리로 돌아오는 발자국", desc: "젖은 흙 위의 발자국. 아무리 곧게 걸어도, 결국 제 발자국을 다시 밟고 있다. 숲이 길을 둥글게 말아 놓았다." },
    gate_charm:    { name: "마을 어귀에 박힌 부적",   desc: "마을로 드는 길목 땅에 깊이 박힌 부적과 말뚝. '든 자는 내지 말라'는 글귀. 외지인을 가두기 위한 봉인이다." },
    watcher_marks: { name: "누군가 지켜본 흔적",      desc: "숲 곳곳 나무 뒤에 눌린 풀과 식은 담뱃대. 외지인이 길을 잃고 헤매는 동안, 누군가 줄곧 숨어 지켜보고 있었다." }
  },

  deduction: {
    question: "아무리 걸어도 마을로 되돌아오는 안개숲, 그 비밀은?",
    requiredClues: 4,
    solution: ["turned_signpost", "foot_loop", "watcher_marks"],
    hint: "흩어진 단서가 아직 하나로 맞물리지 않는다. 길을 '어떻게 비틀었는지'(이정표·발자국)와 누가 '지켜보았는지'를 잇는 단서를 다시 보라.",
    truth: "미명골은 제물로 점지한 외지인이 달아나지 못하도록, 안개와 표식으로 숲을 미궁처럼 만들어 가둔다.\n마을 쪽으로 돌려놓은 이정표, 제자리를 맴도는 발자국, 그리고 곳곳에서 외지인을 지켜본 감시의 흔적이 그 진실을 드러낸다.\n붉은 실은 길을 잃은 자를 더 깊이 끌어들이려 매단 미끼였고, 어귀의 부적은 든 자를 결코 내보내지 않으려는 봉인이었다.\n안개숲은 자연이 아니라, 마을이 친 덫이다."
  },

  spots: {
    /* 진입 지점: 숲 어귀 */
    village_fog_edge: {
      id: "village_fog_edge",
      location: "숲 어귀",
      text: "마을을 떠나려 들어선 숲. 젖빛 안개가 무릎까지 차오르고, 나뭇가지마다 붉은 실이 바람도 없이 흔들린다. 분명 마을을 등지고 걸었는데, 어느새 같은 갈림길에 다시 서 있다.\n조사관의 눈으로, 이 숲이 감춘 길의 비밀을 찬찬히 살핀다.",
      textVariants: {
        confused: "안개 속에서 마을의 불빛이 사방에서 깜빡인다. 앞으로 가도, 뒤로 가도, 길은 언제나 마을로 휘어 든다."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -2 }],
      choices: [
        {
          id: "examine_thread",
          text: "나뭇가지에 묶인 붉은 실을 살핀다.",
          requires: { notClue: [{ case: "village_fog", id: "red_thread" }] },
          check: {
            stat: "관찰", difficulty: -4,
            crit:    { log: "가지마다 매인 붉은 실은 출구를 가리키는 표식 같다. 허나 끝까지 따라가 보면, 실은 늘 숲 안쪽으로만 이어진다. [단서: 나뭇가지에 묶인 붉은 실]", effects: [{ type: "clue", case: "village_fog", id: "red_thread" }] },
            success: { log: "나뭇가지마다 붉은 실이 매여 있다. 길을 일러 주는 표식처럼 보인다. [단서: 나뭇가지에 묶인 붉은 실]", effects: [{ type: "clue", case: "village_fog", id: "red_thread" }] },
            fail:    { log: "실을 잡아당기자, 안개 저편에서 가지가 일제히 흔들린다. 누가 잡아챈 듯이.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "examine_signpost",
          text: "길가에 박힌 낡은 이정표를 살핀다.",
          requires: { notClue: [{ case: "village_fog", id: "turned_signpost" }] },
          check: {
            stat: "관찰", difficulty: -5,
            crit:    { log: "'마을 밖'이라 새겨진 이정표인데, 화살표는 도로 마을 쪽을 가리킨다. 기둥을 뽑아 거꾸로 돌려 박은 흔적이 또렷하다. 일부러 길을 비틀어 놓았다. [단서: 돌려놓은 이정표]", effects: [{ type: "clue", case: "village_fog", id: "turned_signpost" }] },
            success: { log: "'마을 밖'을 가리켜야 할 이정표가, 도로 마을 쪽을 향하도록 돌려져 있다. [단서: 돌려놓은 이정표]", effects: [{ type: "clue", case: "village_fog", id: "turned_signpost" }] },
            fail:    { log: "이정표의 글자가 안개에 번져 읽히지 않는다. 손을 대자 기둥이 서늘하게 젖어 있다.", effects: [{ type: "stat", stat: "이성", delta: -2 }] }
          }
        },
        {
          id: "examine_footprints",
          text: "젖은 흙 위의 발자국을 따라간다.",
          requires: { notClue: [{ case: "village_fog", id: "foot_loop" }] },
          check: {
            stat: "관찰", difficulty: -6,
            crit:    { log: "발자국을 곧게 따라 걸었는데, 어느새 제 발자국 위에 발이 겹친다. 똑바로 걸어도 길이 둥글게 말려, 같은 자리를 맴돌게 되어 있다. [단서: 제자리로 돌아오는 발자국]", effects: [{ type: "clue", case: "village_fog", id: "foot_loop" }] },
            success: { log: "발자국을 따라가니, 결국 제가 찍은 발자국을 다시 밟고 있다. 길이 제자리로 돌아온다. [단서: 제자리로 돌아오는 발자국]", effects: [{ type: "clue", case: "village_fog", id: "foot_loop" }] },
            fail:    { log: "발자국을 세다 안개에 둘러싸인다. 어느 게 내 것이고 어느 게 남의 것인지, 분간이 가지 않는다.", effects: [{ type: "stat", stat: "이성", delta: -3 }] }
          }
        },
        {
          id: "examine_charm",
          text: "마을 어귀 길목의 땅을 파헤쳐 본다.",
          requires: { notClue: [{ case: "village_fog", id: "gate_charm" }] },
          check: {
            stat: "관찰", difficulty: -8,
            crit:    { log: "어귀 땅속 깊이 박힌 부적과 말뚝. '든 자는 내지 말라'는 글귀가 핏빛으로 적혀 있다. 외지인을 가두기 위한 봉인이다. 부적을 뽑아내자 안개가 처음으로 옅어진다. [단서: 마을 어귀에 박힌 부적]", effects: [{ type: "clue", case: "village_fog", id: "gate_charm" }, { type: "flag", flag: "fog_open" }] },
            success: { log: "어귀 길목 땅에 부적과 말뚝이 깊이 박혀 있다. '든 자는 내지 말라.' 외지인을 가두는 봉인이다. 뽑아내자 안개가 길을 비킨다. [단서: 마을 어귀에 박힌 부적]", effects: [{ type: "clue", case: "village_fog", id: "gate_charm" }, { type: "flag", flag: "fog_open" }] },
            fail:    { log: "땅을 파는 손끝이 무언가 단단한 것에 닿는 순간, 등 뒤 안개 속에서 낮은 헛기침 소리가 들린다. 손을 거둔다.", effects: [{ type: "stat", stat: "이성", delta: -4 }] }
          }
        },
        {
          id: "to_deep",
          text: "옅어진 안개를 헤치고, 숲 깊은 곳으로 들어선다.",
          requires: { flag: ["fog_open"] },
          goto: "village_fog_deep"
        },
        { id: "back", text: "마을(거점)로 돌아간다.", goto: "village_hub" }
      ]
    },

    /* 숲 깊은 곳 (부적을 뽑아 안개가 열려야 진입) */
    village_fog_deep: {
      id: "village_fog_deep", awaken: 4,
      location: "숲 깊은 곳",
      text: "봉인이 풀리자 안개가 갈라지고, 여태 보이지 않던 숲의 속살이 드러난다. 나무 뒤마다 누군가 오래 머문 흔적 — 눌린 풀, 식은 담뱃대, 마을 쪽을 향한 발자국들.",
      textVariants: {
        confused: "나무 뒤마다 사람의 형상이 어른거린다. 다가가면 안개뿐이지만, 그 자리엔 늘 온기가 남아 있다."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -4 }],
      choices: [
        {
          id: "examine_watcher",
          text: "나무 뒤에 남은 흔적을 살핀다.",
          requires: { notClue: [{ case: "village_fog", id: "watcher_marks" }] },
          check: {
            stat: "담력", difficulty: -8,
            crit:    { log: "나무 뒤 눌린 풀과 식은 담뱃대, 그리고 숲 바깥이 아니라 '나'를 향해 찍힌 발자국들. 외지인이 길을 잃고 헤매는 내내, 누군가 숨어 지켜보고 있었던 것이다. [단서: 누군가 지켜본 흔적]", effects: [{ type: "clue", case: "village_fog", id: "watcher_marks" }] },
            success: { log: "나무 뒤마다 사람이 오래 숨어 있던 흔적이 있다. 누군가 줄곧 외지인을 지켜보고 있었다. [단서: 누군가 지켜본 흔적]", effects: [{ type: "clue", case: "village_fog", id: "watcher_marks" }] },
            fail:    { log: "흔적에 손을 대는 순간, 등 뒤에서 마른 나뭇가지 밟는 소리가 또렷이 난다. 돌아보니 아무도 없다. 손이 떨려 제대로 보지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -5 }] }
          }
        },
        { id: "leave_deep", text: "숲을 빠져나가려 발걸음을 옮긴다.", goto: "village_fog_chase" }
      ]
    },

    /* 추격: 안개 속 마을 사람들 */
    village_fog_chase: {
      id: "village_fog_chase",
      location: "안개숲 — 한밤",
      text: "숲을 벗어나려는 순간, 사방의 안개가 한꺼번에 일어선다. 그 속에서 등불을 든 마을 사람들이 — 표정 없는 얼굴로, 제물을 에워싸듯 천천히 좁혀 온다.\n'산이 부르신다.' 낮은 합창이 안개를 타고 번진다.",
      noEvent: true,
      choices: [
        {
          id: "hide", text: "안개 짙은 덤불 속에 몸을 숨긴다.",
          check: {
            stat: "담력", difficulty: -10,
            crit:    { log: "숨을 죽인 채, 등불들이 지나가길 기다린다. 발치에서 누군가 떨군 돌려놓은 이정표 조각을 몰래 줍는다 — 길을 비튼 증거다. [단서 보강]", effects: [{ type: "clue", case: "village_fog", id: "turned_signpost" }, { type: "stat", stat: "담력", delta: 2 }], goto: "village_hub" },
            success: { log: "덤불 속에서 숨을 죽인다. 등불 행렬이 코앞을 스쳐 안개 저편으로 멀어진다.", effects: [{ type: "stat", stat: "이성", delta: -3 }], goto: "village_hub" },
            fail:    { log: "발밑 가지가 부러지며 숨은 곳이 들통난다. 여러 손이 옷자락을 붙들고, 귓가에 '제물은 산으로' 하고 속삭인다.", effects: [{ type: "stat", stat: "체력", delta: -10 }, { type: "stat", stat: "이성", delta: -8 }], goto: "village_hub" }
          }
        },
        {
          id: "run", text: "안개를 뚫고 무작정 마을 쪽으로 내달린다.",
          check: {
            stat: "체력", difficulty: -5,
            success: { log: "등불 사이 좁은 틈으로 빠져나와, 마을 어귀까지 단숨에 달려 나온다. 등 뒤에서 합창이 뚝 멎는다.", effects: [{ type: "stat", stat: "이성", delta: -4 }], goto: "village_hub" },
            fail:    { log: "맴도는 길에 또 발이 걸려 넘어진다. 일어났을 땐, 옷자락이 누군가의 손에 붙들려 찢겨 있다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -4 }], goto: "village_hub" }
          }
        },
        {
          id: "confront", text: "돌아서서, 좁혀 오는 마을 사람들을 똑바로 마주한다.",
          check: {
            stat: "담력", difficulty: -16,
            crit:    { log: "당신이 달아나지 않자 행렬이 멈칫한다. 맨 앞 노인의 손에 들린 식은 담뱃대 — 줄곧 숲에서 당신을 지켜보던 그 자다. 들킨 자가 도리어 길을 비킨다. [단서: 누군가 지켜본 흔적]", effects: [{ type: "clue", case: "village_fog", id: "watcher_marks" }, { type: "stat", stat: "이성", delta: 4 }], goto: "village_hub" },
            success: { log: "마주한 그들은 사람의 형상이되, 눈이 텅 비어 있다. 잠시 당신을 응시하다, 안개 속으로 스며 사라진다.", effects: [{ type: "stat", stat: "이성", delta: -5 }], goto: "village_hub" },
            fail:    { log: "마주한 순간, 등불에 비친 그들의 얼굴이 일제히 안개처럼 뭉개진다. 비명이 목에 걸린 채, 당신은 뒷걸음친다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -12 }], goto: "village_hub" }
          }
        }
      ]
    }
  }
};
