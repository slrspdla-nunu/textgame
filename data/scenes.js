/* =========================================================
   scenes.js — 씬(방/장면) 그래프  ★ 괴담 수집 (폐교 + 도시 괴담)
   -----------------------------------------------------------
   허브(중앙 복도)에서 각 특별실로 분기. 각 방은 once 조사로
   d100 판정을 굴려 성공 시 괴담을 '수집'(effects: {type:"tale"})한다.
   스키마는 기존과 동일(요약):
     scene  : id, location, locationBroken?, text, textVariants?, onEnter?, resolveEnding?, choices[]
     choice : id, text, requires?, once?, hallucination?, check?{stat,difficulty,success,fail,crit?,fumble?}, ...outcome
   ========================================================= */
window.GameData = window.GameData || {};

window.GameData.scenes = {

  /* ---------------- 시작: 폐교 정문 ---------------- */
  broken_gate: {
    id: "broken_gate",
    location: "폐교 정문",
    text: "10년 전 폐교된 학교. 녹슨 정문은 굵은 사슬로 잠겼지만, 한쪽 철망이 사람 하나 들어갈 만큼 찢겨 있다.\n괴담 수집가인 당신은 이곳의 '일곱 괴담'에 관한 제보를 받고 하룻밤을 잡았다. 동이 트기 전까지, 떠도는 이야기들을 기록하고 살아 나가면 된다.\n어둠 속에서 본관 건물이 거대한 짐승처럼 웅크리고 있다.",
    textVariants: {
      unstable: "녹슨 정문 너머로 본관이 보인다. 분명 비어 있어야 할 4층 창문에, 잠깐 불빛 같은 것이 스쳤다."
    },
    choices: [
      {
        id: "check_bag", once: true,
        text: "가방을 열어 장비를 확인한다.",
        log: "손전등과 녹음기를 꺼낸다. 할머니가 쥐여 준 낡은 부적도 주머니에 있다. 준비는 됐다.",
        effects: [
          { type: "item", item: "flashlight" },
          { type: "item", item: "recorder" },
          { type: "item", item: "charm" }
        ]
      },
      { id: "enter", text: "찢긴 철망 사이로 들어가 본관으로 향한다.", goto: "hall" }
    ]
  },

  /* ---------------- 중앙 복도 (허브) ---------------- */
  hall: {
    id: "hall",
    location: "중앙 복도",
    locationBroken: "끝없이 늘어나는 복도",
    text: "양옆으로 교실 문이 늘어선 긴 복도. 깨진 유리와 뒤집힌 책걸상이 손전등 빛에 떠오른다.\n복도 끝, 정문으로 통하는 현관은 안에서 사슬로 잠겨 있다. 게시판에는 빛바랜 졸업 사진이 아직 붙어 있다 — 얼굴마다, 눈 부분이 칼로 그어져 있다.",
    textVariants: {
      confused: "교실 문, 문, 또 문. 복도는 아까보다 길어졌다. 졸업 사진 속 학생들이 일제히 이쪽으로 고개를 돌린 것 같다.",
      broken: "복도가 양쪽으로 무한히 늘어난다. 교실마다에서 수업종이 울리고, 출석을 부르는 목소리가 당신의 이름을 부른다."
    },
    choices: [
      { id: "to_music",     text: "음악실로 들어간다.",            goto: "music_room" },
      { id: "to_restroom",  text: "여자 화장실로 들어간다.",        goto: "restroom" },
      { id: "to_stairs",    text: "서편 계단으로 향한다.",          goto: "west_stairs" },
      { id: "to_science",   text: "과학실로 들어간다.",            goto: "science_room" },
      { id: "to_elevator",  text: "구관으로 통하는 낡은 승강기 앞으로 간다.", goto: "elevator_hall" },
      { id: "to_dance",     text: "무용실로 들어간다.",            goto: "dance_room" },
      { id: "to_classroom", text: "3학년 2반 빈 교실로 들어간다.",  goto: "classroom" },
      { id: "to_broadcast", text: "방송실 겸 교무실로 들어간다.",    goto: "broadcast_room" },
      {
        id: "front_gate",
        text: "정문 사슬을 풀고 나간다.",
        requires: { item: ["gate_key"] },
        goto: "finale"
      },
      {
        id: "window_escape",
        text: "과학실의 깨진 창문으로 빠져나간다.",
        requires: { flag: ["saw_window"] },
        log: "깨진 창틀을 넘어 운동장으로 뛰어내린다. 등 뒤에서 수업종이 길게 울린다.",
        effects: [{ type: "flag", flag: "escaped_window" }],
        goto: "finale"
      },
      {
        id: "whisper",
        text: "복도 끝에서 손짓하는 붉은 사람을 따라간다.",
        hallucination: true,
        goto: "red_person"
      }
    ]
  },

  /* ---------------- 음악실 : 「초상화의 눈」 ---------------- */
  music_room: {
    id: "music_room",
    location: "음악실",
    text: "먼지 앉은 피아노와 부서진 보면대들. 정면 벽에는 작곡가의 빛바랜 초상화가 비스듬히 걸려 있다.\n손전등을 비추자, 초상화의 눈동자가 — 분명 당신을 향하고 있다.",
    textVariants: {
      confused: "피아노가 저 혼자 한 음씩 울린다. 초상화 속 눈동자가, 당신이 움직일 때마다 또렷이 따라 돈다."
    },
    onEnter: [{ type: "stat", stat: "이성", delta: -3 }],
    choices: [
      {
        id: "face_portrait", once: true,
        text: "초상화의 눈을 똑바로 마주 보고 녹음기를 켠다.",
        check: {
          stat: "담력", difficulty: -12,
          crit:    { log: "눈을 피하지 않고 끝까지 마주 본다. 초상화 뒤에서 수많은 눈동자의 이야기가 흘러나와, 고스란히 녹음된다.", effects: [{type:"tale",id:"portrait"},{type:"stat",stat:"이성",delta:2}] },
          success: { log: "심장이 터질 듯하지만 시선을 붙든다. 「초상화의 눈」을 기록했다.", effects: [{type:"tale",id:"portrait"}] },
          fail:    { log: "눈이 마주친 순간 온몸이 굳는다. 초상화의 눈동자가 당신의 것을 빨아들이려는 듯 커진다.", effects: [{type:"stat",stat:"이성",delta:-9}] }
        }
      },
      { id: "back", text: "복도로 돌아간다.", goto: "hall" }
    ]
  },

  /* ---------------- 화장실 : 「셋째 칸의 목소리」 ---------------- */
  restroom: {
    id: "restroom",
    location: "여자 화장실",
    text: "깨진 세면대에서 녹물이 똑, 똑 떨어진다. 거울은 누군가 주먹으로 친 듯 거미줄처럼 갈라져 있다.\n안쪽에서 셋째 칸. 그 문만은 굳게 닫혀 있고, 안에서 희미한 숨소리가 새어 나온다.",
    onEnter: [{ type: "stat", stat: "이성", delta: -4 }],
    choices: [
      {
        id: "knock_stall", once: true,
        text: "셋째 칸 문을 세 번 두드리고, 침묵으로 응한다.",
        check: {
          stat: "이성", difficulty: -15,
          crit:    { log: "\"빨간 종이 줄까, 파란 종이 줄까?\" 당신은 한 마디도 하지 않고 녹음기만 들이댄다. 목소리는 끝내 답을 듣지 못한 채, 이야기째 녹음된다.", effects: [{type:"tale",id:"third_stall"},{type:"stat",stat:"이성",delta:1}] },
          success: { log: "묻는 목소리에 답하지 않고, 뒤돌아보지 않고 녹음만 한다. 「셋째 칸의 목소리」를 기록했다.", effects: [{type:"tale",id:"third_stall"}] },
          fail:    { log: "저도 모르게 \"…파랑\"이라 답해 버린다. 순간 온몸의 피가 싸늘하게 식어 내린다.", effects: [{type:"stat",stat:"이성",delta:-6},{type:"stat",stat:"체력",delta:-8}] }
        }
      },
      {
        id: "read_graffiti", once: true,
        text: "거울에 적힌 낙서를 읽는다.",
        log: "거울 파편마다 같은 문장이 적혀 있다. '뒤돌아보지 마.' 등골이 서늘하지만, 한 가지는 분명해진다 — 이 학교의 규칙을.",
        effects: [{ type: "flag", flag: "knows_rule" }]
      },
      { id: "back", text: "복도로 돌아간다.", goto: "hall" }
    ]
  },

  /* ---------------- 서편 계단 : 「열세 번째 칸」 ---------------- */
  west_stairs: {
    id: "west_stairs",
    location: "서편 계단",
    text: "한 층을 잇는 계단. 분명 낮에는 열두 칸이었다고, 제보자는 적었다.\n손전등 불빛이 닿지 않는 위쪽 어둠에서, 무언가 한 칸을 더 내려딛는 소리가 들린다.",
    textVariants: {
      unstable: "칸을 세려 하면 자꾸 숫자를 놓친다. 위쪽 어둠이 한 칸씩, 천천히 내려오는 것 같다."
    },
    onEnter: [{ type: "stat", stat: "이성", delta: -3 }],
    choices: [
      {
        id: "count_steps", once: true,
        text: "한 칸씩 또렷이 세며 끝까지 오른다.",
        check: {
          stat: "관찰", difficulty: -10,
          crit:    { log: "열둘 다음, 분명히 존재하는 열세 번째 칸을 밟지 않고 정확히 건너뛴다. 사라진 학생들의 이야기가 발밑에서 떠오른다.", effects: [{type:"tale",id:"thirteenth"},{type:"stat",stat:"이성",delta:1}] },
          success: { log: "열셋째 칸의 위치를 정확히 짚어, 밟지 않고 기록한다. 「열세 번째 칸」을 수집했다.", effects: [{type:"tale",id:"thirteenth"}] },
          fail:    { log: "그만 숫자를 놓치고, 있어서는 안 될 한 칸을 밟는다. 발밑이 끝없이 꺼지는 감각.", effects: [{type:"stat",stat:"체력",delta:-9},{type:"stat",stat:"이성",delta:-4}] }
        }
      },
      { id: "back", text: "복도로 돌아간다.", goto: "hall" }
    ]
  },

  /* ---------------- 과학실 : 「밤의 인체모형」 ---------------- */
  science_room: {
    id: "science_room",
    location: "과학실",
    text: "포르말린 냄새가 밴 실험대 위로 깨진 비커들이 굴러다닌다. 안쪽 벽에는 깨진 창문 하나가 운동장 쪽으로 뚫려 있다.\n구석에 세워 둔 인체모형의 자리가 — 비어 있다. 딸깍, 딸깍. 어디선가 관절 부딪는 소리가 다가온다.",
    textVariants: {
      confused: "딸깍이는 소리가 등 뒤에서 멈춘다. 돌아보지 마. 거울 낙서의 문장이 머릿속을 때린다."
    },
    onEnter: [{ type: "stat", stat: "이성", delta: -3 }],
    choices: [
      {
        id: "face_model", once: true,
        text: "소리를 등진 채, 돌아보지 않고 녹음기를 든다.",
        check: {
          stat: "담력", difficulty: -15,
          crit:    { log: "끝까지 돌아보지 않는다. 빈 부품을 찾아 헤매는 모형의 발소리가, 멀어지며 고스란히 담긴다.", effects: [{type:"tale",id:"anatomy"},{type:"stat",stat:"이성",delta:2}] },
          success: { log: "이 악물고 정면만 본다. 딸깍이는 발소리가 「밤의 인체모형」으로 기록된다.", effects: [{type:"tale",id:"anatomy"}] },
          fail:    { log: "저도 모르게 뒤를 돌아본다. 텅 빈 안와(眼窩)가 코앞에서, 빈자리를 채울 부품을 고르고 있다.", effects: [{type:"stat",stat:"체력",delta:-11},{type:"stat",stat:"이성",delta:-5}] }
        }
      },
      {
        id: "inspect_window", once: true,
        text: "깨진 창문을 살핀다.",
        log: "창문은 사람이 빠져나갈 만큼 깨져 있다. 운동장만 건너면 정문 밖이다. 최후의 탈출구가 되겠다.",
        effects: [{ type: "flag", flag: "saw_window" }]
      },
      {
        id: "search_shelf", once: true,
        text: "약품 선반을 뒤진다.",
        check: {
          stat: "관찰", difficulty: 5,
          success: { log: "선반 뒤에서 굵은 소금 한 봉지를 찾았다.", effects: [{type:"item",item:"salt"}] },
          fail:    { log: "깨진 약병뿐이다. 매캐한 냄새에 기침이 터진다." }
        }
      },
      { id: "back", text: "복도로 돌아간다.", goto: "hall" }
    ]
  },

  /* ---------------- 낡은 승강기 : 「자정의 4층 게임」 ---------------- */
  elevator_hall: {
    id: "elevator_hall",
    location: "구관 승강기 앞",
    text: "본관과 구관을 잇는 통로. 전기가 끊긴 지 오래인데도, 낡은 화물용 승강기의 층수 표시등만이 희미하게 살아 있다.\n이곳은 빛이 들지 않아, 손전등 없이는 한 걸음도 내디딜 수 없다.",
    textVariants: {
      unstable: "승강기 안에서 누군가 내리기를 기다리는 듯, 문이 열렸다 닫히기를 반복한다."
    },
    onEnter: [{ type: "stat", stat: "이성", delta: -5 }],
    choices: [
      {
        id: "play_game", once: true,
        text: "혼자 타 4-2-6-2-10-5 순서로 버튼을 누른다.",
        requires: { flag: ["lit_flashlight"] },
        check: {
          stat: "이성", difficulty: -18,
          crit:    { log: "존재하지 않는 층에 도착한다. 탄 여자에게 한 마디도 건네지 않고, 닫힌 문 너머의 의식을 통째로 녹음해 무사히 돌아온다.", effects: [{type:"tale",id:"elevator"},{type:"stat",stat:"이성",delta:1}] },
          success: { log: "규칙대로 침묵을 지킨 채 의식을 끝까지 기록한다. 「자정의 4층 게임」을 수집했다.", effects: [{type:"tale",id:"elevator"},{type:"stat",stat:"이성",delta:-3}] },
          fail:    { log: "여자가 탄 순간 저도 모르게 비명을 지른다. 승강기가 끝없이, 있지도 않은 층을 향해 오른다.", effects: [{type:"stat",stat:"이성",delta:-12}] }
        }
      },
      {
        id: "elevator_dark",
        text: "승강기를 살핀다.",
        requires: { notFlag: ["lit_flashlight"] },
        log: "한 치 앞도 보이지 않는다. '손전등'으로 이곳을 밝히지 않으면 아무것도 할 수 없다.",
        effects: []
      },
      { id: "back", text: "복도로 돌아간다.", goto: "hall" }
    ]
  },

  /* ---------------- 무용실 : 「거울 속의 그 애」 ---------------- */
  dance_room: {
    id: "dance_room",
    location: "무용실",
    locationBroken: "거울의 방",
    text: "한쪽 벽 전체가 거울인 무용실. 깨진 곳 하나 없이 말끔한 그 거울만이, 폐허 속에서 유독 또렷하다.\n거울 속의 당신은 — 어쩐지, 진짜 당신보다 조금 더 또렷해 보인다.",
    textVariants: {
      confused: "거울 속의 당신이 한 박자 늦게 따라 움직인다. 그리고 입꼬리만, 천천히 올라간다."
    },
    onEnter: [{ type: "stat", stat: "이성", delta: -4 }],
    choices: [
      {
        id: "call_name", once: true,
        text: "거울 앞에서 자신의 이름을 세 번 부른다.",
        check: {
          stat: "이성", difficulty: -12,
          crit:    { log: "세 번째에서 정확히 멈춘다. 네 번째를 부르지 않은 당신을, 거울 속 그 애는 끝내 붙잡지 못한 채 이야기만 남긴다.", effects: [{type:"tale",id:"mirror_girl"},{type:"stat",stat:"이성",delta:1}] },
          success: { log: "세 번에서 멈추고 거울에서 한 발 물러난다. 「거울 속의 그 애」를 기록했다.", effects: [{type:"tale",id:"mirror_girl"}] },
          fail:    { log: "홀린 듯 네 번째 이름을 부른다. 거울 속의 그 애가 빙긋 웃으며, 차가운 손으로 당신의 손목을 움켜쥔다.", effects: [{type:"stat",stat:"이성",delta:-12}] }
        }
      },
      {
        id: "grasp_mirror", once: true, hidden: true,
        text: "거울 속의 그 애가 내민 손을, 마주 잡는다.",
        check: {
          stat: "담력", difficulty: -20,
          crit: { log: "맞잡은 손이 뜻밖에 따뜻하다. 그 애가 당신을 거울 밖으로 살며시 밀어내 준다. 손바닥엔 낯선 동전 하나가 쥐여 있다.", effects: [{type:"stat",stat:"행운",delta:10}] },
          success: { log: "손을 잡자 그 애가 귓가에 무언가를 속삭이고 사라진다. 서늘하지만, 머릿속이 거짓말처럼 또렷해진다.", effects: [{type:"stat",stat:"이성",delta:5}] },
          fail: { log: "맞잡은 손이 당신을 거울 안으로 끌어당긴다. 가까스로 빠져나왔을 때, 손목엔 다섯 손가락의 멍이 새파랗게 남아 있다.", effects: [{type:"stat",stat:"체력",delta:-15},{type:"stat",stat:"이성",delta:-12}] }
        }
      },
      { id: "back", text: "복도로 돌아간다.", goto: "hall" }
    ]
  },

  /* ---------------- 3-2 빈 교실 : 「분신사바」 ---------------- */
  classroom: {
    id: "classroom",
    location: "3학년 2반",
    text: "책걸상이 가지런한, 이상하리만치 멀쩡한 교실. 칠판에는 분필로 '분신사바'라 크게 적혀 있고, 교탁 위에 연필 한 자루가 놓여 있다.\n누군가 의식을 시작했지만 — 끝맺지 못한 흔적이다.",
    onEnter: [{ type: "stat", stat: "이성", delta: -4 }],
    choices: [
      {
        id: "summon", once: true,
        text: "연필을 쥐고 분신사바를 부른 뒤, 반드시 돌려보낸다.",
        check: {
          stat: "담력", difficulty: -15,
          crit:    { log: "연필이 묻지 않은 것까지 적어 내려가지만, 당신은 침착하게 돌려보내는 말을 끝맺는다. 의식 전체가 깨끗이 기록된다.", effects: [{type:"tale",id:"bunshinsaba"},{type:"stat",stat:"이성",delta:2}] },
          success: { log: "연필이 멋대로 움직이기 전에 돌려보내는 말을 마친다. 「분신사바」를 수집했다.", effects: [{type:"tale",id:"bunshinsaba"}] },
          fail:    { log: "돌려보내는 말을 잊는다. 연필이 당신의 손을 놓아주지 않은 채, 다음 문장을 적기 시작한다. '너는 오늘 밤…'", effects: [{type:"stat",stat:"체력",delta:-9},{type:"stat",stat:"이성",delta:-7}] }
        }
      },
      {
        id: "search_desk", once: true,
        text: "교탁 서랍을 뒤진다.",
        check: {
          stat: "관찰", difficulty: 10,
          success: { log: "서랍 안쪽에서 또 다른 부적 한 장을 찾았다. 누군가 마지막까지 쥐고 있던 것이다.", effects: [{type:"item",item:"charm"}] },
          fail:    { log: "빛바랜 출석부뿐이다. 명단의 이름들이, 하나같이 붉게 그어져 있다." }
        }
      },
      { id: "back", text: "복도로 돌아간다.", goto: "hall" }
    ]
  },

  /* ---------------- 방송실 겸 교무실 : 정문 열쇠 ---------------- */
  broadcast_room: {
    id: "broadcast_room",
    location: "방송실 겸 교무실",
    text: "낡은 방송 콘솔과 교사용 캐비닛이 늘어선 방. 천장 스피커에서 이따금 지지직, 끊긴 옛 방송의 잔향이 새어 나온다.\n벽의 열쇠 보관함 하나가 눈에 띈다 — 정문 사슬을 풀 열쇠가 저기 있을지도 모른다.",
    textVariants: {
      unstable: "스피커에서 흘러나오는 잡음 사이로, 아주 가끔 당신의 이름을 호명하는 옛 방송이 섞여 든다."
    },
    onEnter: [{ type: "stat", stat: "이성", delta: -2 }],
    choices: [
      {
        id: "find_key", once: true,
        text: "열쇠 보관함과 캐비닛을 뒤진다.",
        check: {
          stat: "관찰", difficulty: 5,
          success: { log: "보관함 깊숙한 곳에서 '정문'이라 적힌 사슬 열쇠를 찾았다. 나갈 길이 생겼다.", effects: [{type:"item",item:"gate_key"}] },
          fail:    { log: "열쇠고리들이 죄다 녹슬어 부스러진다. 정작 정문 열쇠만 보이지 않는다." }
        }
      },
      { id: "back", text: "복도로 돌아간다.", goto: "hall" }
    ]
  },

  /* ---------------- 환각 함정 : 「붉은 사람」 ---------------- */
  red_person: {
    id: "red_person",
    location: "있을 리 없는 교실",
    locationBroken: "붉은 사람의 안쪽",
    noEvent: true,
    text: "손짓을 따라 들어선 교실은, 바닥도 천장도 온통 붉다. 창밖도, 칠판도, 당신의 손끝까지 붉게 물든다.\n그것은 괴담이 아니었다. 이성이 만들어 낸 거짓 — 당신을 이 학교에 영영 가두려는 미끼였다.",
    onEnter: [
      { type: "stat", stat: "이성", delta: -8 },
      { type: "stat", stat: "체력", delta: -6 }
    ],
    choices: [
      {
        id: "wake",
        text: "부적을 떠올리며 이를 악물고 빠져나온다.",
        log: "비명을 삼키고 눈을 질끈 감았다 뜬다. 다시 중앙 복도다. 손끝의 붉은 기운이 천천히 가신다.",
        goto: "hall"
      }
    ]
  },

  /* ---------------- 종반: 엔딩 판정 ---------------- */
  finale: {
    id: "finale",
    location: "운동장 — 동트기 직전",
    text: "차갑고 푸른 새벽 공기가 밀려든다.",
    resolveEnding: true,
    choices: []
  }
};
