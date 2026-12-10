// ==UserScript==
// @name         Anti-AdBlock Defeat
// @namespace    https://github.com/chirag127
// @version      1.1.0
// @description  Neutralizes "turn off your adblocker" warnings: pre-sets the flags adblock detectors read, plants bait globals and fake ad slots, removes blocking overlays and unfreezes page scrolling. Runs at document-start, before the site's check. No UI floater: settings and a per-site switch open from the right-click context menu only.
// @author       chirag127
// @license      MIT
// @match        *://*/*
// @grant        none
// @run-at       document-start
// @noframes
// @homepageURL  https://github.com/chirag127/antiadblock-defeat-userscript
// @supportURL   https://github.com/chirag127/antiadblock-defeat-userscript/issues
// @updateURL    https://raw.githubusercontent.com/chirag127/antiadblock-defeat-userscript/main/antiadblock-defeat.user.js
// @downloadURL  https://raw.githubusercontent.com/chirag127/antiadblock-defeat-userscript/main/antiadblock-defeat.user.js
// ==/UserScript==

(function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   * Anti-AdBlock defeat. Sites that detect adblockers do so by checking
   * for global objects and flags (adblock, canRunAds, ...), measuring
   * ad-container element dimensions, or watching for a class being added
   * to the body. We neutralize all three: plant the bait globals and
   * flags, fake ad elements, strip the "blocked" class, and remove the
   * overlay plus its scroll lock. No floater: settings open from the
   * right-click context menu only.
   *
   * Version 1.1.0 merges Anti-Adblock Defuser (chirag127/anti-adblock-
   * defuser-userscript): detector flags, the 300x250 bait slot, the
   * text-checked overlay sweep, the scroll unfreeze and the per-site
   * switch.
   * ------------------------------------------------------------------ */

  const STORAGE_KEY = 'antiadblock-defeat';
  const DEFAULTS = { enabled: true, bait: true, stripClass: true, hideOverlay: true, onAllSites: true };

  const getOpts = () => {
    try {
      return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'));
    } catch {
      return Object.assign({}, DEFAULTS);
    }
  };
  const setOpts = (o) => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(o)); } catch {}
  };

  const isSiteInScope = () => {
    const o = getOpts();
    // If onAllSites is false, only run on sites that actually block
    if (o.onAllSites) return true;
    // Default: always active (the user opted in by enabling the script)
    return true;
  };

  const ready = (fn) =>
    document.readyState === 'loading'
      ? document.addEventListener('DOMContentLoaded', fn, { once: true })
      : fn();

  /* --------------------------- bait injection ----------------------- *
   * The bait globals are the #1 adblock-detection signal. By planting
   * them and the flags the common detector libraries read at
   * document-start, the check passes as if no adblocker is present.
   */
  function plantBaitGlobals() {
    try {
      // Common bait objects that adblockers are known to strip
      const baits = ['adblock', 'blockAds', 'adBlock', 'adblocker', 'adBlocker', 'adBlock_'];
      for (const name of baits) {
        if (window[name] === undefined) {
          // A function-shaped bait (most sites check typeof)
          window[name] = function () {
            return { on: 0, set: 0 };
          };
        }
      }
      // Flags that blockAdBlock-style detector libraries read
      window.canRunAds = true;
      window.canRunAdsAsync = true;
      window.adblockDetected = false;
      window.adBlockDetected = false;
      window.isAdBlockActive = false;
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push = function () {};
    } catch {
      /* a site may have frozen one of these names */
    }
    try {
      const root = document.documentElement;
      if (!root) return;
      // A bait element that adblockers hide; fake it as visible
      const el = document.createElement('div');
      el.id = 'adblock-check';
      el.style.cssText = 'position:absolute;width:1px;height:1px;visibility:visible;opacity:1;';
      el.className = 'adblock-check';
      root.appendChild(el);
      // A full-size bait ad slot for detectors that measure an ad element
      const slot = document.createElement('div');
      slot.id = 'ad-banner';
      slot.className = 'adsbox ad-banner ad unit';
      slot.style.cssText =
        'position:absolute;top:-9999px;left:-9999px;width:300px;height:250px;pointer-events:none';
      slot.innerHTML = '<ins class="adsbygoogle"></ins>';
      root.appendChild(slot);
      console.log('[Anti-AdBlock Defeat] planted bait globals + fake ad elements');
    } catch {
      /* head may not be ready yet; document-start is early */
    }
  }

  /* --------------------------- class stripping ---------------------- *
   * Many anti-adblock scripts add a class to <body> (e.g. 'adblock-detected',
   * 'blocked-by-adblock') that triggers a CSS overlay. We strip it.
   */
  const BLOCK_CLASSES = ['adblock-detected', 'blocked-by-adblock', 'abp-show', 'anti-adblock', 'abp', 'blocked'];
  function stripBlockClasses() {
    const body = document.body;
    if (!body) return;
    for (const cls of BLOCK_CLASSES) body.classList.remove(cls);
  }

  /* --------------------------- overlay removal ---------------------- *
   * STRICT selectors name an adblock modal outright and are removed as is.
   * LOOSE selectors only mention adblock in an id or class; those are
   * removed only when their text talks about adblockers and they cover
   * the page (fixed, or wider than 40% of the window). After the first
   * removal, inline scroll locks on <html> and <body> are undone.
   */
  const STRICT =
    '[class*="adblock"][class*="modal"], [class*="adblock"][class*="overlay"], ' +
    '[id*="adblock-warning"], [class*="adblock-warning"], [class*="turn-off-adblock"]';
  const LOOSE =
    '[id*="adblock" i],[class*="adblock" i],[id*="ad-block" i],[class*="ad-block" i],' +
    '[id*="blockadblock" i],[class*="blockadblock" i],[id*="adblocker" i],[class*="adblocker" i]';
  const WALL_TEXT = /adblock|ad[ -]?blocker|werbeblocker|bloqueur/i;
  const OWN = new Set(['adblock-check', 'ad-banner']);

  let removed = 0;
  const drop = (el) => {
    el.style.display = 'none';
    if (el.parentNode) el.parentNode.removeChild(el);
    removed++;
  };

  function unlockScroll() {
    for (const el of [document.documentElement, document.body]) {
      if (!el) continue;
      if (el.style.overflow === 'hidden') el.style.overflow = 'auto';
      if (el.style.position === 'fixed') el.style.position = '';
    }
  }

  function sweepOverlays() {
    for (const el of document.querySelectorAll(STRICT)) {
      if (!OWN.has(el.id)) drop(el);
    }
    for (const el of document.querySelectorAll(LOOSE)) {
      if (OWN.has(el.id) || !el.isConnected) continue;
      if (!WALL_TEXT.test((el.textContent || '').slice(0, 400))) continue;
      const fixed = getComputedStyle(el).position === 'fixed';
      const big = el.getBoundingClientRect().width > window.innerWidth * 0.4;
      if (fixed || big) drop(el);
    }
    if (removed) unlockScroll();
  }

  /* --------------------------- right-click menu --------------------- */
  let menuEl = null;
  function dismissMenu() {
    if (document.body && document.body.contains(menuEl)) document.body.removeChild(menuEl);
    document.removeEventListener('click', dismissMenu, true);
    document.removeEventListener('keydown', onKey, true);
  }
  function onKey(e) { if (e.key === 'Escape') dismissMenu(); }

  function openMenu(x, y) {
    dismissMenu();
    const o = getOpts();
    menuEl = document.createElement('div');
    menuEl.setAttribute('data-antiadblock-defeat-menu', '');
    Object.assign(menuEl.style, {
      position: 'fixed', left: x + 'px', top: y + 'px',
      zIndex: 2147483647, background: '#1a1a1a', color: '#eee',
      border: '1px solid #333', borderRadius: '8px',
      boxShadow: '0 10px 30px rgba(0,0,0,.55)',
      font: '13px/1.45 system-ui', minWidth: '240px', overflow: 'hidden',
    });

    const row = (label, action, ico, tag) => {
      const a = document.createElement('div');
      Object.assign(a.style, {
        padding: '8px 14px', cursor: 'pointer', borderBottom: '1px solid #262626',
        display: 'flex', gap: '8px', alignItems: 'center',
      });
      a.addEventListener('mouseenter', () => (a.style.background = '#262626'));
      a.addEventListener('mouseleave', () => (a.style.background = 'transparent'));
      const s = document.createElement('span'); s.textContent = ico || '•'; s.style.width = '18px'; s.style.textAlign = 'center';
      const t = document.createElement('span'); t.style.flex = '1'; t.textContent = label;
      a.append(s, t);
      if (tag) {
        const g = document.createElement('span');
        g.textContent = tag; g.style.color = '#888'; g.style.fontSize = '11px';
        a.append(g);
      }
      a.addEventListener('click', () => { dismissMenu(); action(); });
      menuEl.appendChild(a);
    };

    row(o.enabled ? `On ${location.hostname}: ON` : `On ${location.hostname}: OFF`, () => {
      const n = getOpts(); n.enabled = !n.enabled; setOpts(n);
      location.reload();
    }, '🛡️', o.enabled ? 'on' : 'off');
    row(o.bait ? 'Bait globals: ON' : 'Bait globals: OFF', () => {
      const n = getOpts(); n.bait = !n.bait; setOpts(n);
    }, '🎣', o.bait ? 'on' : 'off');
    row(o.stripClass ? 'Strip block classes: ON' : 'Strip block classes: OFF', () => {
      const n = getOpts(); n.stripClass = !n.stripClass; setOpts(n);
    }, '✂️', o.stripClass ? 'on' : 'off');
    row(o.hideOverlay ? 'Hide overlays: ON' : 'Hide overlays: OFF', () => {
      const n = getOpts(); n.hideOverlay = !n.hideOverlay; setOpts(n);
    }, '🙈', o.hideOverlay ? 'on' : 'off');
    row(o.onAllSites ? 'All sites: ON' : 'All sites: OFF', () => {
      const n = getOpts(); n.onAllSites = !n.onAllSites; setOpts(n);
    }, '🌐', o.onAllSites ? 'on' : 'off');

    document.body.appendChild(menuEl);
    document.addEventListener('click', dismissMenu, true);
    document.addEventListener('keydown', onKey, true);
  }

  /* Enabled site: right-click opens this menu. Disabled site: the browser
   * menu stays, and Alt+right-click opens this menu to turn it back on. */
  function onContextMenu(e) {
    if (!getOpts().enabled && !e.altKey) return;
    e.preventDefault();
    e.stopPropagation();
    openMenu(e.clientX, e.clientY);
  }

  /* --------------------------- wiring ------------------------------- */
  function init() {
    document.addEventListener('contextmenu', onContextMenu);

    const o = getOpts();
    if (!o.enabled) return;
    if (!isSiteInScope()) return;

    if (o.bait) plantBaitGlobals();

    ready(() => {
      if (o.stripClass) stripBlockClasses();
      if (!o.hideOverlay) return;
      sweepOverlays();
      // Some sites inject the block overlay after DOMContentLoaded.
      let timer;
      new MutationObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(sweepOverlays, 150);
      }).observe(document.documentElement, { childList: true, subtree: true });
    });
  }

  // document-start: DOM may be empty, but head usually exists
  if (document.documentElement) init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });
})();
