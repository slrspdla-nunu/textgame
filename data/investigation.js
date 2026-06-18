/* =========================================================
   investigation.js — 조사형 에피소드 조립기
   data/case_*.js 들이 등록한 window.GameData._cases 를 에피소드 단위로 묶는다.
   각 에피소드 = 거점(hub) + 모든 사건의 조사 지점(spots) + 종결(finale) + 엔딩.
   결과: GameData._schoolInv / GameData._villageInv = { meta, scenes, cases, endings }
   ※ 반드시 모든 case_*.js 이후, episodes.js 이전에 로드.
   ========================================================= */
window.GameData = window.GameData || {};

(function () {
  const GD = window.GameData;
  const ALL = GD._cases || {};

  const SCHOOL_ORDER = ["school_music", "school_toilet", "school_broadcast", "school_mirror", "school_rooftop", "school_library", "school_science"];
  const VILLAGE_ORDER = ["village_well", "village_shrine", "village_house", "village_fog", "village_mountain"];

  // 거점(case)별 분위기 이미지. 각 사건의 모든 조사 지점이 이 이미지를 공유한다.
  // (스팟이 자체 image 를 지정하면 그쪽이 우선) — 출처/라이선스는 assets/img/CREDITS.md 참고.
  const CASE_IMAGES = {
    school_music: "assets/img/music.jpg",
    school_toilet: "assets/img/toilet.jpg",
    school_broadcast: "assets/img/broadcast.jpg",
    school_mirror: "assets/img/mirror.jpg",
    school_rooftop: "assets/img/rooftop.jpg",
    school_library: "assets/img/library.jpg",
    school_science: "assets/img/science.jpg",
    village_well: "assets/img/well.jpg",
    village_shrine: "assets/img/shrine.jpg",
    village_house: "assets/img/house.jpg",
    village_fog: "assets/img/fog.jpg",
    village_mountain: "assets/img/mountain.jpg"
  };

  // 괴담의 주체 7유형 — 최종 대면의 '정체 추리'에 쓰인다.
  // line: 플레이어가 속으로 내리는 결론(용어 대신 직관적 서술). key는 내부 판정용.
  const CORE_TYPES = [
    { key: "원혼형",     line: "한을 품고 죽은 누군가가, 아직 여기 머물러 있다." },
    { key: "괴이형",     line: "사람도 귀신도 아닌, 설명할 수 없는 무언가다." },
    { key: "집단광기형", line: "귀신 따위 없다. 산 사람들이 짜낸 거짓일 뿐이다." },
    { key: "기억형",     line: "이 장소에 새겨진, 지난 사건의 잔상이다." },
    { key: "도시전설형", line: "사람들의 믿음이, 없던 것을 불러낸 것이다." },
    { key: "데이터잔재형", line: "지워진 무언가의 잔재가, 형상을 얻은 것이다." },
    { key: "신격형",     line: "오래된 금기와 얽힌, 신적인 존재다." }
  ];

  // 에피소드별 거점/종결/엔딩/메타 정의
  const EPISODES = {
    school: {
      order: SCHOOL_ORDER,
      hubId: "school_hub",
      finaleId: "school_finale",
      exitSealedId: "school_exit_sealed",
      hubImage: "assets/img/school_hub.jpg",
      finaleImage: "assets/img/dawn.jpg",
      hubLocation: "폐교 본관 중앙 복도",
      hubText: "괴담 조사관인 당신은 10년 전 폐교된 학교에 들어섰다. 이곳엔 일곱 가지 괴담이 떠돈다.\n특별실을 하나하나 조사해 단서를 모으고, 모은 단서를 조합해 각 괴담의 진실을 추리하라. (오른쪽 '사건 수첩'에서 단서와 추리를 확인할 수 있다.)\n일곱 사건의 진실을 모두 밝히면 — 이 학교가 20년간 감춰 온 비밀이 드러난다.",
      meta: {
        id: "school", order: 1, mode: "investigation",
        title: "괴담 조사관 — 폐교의 일곱 괴담",
        subtitle: "조사 · 단서 · 추리 (EP.1)",
        intro: "당신은 괴담 조사관. 10년 전 폐교된 학교의 일곱 괴담을 조사한다.\n현장을 조사해 단서를 모으고, 추격을 견디고, 단서를 조합해 각 사건의 진실을 규명하라.\n일곱 진실이 모이면, 학교가 감춘 비밀이 드러난다.",
        prologue: "당신은 괴담 조사관이다.\n사람들이 쉬쉬하며 옮기는 이야기 — 누군가는 헛소문이라 비웃고, 누군가는 밤마다 떠올리며 잠들지 못하는 그런 이야기들. 그 진위를 가려내는 것이 당신의 일이다.\n열흘 전, 발신인 없는 낡은 봉투가 사무실에 도착했다. 안에는 빛바랜 졸업 사진 한 장과 짧은 메모뿐이었다. 「이 학교에서 사라진 아이들을 찾아 주세요.」\n사진 속 학교는 10년 전 문을 닫았다. 그리고 그 폐교에는, 일곱 가지 괴담이 떠돈다.\n오늘 밤 당신은 손전등 하나를 쥐고 녹슨 교문을 넘는다. 특별실을 하나하나 조사해 단서를 모으고, 어둠 속에서 마주칠 무언가를 견디며, 흩어진 단서를 맞춰 각 괴담의 진실을 밝혀야 한다.\n일곱 진실이 모두 모이는 순간 — 이 학교가 20년 동안 감춰 온 비밀이, 마침내 모습을 드러낼 것이다.",
        startScene: "school_gate", hubScene: "school_hub",
        startItems: ["flashlight", "recorder", "radio", "notebook", "salt", "charm"],
        taleGoal: 0, events: { minPerGame: 0, maxPerGame: 0 },
        core: {
          mystery: "흩어진 일곱 괴담은, 정말 제각각의 사건일까?",
          type: "원혼형",
          name: "20년 전, 이 학교에서 지워진 아이",
          weakness: "이름이 지워졌다는 것 — 누구에게도 기억되지 못한 채 갇혀 있다. 이름을 되찾아 주면, 풀려난다.",
          hints: [
            "괴담마다 '20년 전' — 같은 해를 가리키는 흔적이 되풀이된다.",
            "지워진 이름, 긁힌 얼굴. '지워진' 한 사람의 자취가 사건마다 겹친다.",
            "모든 괴담의 한가운데, 끝내 학교를 나가지 못한 한 아이가 있다."
          ]
        },
        next: "village"
      },
      // 이동(맵) 구조: 정문 → 중앙 계단실(허브) → 층 복도 → 각 방.
      // 방의 'back'/추격 종료는 각 사건 파일에서 해당 층 복도(school_floorN)로 복귀한다.
      nav: { scenes: [
        { id: "school_gate", location: "폐교 — 정문", image: "assets/img/school_hub.jpg",
          text: "녹슨 교문 너머, 10년째 불 꺼진 본관이 어둠 속에 잠겨 있다. 한때 아이들로 북적였을 운동장엔 잡초만 무성하고, 정문 기둥에 새겨졌던 학교 이름은 누군가 일부러 긁어낸 듯 뭉개져 있다.\n밤공기가 살갗에 닿을 때마다, 등 뒤로 누군가 따라붙는 듯한 기척이 인다. 당신은 가방끈을 고쳐 메고, 천천히 숨을 고른다.",
          links: [
            { text: "허리춤의 장비를 점검한다", goto: "school_gate_gear" },
            { text: "무전기로 상황실의 동료를 부른다", goto: "school_gate_radio" },
            { text: "녹슨 교문을 넘어 현관으로 들어간다 ▸", goto: "school_hub" }
          ] },
        { id: "school_gate_gear", location: "폐교 — 정문", image: "assets/img/school_hub.jpg",
          text: "가방을 열어 장비를 하나씩 점검한다.\n손전등 — 예비 건전지 두 짝, 빛은 멀쩡하다. 소형 녹음기 — 붉은 불이 깜빡인다, 잘 돌아간다. 굵은 소금 한 봉지와 부적 몇 장, 낡은 수첩과 몽당연필. 마지막으로 허리춤의 무전기.\n괴담을 좇기 시작한 뒤로 늘 챙기는 것들이다. 한 번도 쓸 일이 없기를 바라면서도, 늘.",
          links: [ { text: "‹ 장비를 갈무리하고 정문으로", goto: "school_gate" } ] },
        { id: "school_gate_radio", location: "폐교 — 정문", image: "assets/img/school_hub.jpg",
          text: "무전기 버튼을 누른다. 「…상황실, 들리나. 본관 진입 직전이다.」\n잠시 잡음이 일더니, 동료의 목소리가 끊겼다 이어진다. 「잘 들려. ……그 학교, 20년 전 기록이 통째로 비어 있어. 졸업 앨범도, 출석부도. 누가 일부러 도려낸 것처럼.」\n「무슨 일 생기면 바로 빠져나와. 무리하지 말고.」 짧은 침묵 끝에 동료가 덧붙인다. 「…그리고. 안에서 누가 말을 걸어도, 함부로 대답하지 마.」",
          links: [ { text: "‹ 무전을 끊고 정문으로", goto: "school_gate" } ] },
        { id: "school_hub", location: "본관 중앙 계단실", image: "assets/img/mirror.jpg",
          text: "중앙 계단실. 위아래로 층계가 어둠 속으로 뻗어 있다. 어느 층부터 살펴볼까.\n(오른쪽 '사건 수첩'에서 모은 단서와 추리를 확인할 수 있다.)",
          hub: true, links: [
            { text: "1층 복도 — 방송실 쪽으로", goto: "school_floor1" },
            { text: "2층 복도 — 거울 복도 쪽으로", goto: "school_floor2" },
            { text: "3층 복도 — 음악실·화장실·과학실 쪽으로", goto: "school_floor3" },
            { text: "4층 복도 — 도서관 쪽으로", goto: "school_floor4" },
            { text: "꼭대기 — 옥상으로 오르는 계단", goto: "school_floorR" },
            // 파트 6-C: 조사 중 상시 무전 — 관측도에 따라 응답이 망가진다.
            { text: "무전기로 상황실 동료를 부른다", goto: "school_radio_ok",   requires: { awarenessAtMost: 49 } },
            { text: "무전기로 상황실 동료를 부른다", goto: "school_radio_fade", requires: { awarenessAtLeast: 50, awarenessAtMost: 74 } },
            { text: "무전기로 상황실 동료를 부른다", goto: "school_radio_gone", requires: { awarenessAtLeast: 75 } },
            // 파트 6-A: 관측도 75+에서 '전엔 없던 문'이 열린다(주체가 끌어들인다).
            { text: "계단 밑 — 전엔 없던 문이, 어둠 속에 열려 있다 ▸", goto: "school_door_source", requires: { awarenessAtLeast: 75 } }
          ] },
        { id: "school_floor1", location: "본관 1층 복도", image: "assets/img/mirror.jpg",
          text: "1층 복도. 한쪽 끝, 방송실 문이 굳게 닫혀 있다.",
          cases: ["school_broadcast"], back: { text: "‹ 중앙 계단실로 돌아간다", goto: "school_hub" } },
        { id: "school_floor2", location: "본관 2층 복도", image: "assets/img/mirror.jpg",
          text: "2층 복도. 벽을 따라 늘어선 거울들이 손전등 빛을 되쏜다.",
          cases: ["school_mirror"], back: { text: "‹ 중앙 계단실로 돌아간다", goto: "school_hub" } },
        { id: "school_floor3", location: "본관 3층 복도", image: "assets/img/mirror.jpg",
          text: "3층 복도. 음악실·여자 화장실·과학실이 나란히 늘어서 있다.",
          cases: ["school_music", "school_toilet", "school_science"], back: { text: "‹ 중앙 계단실로 돌아간다", goto: "school_hub" } },
        { id: "school_floor4", location: "본관 4층 복도", image: "assets/img/mirror.jpg",
          text: "4층 복도. 복도 끝, 도서관의 육중한 문이 반쯤 열려 있다.",
          cases: ["school_library"], back: { text: "‹ 중앙 계단실로 돌아간다", goto: "school_hub" } },
        { id: "school_floorR", location: "옥상으로 가는 계단", image: "assets/img/rooftop.jpg",
          text: "꼭대기 층계참. 녹슨 철문 너머가 옥상이다.",
          cases: ["school_rooftop"], back: { text: "‹ 중앙 계단실로 돌아간다", goto: "school_hub" } },

        /* ===== 파트 6-C: 거점 무전(관측도별 응답) ===== */
        { id: "school_radio_ok", location: "본관 중앙 계단실", image: "assets/img/mirror.jpg",
          text: "무전기를 켠다. 「…상황실, 들리나.」\n곧 동료의 목소리가 또렷이 돌아온다. 「잘 들려. 별일 없지?」 잠깐의 잡담이 이상하게 위안이 된다. 「무리하지 마. 위험하다 싶으면 바로 빠져나와. 내가 여기서 계속 지켜보고 있을 테니.」",
          links: [ { text: "‹ 무전을 끊고 계단실로", goto: "school_hub" } ] },
        { id: "school_radio_fade", location: "본관 중앙 계단실", image: "assets/img/mirror.jpg",
          text: "「…상황실, 들리나.」\n치직 — 잡음이 끼어든다. 동료의 목소리가 토막토막 끊긴다. 「…잘… 안 들…  너… 거기… 혼자… 아니…?」\n무슨 말인지 알아들을 수 없다. 다만 마지막 한 토막만은, 또렷했다. 「…뒤를… 봐.」 돌아보지만, 아무도 없다.",
          links: [ { text: "‹ 무전을 끊고 계단실로", goto: "school_hub" } ] },
        { id: "school_radio_gone", location: "본관 중앙 계단실", image: "assets/img/mirror.jpg",
          text: "「…상황실. 들리나. 응답하라.」\n돌아오는 건 정적뿐이다. 한참을 불러도 동료는 받지 않는다 — 마치 처음부터 그런 사람은 없었다는 듯이.\n그때, 무전기 너머에서 가느다란 숨소리가 샌다. 그리고 동료의 것이 아닌 목소리가, 동료의 말투를 어설프게 흉내 내며 대답한다. 「…잘, 들려. 별일… 없지?」",
          linger: { tag: "shaken", turns: 2 },
          links: [ { text: "‹ 무전기를 꺼 버리고 계단실로", goto: "school_hub" } ] },

        /* ===== 파트 6-A: 숨겨진 장소 — 주체와의 직접 대면(약점 조기 공개) ===== */
        { id: "school_door_source", location: "계단 밑 — 없던 방", image: "assets/img/mirror.jpg",
          onEnter: [ { type: "flag", flag: "source_met" }, { type: "stat", stat: "이성", delta: -5 }, { type: "awareness", delta: 4 } ],
          linger: { tag: "saw", turns: 2 },
          text: "계단 밑, 한 번도 본 적 없는 철문이 안쪽으로 빠끔 열려 있다. 빨려들 듯 들어서자 — 창문 하나 없는 방. 한가운데, 교복을 입은 아이가 등을 돌린 채 앉아 있다.\n「…드디어, 왔네.」 목소리는 슬프도록 어리다. 「다들 날 지웠어. 이름도, 얼굴도. 너도… 결국 잊을 거잖아.」\n아이가 천천히 고개를 돌린다. 긁혀 뭉개진 얼굴 너머로, 너를 빤히 본다. 그 텅 빈 자리에서 — 무엇이 이 아이를 이 학교에 붙들어 두는지, 어렴풋이 보이기 시작한다. (사건 수첩 '근원'에 약점이 드러난다.)",
          links: [ { text: "‹ 아이를 등지고, 중앙 계단실로 물러난다", goto: "school_hub" } ] },

        /* ===== 파트 6-B: 퇴로 폐쇄 ===== */
        { id: "school_exit_sealed", location: "폐교 — 막힌 현관", image: "assets/img/school_hub.jpg",
          text: "현관을 향해 발을 옮긴다. 들어올 때 분명 사람 하나 드나들 만큼 찢겨 있던 철망이 — 누군가 다시 촘촘히 엮어 놓은 듯 단단히 막혀 있다. 정문의 사슬은 더 굵어졌고, 창마다 어둠이 두껍게 들러붙어 꿈쩍도 않는다.\n등 뒤에서, 낮은 목소리가 번진다. 「…아직, 가면 안 되지.」\n나갈 수 없다. 돌아서는 수밖에.",
          links: [ { text: "‹ 별수 없이, 중앙 계단실로 돌아선다", goto: "school_hub" } ] }
      ] },
      truthChoiceText: "▶ 일곱 사건의 진실을 꿰어 — 근원을 마주한다.",
      leaveChoiceText: "조사를 중단하고 학교를 떠난다.",
      // 장소 전용 돌발(at=각 사건 startSpot 첫 진입 시). 무작위 예산과 무관(school 무작위는 0).
      // 미끼(듣는다/마주 본다)=관측도↑·이성↓ / 버티기=무사 또는 소폭. 단서·추리엔 영향 없음.
      events: {
        school_ev_broadcast: { id: "school_ev_broadcast", event: true, at: "school_broadcast_room", location: "방송실 — 돌발",
          text: "조사하던 손을 멈춘 순간, 꺼져 있던 교내 스피커가 지직 — 하고 살아난다. 끊겼던 그 새벽처럼, 또박또박 호명이 흘러나온다. 「…3학년 2반. 그리고 — 오늘 밤의 손님.」\n다음 차례는, 당신 이름이다.",
          choices: [
            { id: "listen", text: "끝까지 — 내 이름이 불리는 걸 듣는다.",
              log: "스피커가 당신의 이름을 또렷이 부른다. 그 순간, 무언가가 '당신이 여기 있음'을 정확히 알아챈 듯하다.",
              effects: [{ type: "awareness", delta: 9 }, { type: "stat", stat: "이성", delta: -6 }], goto: "@return" },
            { id: "cover", text: "귀를 막고, 방송이 끝나길 버틴다.",
              check: { stat: "이성", difficulty: 0,
                success: { log: "두 손으로 귀를 틀어막는다. 한참 만에 방송이 뚝 끊긴다. 이름은, 끝내 다 불리지 않았다.", effects: [{ type: "stat", stat: "이성", delta: -2 }], goto: "@return" },
                fail:    { log: "막은 손가락 사이로 이름이 파고든다. 내 이름이, 내 것이 아닌 것처럼 낯설어진다.", effects: [{ type: "awareness", delta: 5 }, { type: "stat", stat: "이성", delta: -7 }], goto: "@return" } } }
          ] },
        school_ev_mirror: { id: "school_ev_mirror", event: true, at: "school_mirror_hall", location: "거울 복도 — 돌발",
          text: "복도의 거울들 속, '당신' 뒤로 교복 입은 아이가 서 있다. 당신이 걸음을 멈추자 — 거울 속 아이만, 한 걸음 다가온다. 눈을 깜빡이면, 또 한 걸음일 것이다.",
          choices: [
            { id: "stare", text: "거울 속 그 애의 눈을, 똑바로 마주 본다.",
              log: "눈을 마주친 순간, 거울 면에 안쪽에서 누른 듯한 손자국이 번진다. 그것이, 당신을 '봤다'.",
              effects: [{ type: "awareness", delta: 9 }, { type: "stat", stat: "이성", delta: -6 }], goto: "@return" },
            { id: "passby", text: "눈을 내리깔고, 거울을 보지 않은 채 지나친다.",
              log: "시선을 바닥에 두고 빠르게 지난다. 등 뒤 유리마다 톡, 톡 — 두드리는 소리만 따라온다.",
              effects: [{ type: "stat", stat: "이성", delta: -3 }], goto: "@return" }
          ] },
        school_ev_music: { id: "school_ev_music", event: true, at: "school_music_room", location: "음악실 — 돌발",
          text: "아무도 없는 그랜드 피아노가, 저 혼자 '월광'의 첫 소절을 누른다. 느리고, 슬프게. 보면대 위 악보가 — 보이지 않는 손에 한 장, 또 한 장 넘어간다.",
          choices: [
            { id: "approach", text: "누가 치는지, 피아노로 다가가 본다.",
              log: "건반 앞엔 아무도 없다. 다만 의자가 천천히, 당신 쪽으로 돌아앉는다. 연주가 — 당신을 위한 것이 된다.",
              effects: [{ type: "awareness", delta: 8 }, { type: "stat", stat: "이성", delta: -5 }], goto: "@return" },
            { id: "shut", text: "건반 뚜껑을 덮어 버린다.",
              check: { stat: "담력", difficulty: -5,
                success: { log: "뚜껑을 탁 덮자 선율이 뚝 끊긴다. 잠시 정적. 등 뒤에서, 아주 작은 한숨 소리.", effects: [{ type: "stat", stat: "이성", delta: -3 }], goto: "@return" },
                fail:    { log: "뚜껑을 덮는 순간, 안에서 건반이 거꾸로 솟구치듯 울린다. 손끝이 얼어붙는다.", effects: [{ type: "awareness", delta: 5 }, { type: "stat", stat: "이성", delta: -5 }], goto: "@return" } } }
          ] },
        school_ev_toilet: { id: "school_ev_toilet", event: true, at: "school_toilet_room", location: "화장실 — 돌발",
          text: "셋째 칸 문이, 안에서 똑… 똑… 두드려진다. 잠긴 칸 안에서. 가느다란 목소리가 새어 나온다. 「…빨간 종이 줄까, 파란 종이 줄까?」",
          choices: [
            { id: "answer", text: "무심코, 한쪽을 고른다.",
              log: "대답이 입 밖으로 나온 순간, 칸 안에서 만족한 듯 숨소리가 길게 샌다. 무언가, 답을 기다리고 있었다.",
              effects: [{ type: "awareness", delta: 9 }, { type: "stat", stat: "이성", delta: -6 }], goto: "@return" },
            { id: "silent", text: "아무 대답도 하지 않고, 칸을 등진다.",
              log: "입을 꾹 다물고 돌아선다. 등 뒤로 두드림이 점점 빨라지지만 — 끝내, 답하지 않았다.",
              effects: [{ type: "stat", stat: "이성", delta: -3 }], goto: "@return" }
          ] },
        school_ev_science: { id: "school_ev_science", event: true, at: "school_science_room", location: "과학실 — 돌발",
          text: "조금 전까지 창을 향해 있던 인체모형이 — 어느새, 당신을 정면으로 마주 보고 서 있다. 텅 빈 눈구멍이, 가만히 당신을 응시한다.",
          choices: [
            { id: "meet", text: "그 텅 빈 눈을, 마주 들여다본다.",
              log: "눈을 맞춘 순간, 모형의 고개가 아주 미세하게 갸웃한다. 그것이 당신을 '자리 후보'로 점찍은 듯하다.",
              effects: [{ type: "awareness", delta: 9 }, { type: "stat", stat: "이성", delta: -6 }], goto: "@return" },
            { id: "turnaway", text: "눈을 피해, 등을 보이지 않고 물러난다.",
              check: { stat: "관찰", difficulty: -3,
                success: { log: "시선을 떼지 않은 채 뒷걸음으로 거리를 둔다. 모형은, 더 움직이지 않는다.", effects: [{ type: "stat", stat: "이성", delta: -2 }], goto: "@return" },
                fail:    { log: "눈을 떼는 찰나, 등 뒤에서 무언가 끌리는 소리. 돌아보니 모형은 한 발짝 다가와 있다.", effects: [{ type: "awareness", delta: 5 }, { type: "stat", stat: "이성", delta: -5 }], goto: "@return" } } }
          ] },
        school_ev_library: { id: "school_ev_library", event: true, at: "school_library_hall", location: "도서관 — 돌발",
          text: "12번까지뿐인 서가, 그 끝 어딘가에서 책 한 권이 스르륵 빠져나와 발치에 툭 떨어진다. 펼친 첫 장 — 대출카드의 마지막 칸에, 당신의 이름이 또렷이 적혀 있다.",
          choices: [
            { id: "read", text: "이름이 적힌 그 페이지를, 읽어 내려간다.",
              log: "글자를 좇는 사이, 책장이 저절로 넘어간다. 끝까지 읽으면 안 된다는 걸 알면서도 — 눈을 떼기 어렵다.",
              effects: [{ type: "awareness", delta: 9 }, { type: "stat", stat: "이성", delta: -6 }], goto: "@return" },
            { id: "shelve", text: "읽지 않고, 책을 도로 꽂아 둔다.",
              log: "책을 탁 덮어 아무 칸에나 밀어 넣는다. 빈 서가 너머에서, 책장 넘기는 소리가 저 혼자 이어진다.",
              effects: [{ type: "stat", stat: "이성", delta: -3 }], goto: "@return" }
          ] },
        school_ev_rooftop: { id: "school_ev_rooftop", event: true, at: "school_rooftop_stairs", location: "옥상 계단 — 돌발",
          text: "철문 너머 옥상에서 — 무언가 떨어지는 소리. 둔탁한 충격음. 그러나 달려가 내려다본 운동장엔, 아무것도 없다. 등 뒤에서, 나직한 목소리. 「…같이, 볼래?」",
          choices: [
            { id: "lookdown", text: "난간 너머로, 떨어진 그 자리를 내려다본다.",
              log: "난간을 짚고 아래를 본다. 순간, 발밑이 아득해지고 — 누군가 어깨를 살며시 미는 듯한 감각. 가까스로 물러선다.",
              effects: [{ type: "awareness", delta: 9 }, { type: "stat", stat: "이성", delta: -5 }, { type: "stat", stat: "체력", delta: -4 }], goto: "@return" },
            { id: "stepback", text: "난간에서 물러나, 등을 벽에 붙인다.",
              log: "난간에서 떨어져 벽에 등을 붙인다. '같이 보자'던 목소리가, 실망한 듯 멀어진다.",
              effects: [{ type: "stat", stat: "이성", delta: -3 }], goto: "@return" }
          ] }
      },
      confront: {
        introId: "school_confront_intro", mainId: "school_confront", battleId: "school_battle",
        location: "폐교 — 근원", image: "assets/img/mirror.jpg", fx: "chase",
        intro: "긴 복도 끝, 어둠이 천천히 사람의 형상으로 뭉친다. 일곱 괴담의 한가운데 있던 그것이 — 마침내, 당신 앞에 선다. 얼굴이 있어야 할 자리는 긁혀 지워진 사진처럼 뭉개져 있고, 차가운 공기가 살갗을 조인다.\n도망칠 수는 없다. 먼저, 이게 무엇인지부터 가늠해야 한다.",
        typePrompt: "그동안 모은 단서를 떠올린다. 이것은 — 무엇인가.",
        mainText: "그것이 당신을 마주 본다. 칼이 아니라, 당신이 파낸 진실로 이 침묵을 깨야 한다.",
        textStages: [
          { atLeast: 70, text: "그것은 한 발짝도 물러서지 않는다. 뭉개진 얼굴 너머로 차가운 적의가 쏟아져, 숨이 막힌다.\n무엇으로 이 단단한 침묵을 깰 수 있을까. 당신이 알아낸 것들을, 하나씩 꺼내 보일 차례다." },
          { atLeast: 30, text: "또렷해지기 시작한 윤곽이 가늘게 떨린다. 적의가 흔들리고, 그 자리에 오래 묵은 슬픔이 번진다.\n거의 닿았다 — 조금만 더 그 애의 진실을 되짚으면, 붙들 수 있을 것 같다." },
          { atLeast: 0,  text: "이제 그것은 소리 없이 울고 있다. 잊혔던 한 아이의 얼굴로. 적의도 원망도 다 무너져 내린 자리에, 작고 외로운 아이만 남았다.\n당신은 — 이 밤의 끝을 정해야 한다." }
        ],
        resolveStart: 100,
        evidence: [
          { id: "name",  text: "수첩을 펼쳐, 긁혀 지워진 그 애의 '이름'을 한 자 한 자 소리 내어 부른다.", requires: { flag: ["school_music_solved"] }, dmg: 34,
            log: "이름이 불리자, 형상이 흠칫 굳는다. 20년간 아무도 불러 주지 않던 그 이름에 — 뭉개졌던 윤곽이, 조금 또렷해진다." },
          { id: "photo", text: "얼굴이 긁힌 졸업 사진을 천천히 들어 보인다. 「봐. 네 자리, 여기 있었어.」", requires: { flag: ["school_library_solved"] }, dmg: 26,
            log: "사진 속 긁혀 나간 빈자리에, 그 애의 얼굴이 한 겹씩 돌아온다. 그것이 제 얼굴을 가만히 들여다본다." },
          { id: "tape",  text: "끊긴 새벽 방송 테이프를 튼다. 잡음 사이로, 그 애의 마지막 목소리가 흐른다.", requires: { flag: ["school_broadcast_solved"] }, dmg: 24,
            log: "제 목소리를 들은 그것이, 처음으로 울음 같은 숨을 토한다. 누군가 제 말을 끝까지 들어 준 건, 처음이다." }
        ],
        resolutions: [
          { id: "save", text: "무릎을 굽혀 눈높이를 맞춘다. 「이제, 집에 가도 돼.」 — 되찾은 이름을 다정히 부른다.", requireResolveAtMost: 28, flag: "resolved_save",
            log: "이름을 온전히 되찾은 그 애가, 처음으로 옅게 웃는다. 그리고 스며들던 새벽빛 속으로, 천천히 풀려난다." },
          { id: "seal", text: "차마 보낼 자신이 없어 — 떨리는 손으로 부적을 펼쳐, 그 자리에 봉인을 새긴다.", requireResolveAtMost: 58, requires: { item: ["charm"] }, flag: "resolved_seal",
            log: "부적의 빛이 형상을 가둔다. 끝내 준 것은 아니다. 다만, 멈추게 했을 뿐." }
        ],
        battleChoiceText: "차마 마주 볼 수 없어, 눈을 돌리고 — 힘으로 떨쳐 내려 한다.",
        battleText: "당신이 등을 보인 순간, 슬픔은 비명으로 돌변한다. 그것이 울부짖으며 덮쳐 온다. 이제는 말도 진실도 없이, 그저 버텨 내는 수밖에 없다.",
        battleHp: 52,
        battle: {
          attackText: "이를 악물고, 다가오는 형상을 떨쳐 낸다.",
          hit: 12, crit: 22, counter: 11,
          items: [ { item: "silver_knife", text: "품은 은제 나이프를 휘두른다. (원혼에게 깊이 파고든다)", dmg: 26, cost: 2,
            log: "은빛 날이 형상을 가르자, 그것이 찢어지는 비명을 지른다." } ],
          finishText: "마지막 안간힘으로, 흩어지는 그것을 떨쳐 낸다.",
          finishLog: "형상이 빛 가루처럼 부서져 흩어진다. 울음소리가 잦아든다. 거칠게 — 그러나, 끝냈다."
        }
      },
      endings: [
        { id: "save", tag: "SALVATION", title: "이름을 되찾은 아이", image: "assets/img/dawn.jpg",
          conditions: { flag: ["resolved_save"], notFlag: ["core_type_wrong"] },
          text: "20년 전, 한 아이가 이 학교에서 '지워졌다'. 집단 따돌림 끝에 사고로 잃은 그 애를, 학교는 '집단 자퇴'로 꾸며 묻었다. 출석부에서 이름이 지워지고 졸업 사진에서 얼굴이 긁힌 건, 그래서였다.\n당신은 그 애의 이름을 끝내 되찾아 불러 주었다. 아무도 기억해 주지 않던 이름을.\n창백한 새벽빛 속, 그 애가 처음으로 편안한 얼굴로 풀려난다. 학교가, 20년 만에 처음으로 조용해진다.\n수첩에 마지막 한 줄이 남는다. 「폐교의 일곱 괴담 — 잊혀선 안 될, 한 아이였다.」" },
        { id: "seal", tag: "SEALED", title: "봉인된 폐교", image: "assets/img/dawn.jpg",
          conditions: { flag: ["resolved_seal"] },
          text: "당신은 그것을 구원하지는 못했다. 다만 부적으로, 그 자리에 묶어 두었을 뿐.\n폐교의 문을 잠그고 돌아 나오는 등 뒤로, 봉인된 복도가 낮게 운다. 언젠가 부적이 삭으면, 그 애는 다시 이름을 찾아 헤맬 것이다.\n수첩에 한 줄이 남는다. 「근원 — 봉인. 끝나지 않은 채, 멈췄다.」" },
        { id: "save_flawed", tag: "HALF TRUTH", title: "절반의 구원", image: "assets/img/dawn.jpg",
          conditions: { flag: ["resolved_save"] },
          text: "당신은 그 애를 풀어 주었다. 그러나 끝내, 이것이 무엇이었는지를 잘못 짚었다.\n구원은 했으되 진실의 절반은 어긋난 채로, 당신은 폐교를 빠져나온다. 개운치 않은 새벽이다.\n수첩에 한 줄이 남는다. 「근원 — 구원. 그러나 절반은, 끝내 모른 채.」" },
        { id: "force", tag: "BROKEN", title: "부숴 버린 밤", image: "assets/img/mirror.jpg",
          conditions: { flag: ["resolved_force"] },
          text: "말은 끝내 닿지 않았다. 당신은 그것을 힘으로 흩어 버렸다.\n비명도 울음도 없이, 형상은 빛 가루가 되어 사라진다. 구원도 봉인도 아닌, 그저 부숴 버린 끝.\n돌아 나오는 길, 어쩐지 마음 한구석이 무겁다. 수첩에 한 줄이 남는다. 「근원 — 소멸. 이게 최선이었을까.」" },
        { id: "bad", tag: "BAD END", title: "기록되지 못한 조사관",
          conditions: { statZero: ["체력", "이성"] },
          text: "무너진 정신과 바닥난 몸은 더는 당신을 지탱하지 못한다. 폐교 어느 복도에, 당신은 천천히 주저앉는다.\n수업종이 울리고, 어둠 속 수많은 손이 다정하게 당신을 일으켜 빈 자리로 데려간다.\n다음 날, 출석부에 새 이름이 하나 늘어 있다. 그러나 아무도 그 얼굴을 기억하지 못한다 — 진실을 밝히러 들어왔다가, 끝내 나오지 못한 조사관." },
        { id: "open", tag: "CASE OPEN", title: "미결로 남은 폐교",
          conditions: {},
          text: "당신은 끝내 그것을 마주하지 못하고, 어둠을 등진 채 학교를 빠져나온다.\n폐교의 괴담들은 오늘도 저마다의 진실을 품은 채, 들어 줄 누군가를 기다릴 것이다.\n수첩에 한 줄이 남는다. 「폐교의 일곱 괴담 — 일부 미결.」" }
      ]
    },

    village: {
      order: VILLAGE_ORDER,
      hubId: "village_hub",
      finaleId: "village_finale",
      exitSealedId: "village_lantern",
      leaveSealedAlways: true,   // 외지인은 그냥 못 나간다 — 나가기 시도는 늘 등불 행렬 turn-back으로
      hubImage: "assets/img/village_hub.jpg",
      finaleImage: "assets/img/dawn.jpg",
      hubLocation: "미명골 — 마을 어귀",
      hubText: "지도에도 없는 산골 마을 '미명골'. 외지인을 보는 마을 사람들의 눈빛이 묘하게 끈적하다. 최근 이 마을을 찾은 외지인들이 잇따라 실종됐다는 제보를 쫓아, 조사관인 당신이 들어섰다.\n폐우물, 당집, 폐가, 안개숲, 그리고 뒷산 산신당 — 현장을 조사해 단서를 모으고, 추리로 실종의 진실을 밝혀라. (오른쪽 '사건 수첩'에서 확인)\n다섯 사건의 진실이 모이면, 마을이 감춘 것이 드러난다.",
      meta: {
        id: "village", order: 2, mode: "investigation",
        title: "괴담 조사관 — 미명골",
        subtitle: "외지인을 삼키는 마을 (EP.2)",
        intro: "당신은 괴담 조사관. '한번 든 외지인은 돌아오지 못한다'는 괴담이 도는 산골 마을 '미명골'에서, 잇따른 실종의 진실을 좇는다.\n현장을 조사해 단서를 모으고, 추격을 견디고, 단서를 조합해 진실을 규명하라.\n그러나 이 마을이 외지인을 어떻게 다루는지를 알게 됐을 때 — 이미 당신도 외지인이다.",
        prologue: "당신은 괴담 조사관이다. 사람들이 쉬쉬하며 옮기는 이야기 — 누군가는 헛소문이라 비웃고, 누군가는 정말 겪었다며 떠는 그런 이야기의 진위를 가려내는 것이 당신의 일이다.\n이번엔 한 가족이 찾아왔다. 산 너머 마을로 여행을 떠난 아들이 어느 날 연락이 끊겼다고. 경찰은 '다 큰 어른의 잠적'이라며 손을 놓았지만, 가족이 내민 아들의 마지막 메시지가 마음에 걸렸다 — 「그 마을 괴담, 진짜였어. 외지인은 못 나간대.」\n조사관들 사이에서만 도는 이야기가 있다. 지도에도 없는 산골 마을 '미명골' — 한번 발을 들인 외지인은 돌아오지 못한다는. 사라진 이들은 하나같이 자취를 감췄고, 마을은 처음부터 그런 사람은 없었다는 듯 안개로 그 자리를 지웠다.\n오늘, 당신은 그 괴담의 진위를 가리러 안개 낀 고갯길을 넘는다. 폐우물, 당집, 폐가, 안개숲, 그리고 뒷산의 산신당 — 다섯 곳의 괴담을 조사해, 실종의 정체를 밝혀라.\n그러나 이 마을이 외지인을 어떻게 '다루어' 왔는지 알게 됐을 때 — 이미 당신도, 외지인이다.",
        startScene: "village_gate", hubScene: "village_hub",
        startItems: ["flashlight", "recorder", "radio", "notebook", "salt", "charm"],
        taleGoal: 0, events: { minPerGame: 2, maxPerGame: 3 },
        core: {
          mystery: "외지인들의 실종은, 정말 제각각의 사고일까?",
          type: "집단광기형",
          name: "마을 전체가 입을 맞춰 지켜 온 거짓",
          weakness: "거짓은 증거 앞에서 무너진다 — 묻힌 것들을 들이밀면, 마을의 결속이 깨진다.",
          hints: [
            "사건마다 '산'과 '제물'이라는 말이 그림자처럼 따라붙는다.",
            "귀신의 짓이라기엔, 모든 흔적이 살아 있는 사람의 손길을 가리킨다.",
            "마을 전체가 입을 맞춰 감추는, 단 하나의 약속이 있다."
          ]
        },
        next: null
      },
      // 이동(맵) 구조: 고갯마루(정문) → 마을 한복판 갈래길(허브) → 각 장소.
      // 마을은 장소가 흩어진 단독 구역이라 사건은 모두 한복판(village_hub)으로 복귀(파일 수정 불필요).
      nav: { scenes: [
        { id: "village_gate", location: "미명골 — 고갯마루", image: "assets/img/village_hub.jpg",
          text: "안개 낀 고갯길을 넘자, 지도에도 없는 산골 마을이 발아래 펼쳐진다. 굴뚝 연기 한 줄기 없이, 마을은 이상하리만치 고요하다.\n고갯마루의 돌무지 위엔 빛바랜 천 조각과 마른 곡식이 놓여 있다 — 누군가 산을 향해 올린 공물 같다. 외지인을 보는 몇몇 시선이, 어둠 속에서 끈적하게 들러붙는다.",
          links: [
            { text: "배낭의 장비를 점검한다", goto: "village_gate_gear" },
            { text: "무전기로 상황실의 동료를 부른다", goto: "village_gate_radio" },
            // 첫 하강은 마을 사람의 환대(village_welcome)를 거치고, 이후엔 곧장 한복판으로.
            { text: "마을 한복판으로 내려간다 ▸", goto: "village_welcome", requires: { notFlag: ["village_greeted"] } },
            { text: "마을 한복판으로 내려간다 ▸", goto: "village_hub", requires: { flag: ["village_greeted"] } }
          ] },
        { id: "village_welcome", location: "미명골 — 마을 어귀", image: "assets/img/village_hub.jpg",
          onEnter: [{ type: "flag", flag: "village_greeted" }],
          text: "고샅으로 들어서기 무섭게, 등 굽은 노파 하나가 종종걸음으로 다가온다. 「에구머니, 객지 양반이 이 야밤에 예까지. 얼마나 춥고 고됐을꼬.」\n주름진 손이 덥석 당신의 손을 잡는다. 뜻밖에 힘이 세다. 「뭘 그리 바삐 둘러봐. 천천히, 푹 쉬다 가. 우리 마을, 인심 하난 후하니께.」\n인자한 웃음 끝에, 노파가 당신의 눈을 가만히 들여다보며 한마디를 덧붙인다. 「…그래. 가긴, 어딜 가. 그치?」",
          links: [ { text: "어색하게 웃으며 마을 안으로 들어선다", goto: "village_hub" } ] },
        { id: "village_gate_gear", location: "미명골 — 고갯마루", image: "assets/img/village_hub.jpg",
          text: "배낭을 열어 장비를 점검한다.\n손전등과 예비 건전지, 녹음기, 굵은 소금과 부적, 수첩. 도시에서라면 우스워 보일 것들이지만, 이런 곳에서는 손전등보다 부적에 손이 먼저 간다.\n무전기의 안테나를 길게 뽑는다. 산에 둘러싸인 분지라 신호가 약하다 — 한 칸, 겨우 잡힌다.",
          links: [ { text: "‹ 장비를 갈무리하고 고갯마루로", goto: "village_gate" } ] },
        { id: "village_gate_radio", location: "미명골 — 고갯마루", image: "assets/img/village_hub.jpg",
          text: "무전기를 입가에 댄다. 「상황실, 들리나. 미명골 초입이다.」\n거센 잡음 사이로, 동료의 목소리가 가까스로 새어 나온다. 「…겨우… 들려. 그 마을 괴담, 조사관들 사이에 도는 거 알지? '외지인은 못 나간다'는. 최근 몇 해간 실종 신고가 잇따랐어 — 전부 외지인, 한 명도 돌아오지 못했어.」\n「신호 약하니까, 정해진 시간마다 교신해. 끊기면…」 그 말끝이 잡음에 삼켜진다. 「…그리고, 마을 사람들이 권하는 건 함부로 받아먹지도 마.」",
          links: [ { text: "‹ 무전을 끊고 고갯마루로", goto: "village_gate" } ] },
        { id: "village_hub", location: "미명골 — 마을 한복판", image: "assets/img/village_hub.jpg",
          text: "고샅이 사방으로 갈라지는 마을 한복판. 어느 쪽부터 살펴볼까.\n(오른쪽 '사건 수첩'에서 모은 단서와 추리를 확인할 수 있다.)",
          hub: true, cases: ["village_well", "village_shrine", "village_house", "village_fog", "village_mountain"],
          links: [
            // 파트 6-C: 조사 중 상시 무전 — 관측도에 따라 응답이 망가진다.
            { text: "무전기로 상황실 동료를 부른다", goto: "village_radio_ok",   requires: { awarenessAtMost: 49 } },
            { text: "무전기로 상황실 동료를 부른다", goto: "village_radio_fade", requires: { awarenessAtLeast: 50, awarenessAtMost: 74 } },
            { text: "무전기로 상황실 동료를 부른다", goto: "village_radio_gone", requires: { awarenessAtLeast: 75 } },
            // 파트 6-A: 관측도 75+에서 '여태 잠겨 있던 움막'의 빗장이 풀린다.
            { text: "고샅 끝 — 여태 잠겨 있던 움막의 빗장이, 풀려 있다 ▸", goto: "village_door_source", requires: { awarenessAtLeast: 75 } }
          ] },

        /* ===== 파트 6-C: 거점 무전(관측도별 응답) ===== */
        { id: "village_radio_ok", location: "미명골 — 마을 한복판", image: "assets/img/village_hub.jpg",
          text: "무전기를 입가에 댄다. 「상황실, 들리나.」\n잡음 사이로 동료의 목소리가 가까스로 닿는다. 「…겨우 들려. 조심해. 정해진 시간마다 꼭 교신하고, 위험하면 바로 고갯길로 빠져나와 — 내가 계속 신호 붙잡고 있을게.」",
          links: [ { text: "‹ 무전을 끊고 한복판으로", goto: "village_hub" } ] },
        { id: "village_radio_fade", location: "미명골 — 마을 한복판", image: "assets/img/village_hub.jpg",
          text: "「상황실… 들리나.」\n거센 잡음만 돌아온다. 동료의 목소리가 토막토막 흩어진다. 「…신호가… 자꾸… 누가… 끊고… 있는… 것… 같아…」\n마지막 한마디만 또렷했다. 「…내려가지… 마.」 그리고 무전은 잡음 속으로 가라앉는다.",
          links: [ { text: "‹ 무전을 끊고 한복판으로", goto: "village_hub" } ] },
        { id: "village_radio_gone", location: "미명골 — 마을 한복판", image: "assets/img/village_hub.jpg",
          text: "「상황실. 상황실. 응답하라.」\n아무리 불러도 돌아오는 건 잡음뿐이다 — 산이 신호를 통째로 삼킨 듯하다.\n그때, 잡음 너머에서 여럿이 한꺼번에 숨죽이는 기척이 인다. 그리고 동료의 목소리를 닮은, 그러나 어딘가 어긋난 여러 목소리가 겹쳐 대답한다. 「…들려. 어서, 내려와.」",
          linger: { tag: "mob", turns: 2 },
          links: [ { text: "‹ 무전기를 꺼 버리고 한복판으로", goto: "village_hub" } ] },

        /* ===== 파트 6-A: 숨겨진 장소 — 마을의 거짓과 마주함(약점 조기 공개) ===== */
        { id: "village_door_source", location: "마을 뒤편 — 봉인된 움막", image: "assets/img/shrine.jpg",
          onEnter: [ { type: "flag", flag: "source_met" }, { type: "stat", stat: "이성", delta: -5 }, { type: "awareness", delta: 4 } ],
          linger: { tag: "mob", turns: 2 },
          text: "고샅 끝, 여태 빗장이 걸려 있던 움막의 문이 오늘따라 열려 있다. 떠밀리듯 안으로 들어서자 — 흙바닥 아래로 깊게 파인 구덩이, 그 가장자리에 낯선 신발과 배낭이, 외지인의 것임이 분명한 짐들이 차곡차곡 쌓여 있다.\n벽을 따라 늘어선 위패엔 이름 대신 '제(祭)' 한 글자뿐. 어디선가, 사람의 것이 아닌 듯한 낮은 합창이 흙벽을 타고 번진다. 「…다음은, 너.」\n이제 알겠다 — 이 마을이 무엇을, 어떻게 '치러' 왔는지. 그리고 그 거짓을 무너뜨릴 '증거'가, 바로 이 안에 있다. (사건 수첩 '근원'에 약점이 드러난다.)",
          links: [ { text: "‹ 짐 더미를 등지고, 마을 한복판으로 물러난다", goto: "village_hub" } ] },

        /* ===== 나가기: 안개 낀 고갯길에서 마을 사람들이 길을 막는다(회차별로 점점 노골적).
                순응→마을 복귀 / 도망→ 크리=탈출(미결), 성공=헤매다 복귀, 실패=붙잡혀 클라이맥스 직행. ===== */
        { id: "village_lantern", location: "미명골 — 안개 낀 고갯길", image: "assets/img/village_hub.jpg",
          onEnter: [{ type: "meter", id: "leave_tries", init: 0, delta: 0 }],   // 첫 진입에 0으로 초기화(단계 지문 정상화)
          stageMeter: "leave_tries",
          stages: [
            { atLeast: 2, text: "고갯길은 이제 사람으로 메워져 있다. 안개 속, 등불을 든 마을 전체가 말없이 당신을 향해 서 있다. 돌려 박힌 이정표도, 제자리를 맴돌던 발자국도 — 다 저들의 손이었음을, 이젠 안다.\n맨 앞의 노파가, 웃음기 하나 없이 입을 연다. 「이 손님이, 영 말을 안 들어.」" },
            { atLeast: 1, text: "또 고갯길이다. 이번엔 안개가 한층 짙고, 마을 사람도 더 늘었다. 등불 너머 얼굴들이 반원을 그리며 길을 막아선다. 웃음은 여전한데, 그 눈은 조금도 웃지 않는다.\n「…또 가시게? 우리가 뭐 섭섭하게 한 거라도.」" },
            { atLeast: 0, text: "왔던 고갯길을 되짚어 오른다. 안개가 발목을 휘감을 즈음 — 길 한복판에, 마을 사람 둘이 어느새 나와 서 있다. 등불을 든 채, 사람 좋게 웃으며.\n「아이고 손님, 이 야밤에 어딜 가시려고. 밤안개에 길 잃으면 큰일나.」 비켜 줄 기색이, 영 없다." }
          ],
          rawChoices: [
            { id: "comply", text: "「…알겠습니다.」 순순히 발길을 돌린다.",
              log: "마을 사람들이 흡족하게 길을 터 준다. 「그려, 잘 생각했어. 밤엔 나댕기는 거 아녀.」 등 떠밀리듯 마을로 돌아선다 — 그 손길이, 어쩐지 놓아줄 생각이 없다.",
              effects: [{ type: "meter", id: "leave_tries", delta: 1 }, { type: "stat", stat: "이성", delta: -2 }, { type: "awareness", delta: 3 }],
              goto: "village_hub" },
            { id: "flee", text: "사람들을 밀치고, 안개 속으로 내달린다.",
              check: { stat: "관찰", difficulty: 0,
                crit:    { log: "등불도 붙드는 손길도 모두 뿌리친다. 거짓 이정표를 무시하고, 안개 틈으로 비친 별빛 한 줄기를 길잡이 삼아 내달린다 — 마침내, 마을의 기척이 등 뒤로 영영 멀어진다.", effects: [], goto: "village_finale" },
                success: { log: "사람들 틈을 빠져나가 달린다. 그러나 이정표는 죄다 거짓이고, 발자국은 자꾸 제자리로 감긴다. 한참을 헤맨 끝에 — 도착한 곳은, 또 마을 한복판이다.", effects: [{ type: "meter", id: "leave_tries", delta: 1 }, { type: "stat", stat: "체력", delta: -6 }, { type: "stat", stat: "이성", delta: -4 }, { type: "awareness", delta: 4 }], goto: "village_hub" },
                fail:    { log: "몇 걸음 못 가, 수많은 손이 옷자락을 낚아챈다. 발이 땅에서 들린다. 비명은 안개에 먹히고 — 끌려가는 곳은, 산이다.", effects: [{ type: "flag", flag: "caught_fleeing" }, { type: "fx", kind: "lunge" }, { type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -6 }], goto: "village_confront_intro" } } }
          ] }
      ] },
      truthChoiceText: "▶ 다섯 사건의 진실을 꿰어 — 마을과 마주한다.",
      leaveChoiceText: "조사를 접고 마을을 빠져나가려 한다.",
      // 돌발 이벤트(마을 한정, 1회) — 무전의 경고("권하는 건 받아먹지 마")를 회수하는 음식 대접.
      events: {
        village_meal: {
          id: "village_meal", event: true, location: "미명골 — 돌발",
          text: "조사에 정신이 팔린 사이 — 어느새, 한 노파가 바로 곁에 와 서 있다. 언제부터 거기 있었는지 알 수 없다. 「에구, 객지 사람이 이 밤에. 출출할 텐데 한 술 뜨고 가.」\n어디서 가져왔는지, 소반엔 김이 모락모락 오르는 흰밥과 갓 무친 나물. 노파의 주름진 얼굴은 더없이 인자한데 — 그 눈만은, 당신이 수저를 들기만을 가만히 지켜보고 있다.\n문득, 무전 너머 동료의 말이 떠오른다. 「…마을 사람들이 권하는 건, 함부로 받아먹지 마.」",
          choices: [
            { id: "eat", text: "정을 거절하기 미안해, 한 술 받아먹는다.",
              log: "따뜻한 밥을 한 술 떴다. 삼키는 순간, 어둠 속에서 마을 사람 몇이 소리 없이 모여들어 — 흐뭇하게 당신을 바라본다. 입안에 풀비린 뒷맛이 길게 남고, 정해진 무언가가 시작된 것만 같다.",
              effects: [{ type: "flag", flag: "ate_offering" }, { type: "awareness", delta: 14 }, { type: "stat", stat: "이성", delta: -6 }, { type: "linger", tag: "mob", turns: 2 }],
              goto: "@return" },
            { id: "decline", text: "「마음만 받겠습니다.」 정중히 사양한다.",
              check: { stat: "담력", difficulty: -5,
                crit:    { log: "공손하지만 단호하게 사양한다. 노파의 웃음이 한 꺼풀 가시지만, 끝내 더 권하지는 못하고 소반을 거둔다.", effects: [{ type: "awareness", delta: 3 }], goto: "@return" },
                success: { log: "거듭 사양한 끝에 자리를 뜬다. 등 뒤로, 소반을 물리는 노파의 눈초리가 서늘하다.", effects: [{ type: "awareness", delta: 5 }], goto: "@return" },
                fail:    { log: "어설픈 사양이 외려 결례가 됐다. 노파의 얼굴에서 정이 싹 가시고, 어둠 곳곳에 숨어 있던 시선들이 일제히 당신에게 꽂힌다.", effects: [{ type: "awareness", delta: 10 }, { type: "stat", stat: "이성", delta: -3 }], goto: "@return" } } },
            { id: "pocket", text: "먹는 척하며, 몰래 소매에 덜어 버린다.",
              check: { stat: "관찰", difficulty: -8,
                crit:    { log: "노파가 한눈판 새, 밥을 소매에 쓸어 담고 빈 수저만 입에 문다. 노파는 흡족하게 고개를 끄덕인다 — 감쪽같이 속였다.", effects: [], goto: "@return" },
                success: { log: "수저를 놀리는 척하며 밥을 슬쩍 덜어 낸다. 노파의 눈을 피해, 가까스로 자리를 모면한다.", effects: [{ type: "stat", stat: "이성", delta: -2 }], goto: "@return" },
                fail:    { log: "소매로 밥을 덜다 들켰다. 노파의 인자하던 얼굴이 돌처럼 굳는다. 「…손님이, 입이 짧네.」 사방의 기척이 바싹 다가선다.", effects: [{ type: "awareness", delta: 12 }, { type: "stat", stat: "이성", delta: -4 }], goto: "@return" } } }
          ]
        },
        // 살가운 집착 — 마을 사람이 따뜻하게 말 걸며, 묘하게 못 나가게 붙든다.
        village_stay: {
          id: "village_stay", event: true, location: "미명골 — 돌발",
          text: "조사하던 자리를 막 뜨려는데 — 어느새 그 노파가 길을 막고 서 있다. 처음 보는 양 반갑게 웃지만, 줄곧 당신 뒤를 따라다닌 것만 같다.\n「어딜 그리 바삐 다녀, 객지 양반. …설마, 벌써 갈 생각은 아니지?」 인자한 목소리 끝이, 미세하게 가라앉는다.",
          choices: [
            { id: "reassure", text: "「볼일이 좀 남아서요.」 웃으며 둘러댄다.",
              log: "적당히 둘러대자 노파가 환히 웃는다. 「그럼, 그럼. 천천히 보고 가.」 — 그 '가'라는 말끝이, 묘하게 길게 늘어진다.",
              effects: [{ type: "awareness", delta: 4 }], goto: "@return" },
            { id: "probe", text: "「여기 분들은… 외지 손님이 반가우신가 봐요?」 슬쩍 떠본다.",
              check: { stat: "관찰", difficulty: -5,
                crit:    { log: "노파의 표정이 한순간 굳었다 풀린다. 그 찰나, 처마 밑·돌담 너머로 여럿이 이쪽을 엿보고 있었음을 알아챈다. 마을이 당신을 '지켜보고' 있다. [감이 온다]", effects: [{ type: "awareness", delta: 4 }, { type: "stat", stat: "관찰", delta: 1 }], goto: "@return" },
                success: { log: "「반갑다마다. 한번 든 손님은, 우리가 끝까지 챙기지.」 다정한 말인데, 등골이 서늘하다.", effects: [{ type: "awareness", delta: 6 }], goto: "@return" },
                fail:    { log: "괜한 걸 물었나. 노파의 눈이 가늘어지고, 주위 공기가 한층 끈적해진다.", effects: [{ type: "awareness", delta: 9 }, { type: "stat", stat: "이성", delta: -2 }], goto: "@return" } } },
            { id: "excuse", text: "어색하게 목례하고 서둘러 자리를 뜬다.",
              log: "급히 걸음을 옮긴다. 등 뒤로 노파의 목소리가 따라붙는다. 「…그래, 살펴 다녀. 멀리는 가지 말고.」",
              effects: [{ type: "awareness", delta: 5 }], goto: "@return" }
          ]
        },
        // 안개숲 turn-back 복선 — "밤엔 숲에 들지 마라, 그러니 더 묵다 가라."
        village_warn_fog: {
          id: "village_warn_fog", event: true, location: "미명골 — 돌발",
          text: "발걸음을 옮기는데, 어둠 속에서 한 노인이 불쑥 나타나 앞을 막아선다. 「객지 양반, 밤엔 저 안개숲에 드는 거 아녀. 길 잃어. 멀쩡하던 사람도 자꾸 제자리로 돌아오게 돼 있어.」\n그러고는, 빠진 이를 드러내며 사람 좋게 웃는다. 「그러니께 — 굳이 나갈 생각 말고, 며칠 더 묵다 가. 응?」",
          choices: [
            { id: "heed", text: "「…조심하겠습니다.」 고개를 끄덕인다.",
              log: "노인이 흡족하게 등을 두드린다. 그 손이 닿은 자리가, 오래도록 서늘하다.",
              effects: [{ type: "awareness", delta: 4 }], goto: "@return" },
            { id: "ask_fog", text: "「제자리로 돌아온다니… 그게 무슨 말이죠?」 캐묻는다.",
              check: { stat: "담력", difficulty: -5,
                success: { log: "노인의 웃음이 잠깐 멎는다. 「…그냥, 옛날부터 그래. 외지 사람한텐, 특히.」 말끝을 흐리며, 서둘러 어둠 속으로 사라진다. 무언가, 분명히 숨기고 있다.", effects: [{ type: "awareness", delta: 6 }], goto: "@return" },
                fail:    { log: "노인은 더 답하지 않고, 다만 당신을 빤히 본다. 그 눈빛에, 등 뒤 어둠이 조용히 좁혀 오는 듯하다.", effects: [{ type: "awareness", delta: 9 }, { type: "stat", stat: "이성", delta: -2 }], goto: "@return" } } }
          ]
        },
        // 장소 전용 돌발(at=각 사건 startSpot). 미끼(들여다본다/따라간다)=관측도↑·이성↓ / 버티기=무사·소폭.
        village_ev_well: { id: "village_ev_well", event: true, at: "village_well_side", location: "폐우물 — 돌발",
          text: "마른 우물이라 들었는데 — 저 바닥에서, 첨벙. 분명한 물소리다. 둘레돌 위엔, 방금 짚고 올라온 듯 젖은 손자국 하나가 천천히 마르고 있다.",
          choices: [
            { id: "peer", text: "우물 안을 들여다본다.",
              log: "캄캄한 우물 속을 들여다본 순간, 저 아래에서 흙투성이 흰 손 하나가 천천히 떠오른다 — 당신 쪽으로.",
              effects: [{ type: "awareness", delta: 9 }, { type: "stat", stat: "이성", delta: -6 }], goto: "@return" },
            { id: "back", text: "들여다보지 않고, 우물을 등진다.",
              log: "젖은 손자국을 등지고 물러선다. 등 뒤에서, 무언가 둘레돌을 긁어 오르는 소리가 잠깐 났다 멎는다.",
              effects: [{ type: "stat", stat: "이성", delta: -3 }], goto: "@return" }
          ] },
        village_ev_shrine: { id: "village_ev_shrine", event: true, at: "village_shrine_yard", location: "당집 — 돌발",
          text: "당집 벽에 줄지어 걸린 탈들 — 그 눈구멍이, 당신이 걸음을 옮길 때마다 천천히 따라 돈다. 어디선가, 낮은 북소리가 박자를 맞춘다.",
          choices: [
            { id: "look", text: "탈 하나를, 똑바로 마주 본다.",
              log: "탈과 눈이 마주친 순간, 그 텅 빈 눈구멍 너머에서 — 진짜 눈이 한 번, 깜빡인다. 누군가, 탈 뒤에 있었다.",
              effects: [{ type: "awareness", delta: 9 }, { type: "stat", stat: "이성", delta: -6 }], goto: "@return" },
            { id: "bow", text: "고개를 숙여 예를 표하고, 지난다.",
              log: "마을 법도를 따르듯 고개를 깊이 숙인다. 탈들의 시선이, 잠시 누그러지는 듯하다.",
              effects: [{ type: "stat", stat: "이성", delta: -2 }], goto: "@return" }
          ] },
        village_ev_house: { id: "village_ev_house", event: true, at: "village_house_main", location: "폐가 — 돌발",
          text: "분명 아무도 없는 폐가인데 — 옆방에서, 누군가 이부자리를 펴고 자리에 눕는 소리가 난다. 사락, 사락. 이어 나직한 목소리. 「…먼저 자우, 손님. 아침까지, 푹.」",
          choices: [
            { id: "peek", text: "옆방 문틈으로, 안을 엿본다.",
              log: "문틈으로 본 방엔, 누운 자국만 옴폭 팬 빈 이부자리. 그리고 그 머리맡에 — 당신 몫인 듯, 한 채가 더 가지런히 펴져 있다.",
              effects: [{ type: "awareness", delta: 8 }, { type: "stat", stat: "이성", delta: -6 }], goto: "@return" },
            { id: "leave", text: "못 들은 척, 방을 나선다.",
              log: "숨을 죽이고 마루를 빠져나온다. 등 뒤로 「…어딜 가, 손님」 하는 목소리가 따라붙다, 이내 잦아든다.",
              effects: [{ type: "stat", stat: "이성", delta: -3 }], goto: "@return" }
          ] },
        village_ev_fog: { id: "village_ev_fog", event: true, at: "village_fog_edge", location: "안개숲 — 돌발",
          text: "숲 어귀, 저만치 등불 하나가 둥실 떠올라 — 따라오라는 듯 까딱이며 멀어진다. 그 불빛 너머로, 마을로 돌아가는 지름길이 있을 것만 같다.",
          choices: [
            { id: "follow", text: "등불을 따라간다.",
              log: "불빛을 좇아 몇 걸음. 정신을 차리니, 처음 그 자리다. 등불은 더 멀어졌고 — 숲이, 당신을 한 바퀴 돌려세웠다.",
              effects: [{ type: "awareness", delta: 9 }, { type: "stat", stat: "이성", delta: -5 }, { type: "stat", stat: "체력", delta: -3 }], goto: "@return" },
            { id: "ignore", text: "등불을 등지고, 왔던 길을 짚는다.",
              check: { stat: "관찰", difficulty: -5,
                success: { log: "불빛을 등진 채 표식을 되짚는다. 홀리지 않고, 제자리를 지켜 낸다.", effects: [{ type: "stat", stat: "이성", delta: -2 }], goto: "@return" },
                fail:    { log: "잠깐 한눈판 새 방향을 잃는다. 한참을 헤매다, 가까스로 어귀로 돌아온다.", effects: [{ type: "awareness", delta: 5 }, { type: "stat", stat: "이성", delta: -4 }], goto: "@return" } } }
          ] },
        village_ev_mountain: { id: "village_ev_mountain", event: true, at: "village_mountain_path", location: "뒷산 산길 — 돌발",
          text: "산비탈 위쪽에서, 당신 이름을 부르는 소리. 또렷하다. 게다가 — 꼭, 무전 너머 상황실 동료의 목소리 같다. 「여기야. 이쪽으로 올라와.」",
          choices: [
            { id: "climb", text: "동료인가 싶어, 소리를 따라 오른다.",
              log: "목소리를 좇아 오른다. 부르는 소리는 한 발짝씩 더 위로 물러나고 — 산신당이 가까워질수록, 그 목소리는 점점 사람의 것이 아니게 된다.",
              effects: [{ type: "awareness", delta: 9 }, { type: "stat", stat: "이성", delta: -6 }], goto: "@return" },
            { id: "cover", text: "동료가 이 산에 있을 리 없다 — 귀를 막는다.",
              log: "그 목소리를 떨쳐 낸다. 이를 악물고 부름을 무시하자, 소리가 분에 못 이긴 듯 뚝 끊긴다.",
              effects: [{ type: "stat", stat: "이성", delta: -3 }], goto: "@return" }
          ] }
      },
      confront: {
        introId: "village_confront_intro", mainId: "village_confront", battleId: "village_break",
        location: "미명골 — 산신당", image: "assets/img/shrine.jpg", fx: "chase",
        intro: "마을 사람들이 당신을 붙잡아, 뒷산 산신당으로 끌고 올라왔다. 차디찬 돌 제단 위에 결박된 채 눕혀진 당신을, 횃불과 낮은 주문이 빙 둘러싼다. 탈을 쓴 제관이 무딘 칼을 천천히 들어 올린다.\n공포로 굳은 머릿속 한구석이, 그런데도 또렷하게 묻는다 — 이 마을을 움직이는 건, 대체 무엇인가.",
        typePrompt: "그동안 모은 단서를 떠올린다. 이것은 — 무엇인가.",
        // 조건부 덧붙임: 마을 음식을 먹었거나(ate_offering), 달아나다 붙잡혔다면(caught_fleeing) 대가가 제단 위에서 회수된다.
        introAppendIf: [
          { requires: { flag: ["caught_fleeing"] },
            text: "조사고 뭐고 — 안개 속을 달아나던 당신을, 마을은 그대로 낚아채 산으로 끌어올렸다. 손에 쥔 건 미처 다 꿰지도 못한 단서 몇 조각뿐. 무엇과 마주한 건지조차 모르는 채, 차가운 제단 위다." },
          { requires: { flag: ["ate_offering"] },
            text: "탈을 쓴 제관이, 당신을 내려다보며 나직이 웃는다. 「…우리 밥을 먹은 손님이, 이제 와서 어딜.」 그 말에 둘러선 이들이 고개를 끄덕인다. 당신은 — 이미, 이 마을의 것이었다." }
        ],
        mainText: "결박이 손목을 파고든다. 제관의 주문이 점점 빨라진다. 빠져나갈 길을, 지금 당장 찾아야 한다.",
        stageMeter: "ritual",
        textStages: [
          { atLeast: 45, text: "제관의 칼이 더 높이 치켜올라간다. 주문이 절정으로 치닫고, 둘러싼 횃불이 한 발짝 더 좁혀 온다. 시간이, 거의 없다." },
          { atLeast: 18, text: "귓전을 울리는 주문 소리에 정신이 아득하다. 망설일 여유는 없다 — 무엇이든, 지금 당장." },
          { atLeast: 0,  text: "제단 위, 사방의 횃불, 결박된 손목. 차갑게 식은 머리로 빈틈을 더듬는다. 기회는, 많지 않다." }
        ],
        onEnter: [{ type: "meter", id: "ritual", init: 0, delta: 0 }],
        rawMain: [
          { id: "untie", text: "결박을 비틀어, 매듭을 푼다.",
            check: { stat: "체력", difficulty: -5,
              crit:    { log: "오랜 매듭이 의외로 쉽게 풀린다. 손목이 스르륵 빠져나온다.", effects: [{ type: "flag", flag: "freed" }], goto: "@main" },
              success: { log: "살갗이 쓸리지만, 기어이 한쪽 손을 빼낸다. 이제, 움직일 수 있다.", effects: [{ type: "flag", flag: "freed" }, { type: "stat", stat: "체력", delta: -3 }], goto: "@main" },
              fail:    { log: "발버둥칠수록 결박이 더 깊이 파고든다. 제관의 칼이, 한 뼘 더 가까워진다.", effects: [{ type: "stat", stat: "체력", delta: -6 }, { type: "meter", id: "ritual", delta: 12 }], goto: "@main" } } },
          { id: "record", text: "주머니 속 녹음기를 더듬어, 이 광경과 주문을 몰래 담는다.", once: true,
            log: "손끝으로 녹음 버튼을 누른다. 붉은 불이 켜지고 — 이 밤이, 통째로 기록되기 시작한다.",
            effects: [{ type: "flag", flag: "proof" }], goto: "@main" },
          { id: "burn", text: "곁의 횃불을 낚아채, 산신의 신체와 마른 짚더미에 불을 지른다.", requires: { flag: ["freed"] },
            check: { stat: "담력", difficulty: -8,
              crit:    { log: "불길이 신체를 집어삼킨다. 「신이… 신이 탄다!」 마을 사람들이 비명을 지르며 흩어진다. 그들이 수백 년 떠받든 것이 — 한 줌 재가 된다.", effects: [{ type: "flag", flag: "resolved_burn" }, { type: "fx", kind: "lunge" }], goto: "@finale" },
              success: { log: "짚더미에 불이 옮겨붙어 삽시간에 번진다. 산신당이 화염에 휩싸이고, 아수라장이 된 틈을 타 당신은 몸을 빼낸다.", effects: [{ type: "flag", flag: "resolved_burn" }], goto: "@finale" },
              fail:    { log: "횃불을 빼앗기고, 거센 손들이 다시 당신을 제단에 짓누른다. 불씨가 발치에서 허무하게 꺼진다.", effects: [{ type: "fx", kind: "lunge" }, { type: "stat", stat: "체력", delta: -10 }, { type: "stat", stat: "이성", delta: -6 }, { type: "meter", id: "ritual", delta: 16 }], goto: "@main" } } },
          { id: "smash", text: "제단을 걷어차 엎고, 신체를 굴려 의식을 부순다.", requires: { flag: ["freed"] },
            check: { stat: "체력", difficulty: -6,
              success: { log: "제단이 굉음과 함께 무너진다. 신체가 비탈로 굴러떨어지고, 의식이 깨진다. 술렁이는 틈을 타 당신은 어둠 속으로 몸을 던진다.", effects: [{ type: "flag", flag: "resolved_disrupt" }], goto: "@finale" },
              fail:    { log: "제단은 꿈쩍도 않고, 당신만 돌바닥에 나동그라진다. 여러 손이 다시 어깨를 짓누른다.", effects: [{ type: "stat", stat: "체력", delta: -9 }, { type: "meter", id: "ritual", delta: 13 }], goto: "@main" } } },
          { id: "flee", text: "혼란을 틈타, 안개 낀 비탈길로 달아난다.", requires: { flag: ["freed"] },
            check: { stat: "관찰", difficulty: -5,
              crit:    { log: "안개가 당신을 통째로 삼킨다. 등 뒤의 횃불과 외침이, 거짓말처럼 빠르게 멀어진다.", effects: [{ type: "flag", flag: "resolved_escape" }], goto: "@finale" },
              success: { log: "비탈을 미끄러지듯 달려 안개 속으로 숨어든다. 추격하는 발소리가 이내 길을 잃는다.", effects: [{ type: "flag", flag: "resolved_escape" }, { type: "stat", stat: "체력", delta: -5 }], goto: "@finale" },
              fail:    { log: "안개 속에서 방향을 잃고, 도로 손들에 붙들려 제단으로 끌려온다.", effects: [{ type: "stat", stat: "체력", delta: -8 }, { type: "stat", stat: "이성", delta: -5 }, { type: "meter", id: "ritual", delta: 14 }], goto: "@main" } } },
          { id: "to_battle", text: "결박된 채로라도 — 온몸으로 포위를 들이받는다.", goto: "@battle" }
        ],
        battleText: "더는 잴 때가 아니다. 당신은 온몸으로 포위의 가장 얇은 곳을 들이받는다. 수십 개의 손이 일제히 당신을 붙잡으려 뻗어 온다.",
        battleHp: 40,
        battle: {
          attackText: "사람들 틈으로 몸을 던져, 한 걸음씩 길을 낸다.",
          hit: 11, crit: 18, counter: 12,
          finishText: "마지막 손아귀를 뿌리치고 — 안개 낀 고갯길로 내달린다.",
          finishLog: "옷이 찢기고 살갗이 쓸리지만, 포위가 뚫린다. 죽을힘을 다해, 안개 속으로 사라진다."
        }
      },
      endings: [
        { id: "burn_true", tag: "PYRE", title: "산신을 태운 밤", image: "assets/img/dawn.jpg",
          conditions: { flag: ["resolved_burn"], notFlag: ["core_type_wrong"] },
          text: "이건 산신의 짓이 아니었다. 흉년과 역병이 두려운 사람들이, 대대로 외지인을 산 제물로 바쳐 온 — 사람의 광기였다.\n당신은 그들이 떠받들던 신체를 불살랐다. 신이 타 버린 밤, 마을의 거짓도 함께 재가 된다. 비명과 곡소리를 등지고, 당신은 동트는 고갯길을 넘는다.\n며칠 뒤, 미명골의 일이 세상에 드러난다. 더는 산에 바칠 신도, 묻을 이름도 없다.\n수첩에 한 줄이 남는다. 「미명골 — 신은 없었다. 태워 없앤 건, 사람들의 거짓이었다.」" },
        { id: "burn_flawed", tag: "ASHES", title: "타 버린 신당", image: "assets/img/dawn.jpg",
          conditions: { flag: ["resolved_burn"] },
          text: "당신은 그들이 떠받들던 것을 불살라, 아수라장 속에 빠져나왔다. 그러나 끝내, 이 일의 정체를 잘못 짚었다.\n신당은 재가 됐지만, 사람들은 또 다른 신을 세울 것이다. 마을의 광기는, 그렇게 쉽게 타 없어지지 않는다.\n수첩에 한 줄이 남는다. 「미명골 — 신당은 태웠으나, 뿌리는 남았다.」" },
        { id: "disrupt", tag: "BROKEN RITE", title: "깨진 의식", image: "assets/img/fog.jpg",
          conditions: { flag: ["resolved_disrupt"] },
          text: "당신은 제단을 부수고, 의식을 깨뜨린 채 어둠 속으로 달아났다.\n오늘 밤의 제물은 되지 않았다. 그러나 신체는 다시 세워질 것이고, 마을은 또 다음 외지인을 기다릴 것이다. 적어도 — 당신은, 살아 나왔다.\n수첩에 한 줄이 남는다. 「미명골 — 의식을 깼다. 그러나 끝낸 것은 아니다.」" },
        { id: "escape_proof", tag: "WITNESS", title: "안개를 넘어 온 증언", image: "assets/img/dawn.jpg",
          conditions: { flag: ["resolved_escape", "proof"] },
          text: "당신은 안개 속으로 몸을 숨겨, 가까스로 산을 내려왔다. 그리고 주머니 속 녹음기에는 — 그 밤의 주문과 비명이, 통째로 담겨 있었다.\n증언은 세상에 닿는다. 미명골의 오랜 거짓이, 마침내 빛 아래로 끌려 나온다.\n수첩에 한 줄이 남는다. 「미명골 — 살아 나왔고, 기록을 남겼다.」" },
        { id: "escape", tag: "ESCAPED", title: "가까스로, 고갯길", image: "assets/img/fog.jpg",
          conditions: { flag: ["resolved_escape"] },
          text: "당신은 안개 속으로 몸을 숨겨, 죽을힘을 다해 산을 내려왔다.\n목숨은 건졌다. 그러나 손에 쥔 증거는 없고, 미명골은 여전히 안개 속에서 다음 외지인을 기다릴 것이다.\n수첩에 한 줄이 남는다. 「미명골 — 살아 나왔다. 그뿐이다.」" },
        { id: "force", tag: "BROKE THROUGH", title: "몸으로 뚫은 포위", image: "assets/img/fog.jpg",
          conditions: { flag: ["resolved_force"] },
          text: "증거도 계략도 없었다. 당신은 그저 온몸으로 포위를 들이받아, 죽을힘을 다해 안개 낀 고갯길을 넘었다.\n살아 나온 것만으로 다행이다. 미명골은 등 뒤에서, 아무 일 없었다는 듯 안개에 잠긴다.\n수첩에 한 줄이 남는다. 「미명골 — 뚫고 나왔다. 그뿐이다.」" },
        { id: "bad", tag: "BAD END", title: "미명골의 새 제물",
          conditions: { statZero: ["체력", "이성"] },
          text: "무너진 정신과 바닥난 몸은 더는 당신을 지탱하지 못한다. 제단 위에서 당신의 저항이 잦아들자, 둘러싼 이들이 다시 주문을 읊기 시작한다.\n다음 해, 미명골에는 흉년도 역병도 들지 않았다. 다만 외지에서 온 조사관 하나가, 끝내 산을 내려오지 못했을 뿐." },
        { id: "open", tag: "CASE OPEN", title: "안개에 삼켜진 진실",
          conditions: {},
          text: "당신은 끝내 마주하기를 포기하고, 몇 조각의 단서만 안은 채 가까스로 마을을 빠져나온다.\n등 뒤로 멀어지는 마을을 돌아보지만, 안개가 이미 그 자리를 지우고 있다 — 처음부터 그런 마을은 없었다는 듯이.\n수첩에 한 줄이 남는다. 「미명골 연쇄 실종 — 일부 미결.」" }
      ]
    }
  };

  function build(epKey) {
    const def = EPISODES[epKey];
    const present = def.order.filter(function (id) { return ALL[id] && ALL[id].meta && ALL[id].meta.episode === epKey; });

    const scenes = {};
    const cases = {};

    present.forEach(function (id) {
      const c = ALL[id];
      // 사건의 모든 조사 지점(spots)을 라이브 씬으로 합침 (+ 거점 이미지 stamp)
      Object.keys(c.spots).forEach(function (sid) {
        const sc = c.spots[sid];
        sc.image = sc.image || CASE_IMAGES[id];   // 스팟 자체 지정이 우선, 기본은 거점 이미지
        scenes[sid] = sc;
      });
      // 사건 수첩/추리용 레지스트리
      cases[id] = { id: id, name: c.meta.name, location: c.meta.location, difficulty: c.meta.difficulty, rumor: c.meta.rumor || "", persons: c.meta.persons || [], clues: c.clues, deduction: c.deduction };
    });

    const total = present.length;

    // 사건 진입 선택지(난이도 배지 포함) 생성
    function caseChoice(id) {
      const c = ALL[id];
      var dcls = c.meta.difficulty === "상" ? "high" : c.meta.difficulty === "중" ? "mid" : "low";
      return { id: "go_" + id, text: "「" + c.meta.name + "」 조사", badge: "난이도 " + c.meta.difficulty, badgeClass: dcls, goto: c.meta.startSpot };
    }

    // 이동(맵) 씬 생성 — links(이동) → cases(사건 진입) → back(되돌아가기) → hub면 추리/떠나기
    def.nav.scenes.forEach(function (n) {
      const choices = [];
      (n.links || []).forEach(function (lk) {
        // 관측도 게이팅(requires)·히든·배지를 데이터에서 그대로 통과시킨다(파트 6: 장소 개폐·무전 스왑).
        const ch = { id: "go_" + lk.goto, text: lk.text, goto: lk.goto };
        if (lk.requires) ch.requires = lk.requires;
        if (lk.hidden) ch.hidden = lk.hidden;
        if (lk.badge) { ch.badge = lk.badge; ch.badgeClass = lk.badgeClass; }
        choices.push(ch);
      });
      (n.cases || []).forEach(function (cid) { if (present.indexOf(cid) !== -1) choices.push(caseChoice(cid)); });
      if (n.back) choices.push({ id: "back_" + n.id, text: n.back.text, goto: n.back.goto });
      if (n.hub) {
        const truthGoto = def.confront ? def.confront.introId : def.finaleId;
        choices.push({ id: "reveal_truth", text: def.truthChoiceText, requires: { casesAtLeast: total }, goto: truthGoto });
        // 퇴로(그냥 떠난다): 평시엔 엔딩으로, 관측도 75+면 잠긴 출구 씬으로(파트 6-B).
        if (def.leaveSealedAlways && def.exitSealedId) {
          // 마을: 외지인은 그냥 못 나간다 — 언제 시도하든 안개숲 등불 행렬에 막혀 되돌아온다.
          choices.push({ id: "leave_sealed", text: def.leaveChoiceText, goto: def.exitSealedId });
        } else if (def.exitSealedId) {
          choices.push({ id: "leave_episode", text: def.leaveChoiceText, requires: { awarenessAtMost: 74 }, goto: def.finaleId });
          choices.push({ id: "leave_sealed", text: def.leaveChoiceText, requires: { awarenessAtLeast: 75 }, goto: def.exitSealedId });
        } else {
          choices.push({ id: "leave_episode", text: def.leaveChoiceText, goto: def.finaleId });
        }
      }
      scenes[n.id] = { id: n.id, location: n.location, image: n.image, text: n.text, noEvent: true, choices: n.rawChoices || choices };
      // 파트 6: 특수 nav 씬(숨겨진 장소 등)이 진입 효과·연출·지문 변주를 가질 수 있게 통과시킨다.
      if (n.onEnter) scenes[n.id].onEnter = n.onEnter;
      if (n.fx) scenes[n.id].fx = n.fx;
      if (n.textVariants) scenes[n.id].textVariants = n.textVariants;
      if (n.linger) scenes[n.id].linger = n.linger;
      if (n.stages) scenes[n.id].stages = n.stages;          // 단계별 지문(숨은 미터 기준)
      if (n.stageMeter) scenes[n.id].stageMeter = n.stageMeter;
    });

    // 최종 대면 씬 생성 — 유형 추리(intro) → 증거로 '의지' 약화·해결(main) → 정면 전투(battle)
    const core = (def.meta && def.meta.core) || {};
    const cf = def.confront;
    if (cf) {
      // intro: 정체(유형) 추리
      const typeChoices = CORE_TYPES.map(function (t) {
        const correct = t.key === core.type;
        return {
          id: "type_" + t.key, text: t.line,
          log: correct
            ? "…그래. 모든 단서가, 그 한 가지를 가리키고 있었다. 확신이 손끝까지 차오른다."
            : "입 밖에 내는 순간, 어딘가 어긋났음을 직감한다. 그 찰나의 망설임이, 빈틈이 된다.",
          effects: correct ? [] : [{ type: "flag", flag: "core_type_wrong" }],
          goto: cf.mainId
        };
      });
      scenes[cf.introId] = {
        id: cf.introId, location: cf.location || "— 대면", image: cf.image, fx: cf.fx,
        text: cf.intro + "\n\n" + cf.typePrompt, noEvent: true, choices: typeChoices,
        appendIf: cf.introAppendIf   // 조건부 덧붙임(예: 마을 음식을 먹은 대가 회수)
      };
      // @finale / @battle 토큰을 실제 씬 id로 치환(rawMain·extraScenes에서 사용)
      function fixGotos(c) {
        if (c.goto === "@finale") c.goto = def.finaleId;
        else if (c.goto === "@battle") c.goto = cf.battleId;
        else if (c.goto === "@main") c.goto = cf.mainId;
        if (c.check) ["crit", "success", "fail"].forEach(function (k) {
          const br = c.check[k];
          if (!br) return;
          if (br.goto === "@finale") br.goto = def.finaleId;
          else if (br.goto === "@battle") br.goto = cf.battleId;
          else if (br.goto === "@main") br.goto = cf.mainId;
        });
        return c;
      }
      // main: rawMain(직접 작성한 행동 선택지)이 있으면 그것을, 없으면 증거/해결 자동 생성
      let mainChoices;
      if (cf.rawMain) {
        mainChoices = cf.rawMain.map(fixGotos);
      } else {
        mainChoices = [];
        (cf.evidence || []).forEach(function (e) {
          mainChoices.push({ id: "ev_" + e.id, text: e.text, requires: e.requires, once: true, log: e.log,
            effects: [{ type: "meter", id: "resolve", delta: -(e.dmg || 10) }], goto: cf.mainId });
        });
        (cf.resolutions || []).forEach(function (r) {
          const req = Object.assign({}, r.requires || {});
          req.meterAtMost = Object.assign({ resolve: (r.requireResolveAtMost != null ? r.requireResolveAtMost : 0) }, (r.requires && r.requires.meterAtMost) || {});
          mainChoices.push({ id: "res_" + r.id, text: r.text, requires: req, log: r.log,
            effects: [{ type: "flag", flag: r.flag }], goto: def.finaleId });
        });
        if (cf.battleId) mainChoices.push({ id: "to_battle", text: cf.battleChoiceText || "더는 못 버틴다 — 정면으로 맞선다.", goto: cf.battleId });
      }
      scenes[cf.mainId] = {
        id: cf.mainId, location: cf.location || "— 대면", image: cf.image, fx: cf.fx, noEvent: true,
        text: cf.mainText, stages: cf.textStages, stageMeter: cf.stageMeter || "resolve",
        onEnter: cf.onEnter || [{ type: "meter", id: "resolve", init: (cf.resolveStart || 100), delta: 0 }],
        choices: mainChoices
      };
      // 중간 단계 씬 병합(rawMain에서 분기 진입)
      if (cf.extraScenes) Object.keys(cf.extraScenes).forEach(function (id) {
        const ex = cf.extraScenes[id];
        (ex.choices || []).forEach(fixGotos);
        scenes[id] = ex;
      });
      // battle: 정면 전투(주체 HP·반격) — 거칠고 위험한 길
      if (cf.battleId) {
        const b = cf.battle || {};
        const bc = [];
        bc.push({ id: "atk", text: b.attackText || "이를 악물고 버틴다.", check: { stat: "담력", difficulty: -5,
          crit:    { log: b.critLog || "급소를 파고든다! 그것이 크게 휘청인다.", effects: [{ type: "meter", id: "foe_hp", delta: -(b.crit || 20) }], goto: cf.battleId },
          success: { log: b.hitLog || "타격이 들어간다. 그것이 비틀거린다.", effects: [{ type: "meter", id: "foe_hp", delta: -(b.hit || 12) }, { type: "stat", stat: "체력", delta: -4 }], goto: cf.battleId },
          fail:    { log: b.missLog || "헛디딘 사이, 거센 반격이 날아든다.", effects: [{ type: "stat", stat: "체력", delta: -(b.counter || 10) }, { type: "stat", stat: "이성", delta: -5 }, { type: "fx", kind: "lunge" }], goto: cf.battleId } } });
        (b.items || []).forEach(function (it) {
          bc.push({ id: "bi_" + it.item, text: it.text, requires: { item: [it.item] }, log: it.log,
            effects: [{ type: "meter", id: "foe_hp", delta: -(it.dmg || 20) }, { type: "stat", stat: "체력", delta: -(it.cost || 2) }], goto: cf.battleId });
        });
        bc.push({ id: "finish", text: b.finishText || "쓰러진 그것을, 끝낸다.", requires: { meterAtMost: { foe_hp: 0 } }, log: b.finishLog || "",
          effects: [{ type: "flag", flag: "resolved_force" }], goto: def.finaleId });
        bc.push({ id: "flee_battle", text: "가망이 없다 — 등을 돌려 달아난다.", log: "등 뒤로 그것을 두고, 어둠 속을 무작정 달린다.",
          effects: [{ type: "flag", flag: "fled" }], goto: def.finaleId });
        scenes[cf.battleId] = {
          id: cf.battleId, location: cf.location || "— 대면", image: cf.image, fx: "chase", noEvent: true,
          text: cf.battleText, onEnter: [{ type: "meter", id: "foe_hp", init: (cf.battleHp || 50), delta: 0 }], choices: bc
        };
      }
    }

    // 종결 — 여운 비트(읽는 씬) → 엔딩 판정 씬, 2박자.
    // 클라이맥스 해결/탈출 직후 엔딩 카드가 곧장 튀어나오지 않게, 결말별 '새벽 후일담' 한 박자를 끼운다.
    var resolveSceneId = def.finaleId + "_resolve";
    var finaleLoc = epKey === "school" ? "폐교 — 동트기 직전" : "미명골 — 동트기 직전";
    // 결말 플래그별 후일담(서로 배타). proof 등 세부는 엔딩 카드가 구분하므로 1차 결말 수준으로만 분기.
    var denouement = epKey === "school" ? [
      { requires: { flag: ["resolved_save"] },
        text: "되찾은 이름을 품은 그 애가 빛 속으로 천천히 스며들고 나자, 복도엔 20년간 잊고 있던 고요가 내려앉는다. 당신은 텅 빈 교실들을 지나, 정문 쪽으로 발을 옮긴다." },
      { requires: { flag: ["resolved_seal"] },
        text: "봉인한 자리에서, 미처 잦아들지 못한 낮은 울음이 새어 나온다. 차마 뒤돌아보지 못한 채 — 당신은 잠긴 복도를 등지고 걸음을 재촉한다." },
      { requires: { flag: ["resolved_force"] },
        text: "흩어진 빛 가루가 발치에 천천히 가라앉는다. 끝내긴 했으나, 무엇을 끝낸 것인지 — 무거운 걸음으로 어둑한 복도를 빠져나온다." },
      { requires: { notFlag: ["resolved_save", "resolved_seal", "resolved_force"] },
        text: "끝내 마주하지 못한 무언가를 등 뒤에 둔 채, 당신은 어둑한 복도를 더듬어 빠져나온다." }
    ] : [
      { requires: { flag: ["resolved_burn"] },
        text: "등 뒤에서 산신당이 불길에 무너진다. 비명과 곡소리를 등지고, 당신은 안개가 걷히기 시작한 고갯길을 한 발 한 발 내려간다." },
      { requires: { flag: ["resolved_disrupt"] },
        text: "부서진 제단을 뒤로한 채 안개 속을 달린다. 추격하던 발소리가 차츰 멀어지고, 동트는 비탈 끝에 마을 밖으로 난 길이 희미하게 드러난다." },
      { requires: { flag: ["resolved_escape"] },
        text: "안개가 마을을 통째로 지운다. 죽을힘을 다해 내려온 비탈 아래에서, 차가운 새벽 공기가 처음으로 폐부에 닿는다." },
      { requires: { flag: ["resolved_force"] },
        text: "찢긴 옷자락 사이로 새벽바람이 스민다. 포위를 몸으로 뚫고 나온 고갯길 위에서, 당신은 비로소 가쁜 숨을 고른다." },
      { requires: { notFlag: ["resolved_burn", "resolved_disrupt", "resolved_escape", "resolved_force"] },
        text: "끝내 마주하기를 단념한 채, 몇 조각 단서만 안고 안개 속을 빠져나온다. 등 뒤로 마을이, 처음부터 없었다는 듯 지워진다." }
    ];
    scenes[def.finaleId] = {
      id: def.finaleId,
      location: finaleLoc,
      image: def.finaleImage,
      text: "긴 밤이 지나고, 창백한 새벽빛이 스며든다.",
      appendIf: denouement,
      noEvent: true,
      choices: [{ id: "to_ending", text: "— 새벽을 향해, 걸음을 옮긴다", goto: resolveSceneId }]
    };
    // 엔딩 판정 씬 — 여운 비트의 '계속' 다음에 카드를 띄운다.
    scenes[resolveSceneId] = {
      id: resolveSceneId,
      location: finaleLoc,
      image: def.finaleImage,
      resolveEnding: true, noEvent: true, choices: []
    };

    // 엔딩 — 최종 대면 결과 플래그로 분기(위에서부터 첫 일치 채택). 각 def.endings 에 conditions 정의.
    const endings = (def.endings || []).map(function (e) { return Object.assign({}, e); });

    return {
      meta: def.meta,
      scenes: scenes,
      events: def.events || {},   // 조사형은 기본적으로 무작위 돌발 없음(추격은 시나리오). 단, 에피소드가 events를 명시하면 사용.
      cases: cases,
      endings: endings
    };
  }

  GD._schoolInv = build("school");
  GD._villageInv = build("village");
})();
