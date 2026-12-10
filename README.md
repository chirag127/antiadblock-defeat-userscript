# Anti-AdBlock Defeat

Neutralizes "turn off your adblocker" warnings. It pre-sets the flags that adblock
detectors read, plants bait globals and fake ad slots, strips block classes, removes
full-page overlays and unfreezes page scrolling. Runs at `document-start` so it lands
before the site's check. **No UI floater**: settings open from the **right-click context
menu** only.

Version 1.1.0 merges the former Anti-Adblock Defuser userscript
(`anti-adblock-defuser-userscript`, now removed). If you used that script, uninstall it
and install this one.

> ⚠️ This defeats a site's ad-delivery business model. It is against most sites' ToS and
> will get you blocked or served degraded content if the site detects it. Use at your own
> risk.

## Install

[Install antiadblock-defeat.user.js](https://github.com/chirag127/antiadblock-defeat-userscript/raw/main/antiadblock-defeat.user.js)

## Use

On any page that shows an adblock warning, right-click:

| Item | What it does |
|------|--------------|
| On &lt;site&gt; ON/OFF | Per-site switch. Turning it off reloads the page and gives the browser's own right-click menu back |
| Bait globals ON/OFF | Plant bait globals, detector flags and fake ad slots |
| Strip block classes ON/OFF | Remove `adblock-detected` / `blocked-by-adblock` classes from `<body>` |
| Hide overlays ON/OFF | Remove full-page adblock warning modals and undo their scroll lock |
| All sites ON/OFF | Stored, but has no effect yet (the scope check always returns true) |

On a site you turned off, **Alt + right-click** opens the menu so you can turn it back on.

## How it works

- `document-start` injection: runs before the site's anti-adblock check fires.
- Plants the bait globals (`adblock`, `blockAds`, `adBlock`, `adblocker`, `adBlocker`,
  `adBlock_`) as no-op functions, only when they are undefined.
- Pre-sets the flags blockAdBlock-style libraries read: `canRunAds`, `canRunAdsAsync`
  (true), `adblockDetected`, `adBlockDetected`, `isAdBlockActive` (false), and replaces
  `adsbygoogle.push` with a no-op.
- Adds a 1×1 visible `#adblock-check` element and an off-screen 300×250 bait ad slot
  (`#ad-banner`, classes `adsbox ad-banner ad unit`) so size-based checks pass.
- Strips block classes from `<body>` once the DOM is ready.
- Removes overlays in two passes. Elements whose class names an adblock modal or overlay
  (`adblock` plus `modal`/`overlay`, `adblock-warning`, `turn-off-adblock`) are removed
  as is. Elements that only mention `adblock`, `ad-block`, `blockadblock` or `adblocker`
  in their id or class are removed only when their first 400 characters of text match
  `adblock|ad blocker|werbeblocker|bloqueur` and they are `position: fixed` or wider than
  40% of the window.
- After a removal, inline `overflow: hidden` and `position: fixed` on `html` and `body`
  are cleared to restore scrolling. Locks set by classes or stylesheets are not undone.
- A debounced (150 ms) `MutationObserver` repeats the sweep for late-injected walls.
- `@grant none`: runs in the page's main world (required: bait globals must land in the
  page's own scope). Works in any userscript manager.

## Configuration

Options live in page `localStorage` under the key `antiadblock-defeat` (per site origin).
Defaults: `enabled`, `bait`, `stripClass`, `hideOverlay`, `onAllSites` are all `true`.
The per-site switch (`enabled`) reloads the page. Other toggles apply on the next page load.

## Limits

Detectors that probe a real network request to an ad domain can still win. Your
adblocker's cosmetic filters may hide the bait (`#ad-banner`, `.adsbox`) with
`display:none`, so size-measuring detectors may still see 0px [LIKELY]. Video players
with their own adblock checks are not covered.

## Test

```sh
npm install
npm test
```

`npm test` runs `node --check` and the jsdom tests in `tests/`.
Manual: `sctl install ./antiadblock-defeat.user.js`, open a page with an adblock warning,
confirm the overlay is gone and `typeof window.adblock` is `"function"`.

## Project layout

| Path | Purpose |
|------|---------|
| `antiadblock-defeat.user.js` | The whole product (no build, no runtime deps) |
| `tests/` | jsdom tests (`node --test`) |
| `AGENTS.md` | Agent instructions |
| `okf/` | OKF v0.3 knowledge bundle |
| `LICENSE` | MIT |

## License

[MIT](LICENSE) © 2026 chirag127
