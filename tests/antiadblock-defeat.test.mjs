import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const source = readFileSync(new URL('../antiadblock-defeat.user.js', import.meta.url), 'utf8');
const wait = ms => new Promise(r => setTimeout(r, ms));

function boot(t, { html = '', bodyAttrs = '', stored = null, before = null } = {}) {
  const dom = new JSDOM(`<!doctype html><html><body ${bodyAttrs}>${html}</body></html>`, {
    url: 'https://example.com/article',
    runScripts: 'outside-only',
  });
  t.after(() => dom.window.close());
  const w = dom.window;
  w.console.log = () => {};
  if (stored) w.localStorage.setItem('antiadblock-defeat', JSON.stringify(stored));
  if (before) before(w);
  w.eval(source);
  return w;
}

const rightClick = (w, altKey = false) =>
  w.document.body.dispatchEvent(new w.MouseEvent('contextmenu', { bubbles: true, cancelable: true, altKey }));

test('plants bait globals and detector flags, keeps existing site globals', t => {
  const w = boot(t, {
    before: w => {
      w.adblock = 'site-owned';
    },
  });
  assert.equal(w.adblock, 'site-owned');
  for (const name of ['blockAds', 'adBlock', 'adblocker', 'adBlocker', 'adBlock_']) {
    assert.equal(typeof w[name], 'function', name);
  }
  assert.equal(w.canRunAds, true);
  assert.equal(w.canRunAdsAsync, true);
  assert.equal(w.adblockDetected, false);
  assert.equal(w.adBlockDetected, false);
  assert.equal(w.isAdBlockActive, false);
  assert.equal(w.adsbygoogle.push({}), undefined);
});

test('adds the 1x1 check element and the 300x250 bait ad slot', t => {
  const w = boot(t);
  assert.ok(w.document.getElementById('adblock-check'));
  const slot = w.document.getElementById('ad-banner');
  assert.ok(slot);
  assert.equal(slot.style.width, '300px');
  assert.equal(slot.style.height, '250px');
  assert.ok(slot.classList.contains('adsbox'));
});

test('strips block classes, removes walls and unfreezes scrolling', async t => {
  const w = boot(t, {
    bodyAttrs: 'class="adblock-detected keep" style="overflow:hidden"',
    html:
      '<div class="adblock-modal">Please turn it off</div>' +
      '<div id="adblock-wall" style="position:fixed">We noticed you use an ad blocker</div>' +
      '<div class="adblocker-promo" style="position:fixed">Get our app</div>' +
      '<p class="adblock-note">Our adblock policy</p>',
  });
  await wait(50);
  const d = w.document;
  assert.equal(d.body.classList.contains('adblock-detected'), false);
  assert.equal(d.body.classList.contains('keep'), true);
  assert.equal(d.querySelector('.adblock-modal'), null);
  assert.equal(d.getElementById('adblock-wall'), null);
  assert.ok(d.querySelector('.adblocker-promo'), 'fixed element without adblock text stays');
  assert.ok(d.querySelector('.adblock-note'), 'small inline element stays');
  assert.equal(d.body.style.overflow, 'auto');
  assert.ok(d.getElementById('ad-banner'), 'own bait is never swept');
});

test('leaves scroll locks alone when nothing was removed', async t => {
  const w = boot(t, { bodyAttrs: 'style="overflow:hidden"', html: '<div class="cookie">Cookies</div>' });
  await wait(300);
  assert.equal(w.document.body.style.overflow, 'hidden');
});

test('removes a wall injected after load', async t => {
  const w = boot(t);
  await wait(20);
  const wall = w.document.createElement('div');
  wall.className = 'blockadblock-overlay-x';
  wall.style.position = 'fixed';
  wall.textContent = 'Disable your AdBlock to continue';
  w.document.body.append(wall);
  await wait(300);
  assert.equal(wall.isConnected, false);
});

test('enabled site: right-click opens the menu with the per-site switch', t => {
  const w = boot(t);
  assert.equal(rightClick(w), false);
  const menu = w.document.querySelector('[data-antiadblock-defeat-menu]');
  assert.ok(menu);
  assert.equal(menu.children.length, 5);
  assert.match(menu.children[0].textContent, /On example\.com: ON/);
});

test('disabled site: does nothing, keeps the browser menu, Alt+right-click turns it back on', t => {
  const w = boot(t, {
    stored: { enabled: false },
    html: '<div id="adblock-wall" style="position:fixed">Turn off your adblocker</div>',
  });
  assert.equal(w.canRunAds, undefined);
  assert.equal(w.document.getElementById('ad-banner'), null);
  assert.ok(w.document.getElementById('adblock-wall'));
  assert.equal(rightClick(w), true, 'plain right-click is not taken over');
  assert.equal(w.document.querySelector('[data-antiadblock-defeat-menu]'), null);
  assert.equal(rightClick(w, true), false);
  const menu = w.document.querySelector('[data-antiadblock-defeat-menu]');
  assert.match(menu.children[0].textContent, /OFF/);
  menu.children[0].dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  assert.equal(JSON.parse(w.localStorage.getItem('antiadblock-defeat')).enabled, true);
});

test('hideOverlay off keeps walls in place', async t => {
  const w = boot(t, { stored: { hideOverlay: false }, html: '<div class="adblock-modal">Turn it off</div>' });
  await wait(50);
  assert.ok(w.document.querySelector('.adblock-modal'));
});
