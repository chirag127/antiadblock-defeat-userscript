# AGENTS.md - antiadblock-defeat-userscript

Single-file userscript. `antiadblock-defeat.user.js` at repo root IS the product.
No build, no runtime deps, `@grant none`, `@run-at document-start`.
Version 1.1.0 merged the former `anti-adblock-defuser-userscript` (removed).

## Commands

| Job | Command | Healthy output |
|-----|---------|----------------|
| Install dev deps | `npm install` | `added N packages` |
| Build | none (no build step); `npm run check` runs `node --check` | no output, exit 0 |
| Test | `npm test` | `ℹ pass 8` and `ℹ fail 0` |
| Lint | `npm run check` | exit 0 |

## Method

| Mechanism | What it does |
|-----------|--------------|
| Bait globals | Plants `adblock` / `blockAds` / `adBlock` / `adBlocker` and friends as no-op functions on `window` |
| Detector flags | Sets `canRunAds`, `canRunAdsAsync`, `adblockDetected`, `adBlockDetected`, `isAdBlockActive`; no-op `adsbygoogle.push` |
| Fake ad elements | `#adblock-check` (1×1) and an off-screen 300×250 `#ad-banner.adsbox` |
| Class strip | Removes `adblock-detected` / `blocked-by-adblock` / etc. from `<body>` |
| Overlay removal | Strict selectors removed as is; loose selectors only with adblock text and fixed or wide; then scroll unlock; debounced `MutationObserver` |
| Per-site switch | Right-click menu item; Alt+right-click reopens the menu on a disabled site |

Settings open **only** from the right-click context menu (transient DOM menu on the
`contextmenu` event). No floating panels/chips.

## Rules

- One file, zero build step. `@match *://*/*` is intentional (anti-adblock is site-agnostic).
- `@grant none` is mandatory: bait globals must be in the main world, not the sandbox.
- `document-start` is mandatory: the site's check fires on `DOMContentLoaded` or earlier.
- Keep `@updateURL` and `@downloadURL` pointing at this repo's raw `main` file.
- Add a jsdom test in `tests/` for every behavior change.
- Gray zone: defeats a site's ad-delivery business model. The user bears the risk.

## Install docs

Shared guide: https://github.com/chirag127/userscript-install-guide

## Knowledge

Durable notes live in `okf/` (start at `okf/index.md`).
