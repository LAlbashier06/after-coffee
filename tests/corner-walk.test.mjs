import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../src/components/CornerWalk.astro', import.meta.url), 'utf8');
const script = stripTypeScriptTypes(source.split('<script>')[1].split('</script>')[0]);
const flush = () => new Promise(resolve => setImmediate(resolve));

function setup() {
  class Element extends EventTarget {
    dataset = {}; attributes = {}; nodes = {}; lists = {}; style = {}; disabled = false; hidden = false;
    setAttribute(name, value) { this.attributes[name] = value; }
    removeAttribute(name) { delete this.attributes[name]; }
    toggleAttribute(name, force) { if (force) this.attributes[name] = ''; else delete this.attributes[name]; }
    querySelector(selector) { return this.nodes[selector]; }
    querySelectorAll(selector) { return this.lists[selector] || []; }
    click() { if (!this.disabled) this.dispatchEvent(new Event('click')); }
  }
  const scene = new Element();
  Object.assign(scene.dataset, { visitor: 'boy', cup: 'false', order: '', direction: 'right', walkState: 'idle', paused: 'true', round: '0' });
  const walkers = ['outside', 'dining', 'counter'].map(stage => { const el = new Element(); el.dataset.walker = stage; return el; });
  const panels = ['outside', 'dining', 'counter'].map(stage => { const el = new Element(); el.dataset.journeyPanel = stage; return el; });
  const artworks = walkers.map(() => new Element());
  const orders = ['drinks', 'pasta', 'pastry'].map(order => { const el = new Element(); el.dataset.walkOrder = order; return el; });
  const replay = new Element(), toggle = new Element(), icon = new Element(), status = new Element(), choices = new Element();
  scene.nodes = { '[data-walk-replay]': replay, '[data-walk-toggle]': toggle, '[data-walk-status]': status, '[data-order-choices]': choices };
  scene.lists = { '[data-walker]': walkers, '[data-journey-panel]': panels, '[data-walk-switch]': artworks, '[data-walk-order]': orders };
  toggle.nodes['[data-walk-icon]'] = icon;
  const motions = [];
  walkers.forEach(walker => walker.animate = (frames, options) => {
    let resolve, reject;
    const animation = {
      walker, frames, options, currentTime: 0, playState: 'running',
      finished: new Promise((yes, no) => { resolve = yes; reject = no; }),
      play() { this.playState = 'running'; }, pause() { this.playState = 'paused'; },
      cancel() { this.playState = 'idle'; reject(new Error('cancelled')); },
      finish() { this.playState = 'finished'; resolve(); },
    };
    motions.push(animation); return animation;
  });
  const reduced = new Element(); reduced.matches = false;
  let observe;
  runInNewContext(script, {
    document: { querySelector: () => scene }, matchMedia: () => reduced,
    IntersectionObserver: class { constructor(callback) { observe = callback; } observe() {} },
  });
  return { scene, walkers, replay, toggle, artworks, orders, choices, icon, reduced, motions, visible: value => observe([{ isIntersecting: value }]) };
}
const finish = async h => { h.motions.at(-1).finish(); await flush(); };
const reachCounter = async h => { h.toggle.click(); await finish(h); await finish(h); await finish(h); };

test('start, pause, resume and reset stay independent of character switching and visibility', async () => {
  const h = setup(); h.visible(true); assert.equal(h.motions.length, 0);
  h.toggle.click(); assert.equal(h.scene.dataset.walkState, 'arrival');
  const first = h.motions.at(-1); first.currentTime = 1700;
  h.toggle.click(); assert.equal(first.playState, 'paused');
  h.artworks[0].click(); assert.equal(h.scene.dataset.visitor, 'girl');
  assert.equal(h.motions.at(-1), first); assert.equal(first.currentTime, 1700);
  h.visible(false); h.visible(true); assert.equal(first.playState, 'paused');
  h.toggle.click(); assert.equal(first.playState, 'running');
  h.visible(false); assert.equal(first.playState, 'paused'); h.visible(true); assert.equal(first.playState, 'running');
  h.replay.click(); await flush();
  assert.equal(h.scene.dataset.walkState, 'idle'); assert.equal(h.scene.dataset.visitor, 'girl');
  assert.equal(h.scene.dataset.cup, 'false'); assert.equal(h.scene.dataset.direction, 'right');
  assert.equal(h.toggle.attributes['aria-pressed'], 'false'); assert.equal(h.walkers[0].style.transform, 'translateX(0)');
});

for (const [index, order] of ['drinks', 'pasta', 'pastry'].entries()) test(`${order}: counter waits for a choice, carries the chosen takeaway and loops through the five steps`, async () => {
  const h = setup(); h.visible(true); await reachCounter(h);
  assert.equal(h.scene.dataset.walkState, 'awaiting-order'); assert.equal(h.motions.length, 3);
  assert.equal(h.toggle.disabled, true); assert.equal(h.choices.hidden, false);
  h.toggle.click(); await flush(); assert.equal(h.motions.length, 3);
  h.artworks[2].click(); assert.equal(h.scene.dataset.visitor, 'girl'); assert.equal(h.scene.dataset.walkState, 'awaiting-order');
  h.orders[index].click(); await flush(); assert.equal(h.scene.dataset.walkState, 'pickup');
  assert.equal(h.scene.dataset.order, order); assert.equal(h.scene.dataset.cup, 'false');
  await finish(h); assert.equal(h.scene.dataset.walkState, 'counter-out'); assert.equal(h.scene.dataset.cup, 'true');
  const returning = h.motions.at(-1); returning.currentTime = 1200; h.artworks[2].click();
  assert.equal(h.motions.at(-1), returning); assert.equal(returning.currentTime, 1200);
  assert.equal(h.scene.dataset.visitor, 'boy'); assert.equal(h.scene.dataset.order, order);
  await finish(h); assert.equal(h.scene.dataset.walkState, 'return-dining');
  await finish(h); assert.equal(h.scene.dataset.walkState, 'exit');
  await finish(h); assert.equal(h.scene.dataset.walkState, 'loop-rest');
  await finish(h); assert.equal(h.scene.dataset.walkState, 'arrival'); assert.equal(h.scene.dataset.round, '2');
  assert.equal(h.scene.dataset.cup, 'false'); h.replay.click(); await flush();
});

test('reset while waiting discards the pending order and cannot resume the old journey', async () => {
  const h = setup(); h.visible(true); await reachCounter(h);
  h.replay.click(); await flush(); h.orders[0].click(); await flush();
  assert.equal(h.scene.dataset.walkState, 'idle'); assert.equal(h.motions.length, 3);
  assert.equal(h.choices.hidden, true); assert.equal(h.toggle.disabled, false);
});

test('reduced motion keeps the order gate and completes one visit without animated movement', async () => {
  const h = setup(); h.visible(true); h.reduced.matches = true;
  h.toggle.click(); await flush(); assert.equal(h.scene.dataset.walkState, 'awaiting-order');
  assert.equal(h.motions.length, 0); h.orders[1].click(); await flush();
  assert.equal(h.scene.dataset.walkState, 'complete'); assert.equal(h.scene.dataset.order, 'pasta');
  assert.equal(h.scene.dataset.cup, 'true'); assert.equal(h.motions.length, 0);
  h.replay.click(); assert.equal(h.scene.dataset.walkState, 'idle');
});
