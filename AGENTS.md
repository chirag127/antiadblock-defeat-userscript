# AGENTS.md - antiadblock-defeat-userscript

Single-file userscript. `antiadblock-defeat-userscript.user.js` at repo root IS the product.
No build, no deps, `@grant none`, `@run-at document-start`.

## Method

| Mechanism | What it does |
|-----------|--------------|
| Bait globals | Plants `adblock` / `blockAds` / `adBlock` / `adBlocker` as no-op functions on `window` |
| Fake ad element | Appends `#adblock-check` (1×1, visible) to `<html>` so dimension checks pass |
| Class strip | Removes `adblock-detected` / `blocked-by-adblock` / etc. from `<body>` on `DOMContentLoaded` |
| Overlay removal | `MutationObserver` removes full-page adblock warning modals when they appear |

Settings open **only** from the right-click context menu (transient DOM menu on the
`contextmenu` event). No floating panels/chips. `@grant none` (main world, so bait globals
land in the page's own scope). `@run-at document-start` (must land before the site's check).

## Rules

- One file, zero build step. `@match *://*/*` is intentional (anti-adblock is site-agnostic).
- `@grant none` is mandatory — bait globals must be in the main world, not the sandbox.
- `document-start` is mandatory — the site's check fires on `DOMContentLoaded` or earlier.
- Gray zone: defeats a site's ad-delivery business model. The user bears the risk.

## Install docs

Shared guide: https://github.com/chirag127/userscript-install-guide

## Test

`sctl install ./antiadblock-defeat-userscript.user.js`, open a page that shows an adblock
warning, right-click, confirm the overlay is gone and the bait globals are present
(`window.adblock` returns a function).

Documentation is single-sourced at `c:\ws\docs/okf\`. Your note:
`c:\ws\docs/okf\scripts\antiadblock-defeat-userscript.md`. Do not create an `okf/` folder here.

