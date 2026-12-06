// ==UserScript==
// @name         Anti-AdBlock Defeat
// @namespace    https://github.com/chirag127
// @version      1.0.1
// @description  Neutralizes "turn off your adblocker" warnings by injecting bait globals and removing blocking overlays. Runs at document-start so it lands before the site's anti-adblock check. No UI floater — settings open from the right-click context menu only.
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
   * for global objects (adblock, blockAds, etc.), measuring ad-container
   * element dimensions, or watching for a class being added to the body.
   * We neutralize all three: plant the bait globals, fake a 1x1 ad
   * element, and strip the "blocked" class. No floater — settings open
   * from the right-click context menu only.
   * ------------------------------------------------------------------ */

  const STORAGE_KEY = 'antiadblock-defeat';

  const getOpts = () => {
    try {
      return Object.assign(
        { enabled: true, bait: true, stripClass: true, hideOverlay: true, onAllSites: true },
        JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      );
    } catch {
      return { enabled: true, bait: true, stripClass: true, hideOverlay: true, onAllSites: true };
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

  /* --------------------------- bait injection ----------------------- *
   * The bait globals are the #1 adblock-detection signal. Sites add
   * these elements themselves; the detection is whether the *user's*
   * adblocker has already removed or blocked them. By planting the
   * globals at document-start, we make the check pass as if no
   * adblocker is present.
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
      // A bait element that adblockers hide — fake it as visible
      const el = document.createElement('div');
      el.id = 'adblock-check';
      el.style.cssText = 'position:absolute;width:1px;height:1px;visibility:visible;opacity:1;';
      el.className = 'adblock-check';
      if (document.documentElement) document.documentElement.appendChild(el);
      console.log('[Anti-AdBlock Defeat] planted bait globals + fake ad element');
    } catch {
      /* head may not be ready yet; document-start is early */
    }
  }

  /* --------------------------- class stripping ---------------------- *
   * Many anti-adblock scripts add a class to <body> (e.g. 'adblock-detected',
   * 'blocked-by-adblock') that triggers a CSS overlay. We strip it.
   */
  function stripBlockClasses() {
    const o = getOpts();
    if (!o.stripClass) return;
    const targets = ['adblock-detected', 'blocked-by-adblock', 'abp-show', 'anti-adblock', 'abp', 'blocked'];
    document.addEventListener('DOMContentLoaded', () => {
      const body = document.body;
      if (!body) return;
      for (const cls of targets) {
        body.classList.remove(cls);
      }
      // Also remove any element whose class contains 'adblock' and is a full-page overlay
      if (o.hideOverlay) {
        const overlays = document.querySelectorAll(
          '[class*="adblock"][class*="modal"], [class*="adblock"][class*="overlay"], [id*="adblock-warning"], [class*="turn-off-adblock"]'
        );
        for (const ov of overlays) {
          ov.style.display = 'none';
          ov.parentNode && ov.parentNode.removeChild(ov);
        }
      }
    });
  }

  /* --------------------------- observer for late injection ---------- *
   * Some sites inject the block overlay *after* DOMContentLoaded. A
   * MutationObserver catches that.
   */
  function observeLateOverlays() {
    const o = getOpts();
    if (!o.hideOverlay) return;
    const obs = new MutationObserver(() => {
      const overlays = document.querySelectorAll(
        '[class*="adblock-warning"], [id*="adblock-warning"], [class*="turn-off-adblock"]'
      );
      for (const ov of overlays) {
        if (ov.offsetParent !== null) { // visible
          ov.style.display = 'none';
          ov.parentNode && ov.parentNode.removeChild(ov);
        }
      }
    });
    obs.observe(document.documentElement, { childList: true, subtree: true });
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
      const g = tag ? document.createElement('span') : null;
      if (g) { g.textContent = tag; g.style.color = '#888'; g.style.fontSize = '11px'; }
      a.append(s, t, g);
      a.addEventListener('click', () => { dismissMenu(); action(); });
      menuEl.appendChild(a);
    };

    menuEl.innerHTML = '';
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

  /* --------------------------- wiring ------------------------------- */
  function init() {
    const o = getOpts();
    if (!o.enabled) return;
    if (!isSiteInScope()) return;

    if (o.bait) plantBaitGlobals();
    stripBlockClasses();
    observeLateOverlays();

    document.addEventListener('contextmenu', (e) => {
      if (!getOpts().enabled) return;
      e.preventDefault();
      e.stopPropagation();
      openMenu(e.clientX, e.clientY);
    });
  }

  // document-start: DOM may be empty, but head usually exists
  if (document.documentElement) init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });
})();
