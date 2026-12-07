---
type: Playbook
description: Commands to check, install and test the userscript.
tags: [userscript, commands]
generated: {by: claude-code, at: 2026-12-07}
---

# Commands

No package.json, no build, no automated tests.

Syntax check (verified 2026-12-07):

```sh
node --check antiadblock-defeat.user.js && echo SYNTAX_OK
# SYNTAX_OK
```

Install into the local userscript manager (`sctl` is on PATH; not run here):

```sh
sctl install ./antiadblock-defeat.user.js
```

Manual test: open a page with an adblock warning. The console shows
`[Anti-AdBlock Defeat] planted bait globals + fake ad element`, and
`typeof window.adblock` returns `"function"`.
