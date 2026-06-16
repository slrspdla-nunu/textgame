/* =========================================================
   village.js — 에피소드 2 「산골 마을 — 안개울」 데이터 묶음
   -----------------------------------------------------------
   학교 에피소드와 동일한 스키마(scenes/events/tales/endings).
   에피소드 매니저가 활성화 시 GameData.scenes/events/endings 로 복사하고,
   tales 는 GameData.tales 에 병합한다(episode:"village" 태그).
   임시 보관: window.GameData._village
   ========================================================= */
window.GameData = window.GameData || {};

window.GameData._village = {

  /* ====================== 괴담 도감 (7) ====================== */
  tales: {
    funeral_song: {
      title: "밤마다 도는 상여소리", category: "산골",
      text: "안개울에서는 밤마다, 아무도 죽지 않았는데 상여가 나간다.\n요령 소리와 만가(輓歌)가 고샅을 한 바퀴 돌면, 다음 날 마을의 누군가가 조용히 사라진다.\n상여 뒤를 따라 곡(哭)하는 이들의 얼굴을 본 사람은 없다. 다만 그 행렬에는, 외지인을 위한 자리가 늘 한 칸 비어 있다고 한다."
    },
    faceless: {
      title: "얼굴 없는 사람들", category: "산골",
      text: "안개울 사람들은 모두 닮았다. 아니, 닮은 게 아니라 — 같은 얼굴이다.\n정자에 모여 앉은 노인도, 길을 막은 아이도, 가만히 들여다보면 이목구비가 안개처럼 뭉개져 있다.\n외지인이 그 사실을 알아챈 순간부터, 그들은 당신에게 '진짜 얼굴'을 잠시만 빌려 달라 청하기 시작한다."
    },
    red_thread: {
      title: "당산나무의 붉은 실", category: "산골",
      text: "마을 어귀 당산나무에는 수백 가닥의 붉은 실이 묶여 있다. 소원을 빈 실이라 했다.\n그러나 실을 따라 위를 올려다보면, 가장 높은 가지마다 작은 신발이 한 켤레씩 매달려 있다.\n실은 소원이 아니라 표식이었다. 다음에 나무가 데려갈 아이의."
    },
    well_bucket: {
      title: "우물 속 두레박", category: "산골",
      text: "마을 한복판의 마른 우물. 물은 없는데, 밤이 되면 두레박을 끌어올리는 소리가 난다.\n끼익, 끼익 — 줄을 따라 무언가가 천천히 올라온다. 우물을 들여다본 이는, 제 얼굴이 두레박에 담겨 올라오는 것을 본다고 한다.\n그날 이후 그는, 우물 밑에서 영영 자기 자신을 기다린다."
    },
    extra_bowl: {
      title: "열세 번째 제삿밥", category: "산골",
      text: "안개울의 제사상에는 늘 밥이 한 그릇 더 오른다. 열두 식구의 상에, 열세 번째 밥.\n그 밥은 '먼저 와 계신 분'의 몫이라 했다. 누구냐 물으면 식구들은 빈 상석을 향해 공손히 절할 뿐이다.\n외지인이 그 밥에 수저를 대는 순간, 그는 그 집의 열세 번째 식구가 된다 — 영원히."
    },
    looping_pass: {
      title: "되돌아오는 고갯길", category: "산골",
      text: "마을을 벗어나는 길은 하나, 안개 낀 고갯길뿐이다.\n그러나 아무리 걸어 내려가도, 모퉁이를 돌면 다시 마을 어귀의 당산나무 앞이다.\n시계는 같은 시각에 멈춰 있고, 발자국은 늘 마을 쪽을 향한다. 안개울은, 한번 들인 자를 내보내지 않는다."
    },
    descending: {
      title: "산을 내려오는 것", category: "산골",
      text: "마을 뒤로 검게 솟은 산. 그 위 산신당에서, 밤이 깊으면 무언가가 천천히 내려온다.\n그날 밤 마을 사람들은 불을 끄고 문을 걸고, 절대 서로의 이름을 부르지 않는다. 이름을 불리면, 그것이 대신 대답하며 찾아오기 때문이다.\n산을 내려오는 것은 산신이라 했다. 그러나 산신을 마주한 자는, 두 번 다시 산 아래 사람이 아니었다."
    }
  },

  /* ====================== 씬 그래프 ====================== */
  scenes: {

    /* ---------------- 시작: 마을 어귀 ---------------- */
    village_entrance: {
      id: "village_entrance",
      location: "안개울 어귀",
      text: "막차는 지도에도 없는 고갯마루에 당신을 내려놓고 떠났다. 안개가 무릎까지 차오르는 산길 아래, 호롱불 같은 마을 불빛이 드문드문 떠 있다.\n괴담 수집가인 당신은 '안개울'이라는 마을의 제보를 쫓아 여기까지 왔다. 하룻밤만 묵으며 일곱 가지 마을 이야기를 담고, 동이 트면 첫차로 내려가면 된다.\n당산나무 한 그루가 어귀를 지키듯 서서, 붉은 실을 잔뜩 매단 채 당신을 내려다본다.",
      textVariants: {
        unstable: "안개 속 마을 불빛이 눈처럼 깜빡인다. 당산나무에 매달린 붉은 실들이, 바람도 없는데 일제히 당신 쪽으로 흔들린다."
      },
      choices: [
        {
          id: "check_pack", once: true,
          text: "가방을 열어 장비를 확인한다.",
          log: "손전등과 녹음기를 꺼낸다. 할머니가 쥐여 준 낡은 부적도 주머니에 있다. 준비는 됐다.",
          effects: [
            { type: "item", item: "flashlight" },
            { type: "item", item: "recorder" },
            { type: "item", item: "charm" }
          ]
        },
        { id: "enter_village", text: "안개를 헤치고 마을로 들어선다.", goto: "village_square" }
      ]
    },

    /* ---------------- 마을 회관 앞 정자 (허브) ---------------- */
    village_square: {
      id: "village_square",
      location: "마을 회관 앞",
      locationBroken: "끝없이 같은 골목",
      text: "마을 한가운데, 낡은 정자에 노인들이 둘러앉아 외지인을 말없이 바라본다. 누구 하나 입을 열지 않는데도, 환영한다는 기척이 공기처럼 끈적하게 감긴다.\n정자를 중심으로 좁은 고샅이 사방으로 뻗어 있다. 당산나무 쪽, 우물 쪽, 외딴 농가 쪽, 그리고 무당집과 어두운 밤 고샅으로.",
      textVariants: {
        confused: "정자의 노인들이 일제히 고개를 든다. 그 얼굴들이 — 하나같이 똑같다. 아니, 얼굴이라 할 만한 것이 거기 없다.",
        broken: "골목은 어디로 가든 다시 이 정자 앞이다. 노인들이 당신의 이름을, 마치 오래전부터 알던 것처럼 나직이 부른다."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -3 }],
      choices: [
        {
          id: "observe_villagers", once: true,
          text: "노인들의 얼굴을 가만히 살펴본다.",
          check: {
            stat: "관찰", difficulty: -10,
            crit: { log: "안개 너머 그 얼굴들이 모두 '같은 하나'임을 알아챈다. 그러나 들키기 전에 시선을 거둔다 — 「얼굴 없는 사람들」을 또렷이 기록했다.", effects: [{type:"tale",id:"faceless"},{type:"stat",stat:"이성",delta:1}] },
            success: { log: "이목구비가 안개처럼 뭉개진 얼굴들. 등골이 서늘하지만 침착하게 녹음기를 켠다. 「얼굴 없는 사람들」을 기록했다.", effects: [{type:"tale",id:"faceless"}] },
            fail: { log: "너무 오래 들여다봤다. 노인 하나가 스르륵 다가와, '얼굴 참 곱다'며 당신의 뺨을 더듬는다.", effects: [{type:"stat",stat:"이성",delta:-9}] }
          }
        },
        { id: "to_tree",   text: "당산나무로 간다.",            goto: "shrine_tree" },
        { id: "to_well",   text: "마을 한복판 우물로 간다.",      goto: "old_well" },
        { id: "to_farm",   text: "외딴 농가로 간다.",            goto: "farmhouse" },
        { id: "to_shaman", text: "마을 끝 무당집으로 간다.",      goto: "shaman_house" },
        { id: "to_street", text: "어두운 밤 고샅으로 들어선다.",  goto: "night_street" },
        { id: "to_pass",   text: "마을을 벗어나는 고갯길로 향한다.", goto: "mountain_pass" },
        {
          id: "to_mountain",
          text: "무당이 일러 준 뒷산 산신당 길로 오른다.",
          requires: { flag: ["knows_mountain_path"] },
          goto: "mountain_shrine"
        },
        {
          id: "follow_lantern",
          text: "안개 속에서 손짓하는 흰 소복의 여인을 따라간다.",
          hallucination: true,
          goto: "village_square"
        }
      ]
    },

    /* ---------------- 당산나무 : 「붉은 실」 ---------------- */
    shrine_tree: {
      id: "shrine_tree",
      location: "당산나무 서낭당",
      text: "마을을 지키는 늙은 당산나무. 줄기에는 금줄이 둘리고, 수백 가닥의 붉은 실이 묶여 바람에 사각인다.\n실을 따라 위를 올려다보자, 높은 가지마다 작고 낡은 신발이 한 켤레씩 매달려 있다. 누군가의 것이었을.",
      textVariants: {
        confused: "붉은 실들이 일제히 당신의 손목을 향해 뻗어 온다. 가지 위 신발들이, 보이지 않는 발에 신긴 듯 까딱거린다."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -3 }],
      choices: [
        {
          id: "read_thread", once: true,
          text: "금줄에 손대지 않고, 실과 신발의 의미를 헤아린다.",
          check: {
            stat: "이성", difficulty: -12,
            crit: { log: "실은 소원이 아니라 표식임을 깨닫는다. 다음에 나무가 데려갈 아이의. 끝까지 침착하게 「당산나무의 붉은 실」을 기록했다.", effects: [{type:"tale",id:"red_thread"},{type:"stat",stat:"이성",delta:2}] },
            success: { log: "오싹한 진실을 읽어 낸다. 「당산나무의 붉은 실」을 기록했다.", effects: [{type:"tale",id:"red_thread"}] },
            fail: { log: "무심코 실 한 가닥을 건드린다. 가지 위 신발들이 일제히 당신을 향해 돌아선다.", effects: [{type:"stat",stat:"이성",delta:-9}] }
          }
        },
        {
          id: "tie_thread", once: true, hidden: true,
          text: "내 신발 끈을 풀어, 가장 높은 가지에 묶는다.",
          check: {
            stat: "담력", difficulty: -20,
            crit: { log: "끈을 묶자 나무가 만족한 듯 잎을 떨군다. 떨어진 잎 사이에서 낡은 놋쇠 조각이 굴러 나온다 — 어쩐지 발이 가벼워진다.", effects: [{type:"stat",stat:"행운",delta:10}] },
            success: { log: "끈을 묶고 한 걸음 물러난다. 나무는 잠잠하다. 다만 당신의 한쪽 신발이, 어느새 사라지고 없다.", effects: [{type:"stat",stat:"이성",delta:-4}] },
            fail: { log: "끈을 묶는 순간, 붉은 실들이 손목을 휘감아 당신을 가지 쪽으로 끌어올린다.", effects: [{type:"stat",stat:"체력",delta:-14},{type:"stat",stat:"이성",delta:-10}] }
          }
        },
        { id: "back", text: "정자 쪽으로 돌아간다.", goto: "village_square" }
      ]
    },

    /* ---------------- 우물 : 「우물 속 두레박」 ---------------- */
    old_well: {
      id: "old_well",
      location: "마을 우물",
      text: "마을 한복판의 돌우물. 들여다보니 물은 말라붙었는데, 깊은 어둠 저 아래에서 끼익, 끼익 — 두레박을 끌어올리는 소리가 올라온다.\n줄을 따라 무언가가 천천히 올라오고 있다.",
      textVariants: {
        confused: "우물 속에서 당신을 부르는 목소리가 들린다. 당신 자신의 목소리다. '여기야, 빨리 내려와.'"
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -4 }],
      choices: [
        {
          id: "listen_well", once: true,
          text: "우물에서 한 발 떨어져, 올라오는 소리에 귀 기울인다.",
          check: {
            stat: "담력", difficulty: -13,
            crit: { log: "들여다보지 않고, 소리만으로 그 정체를 가늠한다. 두레박에 담겨 올라오는 것이 무엇인지 — 「우물 속 두레박」을 기록했다.", effects: [{type:"tale",id:"well_bucket"},{type:"stat",stat:"이성",delta:1}] },
            success: { log: "끝내 들여다보지 않고 버틴다. 「우물 속 두레박」을 기록했다.", effects: [{type:"tale",id:"well_bucket"}] },
            fail: { log: "끌리듯 우물 안을 들여다본다. 두레박에 담겨 올라오는 것은 — 당신 자신의 얼굴이다.", effects: [{type:"stat",stat:"이성",delta:-10}] }
          }
        },
        {
          id: "peer_well", once: true, hidden: true,
          text: "두레박을 마주 잡고, 끝까지 끌어올린다.",
          check: {
            stat: "담력", difficulty: -22,
            crit: { log: "끌어올린 두레박 안에는 낡은 놋방울 하나뿐. 우물 밑의 '당신'은 끝내 올라오지 못하고, 어쩐지 마음이 후련해진다.", effects: [{type:"stat",stat:"이성",delta:8}] },
            success: { log: "두레박은 비어 있다. 다만 그날 이후, 가끔 물에 비친 당신이 한 박자 늦게 움직인다.", effects: [{type:"stat",stat:"이성",delta:-6}] },
            fail: { log: "두레박 속의 손이 당신의 손목을 마주 잡고, 우물 안으로 끌어당긴다.", effects: [{type:"stat",stat:"체력",delta:-12},{type:"stat",stat:"이성",delta:-10}] }
          }
        },
        { id: "back", text: "정자 쪽으로 돌아간다.", goto: "village_square" }
      ]
    },

    /* ---------------- 외딴 농가 : 「열세 번째 제삿밥」 ---------------- */
    farmhouse: {
      id: "farmhouse",
      location: "외딴 농가",
      text: "마을에서 조금 떨어진 외딴 농가. 문을 두드리기도 전에, 한 가족이 환히 웃으며 당신을 맞아들인다. 마침 제사라며, 따뜻한 밥상으로 안내한다.\n열두 식구가 둘러앉은 상에는 — 밥이 열세 그릇 차려져 있다. 빈 상석 하나가, 당신을 기다리는 듯 비어 있다.",
      textVariants: {
        confused: "가족들의 웃는 얼굴이 모두 똑같다. 그들이 빈 상석과 당신을 번갈아 보며, 어서 앉으라 권한다."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -3 }],
      choices: [
        {
          id: "watch_table", once: true,
          text: "수저를 들지 않고, 열세 번째 밥의 내력을 묻는다.",
          check: {
            stat: "이성", difficulty: -13,
            crit: { log: "'먼저 와 계신 분'의 몫이라는 그 밥의 정체를 알아챈다. 정중히 사양하며 「열세 번째 제삿밥」을 기록했다.", effects: [{type:"tale",id:"extra_bowl"},{type:"stat",stat:"이성",delta:1}] },
            success: { log: "빈 상석을 향한 가족들의 절을 보며, 끝내 수저를 들지 않는다. 「열세 번째 제삿밥」을 기록했다.", effects: [{type:"tale",id:"extra_bowl"}] },
            fail: { log: "권하는 손길에 떠밀려 그만 빈 상석에 앉고 만다. 가족들이 일제히 '잘 오셨다'며 절을 올린다.", effects: [{type:"stat",stat:"이성",delta:-10}] }
          }
        },
        {
          id: "eat_bowl", once: true, hidden: true,
          text: "열세 번째 밥에, 수저를 댄다.",
          check: {
            stat: "담력", difficulty: -22,
            crit: { log: "한 술 뜨자 빈 상석에서 만족한 한숨이 들린다. 상 밑으로 낡은 놋방울이 슬며시 굴러와 당신 발치에 멈춘다.", effects: [{type:"stat",stat:"행운",delta:8}] },
            success: { log: "한 술을 삼킨다. 흙냄새가 난다. 가족들은 흐뭇하게 웃지만, 당신은 서둘러 자리를 뜬다.", effects: [{type:"stat",stat:"체력",delta:-8},{type:"stat",stat:"이성",delta:-6}] },
            fail: { log: "수저를 대는 순간, 상석의 빈자리가 당신을 끌어당긴다. 정신을 차리니, 당신이 그 집의 열세 번째 식구로 상에 앉아 있다.", effects: [{type:"stat",stat:"체력",delta:-12},{type:"stat",stat:"이성",delta:-12}] }
          }
        },
        { id: "back", text: "인사하고 농가를 나선다.", goto: "village_square" }
      ]
    },

    /* ---------------- 무당집 : 산신당 길(지원) ---------------- */
    shaman_house: {
      id: "shaman_house",
      location: "마을 끝 무당집",
      text: "마을 끝, 색 바랜 깃발이 늘어선 무당집. 방울 소리에 이끌려 들어서자, 늙은 무당이 등을 돌린 채 앉아 있다.\n\"외지에서 온 이야기 줍는 양반이구먼. 이 마을, 함부로 나가려 들지 말어.\" 무당이 나직이 읊조린다.",
      onEnter: [{ type: "stat", stat: "이성", delta: -2 }],
      choices: [
        {
          id: "listen_shaman", once: true,
          text: "무당의 말에 귀를 기울인다.",
          log: "무당이 일러 준다. 마을을 벗어나려면 산신당의 놋방울을 흔들어야 한다고. 뒷산으로 오르는 좁은 길과, 밤에 산을 내려오는 것을 절대 부르지 말라는 경고와 함께. (이성 -3)",
          effects: [
            { type: "flag", flag: "knows_mountain_path" },
            { type: "stat", stat: "이성", delta: -3 }
          ]
        },
        {
          id: "ask_salt", once: true,
          text: "쫓는 것을 물릴 방법을 청한다.",
          log: "무당이 굵은 소금 한 줌을 베주머니에 싸 건넨다. \"급할 때 한 줌 뿌려. 잠깐은 비껴갈 테니.\"",
          effects: [{ type: "item", item: "salt" }]
        },
        { id: "back", text: "무당집을 나선다.", goto: "village_square" }
      ]
    },

    /* ---------------- 밤 고샅 : 「상여소리」 ---------------- */
    night_street: {
      id: "night_street",
      location: "밤 고샅",
      text: "달도 없는 밤, 좁은 고샅이 안개에 잠겨 있다. 저 골목 끝에서 요령 소리가 딸랑, 딸랑 다가온다.\n아무도 죽지 않았는데 — 흰 상여 하나가, 곡소리도 없이 천천히 이쪽으로 돌아 나온다.",
      textVariants: {
        confused: "상여 뒤를 따르는 사람들이 일제히 고개를 돌려 당신을 본다. 행렬 한가운데, 당신을 위한 자리가 한 칸 비어 있다."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -4 }],
      choices: [
        {
          id: "watch_bier", once: true,
          text: "담벼락에 붙어 숨죽인 채, 상여 행렬을 지켜본다.",
          check: {
            stat: "담력", difficulty: -12,
            crit: { log: "행렬이 당신을 지나칠 때까지 숨소리조차 죽인다. 빈 상여 안의 것까지 똑똑히 보고 — 「밤마다 도는 상여소리」를 기록했다.", effects: [{type:"tale",id:"funeral_song"},{type:"stat",stat:"이성",delta:1}] },
            success: { log: "상여가 골목을 돌아 사라질 때까지 버틴다. 「밤마다 도는 상여소리」를 기록했다.", effects: [{type:"tale",id:"funeral_song"}] },
            fail: { log: "저도 모르게 발을 헛디뎌 요령 소리가 뚝 멈춘다. 행렬이 일제히 당신을 향해 돌아선다.", effects: [{type:"stat",stat:"이성",delta:-9}] }
          }
        },
        {
          id: "follow_bier", once: true, hidden: true,
          text: "비어 있는 행렬의 자리로, 걸어 들어간다.",
          check: {
            stat: "이성", difficulty: -20,
            crit: { log: "행렬에 섞여 한 바퀴를 돈다. 곡소리 사이로 마을의 비밀이 흘러들고, 당신은 동트기 직전 슬며시 빠져나온다. 묘하게 담대해졌다.", effects: [{type:"stat",stat:"담력",delta:8}] },
            success: { log: "한 발 들여놓자 행렬이 당신을 받아들인다. 가까스로 빠져나왔지만, 한기가 뼛속까지 스몄다.", effects: [{type:"stat",stat:"체력",delta:-8},{type:"stat",stat:"이성",delta:-6}] },
            fail: { log: "자리에 들어선 순간, 상여 뚜껑이 안에서 열린다. 그 안은 — 당신이 누울 만큼 비어 있다.", effects: [{type:"stat",stat:"체력",delta:-12},{type:"stat",stat:"이성",delta:-12}] }
          }
        },
        { id: "back", text: "정자 쪽으로 물러난다.", goto: "village_square" }
      ]
    },

    /* ---------------- 산신당(뒷산) : 「산을 내려오는 것」 + 놋방울 ---------------- */
    mountain_shrine: {
      id: "mountain_shrine",
      location: "뒷산 산신당",
      text: "무당이 일러 준 좁은 산길을 한참 오르자, 검은 숲 속에 낡은 산신당이 나타난다. 제단 위에는 빛바랜 호랑이 그림과, 놋방울 하나가 놓여 있다.\n산 위쪽 어둠에서, 무언가가 아주 천천히 — 이쪽으로 내려오고 있다.",
      textVariants: {
        confused: "제단의 호랑이 그림이 눈을 끔뻑인다. 산 위의 그것이, 당신의 이름을 묻는 듯 멈춰 선다."
      },
      onEnter: [{ type: "stat", stat: "이성", delta: -5 }],
      choices: [
        {
          id: "face_descending", once: true,
          text: "이름을 부르지 않고, 내려오는 것을 끝까지 마주한다.",
          check: {
            stat: "담력", difficulty: -15,
            crit: { log: "입을 굳게 다문 채, 산신이 지나가도록 길을 비킨다. 그것의 뒷모습까지 담아 「산을 내려오는 것」을 기록했다.", effects: [{type:"tale",id:"descending"},{type:"stat",stat:"이성",delta:2}] },
            success: { log: "이름을 부르지 않고 버틴다. 그것은 당신을 지나쳐 마을로 내려간다. 「산을 내려오는 것」을 기록했다.", effects: [{type:"tale",id:"descending"}] },
            fail: { log: "공포에 그만 비명을 지른다. 산을 내려오던 것이 — 당신의 비명에 대답하며, 방향을 튼다.", effects: [{type:"stat",stat:"체력",delta:-10},{type:"stat",stat:"이성",delta:-10}] }
          }
        },
        {
          id: "take_bell", once: true,
          text: "제단의 놋방울을 조심스레 챙긴다.",
          log: "산신당의 놋방울을 베주머니에 감싸 든다. 서늘한 쇳소리가 손끝에 맴돈다. 이걸 흔들면 고갯길을 벗어날 수 있을지도. (이성 -4)",
          effects: [
            { type: "item", item: "bell" },
            { type: "stat", stat: "이성", delta: -4 }
          ]
        },
        { id: "back", text: "산길을 내려가 정자로 돌아간다.", goto: "village_square" }
      ]
    },

    /* ---------------- 고갯길(탈출) : 「되돌아오는 고갯길」 ---------------- */
    mountain_pass: {
      id: "mountain_pass",
      location: "안개 낀 고갯길",
      text: "마을을 벗어나는 단 하나의 길, 안개 낀 고갯길. 내려가는 방향인데도 발걸음은 자꾸 무겁고, 안개 너머는 한 치도 보이지 않는다.\n분명 한참을 걸었는데, 모퉁이를 돌자 다시 당산나무가 보인다. 마을 어귀다.",
      textVariants: {
        confused: "걸어도 걸어도 같은 모퉁이, 같은 당산나무. 안갯속에서 마을 사람들이 줄지어 서서, 돌아온 당신을 향해 고개 숙여 인사한다."
      },
      choices: [
        {
          id: "read_path", once: true,
          text: "발자국과 시계를 살펴, 길이 어긋난 까닭을 헤아린다.",
          check: {
            stat: "관찰", difficulty: -10,
            crit: { log: "시계가 멈춰 있고 발자국이 늘 마을을 향함을 알아챈다. 안개울이 사람을 가두는 방식을 「되돌아오는 고갯길」로 기록했다.", effects: [{type:"tale",id:"looping_pass"},{type:"stat",stat:"이성",delta:1}] },
            success: { log: "길이 되돌아오는 규칙을 읽어 낸다. 「되돌아오는 고갯길」을 기록했다.", effects: [{type:"tale",id:"looping_pass"}] },
            fail: { log: "아무리 헤아려도 길은 자꾸 마을로 돌아온다. 안개 속에서 누군가 \"여기 사람, 또 길 잃었네\" 하고 웃는다.", effects: [{type:"stat",stat:"이성",delta:-7}] }
          }
        },
        {
          id: "ring_bell",
          text: "산신당의 놋방울을 흔들며 고갯길을 내려간다.",
          requires: { item: ["bell"] },
          log: "놋방울을 흔들자 맑은 쇳소리가 안개를 가른다. 처음으로 고갯길이 마을을 등진 채 곧게 뻗는다.",
          effects: [{ type: "flag", flag: "rang_bell" }],
          goto: "village_finale"
        },
        {
          id: "walk_blind",
          text: "방울도 없이, 안개 속으로 무작정 걸어 내려간다.",
          log: "보이지 않는 길을, 손끝의 감각만으로 더듬어 내려간다. 안개가 점점 옅어지는 것도 같다.",
          goto: "village_finale"
        },
        { id: "back", text: "마을로 되돌아간다.", goto: "village_square" }
      ]
    },

    /* ---------------- 피날레(엔딩 판정) ---------------- */
    village_finale: {
      id: "village_finale",
      location: "고갯마루 — 동트기 직전",
      text: "안개가 천천히 걷히고, 푸른 새벽빛이 산등성이를 넘어온다.",
      resolveEnding: true,
      noEvent: true,
      choices: []
    }
  },

  /* ====================== 돌발 이벤트 (6) ====================== */
  events: {
    dog_howl: {
      id: "dog_howl", event: true, location: "안개울 — 돌발",
      text: "골목을 지나는데, 마을의 개들이 일제히 한 방향을 향해 짖기 시작한다. 하나같이 뒷산 꼭대기를, 털을 곤두세운 채 노려본다.",
      choices: [
        { id: "look_mountain", text: "개들이 보는 산꼭대기를 따라 본다.",
          check: { stat: "담력", difficulty: -8,
            success: { log: "산꼭대기엔 아무것도 없다. 그러나 개들은 짖기를 멈추지 않고, 점점 당신 쪽으로 물러선다.", goto: "@return" },
            fail: { log: "산 위 어둠 속에서, 무언가가 당신과 정확히 눈을 맞춘다. 그 순간 개들이 비명처럼 깨갱이며 흩어진다.", effects: [{type:"stat",stat:"이성",delta:-8}], goto: "@return" } } },
        { id: "hush_dogs", text: "개들을 피해 빠르게 지나간다.", log: "개들을 등지고 걸음을 재촉한다. 짖는 소리가 등 뒤에서 한참을 따라온다.", effects: [{type:"stat",stat:"이성",delta:-3}], goto: "@return" }
      ]
    },

    bowing_woman: {
      id: "bowing_woman", event: true, location: "안개울 — 돌발",
      text: "고샅 한가운데, 흰 소복의 노파가 빈 담벼락을 향해 끝없이 절을 올린다. 절을 하고, 일어나고, 다시 절을 하고 — 당신이 다가가도 멈추지 않는다.",
      choices: [
        { id: "watch_bow", text: "무엇을 향해 절하는지 살핀다.",
          check: { stat: "관찰", difficulty: -8,
            success: { log: "담벼락엔 빛바랜 사진 한 장. 마을을 찾아왔다 돌아가지 못한 외지인들의 얼굴이다. 그중 하나가, 낯익다.", effects: [{type:"stat",stat:"이성",delta:-4}], goto: "@return" },
            fail: { log: "어깨너머로 들여다본 순간, 노파가 절을 멈추고 천천히 고개를 든다. 그 얼굴이, 당신의 얼굴이다.", effects: [{type:"stat",stat:"이성",delta:-8}], goto: "@return" } } },
        { id: "pass_bow", text: "방해하지 않고 조용히 지나간다.", log: "노파의 절을 등지고 지나친다. 등 뒤로 절하는 소리가, 박자가 점점 빨라진다.", effects: [{type:"stat",stat:"이성",delta:-3}], goto: "@return" }
      ]
    },

    paper_flower: {
      id: "paper_flower", event: true, location: "안개울 — 돌발",
      text: "골목 가득 흰 종이꽃이 흩뿌려져 있다. 상여를 꾸미는 꽃이다. 바람도 없는데, 꽃들이 당신이 가는 길을 따라 한 송이씩 새로 피어난다.",
      choices: [
        { id: "follow_flower", text: "꽃이 이끄는 길을 따라가 본다.", hidden: true,
          check: { stat: "담력", difficulty: -16,
            crit: { log: "꽃길 끝에는 낡은 상여 곳간. 그 안에서 놋쇠 장식 하나를 슬쩍 챙긴다. 어쩐지 운이 트인다.", effects: [{type:"stat",stat:"행운",delta:8}], goto: "@return" },
            success: { log: "꽃길은 마을을 한 바퀴 돌아 제자리로 온다. 손에 흰 꽃잎만 가득 쥔 채.", effects: [{type:"stat",stat:"이성",delta:-5}], goto: "@return" },
            fail: { log: "꽃길 끝에서 빈 상여가 입을 벌리고 기다린다. 가까스로 등을 돌려 달아난다.", effects: [{type:"stat",stat:"체력",delta:-8},{type:"stat",stat:"이성",delta:-8}], goto: "@return" } } },
        { id: "kick_flower", text: "꽃을 밟지 않게 조심해 지나간다.", log: "꽃을 피해 발끝을 세우고 걷는다. 밟지 않았는데도, 등 뒤에서 꽃 으스러지는 소리가 난다.", effects: [{type:"stat",stat:"이성",delta:-3}], goto: "@return" }
      ]
    },

    child_circle: {
      id: "child_circle", event: true, location: "안개울 — 돌발",
      text: "골목 한복판, 아이들 여럿이 손을 맞잡고 둥글게 돌며 노래한다. \"외지 손님 오셨네, 한 명 더 채웠네.\" 노래가 끝날 때마다, 원 안의 빈자리 하나가 당신을 부른다.",
      choices: [
        { id: "ignore_song", text: "노래를 못 들은 척 지나친다.",
          check: { stat: "이성", difficulty: -8,
            success: { log: "노랫말에 흔들리는 발을 다잡고 지나친다. 아이들의 노래가 한 소절 어긋난다.", goto: "@return" },
            fail: { log: "어느새 당신의 입이 노래를 따라 부르고 있다. 아이들이 환히 웃으며, 원의 빈자리를 비워 준다.", effects: [{type:"stat",stat:"이성",delta:-9}], goto: "@return" } } },
        { id: "cover_song", text: "귀를 막고 빠르게 지나간다.", log: "두 손으로 귀를 막는다. 그래도 노래는 머릿속에서 또렷이 울린다 — '한 명 더 채웠네.'", effects: [{type:"stat",stat:"이성",delta:-4}], goto: "@return" }
      ]
    },

    watching_windows: {
      id: "watching_windows", event: true, location: "안개울 — 돌발",
      text: "고샅을 지나는데, 양옆 집집마다 문창호지에 작은 구멍이 뚫려 있고 — 그 구멍마다 눈이 하나씩, 당신을 따라 움직인다. 수십 개의 눈이, 숨소리도 없이.",
      choices: [
        { id: "stare_back", text: "한 창을 골라 똑바로 마주 본다.",
          check: { stat: "담력", difficulty: -10,
            success: { log: "당신이 마주 보자, 그 눈이 먼저 스르륵 물러난다. 다른 눈들도 하나둘 창호지 뒤로 사라진다.", goto: "@return" },
            fail: { log: "마주 본 눈이 깜빡이더니, 창호지를 찢고 얼굴 없는 머리 하나가 쑥 내민다.", effects: [{type:"stat",stat:"이성",delta:-9}], goto: "@return" } } },
        { id: "rush_windows", text: "눈을 마주치지 않고 빠르게 지난다.", log: "고개를 숙이고 걸음을 재촉한다. 수십 개의 눈이, 일제히 당신의 등을 따라 돈다.", effects: [{type:"stat",stat:"이성",delta:-4}], goto: "@return" }
      ]
    },

    mountain_drum: {
      id: "mountain_drum", event: true, location: "안개울 — 돌발",
      text: "뒷산에서 둥, 둥, 북소리가 내려온다. 마을의 불빛이 하나둘 꺼지고, 사람들이 황급히 문을 걸어 잠근다. 당신만이 골목 한가운데 남는다.",
      choices: [
        { id: "hide_drum", text: "가까운 처마 밑으로 몸을 숨긴다.",
          check: { stat: "이성", difficulty: -10,
            success: { log: "처마 밑에 숨죽인 채, 북소리가 골목을 지나가길 기다린다. 무언가 무거운 것이, 바로 곁을 스쳐 지나간다.", effects: [{type:"stat",stat:"이성",delta:-3}], goto: "@return" },
            fail: { log: "숨을 곳을 찾는 사이, 북소리가 바로 등 뒤에서 멈춘다. 절대 돌아보아선 안 된다는 걸, 너무 늦게 떠올린다.", effects: [{type:"stat",stat:"이성",delta:-9}], goto: "@return" } } },
        { id: "salt_drum", text: "굵은 소금을 한 줌 뿌리고 버틴다.",
          requires: { item: ["salt"] },
          log: "소금을 한 줌 뿌리자, 북소리가 그 앞에서 잠시 머뭇거린다. 그 틈에 처마 밑으로 몸을 피한다.",
          effects: [{ type: "item", item: "salt", op: "remove" }, { type: "stat", stat: "담력", delta: 2 }],
          goto: "@return" }
      ]
    }
  },

  /* ====================== 엔딩 (위에서부터 평가) ====================== */
  endings: [
    {
      id: "true", tag: "TRUE END", title: "여덟 번째 이야기",
      conditions: { talesAtLeast: 7, item: ["bell"], stat: { "이성": 40 } },
      text: "놋방울을 흔들자 안개가 양옆으로 갈라지고, 처음으로 고갯길이 마을을 등진 채 곧게 뻗는다.\n새벽 첫차가 신기루처럼 고갯마루에 서 있다. 당신은 일곱 편의 마을 괴담을 품고, 마침내 안개울을 빠져나온다.\n그러나 녹음기를 재생하자, 일곱 괴담 끝에 여덟 번째 목소리가 섞여 있다 — 마을 사람들이 입을 모아, 당신의 이름을 다정히 부르는 소리.\n사람들은 안개울이 어디냐 묻지만, 지도 어디에도 그런 마을은 없다. 다만 그날 이후, 당신의 집 앞 골목에는 밤마다 옅은 안개가 끼기 시작한다. 무언가, 길을 잃지 않고 당신을 찾아오려는 듯이."
    },
    {
      id: "good", tag: "GOOD END", title: "고갯길을 내려온 수집가",
      conditions: { talesAtLeast: 4 },
      text: "전부는 아니어도, 녹음기에는 안개울의 이야기 몇 편이 또렷이 담겼다.\n당신은 가까스로 고갯길을 빠져나와, 등 뒤로 멀어지는 마을을 한 번 돌아본다. 안개가 그 자리를 천천히 지워 간다.\n살아 돌아온 수집기는 또 한 번 커뮤니티를 뒤흔든다. 다만 당신은 가끔, 길에서 마주친 사람들의 얼굴이 한순간 안개처럼 뭉개져 보이는 환영에 시달린다.\n그리고 어떤 밤에는, 아주 멀리서 요령 소리가 딸랑이는 것도 같다."
    },
    {
      id: "bad", tag: "BAD END", title: "열네 번째 밥",
      conditions: { statZero: ["체력", "이성"] },
      text: "무너진 정신과 바닥난 몸은 더는 당신을 지탱하지 못한다. 안개 낀 고샅 한복판에, 당신은 천천히 무릎을 꿇는다.\n어디선가 상여 소리가 다가오고, 얼굴 없는 사람들이 다정하게 당신을 일으켜 빈 상여에 태운다. 따뜻하게, 환영하듯이.\n다음 날 안개울의 제사상에는 밥이 한 그릇 더 오른다. 열네 번째 밥.\n이제 이 마을에는 새 이야기가 산다 — '하룻밤 묵으러 들어왔다가, 끝내 고갯길을 내려가지 못한 외지인.'"
    },
    {
      id: "normal", tag: "NORMAL END", title: "안개에 잠긴 마을",
      conditions: {},
      text: "당신은 안개 속을 얼마나 헤맸는지도 모른 채, 겨우 고갯길을 빠져나온다.\n그러나 녹음기를 재생하자 흘러나오는 것은 안개처럼 흐릿한 잡음뿐. 끝내 제대로 담아낸 이야기는 거의 없다.\n사람들은 또 허탕이냐며 등을 돌리고, 당신은 빈 녹음기를 만지작거린다.\n돌아보면, 빠져나온 고갯길이 어느새 안개에 잠겨 — 처음부터 그런 마을은 없었다는 듯, 굳게 입을 다물고 있다."
    }
  ]
};
