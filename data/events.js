/* =========================================================
   events.js — 돌발 이벤트 (탐험 중 랜덤 발생)
   -----------------------------------------------------------
   이벤트는 '임시 씬'으로 처리된다. 엔진이 이동 도중 확률로 끼워 넣으며,
   선택지 결과의 goto 는 특수 토큰 "@return" 으로 원래 가려던 곳으로 복귀한다.
   스키마는 일반 씬과 동일(+ event:true 표식).
   - 각 이벤트는 한 게임에 1회만 발생.
   - 엔진이 한 게임당 최소 3개( config.events.minPerGame )를 마주치도록 보장.
   ========================================================= */
window.GameData = window.GameData || {};

window.GameData.events = {

  guard: {
    id: "guard", event: true,
    location: "복도 — 돌발",
    text: "복도 저편에서 손전등 불빛이 흔들린다. 10년째 비어 있어야 할 학교에, 경비원 제복을 입은 무언가가 이쪽을 향해 천천히 다가온다.\n\"…거기, 누구야.\" 목소리는 사람의 것이 아니다.",
    choices: [
      {
        id: "hide", text: "가까운 교실로 숨는다.",
        check: {
          stat: "관찰", difficulty: 0,
          success: { log: "책상 밑으로 몸을 숨긴다. 불빛이 문틈을 훑고 지나간다… 들키지 않았다.", goto: "@return" },
          fail: { log: "숨을 곳을 잘못 골랐다. 불빛이 정통으로 얼굴을 비춘다. 차가운 손이 멱살을 잡아챈다.", effects: [{type:"stat",stat:"체력",delta:-8},{type:"stat",stat:"이성",delta:-6}], goto: "@return" }
        }
      },
      {
        id: "flee", text: "반대편으로 달아난다.",
        check: {
          stat: "담력", difficulty: -5,
          success: { log: "이를 악물고 내달린다. 발소리가 뒤에서 멀어진다.", effects: [{type:"stat",stat:"이성",delta:-3}], goto: "@return" },
          fail: { log: "젖은 바닥에 미끄러져 나뒹군다. 손전등 불빛이 등 뒤에서 덮친다.", effects: [{type:"stat",stat:"체력",delta:-10}], goto: "@return" }
        }
      }
    ]
  },

  footsteps: {
    id: "footsteps", event: true,
    location: "복도 — 돌발",
    text: "분명 혼자다. 그런데 등 뒤에서 또 다른 발소리가 따라온다. 당신이 멈추면, 그것도 한 박자 늦게 멈춘다.",
    choices: [
      {
        id: "turn", text: "홱 뒤돌아본다.",
        check: {
          stat: "담력", difficulty: 0,
          crit: { log: "단숨에 돌아본다. 아무도 없다 — 대신, 바닥에 떨어진 낡은 부적 한 장.", effects: [{type:"item",item:"charm"}], goto: "@return" },
          success: { log: "홱 돌아보지만 텅 빈 복도뿐이다. 한참을 그대로 서 있었다.", goto: "@return" },
          fail: { log: "돌아본 순간, 코앞에 잿빛 얼굴이 있다. 눈이 마주친다.", effects: [{type:"stat",stat:"이성",delta:-10}], goto: "@return" }
        }
      },
      {
        id: "ignore", text: "뒤돌아보지 않고 빠르게 걷는다.",
        check: {
          stat: "이성", difficulty: 5,
          success: { log: "규칙을 떠올린다 — 돌아보지 마. 발소리가 차츰 멀어진다.", goto: "@return" },
          fail: { log: "참지 못하고 곁눈질하는 순간, 차가운 것이 어깨를 움켜쥔다.", effects: [{type:"stat",stat:"체력",delta:-8}], goto: "@return" }
        }
      }
    ]
  },

  announcement: {
    id: "announcement", event: true,
    location: "복도 — 돌발",
    text: "꺼져 있던 천장 스피커가 지직, 하고 살아난다. 끊긴 잡음 사이로 또박또박 호명이 흘러나온다.\n\"…3학년 2반, 그리고 — 오늘 밤의 손님. 교무실로. 교무실로 오세요.\" 그건, 당신을 부르는 소리다.",
    choices: [
      {
        id: "endure", text: "귀를 막고 방송이 끝나길 버틴다.",
        check: {
          stat: "이성", difficulty: 0,
          success: { log: "이를 악물고 버틴다. 지직거리던 방송이 뚝, 끊긴다.", goto: "@return" },
          fail: { log: "호명이 머릿속을 파고든다. 내 이름이, 내 것이 아닌 것처럼 낯설어진다.", effects: [{type:"stat",stat:"이성",delta:-10}], goto: "@return" }
        }
      },
      {
        id: "walk", text: "무시하고 가던 길을 간다.",
        log: "애써 못 들은 척 걸음을 옮긴다. 등 뒤로 방송이 한 번 더, 더 또렷하게 이름을 부른다.",
        effects: [{type:"stat",stat:"이성",delta:-5}],
        goto: "@return"
      }
    ]
  },

  cold_hand: {
    id: "cold_hand", event: true,
    location: "복도 — 돌발",
    text: "차갑고 축축한 손이 뒤에서 어깨 위에 얹힌다. 손가락이 다섯 개보다 많다.",
    choices: [
      {
        id: "salt", text: "굵은 소금을 뿌린다.",
        requires: { item: ["salt"] },
        log: "주머니의 소금을 한 줌 뿌린다. 어깨를 짓누르던 한기가 비명도 없이 흩어진다.",
        effects: [{type:"item",item:"salt",op:"remove"}],
        goto: "@return"
      },
      {
        id: "shake_off", text: "뿌리치고 앞으로 달린다.",
        check: {
          stat: "담력", difficulty: -5,
          success: { log: "온 힘으로 어깨를 비틀어 빼고 달린다. 손은 허공을 움켜쥔 채 남는다.", effects: [{type:"stat",stat:"이성",delta:-3}], goto: "@return" },
          fail: { log: "손은 어깨를 놓지 않는다. 그대로 끌려가다 간신히 벗어났을 땐, 옷이 찢겨 있다.", effects: [{type:"stat",stat:"체력",delta:-9},{type:"stat",stat:"이성",delta:-5}], goto: "@return" }
        }
      },
      {
        id: "cut_finger", hidden: true,
        text: "여섯 번째 손가락을 붙잡아, 그어 본다.",
        check: {
          stat: "담력", difficulty: -15,
          crit: { log: "여섯 번째 손가락을 긋자 손은 비명도 없이 떨어져 나간다. 바닥의 손가락엔 낡은 반지가 끼워져 있다. 어쩐지, 행운이 깃든다.", effects: [{type:"stat",stat:"행운",delta:10}], goto: "@return" },
          success: { log: "손가락을 긋자 손이 화들짝 물러난다. 끈적한 것이 손등에 묻었지만, 떨쳐냈다.", effects: [{type:"stat",stat:"이성",delta:-4}], goto: "@return" },
          fail: { log: "칼이 닿는 순간, 그것이 거꾸로 당신의 손가락을 움켜쥔다. 우두둑 — 소리가 났다.", effects: [{type:"stat",stat:"체력",delta:-14},{type:"stat",stat:"이성",delta:-8}], goto: "@return" }
        }
      },
      {
        id: "hold_hand", hidden: true,
        text: "여섯 손가락을, 가만히 마주 잡는다.",
        check: {
          stat: "이성", difficulty: -20,
          crit: { log: "손을 맞잡자 어깨의 무게가 스르르 가벼워진다. 귓가에 \"…고마워\"라는 속삭임. 마음이 이상하리만치 단단해진다.", effects: [{type:"stat",stat:"이성",delta:12}], goto: "@return" },
          success: { log: "맞잡은 손은 차갑지만, 잠시 뒤 조용히 풀려난다. 무언가와 통한 듯한 묘한 안도.", effects: [{type:"stat",stat:"이성",delta:3}], goto: "@return" },
          fail: { log: "맞잡은 여섯 손가락이 열 개로, 스무 개로 불어나 손목을 휘감는다. 비명을 지르며 뿌리쳤다.", effects: [{type:"stat",stat:"이성",delta:-14}], goto: "@return" }
        }
      }
    ]
  },

  locker: {
    id: "locker", event: true,
    location: "복도 — 돌발",
    text: "복도의 낡은 사물함 하나가, 안쪽에서 똑… 똑… 두드려진다. 열어 달라는 듯이. 규칙적으로.",
    choices: [
      {
        id: "open", text: "사물함을 열어 본다.",
        check: {
          stat: "담력", difficulty: -10,
          crit: { log: "단번에 연다. 안은 비어 있고, 바닥에 누군가 숨겨 둔 부적 한 장이 떨어져 있다.", effects: [{type:"item",item:"charm"}], goto: "@return" },
          success: { log: "조심스레 연다. 텅 비어 있다. 두드림은 멎었다.", goto: "@return" },
          fail: { log: "문을 연 순간, 안쪽의 어둠이 당신을 끌어당긴다. 가까스로 문을 도로 닫았지만, 심장이 얼어붙는다.", effects: [{type:"stat",stat:"이성",delta:-12}], goto: "@return" }
        }
      },
      {
        id: "pass", text: "못 본 척 지나친다.",
        log: "두드림을 등지고 걸음을 재촉한다. 등 뒤에서, 두드림이 점점 빨라진다.",
        effects: [{type:"stat",stat:"이성",delta:-3}],
        goto: "@return"
      },
      {
        id: "enter_locker", hidden: true,
        text: "사물함 문을 열고, 안으로 기어들어 간다.",
        check: {
          stat: "담력", difficulty: -22,
          crit: { log: "비좁은 어둠을 기어들자 뜻밖에 반대편으로 빠져나온다. 손에는 누군가 두고 간 부적이 쥐여 있다.", effects: [{type:"item",item:"charm"}], goto: "@return" },
          success: { log: "어둠 속에 한참 웅크려 있었다. 두드림이 멎고서야 기어 나온다. 온몸이 식은땀에 젖었다.", effects: [{type:"stat",stat:"이성",delta:-6}], goto: "@return" },
          fail: { log: "문이 등 뒤에서 닫힌다. 사물함은 보이는 것보다 훨씬, 훨씬 깊었다.", effects: [{type:"stat",stat:"체력",delta:-10},{type:"stat",stat:"이성",delta:-12}], goto: "@return" }
        }
      }
    ]
  },

  window_face: {
    id: "window_face", event: true,
    location: "복도 — 돌발",
    text: "복도 끝 창문에, 바깥에서 안을 들여다보는 새하얀 얼굴이 떠 있다. 웃고 있다.\n이곳은 — 3층이다.",
    choices: [
      {
        id: "light", text: "손전등을 정면으로 비춘다.",
        requires: { item: ["flashlight"] },
        check: {
          stat: "이성", difficulty: 5,
          success: { log: "빛을 정통으로 쏘자, 얼굴은 유리에 김 서리듯 천천히 지워진다.", goto: "@return" },
          fail: { log: "빛 속에서 얼굴이 더 또렷해진다. 입이 찢어질 듯 벌어지며, 소리 없이 당신의 이름을 부른다.", effects: [{type:"stat",stat:"이성",delta:-9}], goto: "@return" }
        }
      },
      {
        id: "avert", text: "시선을 떨구고 빠르게 지나친다.",
        check: {
          stat: "담력", difficulty: 0,
          success: { log: "눈을 내리깔고 걸음을 재촉한다. 창문을 지날 때, 톡톡 — 유리 두드리는 소리만 따라온다.", effects: [{type:"stat",stat:"이성",delta:-2}], goto: "@return" },
          fail: { log: "저도 모르게 다시 창을 본다. 얼굴이, 어느새 유리 이쪽 편에 와 있다.", effects: [{type:"stat",stat:"이성",delta:-8}], goto: "@return" }
        }
      },
      {
        id: "kiss_glass", hidden: true,
        text: "유리 너머 그 얼굴에, 입을 맞춘다.",
        check: {
          stat: "이성", difficulty: -18,
          crit: { log: "차가운 유리에 입을 맞추자 얼굴이 스르르 미소 짓고 사라진다. 창에 김이 서리며 글자가 떠오른다 — '행운을 빌어'.", effects: [{type:"stat",stat:"행운",delta:8}], goto: "@return" },
          success: { log: "유리에 입술이 닿는 순간 얼굴이 흔적도 없이 지워진다. 입술이 얼얼하게 차다.", effects: [{type:"stat",stat:"이성",delta:-4}], goto: "@return" },
          fail: { log: "유리 너머의 입이 함께 벌어지더니, 유리를 뚫고 당신의 숨을 빨아들인다.", effects: [{type:"stat",stat:"체력",delta:-10},{type:"stat",stat:"이성",delta:-8}], goto: "@return" }
        }
      }
    ]
  },

  running_child: {
    id: "running_child", event: true,
    location: "복도 — 돌발",
    text: "교복을 입은 아이가 깔깔 웃으며 복도를 가로질러 달려간다. 그리고 막다른 벽 속으로, 물에 잠기듯 사라진다.",
    choices: [
      {
        id: "chase", text: "아이를 쫓아가 본다.",
        check: {
          stat: "관찰", difficulty: 0,
          crit: { log: "아이가 사라진 벽 앞, 느슨해진 바닥 타일 밑에서 누군가 잃어버린 행운의 동전을 줍는다.", effects: [{type:"stat",stat:"행운",delta:8}], goto: "@return" },
          success: { log: "벽 앞까지 따라가 보지만 아무것도 없다. 다만 작은 운동화 자국만이, 벽을 향해 찍혀 있다.", effects: [{type:"stat",stat:"행운",delta:3}], goto: "@return" },
          fail: { log: "모퉁이를 돌자 막다른 어둠뿐. 등 뒤에서 웃음소리가, 이번엔 바로 귓가에서 들린다.", effects: [{type:"stat",stat:"이성",delta:-6}], goto: "@return" }
        }
      },
      {
        id: "ignore_child", text: "못 본 척한다.",
        log: "환영이라 되뇌며 지나친다. 웃음소리가 한동안 복도를 맴돈다.",
        effects: [{type:"stat",stat:"이성",delta:-2}],
        goto: "@return"
      }
    ]
  },

  lights_out: {
    id: "lights_out", event: true,
    location: "복도 — 돌발",
    text: "복도 양옆 교실의 형광등이, 끝에서부터 하나씩 탁, 탁, 꺼지기 시작한다. 어둠이 당신을 향해 순서대로 다가온다. 곧, 당신 차례다.",
    choices: [
      {
        id: "run_light", text: "꺼지기 전에 복도를 내달린다.",
        check: {
          stat: "담력", difficulty: 0,
          success: { log: "마지막 불이 꺼지기 직전, 다음 구역으로 몸을 던진다. 등 뒤에서 모든 빛이 사라진다.", effects: [{type:"stat",stat:"체력",delta:-4}], goto: "@return" },
          fail: { log: "어둠이 당신을 따라잡는다. 칠흑 속에서 무언가 수없이 많은 손이 스쳐 지나간다.", effects: [{type:"stat",stat:"이성",delta:-10}], goto: "@return" }
        }
      },
      {
        id: "charm_light", text: "부적을 쥐고 그 자리에 멈춰 선다.",
        requires: { item: ["charm"] },
        log: "부적을 꼭 쥔 채 눈을 감는다. 어둠이 당신을 비껴 지나간다. 부적이 바스러진다.",
        effects: [{type:"item",item:"charm",op:"remove"},{type:"stat",stat:"이성",delta:-2}],
        goto: "@return"
      }
    ]
  },

  faucet_shadow: {
    id: "faucet_shadow", event: true, location: "복도 — 돌발",
    text: "복도 끝 수돗가에서 물이 저 혼자 콸콸 쏟아진다. 거울도 없는 그 위 벽으로, 머리를 감는 누군가의 그림자가 어른거린다.",
    choices: [
      { id: "turn_off", text: "수도를 잠그고 지나간다.",
        check: { stat: "담력", difficulty: -5,
          success: { log: "숨을 참고 수도꼭지를 잠근다. 그림자가 물과 함께 배수구로 빨려 든다.", goto: "@return" },
          fail: { log: "손을 뻗자, 그림자의 젖은 머리카락이 손목을 휘감아 쥔다.", effects: [{type:"stat",stat:"체력",delta:-8},{type:"stat",stat:"이성",delta:-4}], goto: "@return" } } },
      { id: "detour_faucet", text: "멀찍이 돌아간다.", log: "벽에 바짝 붙어 수돗가를 피해 지나간다. 등 뒤로 물소리가 한참 따라온다.", effects: [{type:"stat",stat:"이성",delta:-3}], goto: "@return" }
    ]
  },

  whistle: {
    id: "whistle", event: true, location: "복도 — 돌발",
    text: "어둠에 잠긴 운동장 쪽에서 날카로운 호각이 길게 울린다. 오래전 그 자리에서 쓰러졌다는 체육 교사의 것이라고들 한다. 호각은 — 집합 신호다.",
    choices: [
      { id: "ignore_whistle", text: "신호를 무시하고 가던 길을 간다.",
        check: { stat: "이성", difficulty: 0,
          success: { log: "운동장으로 향하려는 발을 가까스로 붙든다. 호각이 분에 못 이겨 짧게 끊긴다.", goto: "@return" },
          fail: { log: "저도 모르게 운동장으로 걷는다. 정신을 차리니 차가운 모래 위, 호각은 바로 귓가에 있다.", effects: [{type:"stat",stat:"이성",delta:-10}], goto: "@return" } } },
      { id: "cover_ears", text: "귀를 막고 버틴다.", log: "두 손으로 귀를 틀어막는다. 그래도 호각은 머릿속에서 곧장 울린다.", effects: [{type:"stat",stat:"이성",delta:-4}], goto: "@return" }
    ]
  },

  falling_shoe: {
    id: "falling_shoe", event: true, location: "복도 — 돌발",
    text: "위층에서 실내화 한 짝이 툭, 떨어진다. 이어 또 한 짝. 아무도 없는 3층에서, 누군가 한 켤레씩 벗어 던지고 있다.",
    choices: [
      { id: "look_up", text: "위층을 올려다본다.",
        check: { stat: "담력", difficulty: -8,
          crit: { log: "난간 너머로 작은 발들이 줄지어 늘어서 있다. 그러나 당신이 시선을 피하지 않자, 부끄러운 듯 어둠으로 물러난다.", effects: [{type:"stat",stat:"행운",delta:5}], goto: "@return" },
          success: { log: "위층엔 아무것도 없다. 다만 실내화들이 모두 당신 쪽을 가리키며 가지런히 놓여 있다.", goto: "@return" },
          fail: { log: "올려다본 순간, 난간 너머로 창백한 얼굴 수십 개가 일제히 당신을 내려다본다.", effects: [{type:"stat",stat:"이성",delta:-9}], goto: "@return" } } },
      { id: "hurry_shoe", text: "머리를 감싸고 빠르게 지나간다.", log: "떨어지는 실내화를 피해 달린다. 등 뒤로 한 짝, 또 한 짝이 떨어진다.", effects: [{type:"stat",stat:"이성",delta:-3}], goto: "@return" }
    ]
  },

  chalk: {
    id: "chalk", event: true, location: "복도 — 돌발",
    text: "지나는 교실 안, 분필이 저 혼자 칠판을 사각사각 미끄러진다. 같은 문장을 끝없이 적고 있다. '나가지 마. 나가지 마. 나가지 마.'",
    choices: [
      { id: "read_chalk", text: "무엇을 적는지 가만히 지켜본다.",
        check: { stat: "관찰", difficulty: -5,
          success: { log: "문장들 사이에 아주 작게, 다른 한 줄이 섞여 있다 — 이 학교의 규칙 하나를 더 알게 됐다.", effects: [{type:"flag",flag:"knows_rule"}], goto: "@return" },
          fail: { log: "다가서자 분필이 뚝 멈추더니, 칠판 가득 당신의 이름을 적기 시작한다.", effects: [{type:"stat",stat:"이성",delta:-7}], goto: "@return" } } },
      { id: "erase_chalk", hidden: true, text: "칠판으로 다가가, 그 글씨를 맨손으로 지운다.",
        check: { stat: "담력", difficulty: -18,
          crit: { log: "손바닥으로 문장을 쓱 지우자, 칠판 너머에서 안도하는 한숨이 새어 나온다. 묘하게 마음이 가벼워진다.", effects: [{type:"stat",stat:"이성",delta:8}], goto: "@return" },
          success: { log: "글씨를 지우자 분필이 바닥에 툭 떨어진다. 손에 묻은 분필 가루가, 핏자국처럼 붉다.", effects: [{type:"stat",stat:"이성",delta:-3}], goto: "@return" },
          fail: { log: "지우는 순간, 칠판 안에서 수많은 손이 뻗어 나와 당신의 손목을 분필처럼 움켜쥔다.", effects: [{type:"stat",stat:"체력",delta:-9},{type:"stat",stat:"이성",delta:-9}], goto: "@return" } } },
      { id: "pass_chalk", text: "못 본 척 지나친다.", log: "고개를 돌리고 지나친다. 사각이던 분필 소리가 점점 거칠고 빨라진다.", effects: [{type:"stat",stat:"이성",delta:-2}], goto: "@return" }
    ]
  },

  clapping: {
    id: "clapping", event: true, location: "복도 — 돌발",
    text: "불 꺼진 교실에서 짝, 짝, 짝 — 박수 소리가 새어 나온다. 한 사람의 것이 아니다. 수십 명이, 텅 빈 교실에서 당신을 향해 손뼉을 친다.",
    choices: [
      { id: "peek_clap", text: "문틈으로 안을 들여다본다.",
        check: { stat: "담력", difficulty: -10,
          success: { log: "텅 빈 책상들뿐이다. 그러나 모든 의자가 문 쪽을 향해 가지런히 돌려져 있다. 박수가 뚝 그친다.", goto: "@return" },
          fail: { log: "문틈으로 수십 쌍의 눈과 마주친다. 그들이 일제히 일어나 박수를 치며 다가온다.", effects: [{type:"stat",stat:"이성",delta:-10}], goto: "@return" } } },
      { id: "bow_clap", hidden: true, text: "교실을 향해, 공손히 인사한다.",
        log: "박수에 화답하듯 허리를 깊이 숙인다. 잠시 정적이 흐르더니 — 박수가 더 크고 따뜻해진다. 어쩐지 환영받은 기분이다.", effects: [{type:"stat",stat:"행운",delta:6},{type:"stat",stat:"이성",delta:-2}], goto: "@return" },
      { id: "flee_clap", text: "서둘러 자리를 뜬다.", log: "박수 소리를 등지고 걸음을 재촉한다. 박수가 점점 빨라지며 따라온다.", effects: [{type:"stat",stat:"이성",delta:-4}], goto: "@return" }
    ]
  },

  back_window: {
    id: "back_window", event: true, location: "복도 — 돌발",
    text: "복도 창 너머로 학교 뒷산이 검게 솟아 있다. 그 능선 위로 작은 불빛 수십 개가 줄지어, 이쪽을 향해 천천히 내려오고 있다. 손전등도, 사람도 아닌 무엇이.",
    choices: [
      { id: "close_curtain", text: "커튼을 치고 시선을 거둔다.",
        check: { stat: "이성", difficulty: -5,
          success: { log: "낡은 커튼을 끌어당겨 창을 가린다. 천 너머로, 불빛들이 창에 바짝 붙어 멈춘다.", goto: "@return" },
          fail: { log: "커튼을 치려던 손이 굳는다. 불빛 하나하나가, 이쪽을 들여다보는 눈이라는 걸 깨닫는다.", effects: [{type:"stat",stat:"이성",delta:-8}], goto: "@return" } } },
      { id: "beckon", hidden: true, text: "창문을 열고, 뒷산을 향해 손짓한다.",
        check: { stat: "담력", difficulty: -20,
          crit: { log: "손짓하자 불빛들이 멈칫하더니, 길을 잘못 든 듯 능선 너머로 되돌아간다. 가슴이 후련해진다.", effects: [{type:"stat",stat:"이성",delta:6}], goto: "@return" },
          success: { log: "창을 열자 찬 바람이 밀려든다. 불빛들은 더 다가오지 않고, 멀찍이서 일렁일 뿐이다.", effects: [{type:"stat",stat:"이성",delta:-4}], goto: "@return" },
          fail: { log: "손짓에 응답하듯, 불빛들이 일제히 속도를 높여 창을 향해 쏟아져 내려온다.", effects: [{type:"stat",stat:"체력",delta:-8},{type:"stat",stat:"이성",delta:-10}], goto: "@return" } } },
      { id: "away_window", text: "창에서 물러나 가던 길을 간다.", log: "애써 창을 등지고 걷는다. 유리에 비친 불빛들이, 복도를 따라 함께 움직인다.", effects: [{type:"stat",stat:"이성",delta:-3}], goto: "@return" }
    ]
  }
};
