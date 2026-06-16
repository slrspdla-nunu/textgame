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

  // 에피소드별 거점/종결/엔딩/메타 정의
  const EPISODES = {
    school: {
      order: SCHOOL_ORDER,
      hubId: "school_hub",
      finaleId: "school_finale",
      hubImage: "assets/img/school_hub.jpg",
      finaleImage: "assets/img/dawn.jpg",
      hubLocation: "폐교 본관 중앙 복도",
      hubText: "괴담 조사관인 당신은 10년 전 폐교된 학교에 들어섰다. 이곳엔 일곱 가지 괴담이 떠돈다.\n특별실을 하나하나 조사해 단서를 모으고, 모은 단서를 조합해 각 괴담의 진실을 추리하라. (오른쪽 '사건 수첩'에서 단서와 추리를 확인할 수 있다.)\n일곱 사건의 진실을 모두 밝히면 — 이 학교가 30년간 감춰 온 비밀이 드러난다.",
      meta: {
        id: "school", order: 1, mode: "investigation",
        title: "괴담 조사관 — 폐교의 일곱 괴담",
        subtitle: "조사 · 단서 · 추리 (EP.1)",
        intro: "당신은 괴담 조사관. 10년 전 폐교된 학교의 일곱 괴담을 조사한다.\n현장을 조사해 단서를 모으고, 추격을 견디고, 단서를 조합해 각 사건의 진실을 규명하라.\n일곱 진실이 모이면, 학교가 감춘 비밀이 드러난다.",
        prologue: "당신은 괴담 조사관이다.\n사람들이 쉬쉬하며 옮기는 이야기 — 누군가는 헛소문이라 비웃고, 누군가는 밤마다 떠올리며 잠들지 못하는 그런 이야기들. 그 진위를 가려내는 것이 당신의 일이다.\n열흘 전, 발신인 없는 낡은 봉투가 사무실에 도착했다. 안에는 빛바랜 졸업 사진 한 장과 짧은 메모뿐이었다. 「이 학교에서 사라진 아이들을 찾아 주세요.」\n사진 속 학교는 10년 전 문을 닫았다. 그리고 그 폐교에는, 일곱 가지 괴담이 떠돈다.\n오늘 밤 당신은 손전등 하나를 쥐고 녹슨 교문을 넘는다. 특별실을 하나하나 조사해 단서를 모으고, 어둠 속에서 마주칠 무언가를 견디며, 흩어진 단서를 맞춰 각 괴담의 진실을 밝혀야 한다.\n일곱 진실이 모두 모이는 순간 — 이 학교가 30년 동안 감춰 온 비밀이, 마침내 모습을 드러낼 것이다.",
        startScene: "school_gate", hubScene: "school_hub",
        startItems: ["flashlight", "recorder", "radio", "notebook", "salt", "charm"],
        taleGoal: 0, events: { minPerGame: 0, maxPerGame: 0 },
        core: {
          mystery: "흩어진 일곱 괴담은, 정말 제각각의 사건일까?",
          type: "원혼형",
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
          text: "무전기 버튼을 누른다. 「…상황실, 들리나. 본관 진입 직전이다.」\n잠시 잡음이 일더니, 동료의 목소리가 끊겼다 이어진다. 「잘 들려. ……그 학교, 30년 전 기록이 통째로 비어 있어. 졸업 앨범도, 출석부도. 누가 일부러 도려낸 것처럼.」\n「무슨 일 생기면 바로 빠져나와. 무리하지 말고.」 짧은 침묵 끝에 동료가 덧붙인다. 「…그리고. 안에서 누가 말을 걸어도, 함부로 대답하지 마.」",
          links: [ { text: "‹ 무전을 끊고 정문으로", goto: "school_gate" } ] },
        { id: "school_hub", location: "본관 중앙 계단실", image: "assets/img/mirror.jpg",
          text: "중앙 계단실. 위아래로 층계가 어둠 속으로 뻗어 있다. 어느 층부터 살펴볼까.\n(오른쪽 '사건 수첩'에서 모은 단서와 추리를 확인할 수 있다.)",
          hub: true, links: [
            { text: "1층 복도 — 방송실 쪽으로", goto: "school_floor1" },
            { text: "2층 복도 — 거울 복도 쪽으로", goto: "school_floor2" },
            { text: "3층 복도 — 음악실·화장실·과학실 쪽으로", goto: "school_floor3" },
            { text: "4층 복도 — 도서관 쪽으로", goto: "school_floor4" },
            { text: "꼭대기 — 옥상으로 오르는 계단", goto: "school_floorR" }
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
          cases: ["school_rooftop"], back: { text: "‹ 중앙 계단실로 돌아간다", goto: "school_hub" } }
      ] },
      truthChoiceText: "▶ 일곱 사건의 진실을 꿰어 — 학교의 비밀을 마주한다.",
      leaveChoiceText: "조사를 중단하고 학교를 떠난다.",
      truthEnding: {
        id: "truth", tag: "TRUTH REVEALED", title: "폐교의 일곱 괴담 — 진실",
        text: "일곱 사건의 진실을 모두 맞춘 순간, 흩어져 있던 이야기들이 하나로 꿰어진다.\n음악실의 그 애도, 셋째 칸의 그 애도, 옥상과 도서관과 과학실의 아이들도 — 모두 30년 전 같은 해에 이 학교에서 '사라진' 학생들이었다.\n그해 겨울, 한 학급이 통째로 변을 당했고, 학교와 마을 유지들은 그것을 '집단 자퇴'로 꾸며 묻어 버렸다. 출석부에서 이름이 지워지고 졸업 사진에서 얼굴이 긁혀 나간 건, 그래서였다.\n당신은 일곱 아이의 이름을 수첩에 또박또박 적는다. 아무도 기억해 주지 않던 이름들. 그제야 학교가, 30년 만에 처음으로 조용해진다.\n조사관의 수첩에 마지막 한 줄이 남는다. 「폐교의 일곱 괴담 — 모두, 잊혀선 안 될 아이들이었다.」"
      },
      badEnding: {
        id: "bad", tag: "BAD END", title: "기록되지 못한 조사관",
        text: "무너진 정신과 바닥난 몸은 더는 당신을 지탱하지 못한다. 폐교 어느 복도에, 당신은 천천히 주저앉는다.\n수업종이 울리고, 어둠 속 수많은 손이 다정하게 당신을 일으켜 빈 자리로 데려간다.\n다음 날, 출석부에 새 이름이 하나 늘어 있다. 그러나 아무도 그 얼굴을 기억하지 못한다 — 진실을 밝히러 들어왔다가, 끝내 나오지 못한 조사관."
      },
      partialEnding: {
        id: "partial", tag: "CASE OPEN", title: "미결로 남은 폐교",
        text: "당신은 몇 조각의 단서만 안고 학교를 빠져나온다. 끝내 모든 사건이 하나로 맞물리지는 않았다.\n폐교의 괴담들은 오늘도 저마다의 진실을 품은 채, 들어 줄 누군가를 기다릴 것이다.\n조사관의 수첩에 한 줄이 남는다. 「폐교의 일곱 괴담 — 일부 미결.」"
      }
    },

    village: {
      order: VILLAGE_ORDER,
      hubId: "village_hub",
      finaleId: "village_finale",
      hubImage: "assets/img/village_hub.jpg",
      finaleImage: "assets/img/dawn.jpg",
      hubLocation: "미명골 — 마을 어귀",
      hubText: "지도에도 없는 산골 마을 '미명골'. 외지인을 보는 마을 사람들의 눈빛이 묘하게 끈적하다. 최근 이 마을을 찾은 외지인들이 잇따라 실종됐다는 제보를 쫓아, 조사관인 당신이 들어섰다.\n폐우물, 당집, 폐가, 안개숲, 그리고 뒷산 산신당 — 현장을 조사해 단서를 모으고, 추리로 실종의 진실을 밝혀라. (오른쪽 '사건 수첩'에서 확인)\n다섯 사건의 진실이 모이면, 마을이 감춘 것이 드러난다.",
      meta: {
        id: "village", order: 2, mode: "investigation",
        title: "괴담 조사관 — 미명골",
        subtitle: "외지인을 삼키는 마을 (EP.2)",
        intro: "당신은 괴담 조사관. 외지인을 배척하는 고립된 산골 마을 '미명골'의 연쇄 실종 사건을 조사한다.\n현장을 조사해 단서를 모으고, 추격을 견디고, 단서를 조합해 진실을 규명하라.\n그러나 이 마을이 외지인을 어떻게 다루는지를 알게 됐을 때 — 이미 당신도 외지인이다.",
        prologue: "당신은 괴담 조사관이다.\n이번 의뢰는 한 가족에게서 왔다. 산 너머 마을로 떠난 아들이 어느 날부터 연락이 끊겼다고 했다. 경찰은 '다 큰 어른의 잠적'이라며 손을 놓았지만, 가족은 그럴 리 없다며 당신을 찾아왔다.\n조금만 들춰 보아도 이상했다. 사라진 건 그 아들만이 아니었다. 지난 몇 해 동안, 그 마을을 찾은 외지인 여럿이 똑같이 자취를 감췄다. 지도에도 잘 나오지 않는 산골 마을 — '미명골'.\n오늘, 당신은 안개 낀 고갯길을 넘어 마을 어귀에 들어선다. 외지인을 보는 마을 사람들의 눈빛이, 묘하게 끈적하다.\n폐우물, 당집, 폐가, 안개숲, 그리고 뒷산의 산신당 — 현장을 조사해 단서를 모으고, 다섯 사건의 진실을 맞춰 실종의 정체를 밝혀라.\n그러나 이 마을이 외지인을 어떻게 '다루어' 왔는지 알게 됐을 때 — 이미 당신도, 외지인이다.",
        startScene: "village_gate", hubScene: "village_hub",
        startItems: ["flashlight", "recorder", "radio", "notebook", "salt", "charm"],
        taleGoal: 0, events: { minPerGame: 0, maxPerGame: 0 },
        core: {
          mystery: "외지인들의 실종은, 정말 제각각의 사고일까?",
          type: "집단광기형",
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
            { text: "마을 한복판으로 내려간다 ▸", goto: "village_hub" }
          ] },
        { id: "village_gate_gear", location: "미명골 — 고갯마루", image: "assets/img/village_hub.jpg",
          text: "배낭을 열어 장비를 점검한다.\n손전등과 예비 건전지, 녹음기, 굵은 소금과 부적, 수첩. 도시에서라면 우스워 보일 것들이지만, 이런 곳에서는 손전등보다 부적에 손이 먼저 간다.\n무전기의 안테나를 길게 뽑는다. 산에 둘러싸인 분지라 신호가 약하다 — 한 칸, 겨우 잡힌다.",
          links: [ { text: "‹ 장비를 갈무리하고 고갯마루로", goto: "village_gate" } ] },
        { id: "village_gate_radio", location: "미명골 — 고갯마루", image: "assets/img/village_hub.jpg",
          text: "무전기를 입가에 댄다. 「상황실, 들리나. 미명골 초입이다.」\n거센 잡음 사이로, 동료의 목소리가 가까스로 새어 나온다. 「…겨우… 들려. 그 마을, 최근 몇 해간 실종 신고가 잇따랐어. 전부 외지인. 한 명도… 돌아오지 못했어.」\n「신호 약하니까, 정해진 시간마다 교신해. 끊기면…」 그 말끝이 잡음에 삼켜진다. 「…그리고, 마을 사람들이 권하는 건 함부로 받아먹지도 마.」",
          links: [ { text: "‹ 무전을 끊고 고갯마루로", goto: "village_gate" } ] },
        { id: "village_hub", location: "미명골 — 마을 한복판", image: "assets/img/village_hub.jpg",
          text: "고샅이 사방으로 갈라지는 마을 한복판. 어느 쪽부터 살펴볼까.\n(오른쪽 '사건 수첩'에서 모은 단서와 추리를 확인할 수 있다.)",
          hub: true, cases: ["village_well", "village_shrine", "village_house", "village_fog", "village_mountain"] }
      ] },
      truthChoiceText: "▶ 다섯 사건의 진실을 꿰어 — 마을의 비밀을 마주한다.",
      leaveChoiceText: "조사를 접고 마을을 빠져나가려 한다.",
      truthEnding: {
        id: "truth", tag: "TRUTH REVEALED", title: "미명골 — 실종의 진실",
        text: "다섯 사건의 진실이 하나로 모이자, 미명골의 민낯이 드러난다.\n폐우물도, 당집도, 산신당도, 폐가도, 안개숲도 — 모두 같은 한 가지를 가리키고 있었다. 이 마을은 산 위 검은 산신에게 외지인을 산 제물로 바쳐, 대대로 흉년과 역병을 면해 온 것이다.\n실종된 외지인들은 도망친 게 아니라, 한 사람도 빠짐없이 이 마을의 제물이 되었다.\n그리고 당신은 그제야 깨닫는다. 마을 사람들이 처음부터 당신을 그토록 '반갑게' 맞아들인 까닭을. 다음 제물은 — 외지에서 온, 바로 당신이다.\n수첩을 미처 덮기도 전에, 등 뒤에서 마을 사람들의 발소리가 안개를 가르며 천천히 다가온다."
      },
      badEnding: {
        id: "bad", tag: "BAD END", title: "미명골의 새 제물",
        text: "무너진 정신과 바닥난 몸은 더는 당신을 지탱하지 못한다. 안개 낀 고샅 한복판에, 당신은 무릎을 꿇는다.\n얼굴 없는 마을 사람들이 다정하게 당신을 일으켜, 뒷산 산신당으로 이끈다. 환영하듯이.\n다음 해, 미명골에는 흉년도 역병도 들지 않았다. 다만 외지에서 온 조사관 하나가, 끝내 마을을 나가지 못했을 뿐."
      },
      partialEnding: {
        id: "partial", tag: "CASE OPEN", title: "안개에 삼켜진 진실",
        text: "당신은 몇 조각의 단서만 안고 가까스로 고갯길을 빠져나온다. 끝내 사건의 전모는 맞물리지 않았다.\n등 뒤로 멀어지는 마을을 돌아보지만, 안개가 이미 그 자리를 지우고 있다 — 처음부터 그런 마을은 없었다는 듯이.\n조사관의 수첩에 한 줄이 남는다. 「미명골 연쇄 실종 — 일부 미결.」"
      }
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
      cases[id] = { id: id, name: c.meta.name, location: c.meta.location, difficulty: c.meta.difficulty, persons: c.meta.persons || [], clues: c.clues, deduction: c.deduction };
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
      (n.links || []).forEach(function (lk) { choices.push({ id: "go_" + lk.goto, text: lk.text, goto: lk.goto }); });
      (n.cases || []).forEach(function (cid) { if (present.indexOf(cid) !== -1) choices.push(caseChoice(cid)); });
      if (n.back) choices.push({ id: "back_" + n.id, text: n.back.text, goto: n.back.goto });
      if (n.hub) {
        choices.push({ id: "reveal_truth", text: def.truthChoiceText, requires: { casesAtLeast: total }, goto: def.finaleId });
        choices.push({ id: "leave_episode", text: def.leaveChoiceText, goto: def.finaleId });
      }
      scenes[n.id] = { id: n.id, location: n.location, image: n.image, text: n.text, noEvent: true, choices: choices };
    });

    // 종결 씬(엔딩 판정)
    scenes[def.finaleId] = {
      id: def.finaleId,
      location: epKey === "school" ? "폐교 — 동트기 직전" : "미명골 — 동트기 직전",
      image: def.finaleImage,
      text: "긴 밤이 지나고, 창백한 새벽빛이 스며든다.",
      resolveEnding: true, noEvent: true, choices: []
    };

    // 엔딩(위에서부터 평가): 진실(모두 해결) → 사망 → 미결
    const truthEnd = Object.assign({ conditions: { casesAtLeast: total } }, def.truthEnding);
    const badEnd = Object.assign({ conditions: { statZero: ["체력", "이성"] } }, def.badEnding);
    const partialEnd = Object.assign({ conditions: {} }, def.partialEnding);

    return {
      meta: def.meta,
      scenes: scenes,
      events: {},          // 조사형: 무작위 돌발 없음(추격은 시나리오로 처리)
      cases: cases,
      endings: [truthEnd, badEnd, partialEnd]
    };
  }

  GD._schoolInv = build("school");
  GD._villageInv = build("village");
})();
