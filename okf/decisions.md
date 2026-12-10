---
type: Reference
description: Design decisions evident in the code and AGENTS.md.
tags: [userscript, decisions]
generated: {by: claude-code, at: 2026-12-10}
---

# Decisions

- `@grant none`: bait globals must be in the page main world, not a sandbox.
- `@run-at document-start`: must run before the site's detection check.
- `@match *://*/*`: anti-adblock detection is site-agnostic.
- Settings only via the right-click menu; no floating panel.
- Single file, zero build step, no runtime dependencies. jsdom is a dev dependency for tests.
- Options in page `localStorage`, so they are per origin. [GUESS] chosen because `@grant none` rules out GM storage.
- 2026-12-10: merged `anti-adblock-defuser-userscript` into this repo (owner decision, grill rounds 13 and 19: merge duplicates into the keeper, test, then delete with no backup). This repo was kept because it is the fuller script and works in any manager.
- The defuser's ScriptCat-only switch (`CAT_registerMenuInput`, GM storage) was ported as a per-site `enabled` item in the existing right-click menu, so it works in every manager and keeps `@grant none`.
- On a disabled site the browser's own right-click menu is left alone; Alt+right-click opens the script menu. This fixes the defuser's one-way switch, which could not be turned back on from its menu.
- Loose overlay selectors need adblock text plus a fixed or wide element, from the defuser, to limit false positives from class names alone. Scroll locks are cleared only after a removal so normal modal-free pages are untouched.
