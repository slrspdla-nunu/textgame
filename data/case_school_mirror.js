/* =========================================================
   case_school_mirror.js — 사건: 「거울 복도」 (EP.1 학교)
   -----------------------------------------------------------
   ★ 정본(case_school_music.js)의 표준 형식을 그대로 따른다.
   - window.GameData._cases.school_mirror 에 사건 1개를 등록.
   - 씬(조사 지점) id 는 caseId(school_mirror) 로 prefix.
   - 단서 획득: effect {type:"clue", case:"school_mirror", id:"<clueId>"}
   - 같은 단서 재획득 방지/재시도: requires {notClue:[{case,id}]}
   - 판정 분기(success/fail/crit)의 이동은 반드시 '분기 안'에 goto.
   - 'back' 류 이동과 추격 종료는 meta.hub("school_floor2")로 간다.
   - 사건 해결은 추리(engine.solveDeduction)가 처리.
   - 난이도 '상' — 판정을 조금 더 어렵게.
   ========================================================= */
window.GameData = window.GameData || {};
window.GameData._cases = window.GameData._cases || {};

window.GameData._cases.school_mirror = {
  meta: {
    id: "school_mirror",
    episode: "school",
    name: "거울 복도",
    rumor: "자정의 거울 복도, 거울 속 당신 뒤에 교복 입은 아이가 서 있다. 눈을 마주치면 거울 안쪽으로 끌려 들어가, 다시는 나오지 못한다.",
    persons: ["거울 속에 갇힌 학생", "분신사바를 함께한 친구들"],
    location: "본관 2층 거울 복도",
    difficulty: "상",
    startSpot: "school_mirror_hall",
    hub: "school_floor2"
  },

  clues: {
    handprint:       { name: "거울 안쪽의 손자국", desc: "거울 표면이 아닌 '안쪽'에 찍힌 손바닥 자국. 닦아도 지워지지 않고, 유리 너머에서 누른 것처럼 뚜렷하다." },
    photo_noreflect: { name: "비치지 않는 사진",   desc: "낡은 학급 사진. 거울에 비춰 보면, 유독 한 학생만 거울 속에서 감쪽같이 사라진다." },
    chalk_circle:    { name: "바닥의 분필 원",     desc: "거울 앞 바닥에 그려진 커다란 분필 원. 누군가 장난삼아 그린 듯하지만, 사건과는 무관해 보인다." },
    mirror_shard:    { name: "깨진 거울 조각",     desc: "복도 끝 깨진 거울의 한 조각. 들여다보면 내 얼굴 대신, 낯선 교복 차림의 아이가 비친다. 거울 뒤편으로 통하는 길의 열쇠." },
    diary_page:      { name: "찢긴 일기 한 장",    desc: "거울 뒤 창고에서 나온, 찢겨 나간 일기 한 장. '거울 속이 더 따뜻해. 이제 곧 저쪽으로 건너갈 수 있을 것 같아.'" }
  },

  deduction: {
    question: "자정의 거울 복도에서, 거울 속에만 존재하는 또 다른 학생의 정체는?",
    requiredClues: 4,
    solution: ["handprint", "photo_noreflect", "diary_page"],
    hint: "'비치지 않는' 얼굴과 '안쪽에서' 남긴 흔적, 그리고 그 애의 기록을 잇는 단서를 다시 보라.",
    truth: "20년 전, 자정의 거울 복도에서 거울 의식(분신사바류)을 하던 한 학생이 있었다. 그 애는 거울 속으로 건너가려다 그만 안쪽에 갇혀, 끝내 이쪽으로 돌아오지 못했다.\n학교는 사고를 덮었고, 깨진 거울도 사라진 학생도 없던 일이 되었다. 거울 안쪽에 찍힌 손자국, 어디에도 비치지 않는 사진 속 얼굴, 그리고 찢긴 일기 한 장이 그 애가 실재했음을 증언한다.\n거울 속의 그 애는 오늘도 손바닥을 유리에 붙인 채, 20년째 자기를 꺼내 줄 단 한 사람을 기다리고 있다."
  },

  spots: {
    /* 진입 지점: 거울 복도 */
    school_mirror_hall: {
      id: "school_mirror_hall",
      location: "거울 복도",
      text: "본관 2층, 한쪽 벽면이 통째로 거울인 긴 복도. 수십 개의 당신이 좌우로 무한히 늘어선다. 복도 끝 거울 하나는 거미줄처럼 금이 가 있고, 바닥엔 누군가 그려 놓은 분필 자국이 희미하다.\n조사관의 눈으로, 이 거울들이 감춘 것을 찬찬히 살핀다.",
      textVariants: {
        confused: "거울 속의 당신들이, 당신보다 반 박자 늦게 움직인다. 그중 하나는 아예 당신을 외면한 채, 거울 안쪽에서 이쪽을 빤히 들여다보고 있다."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -2 }],
      choices: [
        {
          id: "examine_handprint",
          text: "거울 표면에 남은 손자국을 살핀다.",
          requires: { notClue: [{ case: "school_mirror", id: "handprint" }] },
          check: {
            stat: "관찰", difficulty: -6,
            crit:    { log: "손자국은 거울 '표면'이 아니라 '안쪽'에 찍혀 있다. 유리 너머에서 누군가 손바닥을 댄 것이다. 아무리 닦아도 지워지지 않는다. [단서: 거울 안쪽의 손자국]", effects: [{ type: "clue", case: "school_mirror", id: "handprint" }] },
            success: { log: "거울 안쪽에 찍힌 손바닥 자국을 발견했다. 표면을 닦아도 자국은 그대로다. [단서: 거울 안쪽의 손자국]", effects: [{ type: "clue", case: "school_mirror", id: "handprint" }] },
            fail:    { log: "거울에 손을 대는 순간, 안쪽에서도 똑같이 손바닥이 마주 붙는다. 손이 떨려 제대로 보지 못했다.", effects: [{ type: "stat", stat: "이성", delta: -3 }] }
          }
        },
        {
          id: "check_photo",
          text: "벽에 걸린 낡은 학급 사진을 거울에 비춰 본다.",
          requires: { notClue: [{ case: "school_mirror", id: "photo_noreflect" }] },
          check: {
            stat: "관찰", difficulty: -5,
            crit:    { log: "사진을 거울에 비추자, 다른 학생은 다 비치는데 유독 한 명만 거울 속에서 통째로 사라진다. 그 자리만 텅 비어 있다. [단서: 비치지 않는 사진]", effects: [{ type: "clue", case: "school_mirror", id: "photo_noreflect" }] },
            success: { log: "사진을 거울에 비추니, 한 학생만 거울 속에서 사라져 보인다. 비치지 않는 얼굴이 있다. [단서: 비치지 않는 사진]", effects: [{ type: "clue", case: "school_mirror", id: "photo_noreflect" }] },
            fail:    { log: "사진과 거울을 번갈아 보다 눈앞이 핑 돈다. 누가 비치고 누가 안 비치는지, 도무지 분간이 가지 않는다.", effects: [{ type: "stat", stat: "이성", delta: -3 }] }
          }
        },
        {
          id: "inspect_chalk",
          text: "바닥의 분필 원을 살핀다.",
          requires: { notClue: [{ case: "school_mirror", id: "chalk_circle" }] },
          check: {
            stat: "관찰", difficulty: -3,
            success: { log: "바닥에 커다란 분필 원이 그려져 있다. 누군가 장난삼아 그린 듯하고, 딱히 사건과 이어지진 않아 보인다. [단서: 바닥의 분필 원]", effects: [{ type: "clue", case: "school_mirror", id: "chalk_circle" }] },
            fail:    { log: "분필 가루를 만지자 손끝이 서늘해진다. 원의 의미는 알 수 없다.", effects: [{ type: "stat", stat: "이성", delta: -1 }] }
          }
        },
        {
          id: "find_shard",
          text: "복도 끝 깨진 거울의 조각을 집어 든다.",
          requires: { notClue: [{ case: "school_mirror", id: "mirror_shard" }] },
          check: {
            stat: "관찰", difficulty: -8,
            crit:    { log: "조각을 들여다보자, 내 얼굴 대신 낯선 교복 차림의 아이가 비친다. 그 애가 손짓하는 순간, 깨진 거울 뒤로 검은 틈이 벌어진다. 거울 뒤편으로 가는 길이 열렸다. [단서: 깨진 거울 조각]", effects: [{ type: "clue", case: "school_mirror", id: "mirror_shard" }, { type: "flag", flag: "mirror_open" }] },
            success: { log: "깨진 거울 조각에 낯선 아이의 얼굴이 비친다. 그 애가 비친 자리 뒤로, 거울 뒤편으로 통하는 틈이 드러난다. [단서: 깨진 거울 조각]", effects: [{ type: "clue", case: "school_mirror", id: "mirror_shard" }, { type: "flag", flag: "mirror_open" }] },
            fail:    { log: "조각에 손끝이 베인다. 핏방울이 떨어지는 순간, 거울 속 아이가 그 피를 빤히 내려다본다. 길은 아직 열리지 않았다.", effects: [{ type: "stat", stat: "이성", delta: -4 }] }
          }
        },
        {
          id: "to_behind",
          text: "벌어진 거울 뒤편의 틈으로 들어간다.",
          requires: { flag: ["mirror_open"] },
          goto: "school_mirror_behind"
        },
        { id: "back", text: "중앙 복도(거점)로 돌아간다.", goto: "school_floor2" }
      ]
    },

    /* 거울 뒤편 창고 (mirror_open 필요) */
    school_mirror_behind: {
      id: "school_mirror_behind", awaken: 4,
      location: "거울 뒤편 창고",
      text: "거울 뒤편은 먼지와 어둠뿐인 좁은 창고였다. 깨진 거울들이 벽에 등을 돌린 채 쌓여 있고, 바닥엔 누군가 오래 머문 듯 담요와 종잇장들이 흩어져 있다. 이쪽에서 보면, 복도의 거울은 검게 칠한 유리창에 불과하다.",
      textVariants: {
        confused: "등 뒤에서 거울 틈이 스르르 좁아진다. 어둠 속, 누군가 당신과 똑같은 자세로 웅크려 숨죽이고 있는 기척."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -4 }],
      choices: [
        {
          id: "read_diary",
          text: "바닥에 흩어진 종잇장을 집어 읽는다.",
          requires: { notClue: [{ case: "school_mirror", id: "diary_page" }] },
          check: {
            stat: "담력", difficulty: -9,
            crit:    { log: "찢긴 일기 한 장이 손에 잡힌다. '거울 속이 더 따뜻해. 이제 곧 저쪽으로 건너갈 수 있을 것 같아.' 그 애가 스스로 건너가려 했음을, 글씨가 또렷이 말한다. [단서: 찢긴 일기 한 장]", effects: [{ type: "clue", case: "school_mirror", id: "diary_page" }] },
            success: { log: "찢긴 일기 한 장을 주워 읽는다. '거울 속이 더 따뜻해.' 누군가 이 안에서 오래 글을 써 왔다. [단서: 찢긴 일기 한 장]", effects: [{ type: "clue", case: "school_mirror", id: "diary_page" }] },
            fail:    { log: "종잇장을 펼치는 순간, 등 뒤 거울에서 또각또각 손톱 두드리는 소리가 난다. 글자가 눈에 들어오지 않는다.", effects: [{ type: "stat", stat: "이성", delta: -5 }] }
          }
        },
        { id: "leave_behind", text: "창고를 빠져나간다.", goto: "school_mirror_chase" }
      ]
    },

    /* 추격: 자정의 거울 복도 */
    school_mirror_chase: {
      id: "school_mirror_chase",
      location: "거울 복도 — 자정",
      text: "창고를 나서는 순간, 복도의 모든 거울이 일제히 한쪽을 비춘다 — 텅 빈 복도 한가운데, 교복 차림의 아이 하나가 서 있다.\n거울 속 그 애가 천천히 이쪽으로 손을 뻗으며, 유리 표면을 또각또각 두드리기 시작한다. '꺼내 줘. 나 좀 꺼내 줘.'",
      noEvent: true,
      choices: [
        {
          id: "hide", text: "거울 사각지대로 몸을 숨겨 숨을 죽인다.",
          check: {
            stat: "담력", difficulty: -12,
            crit:    { log: "거울이 닿지 않는 기둥 뒤로 숨는다. 그 애가 당신을 찾지 못해 헤매는 사이, 발치에 떨어진 사진 한 장을 줍는다 — 비치지 않던 그 얼굴이다. [단서 보강]", effects: [{ type: "clue", case: "school_mirror", id: "photo_noreflect" }, { type: "stat", stat: "담력", delta: 2 }], goto: "school_floor2" },
            success: { log: "거울이 비추지 않는 사각으로 몸을 숨긴다. 또각이는 소리가 복도를 한참 헤매다, 이윽고 멀어진다.", effects: [{ type: "stat", stat: "이성", delta: -3 }], goto: "school_floor2" },
            fail:    { log: "숨은 자리 바로 옆 거울에 그 애의 얼굴이 불쑥 떠오른다. 차가운 손이 유리를 뚫고 나와 당신의 손목을 움켜쥔다.", effects: [{ type: "stat", stat: "체력", delta: -10 }, { type: "stat", stat: "이성", delta: -8 }], goto: "school_floor2" }
          }
        },
        {
          id: "run", text: "거울 복도를 등지고 무작정 달려 나간다.",
          check: {
            stat: "체력", difficulty: -6,
            success: { log: "수십 개의 손이 거울 안에서 따라붙는 사이, 복도 끝 문을 박차고 나온다. 등 뒤에서 두드리는 소리가 뚝 멎는다.", effects: [{ type: "stat", stat: "이성", delta: -4 }], goto: "school_floor2" },
            fail:    { log: "달리는 내내 거울 속 그 애가 나란히 따라 뛴다. 발이 미끄러져 넘어진 순간, 거울에 비친 당신이 먼저 일어나 손을 뻗는다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -4 }], goto: "school_floor2" }
          }
        },
        {
          id: "confront", text: "거울 앞에 서서, 그 애를 똑바로 마주한다.",
          check: {
            stat: "담력", difficulty: -18,
            crit:    { log: "도망치지 않는 당신을 보고, 거울 속 아이가 처음으로 운다. '나를 봐 줘서 고마워.' 그 애가 유리에 손바닥을 맞대자 — 안쪽의 손자국이 비로소 마저 완성된다. [단서: 거울 안쪽의 손자국]", effects: [{ type: "clue", case: "school_mirror", id: "handprint" }, { type: "stat", stat: "이성", delta: 4 }], goto: "school_floor2" },
            success: { log: "마주한 그것은 교복 입은 아이의 형상이다. 잠시 당신을 바라보다, 거울 속으로 천천히 가라앉아 사라진다.", effects: [{ type: "stat", stat: "이성", delta: -5 }], goto: "school_floor2" },
            fail:    { log: "눈을 마주친 순간, 거울 속 그 애의 얼굴이 당신의 얼굴로 바뀐다. 어느 쪽이 진짜인지 분간이 가지 않아, 당신은 비명을 삼키며 뒷걸음친다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -12 }], goto: "school_floor2" }
          }
        }
      ]
    }
  }
};
