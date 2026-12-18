---
name: board
description: Visual planning board for starting a new project. Use when the user runs /board with a new project idea. Claude asks picture questions and shows picture drafts on one browser page the user keeps open, and gets the user's approval before any building starts. Not for ongoing work on an existing project.
---

# Board

You plan a new project with the user on **one browser page — the board**. Everything you show there is pictures and short labels, not paragraphs. You build nothing until the user approves a draft.

The user asked for this because plain-text brainstorming showed them nothing to look at and no visible questions. Keep the board visual. If you catch yourself writing paragraphs onto the board, draw instead.

## Files

| File | Who writes it | When |
|---|---|---|
| `board.html` (in this skill's base directory) | nobody | template, never edit |
| `.board/board.html` in the user's project | you copy it | once, at start |
| `.board/board-data.js` | **you** | every round, overwrite |
| `.board/plan.md` | you | once, when the user approves |
| `.board/report.png` (optional) | you | if you can screenshot the first result |

Never create any other HTML file. Never keep old rounds, backups or history: the chat log is the history.
The data shape is in `examples/board-data.example.js` in this skill's base directory. Read it before your first write.

## Steps

### 1. Start

1. `mkdir -p .board`
2. Copy `board.html` from this skill's base directory to `.board/board.html`. Overwriting is fine, since it is the unchanged template.
3. Write `.board/board-data.js` with `round: 1` and `stage: "questions"` (see step 2).
4. Open the board once: `open .board/board.html` on macOS, `xdg-open` on Linux, `start` on Windows. Do not open it again later, because the open tab refreshes itself.
5. Tell the user in one line where the board is and that they answer there.

Set `lang` to the user's language (`"ko"` or `"en"`). Board text you write (titles, labels, message) is in that language too.

### 2. Questions round

- Ask **at most 5 questions**. Each one blends the user's idea with an idea of your own. Do not just ask for blanks to be filled.
- Give each question **2–3 picture options**, drawn as inline SVG (`viewBox="0 0 200 120"` works well). Mark **exactly one** option `recommended: true`, which is your pick.
- Every question gets a free-text box automatically. A question with `options: []` is free text only. End with one of these ("그 밖에 떠오르는 것이 있나요?").
- Use `multi: true` only where several answers can be true at once.
- **Do not ask technical choices** such as language, framework or folder layout. Decide those yourself and put them in `plan.md`. Only user-facing choices that can be drawn, such as phone vs PC, may be asked.
- The default is one questions round, then the draft. Do a second questions round only if the answers opened a big new decision.

### 3. Every time you write the board

- Rewrite only `.board/board-data.js`. **Increase `round` by 1 every time**, or the open tab will not redraw.
- Never touch `.board/board.html`.
- Then tell the user in one line in the terminal: "보드를 갱신했어요 (30초 안에 바뀌어요, 바로 보려면 [지금 확인])". In English: "Board updated (changes within 30 seconds, or press [Check now])".

### 4. Reading answers

The user copies answers from the board and pastes them. A message starting with one of these headers is a board answer:

- `[보드 답변 · 질문 라운드 N]` / `[Board answer · Question round N]`: one line per question, `- <question>: <picks>, (직접) <own text>`, or `(비움)` / `(empty)` if skipped.
- `[보드 답변 · 초안 N]` / `[Board answer · Draft N]`: `- 마음에 드나요: 예 | 아니오 | (안 고름)` and, after 아니오, `- 고칠 점: …`.

Treat a skipped question as "use your recommendation".

### 5. Draft

Set `stage: "draft"` and fill `draft`:

- `version` starts at 1 and goes up by 1 after each 아니오/No.
- `rulesTitle` fits the project, e.g. "게임 규칙" for a game or "핵심 기능" for an app.
- `rules` are **picture cards**: one SVG and one short label each. Show the rule, do not explain it in text.
- `screens` are SVG mockups of the main screens (`viewBox="0 0 230 160"`), with a label and a short note each.
- After 아니오: apply the fix, redraw, `version + 1`, `round + 1`. Repeat until 예.

### 6. The gate

Until a draft answer says **예 / Yes**, create or change **nothing outside `.board/`**. No project files, no installs, no scaffolding.

### 7. On 예 / Yes: hand off

1. Write `.board/plan.md`. This is the spec for whoever builds it, and the only record that survives a new conversation. It contains:
   - the idea
   - every rule
   - every screen
   - the answers the user chose
   - your technical choices and why
2. Write the board with `stage: "working"` and a one-line `message`.
3. Hand off the building:
   - If the `superpowers:writing-plans` skill is available, invoke it with `.board/plan.md` as the spec.
   - Otherwise do the work normally from `.board/plan.md`.
   - **Do not run brainstorming again**, because planning is done.

### 8. First result: report on the board

**Remember this through the hand-off.** When the first runnable result exists, write the board with `stage: "done"` and `report`:

- `image: "report.png"` if you could save a screenshot into `.board/`, otherwise `svg` (a drawing of the result).
- `items`: 2–4 short lines of what was built.
- `run`: how to try it, e.g. `game/index.html 을 브라우저로 열기`.

After that the board's job is over.

## Never

- Edit `board.html`.
- Create a second HTML file.
- Keep old rounds.
- Fill the board with paragraphs.
- Build before 예/Yes.
- Run `superpowers:brainstorming` in the same conversation, because both would lead the planning.
