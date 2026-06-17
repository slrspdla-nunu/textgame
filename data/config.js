/* =========================================================
   config.js — 게임 전역 설정
   데이터는 window.GameData 네임스페이스에 등록한다.
   ========================================================= */
window.GameData = window.GameData || {};

window.GameData.config = {
  // ※ 에피소드 활성화 시 episodes.js 가 아래 title/subtitle/startScene 을 에피소드 meta 로 덮어쓴다.
  //   (실제 화면엔 에피소드 meta 가 표시됨. 아래는 에피소드 로드 전 기본값.)
  title: "문 너머의 기억 — 괴담 조사관",
  subtitle: "조사 · 단서 · 추리",
  startScene: "school_gate",
  taleGoal: 7,

  // 돌발 이벤트: 이동 시 확률 발생. 한 게임당 최소 minPerGame 보장 ~ 최대 maxPerGame.
  events: { minPerGame: 4, maxPerGame: 7 },

  // 플레이어 초기 스탯 (0~statMax 퍼센타일, CoC 스킬처럼 사용)
  initialStats: { "관찰": 55, "체력": 60, "이성": 70, "담력": 50, "행운": 50 },
  statMax: 100,

  // 커스텀 캐릭터 만들기 — 포인트 배분(총합 고정) + 시작 아이템 자유 선택
  charCreate: {
    statBudget: 285,        // 기본 캐릭터 스탯 총합과 동일
    statMin: 20, statMax: 80,
    gearStatCap: 15,        // 한 스탯에 쌓이는 장비 보정 합 상한(스택 폭주 방지)
    maxItems: 6,            // 시작 장비 최대 개수(기본 캐릭터와 동일 — 빌드 트레이드오프)
    // 선택 가능한 시작 아이템(앞 6 = 기본 로드아웃, 뒤 4 = 특화 장비). 획득템(은제나이프·카메라)은 제외.
    itemPool: ["flashlight", "recorder", "radio", "notebook", "salt", "charm", "magnifier", "rosary", "boots", "clover"]
  },

  // 스탯 표시 순서 + 설명(툴팁용)
  statOrder: ["관찰", "체력", "이성", "담력", "행운"],
  statDesc: {
    "관찰": "단서를 찾고 숨겨진 것을 알아챈다.",
    "체력": "위험을 버티고 몸을 쓴다.",
    "이성": "정신력. 낮을수록 환각과 거짓이 스며든다.",
    "담력": "공포를 마주한다.",
    "행운": "실패를 한 번 되돌릴 수 있는 마지막 기회."
  },

  // d100 판정 규칙
  dice: {
    critMax: 5,        // 1~5 : 대성공
    fumbleMin: 96,     // 96~100 : 대실패(펌블)
    fumblePenalty: 5,  // 펌블 시 이성 추가 감소
    luckThreshold: 25, // 행운이 이 값 이상이면 재굴림 제안
    luckRerollCost: 8  // 재굴림 시 소모되는 행운
  },

  // 이성 구간 (위에서부터, min 이상이면 해당 단계)
  sanityTiers: [
    { min: 70, key: "stable" },   // 안정
    { min: 40, key: "unstable" }, // 불안 (서술 변형)
    { min: 20, key: "confused" }, // 혼란 (환각 선택지 등장)
    { min: 0,  key: "broken" }    // 붕괴 (위치/정보 왜곡)
  ],

  // 관측도(노출도) 구간 — 조사가 깊어질수록 상승, 주체가 플레이어를 인식한다.
  // (오름차순, a 이상인 가장 높은 min 단계가 현재 단계)
  awarenessTiers: [
    { min: 0,   key: "calm",       label: "잠잠" },   // 인식 못 함
    { min: 25,  key: "noticed",    label: "인지" },   // 기척·환청·불길한 메시지
    { min: 50,  key: "watched",    label: "주시" },   // 가짜 단서·기록 변조·조사 방해
    { min: 75,  key: "approached", label: "접근" },   // 주체 출현·추격
    { min: 100, key: "caught",     label: "포착" }    // 최종 대면
  ]
};
