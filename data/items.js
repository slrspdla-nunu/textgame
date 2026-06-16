/* =========================================================
   items.js — 아이템 정의 (괴담 수집 도구)
   key: 아이템 id / value: 정의
   use.usableScenes 가 있으면 해당 씬에서만 사용 가능.
   use.effects/goto/log/consume 는 선택지 결과(effects)와 동일 스키마.
   ========================================================= */
window.GameData = window.GameData || {};

window.GameData.items = {
  flashlight: {
    name: "손전등",
    desc: "예비 건전지 두 짝과 함께. 깜빡이지만, 어둠 속을 잠시 밝힐 수 있다.",
    use: {
      log: "손전등으로 주위를 훑는다. 좁은 빛줄기가 어둠 한 자락을 잠시 걷어 낸다.",
      effects: [{ type: "flag", flag: "lit_flashlight" }],
      consume: false
    }
  },

  radio: {
    name: "무전기",
    desc: "상황실의 동료와 이어 주는 끈. 신호가 닿는 곳에서만 통한다.",
    use: {
      log: "무전기를 켜자 잡음 너머로 동료의 숨소리가 희미하게 잡힌다. 「…별일 없나?」",
      effects: [],
      consume: false
    }
  },

  notebook: {
    name: "수첩",
    desc: "조사 기록을 적는 낡은 수첩. 모은 단서와 추리는 오른쪽 '사건 수첩'에 정리된다.",
    use: {
      log: "수첩을 펼쳐 지금까지의 메모를 천천히 훑는다.",
      effects: [],
      consume: false
    }
  },

  recorder: {
    name: "녹음기",
    desc: "괴담을 더 또렷이 담아낸다. 지니고 있으면 수집 판정에 도움이 된다.",
    use: {
      // 사용형이 아니라 '소지 효과' 안내용. (수집 판정 보정은 씬 데이터의 difficulty 로 반영)
      log: "녹음기의 붉은 불이 들어와 있다. 무엇이든, 담아낼 준비가 됐다.",
      effects: [],
      consume: false
    }
  },

  charm: {
    name: "부적",
    desc: "할머니가 쥐여 준 낡은 부적. 흔들리는 마음을 붙들어 준다.",
    use: {
      log: "부적을 꼭 쥐자 들끓던 머릿속이 차분히 가라앉는다. (이성 +15)",
      effects: [{ type: "stat", stat: "이성", delta: 15 }],
      consume: true
    }
  },

  salt: {
    name: "굵은 소금",
    desc: "한 줌 뿌리면 잠시나마 그것들을 물릴 수 있다.",
    use: {
      log: "소금을 한 줌 뿌리자 살갗을 조이던 한기가 가신다. (체력 +18)",
      effects: [{ type: "stat", stat: "체력", delta: 18 }],
      consume: true
    }
  },

  gate_key: {
    name: "정문 사슬 열쇠",
    desc: "굳게 잠긴 정문 사슬을 풀 수 있는 단 하나의 열쇠.",
    use: {
      usableScenes: ["hall"],
      log: "정문 사슬에 열쇠를 꽂는다. 동이 트기 전에, 나갈 수 있다.",
      effects: [{ type: "flag", flag: "has_exit" }],
      goto: "finale",
      consume: false
    }
  },

  /* ----- 에피소드 2 「산골 마을」 ----- */
  bell: {
    name: "산신당 놋방울",
    desc: "산신당 제단에서 가져온 낡은 놋방울. 흔들면 맑고 서늘한 쇳소리가 안개를 가른다.",
    use: {
      usableScenes: ["mountain_pass"],
      log: "놋방울을 흔들자 안개가 갈라지며, 고갯길이 마을을 등진 채 곧게 뻗는다.",
      effects: [{ type: "flag", flag: "rang_bell" }],
      goto: "village_finale",
      consume: false
    }
  }
};
