# Anti-AdBlock Defeat

Neutralizes "turn off your adblocker" warnings by planting the bait globals that adblockers
strip, faking a 1×1 ad element, stripping block classes, and removing full-page overlays.
Runs at `document-start` so it lands before the site's check. **No UI floater** — settings
open from the **right-click context menu** only.

> ⚠️ This defeats a site's ad-delivery business model. It is against most sites' ToS and
> will get you blocked or served degraded content if the site detects it. Use at your own
> risk.

## Install

[Install antiadblock-defeat-userscript.user.js](https://github.com/chirag127/antiadblock-defeat-userscript/raw/main/antiadblock-defeat-userscript.user.js)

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
- Plants the bait globals (`adblock`, `blockAds`, `adBlock`, `adBlocker`) as no-op functions
- Fakes a 1×1 visible ad element (`#adblock-check`) so dimension-based checks pass
- Strips block classes from `<body>` on `DOMContentLoaded`
- A `MutationObserver` catches late-injected overlays and removes them
- `@grant none` — runs in the page's main world (required: bait globals must land in the
  page's own scope)

## License

[MIT](LICENSE) © 2026 chirag127
