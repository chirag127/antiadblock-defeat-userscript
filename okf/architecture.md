---
type: Architecture
description: Structure and runtime flow of antiadblock-defeat.user.js.
tags: [userscript, architecture]
generated: {by: claude-code, at: 2026-12-07}
---

# Architecture

One IIFE in `antiadblock-defeat.user.js` (v1.0.1). Matches `*://*/*`, `@noframes`.

- `getOpts`/`setOpts`: options JSON in `localStorage['antiadblock-defeat']`. All default true.
- `plantBaitGlobals`: defines `adblock`, `blockAds`, `adBlock`, `adblocker`, `adBlocker`, `adBlock_` on `window` if undefined. Appends a 1x1 `#adblock-check` div to `<html>`.
- `stripBlockClasses`: on `DOMContentLoaded`, removes classes such as `adblock-detected` and `blocked` from `<body>`. If `hideOverlay`, removes adblock modal/overlay elements.
- `observeLateOverlays`: `MutationObserver` on `<html>` removes visible `adblock-warning` / `turn-off-adblock` elements.
- Context menu: `contextmenu` is intercepted and a transient fixed menu toggles `bait`, `stripClass`, `hideOverlay`, `onAllSites`. Esc or click closes it.

Known gaps: `isSiteInScope` always returns true, so `onAllSites` does nothing. Toggles apply on next load. The script replaces the native right-click menu on every page.
