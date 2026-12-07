# Anti-AdBlock Defeat

Neutralizes "turn off your adblocker" warnings by planting the bait globals that adblockers
strip, faking a 1×1 ad element, stripping block classes, and removing full-page overlays.
Runs at `document-start` so it lands before the site's check. **No UI floater** — settings
open from the **right-click context menu** only.

> ⚠️ This defeats a site's ad-delivery business model. It is against most sites' ToS and
> will get you blocked or served degraded content if the site detects it. Use at your own
> risk.

## Install

[Install antiadblock-defeat.user.js](https://github.com/chirag127/antiadblock-defeat-userscript/raw/main/antiadblock-defeat.user.js)

## Use

On any page that shows an adblock warning, right-click:

| Item | What it does |
|------|--------------|
| Bait globals ON/OFF | Plant `adblock` / `blockAds` / etc. globals that adblockers strip |
| Strip block classes ON/OFF | Remove `adblock-detected` / `blocked-by-adblock` classes from `<body>` |
| Hide overlays ON/OFF | Remove full-page adblock warning modals |
| All sites ON/OFF | Run on every site vs. only sites that block |

## How it works

- `document-start` injection — runs before the site's anti-adblock check fires
- Plants the bait globals (`adblock`, `blockAds`, `adBlock`, `adblocker`, `adBlocker`, `adBlock_`) as no-op functions
- Fakes a 1×1 visible ad element (`#adblock-check`) so dimension-based checks pass
- Strips block classes from `<body>` on `DOMContentLoaded`
- A `MutationObserver` catches late-injected overlays and removes them
- `@grant none` — runs in the page's main world (required: bait globals must land in the
  page's own scope)

## Configuration

Options live in page `localStorage` under the key `antiadblock-defeat` (per site origin).
Defaults: `enabled`, `bait`, `stripClass`, `hideOverlay`, `onAllSites` are all `true`.
Menu toggles apply on the next page load. `enabled` has no menu item. The `onAllSites`
toggle is stored but currently has no effect (the scope check always returns true).

## Test

No automated tests. Syntax check: `node --check antiadblock-defeat.user.js`.
Manual: `sctl install ./antiadblock-defeat.user.js`, open a page with an adblock warning,
confirm the overlay is gone and `typeof window.adblock` is `"function"`.

## Project layout

| Path | Purpose |
|------|---------|
| `antiadblock-defeat.user.js` | The whole product (no build, no deps) |
| `AGENTS.md` | Agent instructions |
| `okf/` | OKF v0.3 knowledge bundle |
| `LICENSE` | MIT |

## License

[MIT](LICENSE) © 2026 chirag127
