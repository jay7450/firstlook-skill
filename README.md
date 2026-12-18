# firstlook — see your project before Claude builds it

![firstlook demo](docs/demo.gif)

Planning with Claude usually happens in walls of text. **firstlook puts it on a board you can see**: picture questions, a drawn draft, and nothing gets built until you say Yes.

```bash
git clone https://github.com/jay7450/firstlook-skill ~/.claude/skills/firstlook
```

Then, in a new project folder: `/firstlook <your idea>`

You type `/firstlook` with your idea. Claude opens a page in your browser, called **the board**, and plans the project with you there:

1. **Questions.** Claude adds its own ideas to yours and asks a few questions with picture options. One option is marked as Claude's pick, and you can always write your own.
2. **Draft.** Claude draws the rules as picture cards and sketches the main screens.
3. **Approve.** You answer "Do you like it?". If the answer is No, you say what to fix and Claude redraws. If the answer is Yes, building starts.
4. **Report.** When the first runnable version exists, the board shows what was made and how to try it.

Nothing in your project is created or changed until you approve a draft.

## Install

```bash
git clone https://github.com/jay7450/firstlook-skill ~/.claude/skills/firstlook
```

That's it. There is no server and nothing else to install.

## Use

In your project folder, start Claude Code and type:

```
/firstlook I want to make a small game where a cat catches falling fish
```

The board opens in your browser. Keep the tab open. Each round works like this:

1. Pick and type your answers on the board.
2. Press **Copy answers**.
3. Paste into the terminal.

Claude updates the same page. The tab refreshes itself every 30 seconds, or press **Check now**.

The board speaks Korean or English, following you.

## Files it creates in your project

```
.board/
  board.html      the board (a copy of the template; never changes)
  board-data.js   what the board shows right now (rewritten each round)
  plan.md         the approved plan, written when you say Yes
```

You may want to add `.board/` to your `.gitignore`.

## After you approve

`/firstlook` plans; it does not build. On Yes it writes `.board/plan.md` and hands off the build:

- to `superpowers:writing-plans` if you have [superpowers](https://github.com/obra/superpowers) installed,
- otherwise to Claude's normal way of working.

## Notes

- Don't run superpowers' *brainstorming* in the same conversation. Both would try to lead the planning.
- Copying uses your browser's clipboard. If the browser blocks it, the board shows the text for you to copy by hand.

## Development

```bash
npm test   # needs Node 18+ and Playwright with Chromium
```
