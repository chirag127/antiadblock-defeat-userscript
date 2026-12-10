---
type: Playbook
description: Commands to check, install and test the userscript.
tags: [userscript, commands]
generated: {by: claude-code, at: 2026-12-10}
---

# Commands

No build step. jsdom tests run with the Node test runner (verified 2026-12-10).

```sh
npm install
npm test
# ℹ tests 8
# ℹ pass 8
# ℹ fail 0
```

Syntax check only:

```sh
npm run check
```

Install into the local userscript manager (`sctl` is on PATH; not run here):

```sh
sctl install ./antiadblock-defeat.user.js
```

Manual test: open a page with an adblock warning. The console shows
`[Anti-AdBlock Defeat] planted bait globals + fake ad elements`,
`typeof window.adblock` returns `"function"` and `window.canRunAds` is `true`.
