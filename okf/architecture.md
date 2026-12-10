---
type: Architecture
description: Structure and runtime flow of antiadblock-defeat.user.js.
tags: [userscript, architecture]
generated: {by: claude-code, at: 2026-12-10}
---

# Architecture

One IIFE in `antiadblock-defeat.user.js` (v1.1.0). Matches `*://*/*`, `@noframes`, `@grant none`.

- `getOpts`/`setOpts`: options JSON in `localStorage['antiadblock-defeat']`. All default true.
- `init`: always adds the `contextmenu` listener, then exits if `enabled` is false.
- `plantBaitGlobals`: defines `adblock`, `blockAds`, `adBlock`, `adblocker`, `adBlocker`, `adBlock_` on `window` if undefined. Sets `canRunAds`, `canRunAdsAsync` to true and `adblockDetected`, `adBlockDetected`, `isAdBlockActive` to false; replaces `adsbygoogle.push` with a no-op. Appends a 1x1 `#adblock-check` div and an off-screen 300x250 `#ad-banner.adsbox` slot to `<html>`.
- On DOM ready: `stripBlockClasses` removes classes such as `adblock-detected` from `<body>` (if `stripClass`). If `hideOverlay`, `sweepOverlays` runs once and then on a 150 ms debounced `MutationObserver`.
- `sweepOverlays`: STRICT selectors (adblock modal/overlay, `adblock-warning`, `turn-off-adblock`) are removed as is. LOOSE selectors (`adblock`, `ad-block`, `blockadblock`, `adblocker` in id or class) are removed only if the first 400 characters of text match `adblock|ad[ -]?blocker|werbeblocker|bloqueur` and the element is fixed or wider than 40% of the window. The script's own bait elements are skipped. After any removal, `unlockScroll` clears inline `overflow: hidden` and `position: fixed` on `html` and `body`.
- Context menu: on an enabled site, `contextmenu` is intercepted and a transient fixed menu toggles `enabled` (per-site switch, reloads), `bait`, `stripClass`, `hideOverlay`, `onAllSites`. On a disabled site only Alt+right-click opens it. Esc or click closes it.

Known gaps: `isSiteInScope` always returns true, so `onAllSites` does nothing. Toggles other than the site switch apply on next load.

History: v1.1.0 merged `anti-adblock-defuser-userscript` (detector flags, 300x250 slot, text-checked sweep, scroll unfreeze, per-site switch). That repo was deleted on 2026-12-10.
