// Example of .board/board-data.js — the only file Claude rewrites each round.
// Claude: copy this shape. Change `round` every time you write, or the open board will not redraw.
window.BOARD = {
  lang: "ko",                       // "ko" | "en" — follow the user's language
  round: 1,                         // +1 on every write
  project: "고양이 생선 받기 게임",
  idea: "고양이가 하늘에서 떨어지는 생선을 받는 귀여운 게임",
  stage: "questions",               // "questions" | "draft" | "working" | "done"
  message: "아이디어에 제 생각을 몇 가지 보탰어요. 그림을 눌러 고르거나 직접 써 주세요.",

  questions: [
    {
      id: "view", title: "화면은 어느 쪽에서 볼까요?", multi: false,
      options: [
        { label: "옆에서 보기", recommended: true,
          svg: '<svg viewBox="0 0 200 120"><rect width="200" height="120" fill="#cfe8f7"/><rect y="98" width="200" height="22" fill="#8bc48a"/><g fill="#5a8fb0"><path d="M60 20 l8 6 l-8 6 l-4 -6z"/><path d="M130 45 l8 6 l-8 6 l-4 -6z"/></g><circle cx="100" cy="86" r="13" fill="#f2a65a"/><path d="M90 76 l3 -9 l5 7z M110 76 l-3 -9 l-5 7z" fill="#f2a65a"/></svg>' },
        { label: "위에서 보기",
          svg: '<svg viewBox="0 0 200 120"><rect width="200" height="120" fill="#e9dcc3"/><g stroke="#d6c7a8"><path d="M0 40h200M0 80h200M66 0v120M133 0v120"/></g><circle cx="100" cy="60" r="15" fill="#f2a65a"/><g fill="#5a8fb0"><ellipse cx="40" cy="25" rx="9" ry="5"/><ellipse cx="160" cy="95" rx="9" ry="5"/></g></svg>' }
      ]
    },
    {
      id: "style", title: "고양이는 어떤 느낌일까요?", multi: false,
      options: [
        { label: "둥글고 귀여운 그림", recommended: true,
          svg: '<svg viewBox="0 0 200 120"><circle cx="100" cy="66" r="34" fill="#f2a65a"/><path d="M72 46 l4 -24 l16 16z M128 46 l-4 -24 l-16 16z" fill="#f2a65a"/><circle cx="88" cy="64" r="5" fill="#22201c"/><circle cx="112" cy="64" r="5" fill="#22201c"/></svg>' },
        { label: "픽셀 도트",
          svg: '<svg viewBox="0 0 200 120" shape-rendering="crispEdges"><g fill="#f2a65a"><rect x="70" y="30" width="10" height="10"/><rect x="120" y="30" width="10" height="10"/><rect x="70" y="40" width="60" height="50"/></g><g fill="#22201c"><rect x="85" y="55" width="10" height="10"/><rect x="105" y="55" width="10" height="10"/></g></svg>' }
      ]
    },
    {
      id: "end", title: "게임은 언제 끝날까요?", multi: true,
      options: [
        { label: "목숨 3개", recommended: true,
          svg: '<svg viewBox="0 0 200 120"><g fill="#d9572b"><path d="M50 50 a12 12 0 0 1 20 -8 a12 12 0 0 1 20 8 q0 14 -20 28 q-20 -14 -20 -28z"/><path d="M100 50 a12 12 0 0 1 20 -8 a12 12 0 0 1 20 8 q0 14 -20 28 q-20 -14 -20 -28z"/></g></svg>' },
        { label: "60초 시간 제한",
          svg: '<svg viewBox="0 0 200 120"><circle cx="100" cy="60" r="38" fill="#fff" stroke="#22201c" stroke-width="4"/><path d="M100 60 V32 M100 60 L120 70" stroke="#d9572b" stroke-width="5" stroke-linecap="round"/></svg>' }
      ]
    },
    { id: "more", title: "그 밖에 떠오르는 것이 있나요?", multi: false, options: [] }
  ],

  draft: {
    version: 1,
    rulesTitle: "게임 규칙",
    rules: [
      { label: "← → 로 움직여요", svg: '<svg viewBox="0 0 170 90"><rect x="20" y="25" width="40" height="40" rx="8" fill="#ece7de"/><rect x="110" y="25" width="40" height="40" rx="8" fill="#ece7de"/><path d="M48 35 l-14 10 l14 10z M122 35 l14 10 l-14 10z" fill="#22201c"/><circle cx="85" cy="45" r="12" fill="#f2a65a"/></svg>' },
      { label: "생선 받으면 +1점", svg: '<svg viewBox="0 0 170 90"><path d="M70 20 l16 10 l-16 10 l-7 -10z" fill="#5a8fb0"/><circle cx="85" cy="72" r="13" fill="#f2a65a"/><text x="128" y="50" font-size="20" font-weight="700" fill="#2f7d4f">+1</text></svg>' }
    ],
    screens: [
      { label: "시작 화면", note: "버튼 하나로 바로 시작", svg: '<svg viewBox="0 0 230 160"><rect width="230" height="160" fill="#cfe8f7"/><rect y="132" width="230" height="28" fill="#8bc48a"/><text x="115" y="50" text-anchor="middle" font-size="18" font-weight="700">고양이 생선 받기</text><rect x="80" y="112" width="70" height="20" rx="10" fill="#d9572b"/></svg>' },
      { label: "게임 오버", note: "최고 점수 기억", svg: '<svg viewBox="0 0 230 160"><rect width="230" height="160" fill="#3a362f"/><text x="115" y="50" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">게임 오버</text></svg>' }
    ]
  },

  report: {
    svg: '<svg viewBox="0 0 400 240"><rect width="400" height="240" fill="#cfe8f7"/><rect y="200" width="400" height="40" fill="#8bc48a"/><circle cx="210" cy="178" r="22" fill="#f2a65a"/></svg>',
    // image: "report.png",         // optional: a real screenshot saved inside .board/
    items: ["시작 → 플레이 → 게임 오버 세 화면이 이어져요", "최고 점수를 기억해요"],
    run: "game/index.html 을 브라우저로 열기"
  }
};
