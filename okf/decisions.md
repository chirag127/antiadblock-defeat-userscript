---
type: Reference
description: Design decisions evident in the code and AGENTS.md.
tags: [userscript, decisions]
generated: {by: claude-code, at: 2026-12-07}
---

# Decisions

- `@grant none`: bait globals must be in the page main world, not a sandbox.
- `@run-at document-start`: must run before the site's detection check.
- `@match *://*/*`: anti-adblock detection is site-agnostic.
- Settings only via the right-click menu; no floating panel.
- Single file, zero build step, no dependencies.
- Options in page `localStorage`, so they are per origin. [GUESS] chosen because `@grant none` rules out GM storage.
