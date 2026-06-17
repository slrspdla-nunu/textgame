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
    desc: "예비 건전지 두 짝과 함께. 깜빡이지만, 어둠 속을 잠시 밝힐 수 있다. (소지: 관찰 판정 +5)",
    edge: { stat: "관찰", bonus: 5 },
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
    desc: "조사 기록을 적는 낡은 수첩. 모은 단서와 추리는 오른쪽 '사건 기록 보관소'에 정리된다.",
    use: {
      log: "수첩을 펼쳐 지금까지의 메모를 천천히 훑는다.",
      effects: [],
      consume: false
    }
  },

  /* ----- 장비(조사 중 획득) — 최종 대면에서 위력을 발휘한다 ----- */
  silver_knife: {
    name: "은제 나이프",
    desc: "은으로 벼린 낡은 단검. 과학 준비실 표본장 깊숙이 숨겨져 있었다. 원혼·사령 같은 것에게 유독 깊이 박힌다고 전해진다.",
    combat: { vs: ["원혼형"], potency: 26, note: "최종 대면(원혼형)에서 추가 피해" },
    use: {
      log: "은빛 날을 고쳐 쥔다. 손잡이의 차가운 무게가, 묘하게 마음을 다잡아 준다.",
      effects: [], consume: false
    }
  },
  camera: {
    name: "낡은 필름 카메라",
    desc: "실종된 외지인이 폐가에 남긴 카메라. 마지막 한 컷에 담긴 '마을의 얼굴들'이, 그대로 증거가 된다.",
    combat: { vs: ["괴이형"], note: "최종 대면에서 결정적 증거로 제시 가능" },
    use: {
      log: "뷰파인더를 들여다본다. 마지막 한 컷에, 굳은 얼굴들이 이쪽을 보고 있다.",
      effects: [], consume: false
    }
  },

  recorder: {
    name: "녹음기",
    desc: "현장의 소리와 흔적을 또렷이 담아낸다. 지니고 있으면 단서를 놓치지 않는다. (소지: 관찰 판정 +8)",
    edge: { stat: "관찰", bonus: 8 },
    use: {
      log: "녹음기의 붉은 불이 들어와 있다. 무엇이든, 담아낼 준비가 됐다.",
      effects: [],
      consume: false
    }
  },

  /* ----- 특화 장비(소지 보정) — 캐릭터 생성에서 선택 ----- */
  magnifier: {
    name: "낡은 돋보기",
    desc: "흐릿한 자국도 또렷이 키워 보여 준다. (소지: 관찰 판정 +10)",
    edge: { stat: "관찰", bonus: 10 },
    use: { log: "돋보기를 들어 주위를 살핀다. 놓쳤던 결이 하나둘 도드라진다.", effects: [], consume: false }
  },
  rosary: {
    name: "호신용 묵주",
    desc: "한 알 한 알 굴리면, 치미는 두려움이 한 결 가라앉는다. (소지: 담력 판정 +10)",
    edge: { stat: "담력", bonus: 10 },
    use: { log: "묵주를 천천히 굴린다. 쿵쾅이던 가슴이 조금, 잦아든다.", effects: [], consume: false }
  },
  boots: {
    name: "군용 완력 보호대",
    desc: "거친 몸싸움과 버티기를 받쳐 준다. (소지: 체력 판정 +10)",
    edge: { stat: "체력", bonus: 10 },
    use: { log: "보호대의 끈을 단단히 조인다. 몸이, 한결 든든하다.", effects: [], consume: false }
  },
  clover: {
    name: "네잎클로버",
    desc: "말라 비틀어졌지만, 어쩐지 위기마다 한 번씩 운이 따른다. (소지: 행운 판정 +10)",
    edge: { stat: "행운", bonus: 10 },
    use: { log: "주머니 속 네잎클로버를 매만진다. 근거 없는 안도가 스친다.", effects: [], consume: false }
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
