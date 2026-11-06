const { test, expect } = require('@playwright/test');
const { mkdirSync } = require('node:fs');
const menuSource = require('./menu-source.json');
const compositionSource = require('./composition-source.json');

test('header and footer emblems reveal readable clocks without replacing home links', async ({ page, browser }) => {
  await page.clock.install({ time: new Date('2026-11-06T12:45:00Z') });
  await page.goto('/');
  await expect(page.locator('[data-shop-clock]')).toHaveCount(3);
  for (const placement of ['header', 'footer']) {
    const clock = page.locator(`[data-shop-clock=${placement}]`);
    await clock.hover();
    await expect(clock).toHaveAttribute('aria-expanded', 'true');
    await expect(clock.locator('time')).toHaveText(/8:45:0\d PM/);
    await expect(clock.locator('strong')).toHaveText('Open now');
    expect(await clock.evaluate(el => !!document.getElementById(el.getAttribute('aria-controls')))).toBe(true);
    await page.mouse.move(0, 0);
    await expect(clock).toHaveAttribute('aria-expanded', 'false');
    await clock.focus();
    await expect(clock).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(clock).toHaveAttribute('aria-expanded', 'false');
  }
  await expect(page.getByRole('link', { name: 'After Coffee home', exact: true })).toHaveAttribute('href', '#');
  await expect(page.locator('.footer-name')).toHaveAttribute('href', '#');
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 844 } });
  const phone = await context.newPage();
  await phone.goto('http://127.0.0.1:4322/');
  for (const width of [320, 390, 430, 768, 1440]) {
    await phone.setViewportSize({ width, height: 844 });
    for (const placement of ['header', 'footer']) {
      const clock = phone.locator(`[data-shop-clock=${placement}]`);
      await clock.tap();
      await expect(clock).toHaveAttribute('aria-expanded', 'true');
      const popup = await clock.locator('.shop-clock-face').boundingBox();
      expect(popup.x).toBeGreaterThanOrEqual(0);
      expect(popup.x + popup.width).toBeLessThanOrEqual(width);
      expect(popup.y).toBeGreaterThanOrEqual(0);
      expect(popup.y + popup.height).toBeLessThanOrEqual(844);
      await clock.tap();
      await expect(clock).toHaveAttribute('aria-expanded', 'false');
    }
    expect(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await context.close();
});

test('real photos track pointer depth, reset cleanly and retain gallery and touch actions', async ({ page, browser }) => {
  await page.goto('/?menu=Pasta');
  const photos = page.locator('[data-photo-depth]:visible');
  await expect(photos).toHaveCount(5);
  for (const photo of await photos.all()) {
    await photo.scrollIntoViewIfNeeded();
    const rect = await photo.boundingBox();
    await page.mouse.move(rect.x + rect.width * .25, rect.y + rect.height * .3);
    const plane = photo.locator('.photo-depth-plane');
    await expect(plane).not.toHaveCSS('transform', 'none');
    const first = await plane.getAttribute('style');
    await page.mouse.move(rect.x + rect.width * .75, rect.y + rect.height * .45);
    await expect(plane).not.toHaveAttribute('style', first);
    await expect(photo).toHaveCSS('transform', 'none');
    await page.mouse.move(0, 0);
    await expect(plane).toHaveCSS('transform', 'none');
    await expect(photo.locator('.photo-depth-glint')).toHaveCSS('opacity', '0');
  }
  const hero = page.getByRole('button', { name: 'Enlarge café photo', exact: true });
  await page.getByRole('button', { name: 'Show next café photo' }).click();
  await expect(page.locator('[data-place-count]')).toHaveText('02');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await hero.hover();
  await expect(hero.locator('.photo-depth-plane')).toHaveCSS('transform', 'none');
  await expect(hero.locator('.photo-depth-glint')).toHaveCSS('opacity', '0');
  const gallery = page.locator('#offers .gallery-photo:visible').first();
  await gallery.click();
  const viewer = page.getByRole('dialog', { name: 'Coffee box and bottles enlarged photo' });
  await expect(viewer).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  const phone = await context.newPage();
  await phone.goto('http://127.0.0.1:4322/');
  const touchHero = phone.getByRole('button', { name: 'Enlarge café photo', exact: true });
  await phone.getByRole('button', { name: 'Show next café photo' }).tap();
  await expect(phone.locator('[data-place-count]')).toHaveText('02');
  await expect(touchHero.locator('.photo-depth-plane')).toHaveCSS('transform', 'none');
  await expect(touchHero.locator('.photo-depth-glint')).toHaveCSS('opacity', '0');
  await context.close();
});

test('photo foreground relief uses supplied pixels, separates from the photo and resets on photo changes', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/?menu=Pasta');
  const hero = page.getByRole('button', { name: 'Enlarge café photo', exact: true });
  for (const surface of await page.locator('[data-photo-depth]:visible').all()) {
    await surface.scrollIntoViewIfNeeded();
    const photo = surface.locator('img').first();
    await photo.evaluate(img => img.decode());
    const rect = await surface.boundingBox();
    await page.mouse.move(rect.x + rect.width * .65, rect.y + rect.height * .4);
    const subject = surface.locator('.photo-depth-subject');
    await expect(subject).toBeVisible();
    await expect(subject).toHaveCSS('opacity', '1');
    await expect(subject).not.toHaveCSS('transform', 'none');
    expect(await subject.evaluate(canvas => {
      const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      let filled = 0;
      for (let p = 3; p < pixels.length; p += 4) if (pixels[p]) filled++;
      return filled > 100 && filled < pixels.length / 4 * .5;
    })).toBe(true);
    await page.mouse.move(0, 0);
    await expect(subject).toHaveCSS('opacity', '0');
    await expect(subject).toHaveCSS('transform', 'none');
  }
  await hero.hover();
  expect(await hero.evaluate(el => {
    const photo = el.querySelector('.place-photo:not([hidden])');
    const layer = el.querySelector('.photo-depth-subject');
    const source = document.createElement('canvas'); source.width = layer.width; source.height = layer.height;
    source.getContext('2d').drawImage(photo, 0, 0, source.width, source.height);
    const a = layer.getContext('2d').getImageData(0, 0, layer.width, layer.height).data;
    const b = source.getContext('2d').getImageData(0, 0, layer.width, layer.height).data;
    let compared = 0;
    for (let p = 0; p < a.length; p += 4) if (a[p + 3] === 255) {
      if ([0, 1, 2].some(c => a[p + c] !== b[p + c])) return false;
      compared++;
    }
    return compared > 100;
  })).toBe(true);
  await page.getByRole('button', { name: 'Show next café photo' }).click();
  await expect(page.locator('[data-place-count]')).toHaveText('02');
  await expect(hero.locator('.photo-depth-subject')).toBeHidden();
  await expect(hero.locator('.photo-depth-plane')).toHaveCSS('transform', 'none');
  await hero.hover();
  await expect(hero.locator('.photo-depth-subject')).toBeHidden();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(hero.locator('.photo-depth-plane')).toHaveCSS('transform', 'none');
  expect(errors).toEqual([]);
});

test('header badges match the explore button and shop clock follows Manila opening hours', async ({ page, browser }) => {
  await page.clock.install({ time: new Date('2026-11-05T12:45:00Z') });
  await page.goto('/');
  const colors = await page.locator('.hero .solid-link, .nav-about, .visit-trigger, .place-gallery-label').evaluateAll(els => els.map(el => getComputedStyle(el).backgroundColor));
  expect(colors).toHaveLength(4);
  expect(new Set(colors).size).toBe(1);
  const clock = page.getByRole('button', { name: 'After Coffee clock and opening status' });
  await clock.hover();
  await expect(clock).toHaveAttribute('aria-expanded', 'true');
  await expect(clock.locator('[data-shop-time]')).toHaveText(/8:45:0\d PM/);
  await expect(clock.locator('[data-shop-status]')).toHaveText('Open now');
  await expect(clock.locator('time')).toHaveCSS('font-weight', '600');
  await expect(clock.locator('strong')).toHaveCSS('font-weight', '650');
  const before = await clock.locator('time').getAttribute('datetime');
  await page.clock.runFor(1100);
  expect(await clock.locator('time').getAttribute('datetime')).not.toBe(before);
  for (const [instant, expected, note] of [
    ['2026-11-05T06:59:59Z', 'Closed now', 'Thursday'],
    ['2026-11-05T07:00:00Z', 'Open now', 'Thursday'],
    ['2026-11-05T14:59:59Z', 'Open now', 'Thursday'],
    ['2026-11-05T15:00:00Z', 'Closed now', 'Thursday'],
    ['2026-11-07T16:00:00Z', 'Closed now', 'Sunday · Closed today'],
    ['2026-11-08T12:45:00Z', 'Closed now', 'Sunday · Closed today'],
  ]) {
    await page.mouse.move(0, 0);
    await page.clock.setSystemTime(new Date(instant));
    await clock.hover();
    await expect(clock.locator('[data-shop-status]')).toHaveText(expected);
    await expect(clock.locator('[data-shop-day]')).toContainText(note);
  }
  await page.mouse.move(0, 0);
  await expect(clock).toHaveAttribute('aria-expanded', 'false');
  await clock.focus();
  await expect(clock).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(clock).toHaveAttribute('aria-expanded', 'false');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await clock.hover();
  await expect(clock.locator('.shop-clock-face')).toHaveCSS('transition-duration', '0s');
  await page.locator('#visit').screenshot({ path: 'work/qa/shop-clock-desktop.png' });
  const mobile = await browser.newContext({ hasTouch: true, isMobile: true, timezoneId: 'America/New_York', viewport: { width: 390, height: 844 } });
  const phone = await mobile.newPage();
  await phone.clock.install({ time: new Date('2026-11-05T12:45:00Z') });
  await phone.goto('http://127.0.0.1:4322/');
  const phoneClock = phone.getByRole('button', { name: 'After Coffee clock and opening status' });
  for (const width of [320, 360, 390, 430, 844]) {
    await phone.setViewportSize({ width, height: width > 700 ? 390 : 844 });
    await phoneClock.tap();
    await expect(phoneClock).toHaveAttribute('aria-expanded', 'true');
    await expect(phoneClock.locator('[data-shop-time]')).toHaveText(/8:45:0\d PM/);
    await expect(phoneClock.locator('[data-shop-status]')).toHaveText('Open now');
    expect(await phoneClock.evaluate(el => {
      const circle = el.getBoundingClientRect();
      return [...el.querySelectorAll('.shop-clock-face > *')].every(child => {
        const text = child.getBoundingClientRect();
        return text.left >= circle.left && text.right <= circle.right && text.top >= circle.top && text.bottom <= circle.bottom;
      });
    })).toBe(true);
    expect(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (width === 390) await phone.locator('#visit').screenshot({ path: 'work/qa/shop-clock-mobile.png' });
    await phoneClock.tap();
    await expect(phoneClock).toHaveAttribute('aria-expanded', 'false');
  }
  await mobile.close();
});

test('every drink has an animated badge including Viet coffee in both vessels and temperatures', async ({ page }) => {
  await page.goto('/');
  for (const card of await page.locator('[data-menu-item]').all()) await expect(card.locator('.ingredient-visual .drink-badge:visible')).toHaveCount(1);
  for (const id of ['pink-latte', 'ca-phe-sua-da', 'salty-coffee', 'classic-egg-coffee', 'grilled-egg-coffee']) {
    const card = page.locator(`#${id}`);
    const badge = card.locator('[data-art-ingredient=badge]:visible');
    await badge.hover();
    await expect(badge.locator('.ingredient-visual')).not.toHaveCSS('transform', 'none');
    await expect(card.locator('.drink-composition')).toBeHidden();
    await page.mouse.move(0, 0);
    await expect(badge.locator('.ingredient-visual')).toHaveCSS('transform', 'none');
  }
  await page.getByRole('button', { name: 'Take-out (cup)', exact: true }).click();
  for (const id of ['classic-egg-coffee', 'grilled-egg-coffee']) {
    const card = page.locator(`#${id}`);
    await card.getByRole('button', { name: 'Hot', exact: true }).click();
    await expect(card.locator('.hot-only .ingredient-visual .drink-badge:visible')).toHaveCount(1);
    await expect(card.locator('.iced-only .ingredient-visual .drink-badge')).not.toBeVisible();
    await card.locator('[data-art-ingredient=badge]:visible').hover();
    await expect(card.locator('[data-art-ingredient=badge]:visible .ingredient-visual')).not.toHaveCSS('transform', 'none');
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('#grilled-egg-coffee [data-art-ingredient=badge]:visible .ingredient-visual')).toHaveCSS('transform', 'none');
});

test('café photos always start with the original and cycle on click without leaving the page', async ({ page, browser }) => {
  await page.goto('/');
  const gallery = page.locator('[data-place-gallery]');
  const next = gallery.getByRole('button', { name: 'Show next café photo' });
  const original = '/images/after-coffee-space.jpg';
  await expect(gallery.locator('.place-photo:visible')).toHaveAttribute('src', original);
  await expect(gallery.locator('.place-photo')).toHaveCount(10);
  for (let i = 1; i <= 10; i++) {
    await next.click();
    await expect(gallery.locator('[data-place-count]')).toHaveText(String(i % 10 + 1).padStart(2, '0'));
    await expect(gallery.locator('.place-photo:visible')).toHaveCount(1);
    expect(await gallery.locator('.place-photo:visible').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  }
  await expect(gallery.locator('.place-photo:visible')).toHaveAttribute('src', original);
  await next.click();
  expect(await gallery.locator('.place-photo:visible').evaluate(img => img.getAnimations().length)).toBeGreaterThan(0);
  await next.click({ clickCount: 3, delay: 20 });
  await expect(gallery.locator('[data-place-count]')).toHaveText('05');
  await next.focus(); await page.keyboard.press('Enter');
  await expect(gallery.locator('[data-place-count]')).toHaveText('06');
  expect(await gallery.locator('.place-photo:visible').evaluate(img => img.getAnimations().length)).toBe(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await next.click();
  await expect(gallery.locator('[data-place-count]')).toHaveText('07');
  expect(await gallery.locator('.place-photo:visible').evaluate(img => img.getAnimations().length)).toBe(0);
  expect(page.context().pages()).toHaveLength(1);
  await page.reload();
  await expect(gallery.locator('.place-photo:visible')).toHaveAttribute('src', original);
  await expect(gallery.locator('[data-place-count]')).toHaveText('01');
  await page.route('**/images/place/window-seating-*', route => route.abort());
  await page.reload();
  await next.click();
  await expect(gallery.getByRole('status')).toContainText('could not load');
  await expect(gallery.locator('.place-photo:visible')).toHaveAttribute('src', original);
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  const phone = await context.newPage();
  await phone.goto('http://127.0.0.1:4322/');
  await phone.getByRole('button', { name: 'Show next café photo' }).tap();
  await expect(phone.locator('[data-place-count]')).toHaveText('02');
  await expect(phone.locator('[data-hero-picker]')).toHaveAttribute('data-current', 'sea-salt-latte');
  await context.close();
});

test('all café photos enlarge in place on desktop and mobile without changing the selection', async ({ page, browser }) => {
  await page.goto('/');
  const zoom = page.getByRole('button', { name: 'Enlarge café photo', exact: true });
  const next = page.getByRole('button', { name: 'Show next café photo' });
  const viewer = page.getByRole('dialog', { name: 'After Coffee café enlarged photo', exact: true });
  for (let i = 1; i <= 10; i++) {
    await zoom.click({ position: { x: 100, y: 160 } });
    await expect(viewer).toBeVisible();
    await expect(page.locator('[data-place-count]')).toHaveText(String(i).padStart(2, '0'));
    const current = page.locator('.place-photo:visible');
    await expect(viewer.locator('img')).toHaveAttribute('alt', await current.getAttribute('alt'));
    await viewer.locator('img').evaluate(img => img.decode());
    await expect(viewer.locator('img')).toHaveAttribute('src', i === 1 ? /\/images\/after-coffee-space\.jpg$/ : /-1280\.webp$/);
    await page.keyboard.press('Escape');
    await expect(viewer).toBeHidden();
    await expect(zoom).toBeFocused();
    if (i < 10) await next.click();
  }
  expect(page.context().pages()).toHaveLength(1);
  expect(page.url()).toBe('http://127.0.0.1:4322/');
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 844 } });
  const phone = await context.newPage(); await phone.goto('http://127.0.0.1:4322/');
  await phone.getByRole('button', { name: 'Enlarge café photo', exact: true }).tap({ position: { x: 80, y: 120 } });
  const mobileViewer = phone.getByRole('dialog', { name: 'After Coffee café enlarged photo', exact: true });
  await expect(mobileViewer).toBeVisible();
  const box = await mobileViewer.boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(320);
  expect(box.y).toBeGreaterThanOrEqual(0); expect(box.y + box.height).toBeLessThanOrEqual(844);
  await mobileViewer.getByRole('button', { name: 'Close enlarged café photo' }).tap();
  await expect(mobileViewer).toBeHidden();
  await phone.getByRole('button', { name: 'Show next café photo' }).tap();
  await expect(phone.locator('[data-place-count]')).toHaveText('02');
  await context.close();
});

test('collaboration email opens a prefilled Gmail compose link and fits beside hours or stacks on mobile', async ({ page }) => {
  await page.goto('/#visit');
  const email = page.getByRole('link', { name: /aftercph@gmail.com/ });
  const href = new URL(await email.getAttribute('href'));
  expect(href.origin).toBe('https://mail.google.com');
  expect(href.searchParams.get('to')).toBe('aftercph@gmail.com');
  expect(href.searchParams.get('su')).toBe('Collaboration or inquiry');
  expect(href.searchParams.get('body')).toBe('Hi After Coffee,\n\n');
  await expect(email).toHaveAttribute('target', '_blank');
  await expect(email).toHaveCSS('text-decoration-line', 'none');
  for (const width of [320, 390, 768, 1101, 1280, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await email.scrollIntoViewIfNeeded();
    const layout = await page.locator('.hours-row').evaluate(el => {
      const hours = el.querySelector('.shop-hours').getBoundingClientRect();
      const contact = el.querySelector('.collaboration-contact').getBoundingClientRect();
      return { hours: { x: hours.x, bottom: hours.bottom }, contact: { x: contact.x, top: contact.top }, border: getComputedStyle(el.querySelector('.collaboration-contact')).borderLeftWidth };
    });
    if (width > 1100) { expect(layout.contact.x).toBeGreaterThan(layout.hours.x); expect(layout.border).toBe('1px'); }
    else expect(layout.contact.top).toBeGreaterThanOrEqual(layout.hours.bottom);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await page.locator('.hours-row').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
  await email.hover();
  await expect(email.locator('svg')).not.toHaveCSS('transform', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(email.locator('svg')).toHaveCSS('transform', 'none');
});

test('enlarged café and offering galleries navigate with arrows, keys and image sides in a fixed frame', async ({ page, browser }) => {
  await page.goto('/?menu=Pasta');
  const groups = [
    { trigger: page.getByRole('button', { name: 'Enlarge café photo', exact: true }), label: 'After Coffee café enlarged photo', total: 10 },
    ...['Coffee box and bottles', 'Coffee cart', 'Table setups', 'Event details'].map((label, index) => ({ trigger: page.locator('#offers .gallery-photo:visible').nth(index), label: `${label} enlarged photo`, total: [5, 5, 10, 6][index] })),
  ];
  for (const group of groups) {
    await group.trigger.click({ position: { x: 80, y: 120 } });
    const viewer = page.getByRole('dialog', { name: group.label, exact: true });
    await expect(viewer.getByRole('status')).toHaveText(`Photo 1 of ${group.total}`);
    const frame = await viewer.boundingBox();
    await viewer.getByRole('button', { name: 'Next photo', exact: true }).click();
    await expect(viewer.getByRole('status')).toHaveText(`Photo 2 of ${group.total}`);
    expect(await viewer.boundingBox()).toEqual(frame);
    await page.keyboard.press('ArrowLeft'); await expect(viewer.getByRole('status')).toHaveText(`Photo 1 of ${group.total}`);
    await page.keyboard.press('ArrowLeft'); await expect(viewer.getByRole('status')).toHaveText(`Photo ${group.total} of ${group.total}`);
    await page.keyboard.press('ArrowRight'); await expect(viewer.getByRole('status')).toHaveText(`Photo 1 of ${group.total}`);
    const stage = viewer.locator('.viewer-stage'), box = await stage.boundingBox();
    await stage.click({ position: { x: box.width * .7, y: box.height * .5 } });
    await expect(viewer.getByRole('status')).toHaveText(`Photo 2 of ${group.total}`);
    await stage.click({ position: { x: box.width * .3, y: box.height * .5 } });
    await expect(viewer.getByRole('status')).toHaveText(`Photo 1 of ${group.total}`);
    await page.keyboard.press('Escape'); await expect(viewer).toBeHidden();
  }
  expect(await page.locator('.place-photo').evaluateAll(images => images.some(img => img.src.includes('/cafe-tables-')))).toBe(false);
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 844 } });
  const phone = await context.newPage(); await phone.goto('http://127.0.0.1:4322/');
  await phone.getByRole('button', { name: 'Enlarge café photo', exact: true }).tap({ position: { x: 80, y: 120 } });
  const mobile = phone.getByRole('dialog', { name: 'After Coffee café enlarged photo', exact: true });
  await mobile.getByRole('button', { name: 'Next photo', exact: true }).tap();
  await expect(mobile.getByRole('status')).toHaveText('Photo 2 of 10');
  const frame = await mobile.boundingBox(); expect(frame.x).toBeGreaterThanOrEqual(0); expect(frame.x + frame.width).toBeLessThanOrEqual(320);
  await mobile.getByRole('button', { name: 'Close enlarged café photo' }).tap(); await expect(mobile).toBeHidden();
  await context.close();
});

test('glass door opens on arrival and departure, connects to dining and shares pause and reset', async ({ page }) => {
  await page.goto('/#visit');
  const scene = page.locator('[data-corner-walk]'), toggle = scene.locator('[data-walk-toggle]');
  const outsideDoor = scene.locator('[data-outside-door]'), interiorDoor = scene.locator('[data-interior-door]');
  const finish = async () => scene.locator('[data-walker]:visible').evaluate(el => el.getAnimations().forEach(animation => animation.finish()));
  await scene.scrollIntoViewIfNeeded(); await toggle.click(); await toggle.click();
  await scene.locator('[data-walker=outside]').evaluate(el => el.getAnimations().forEach(animation => animation.currentTime = 2800));
  await outsideDoor.evaluate(el => el.getAnimations().forEach(animation => animation.currentTime = 2800));
  await expect(outsideDoor).not.toHaveCSS('transform', 'none');
  expect(await outsideDoor.evaluate(el => el.getAnimations().every(animation => animation.playState === 'paused'))).toBe(true);
  const time = await outsideDoor.evaluate(el => el.getAnimations()[0].currentTime);
  await scene.locator('[data-walk-switch]').first().click();
  expect(await outsideDoor.evaluate(el => el.getAnimations()[0].currentTime)).toBe(time);
  await toggle.click(); await finish(); await expect(scene).toHaveAttribute('data-walk-state', 'dining');
  expect(await interiorDoor.evaluate(el => el.getAnimations().length)).toBe(1);
  await finish(); await finish(); await expect(scene).toHaveAttribute('data-walk-state', 'awaiting-order');
  await scene.getByRole('button', { name: 'After drinks', exact: true }).click();
  await finish(); await finish(); await expect(scene).toHaveAttribute('data-walk-state', 'return-dining');
  await finish(); await expect(scene).toHaveAttribute('data-walk-state', 'exit');
  await toggle.click();
  await outsideDoor.evaluate(el => el.getAnimations().forEach(animation => animation.currentTime = 700));
  await expect(outsideDoor).not.toHaveCSS('transform', 'none');
  await scene.getByRole('button', { name: 'Reset the walk to the beginning' }).click();
  expect(await outsideDoor.evaluate(el => el.getAnimations().length)).toBe(0);
  await expect(outsideDoor).toHaveCSS('transform', 'none');
  await expect(interiorDoor).toHaveCSS('opacity', '0');
  await expect(scene).toHaveAttribute('data-walk-state', 'idle');
});

test('five-step café journey waits for an order, loops with the chosen item and preserves playback controls', async ({ page, browser }) => {
  await page.goto('/?menu=Pasta#visit');
  const scene = page.locator('[data-corner-walk]'), toggle = scene.locator('[data-walk-toggle]');
  const reset = scene.getByRole('button', { name: 'Reset the walk to the beginning' });
  const finish = async () => { await scene.locator('[data-walker]:visible').evaluate(el => el.getAnimations().forEach(a => a.finish())); };
  await scene.scrollIntoViewIfNeeded(); await expect(scene).toHaveAttribute('data-walk-state', 'idle');
  await toggle.click(); await expect(scene).toHaveAttribute('data-walk-state', 'arrival');
  await toggle.click(); await expect(scene).toHaveAttribute('data-paused', 'true');
  const moving = scene.locator('[data-walker]:visible');
  const animation = await moving.evaluateHandle(el => el.getAnimations()[0]);
  const time = await animation.evaluate(a => a.currentTime);
  await scene.locator('[data-walk-switch]').first().click();
  await expect(scene).toHaveAttribute('data-visitor', 'girl'); expect(await animation.evaluate(a => a.currentTime)).toBe(time);
  await toggle.click(); await expect(scene).toHaveAttribute('data-paused', 'false');
  await reset.click(); await expect(scene).toHaveAttribute('data-walk-state', 'idle');
  for (const [label, order] of [['After drinks', 'drinks'], ['Pasta', 'pasta'], ['Pastry', 'pastry']]) {
    await toggle.click(); await finish(); await expect(scene).toHaveAttribute('data-walk-state', 'dining');
    await finish(); await expect(scene).toHaveAttribute('data-walk-state', 'counter-in');
    await finish(); await expect(scene).toHaveAttribute('data-walk-state', 'awaiting-order');
    await expect(toggle).toBeDisabled(); await expect(scene.locator('[data-walker]:visible')).toHaveCount(1);
    expect(await scene.locator('[data-walker]:visible').evaluate(el => el.getAnimations().length)).toBe(0);
    await scene.getByRole('button', { name: label, exact: true }).click();
    await expect(scene).toHaveAttribute('data-walk-state', 'pickup');
    await expect(scene).toHaveAttribute('data-order', order); await expect(scene).toHaveAttribute('data-cup', 'false');
    await finish(); await expect(scene).toHaveAttribute('data-walk-state', 'counter-out'); await expect(scene).toHaveAttribute('data-cup', 'true');
    await expect(scene.locator(`[data-walker]:visible .takeaway-${order === 'drinks' ? 'drinks' : order}`)).toBeVisible();
    await finish(); await expect(scene).toHaveAttribute('data-walk-state', 'return-dining');
    await finish(); await expect(scene).toHaveAttribute('data-walk-state', 'exit');
    await finish(); await expect(scene).toHaveAttribute('data-walk-state', 'loop-rest');
    await finish(); await expect(scene).toHaveAttribute('data-walk-state', 'arrival'); await expect(scene).toHaveAttribute('data-round', '2');
    await reset.click();
  }
  await page.emulateMedia({ reducedMotion: 'reduce' }); await toggle.click();
  await expect(scene).toHaveAttribute('data-walk-state', 'awaiting-order');
  await scene.getByRole('button', { name: 'Pasta', exact: true }).click();
  await expect(scene).toHaveAttribute('data-walk-state', 'complete');
  expect(await scene.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 844 }, reducedMotion: 'reduce' });
  const phone = await context.newPage(); await phone.goto('http://127.0.0.1:4322/#visit');
  const mobile = phone.locator('[data-corner-walk]'); await mobile.locator('[data-walk-toggle]').tap();
  await expect(mobile).toHaveAttribute('data-walk-state', 'awaiting-order');
  await mobile.getByRole('button', { name: 'Pastry', exact: true }).tap(); await expect(mobile).toHaveAttribute('data-order', 'pastry');
  expect(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await context.close();
});

test('mobile release audit checks touch controls, final photos, viewport fit and runtime or asset errors', async ({ browser }) => {
  test.setTimeout(180000);
  const report = [];
  for (const [width, height] of [[320, 844], [360, 844], [390, 844], [430, 932], [768, 1024], [844, 390]]) {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width, height } });
    const page = await context.newPage(), errors = [];
    page.on('pageerror', error => errors.push(`JavaScript: ${error.message}`));
    page.on('console', message => { if (message.type() === 'error') errors.push(`Console: ${message.text()}`); });
    page.on('response', response => { if (response.status() >= 400) errors.push(`HTTP ${response.status()}: ${response.url()}`); });
    page.on('requestfailed', request => errors.push(`Request failed: ${request.url()}`));
    await page.goto('http://127.0.0.1:4322/'); await page.evaluate(() => document.fonts.ready);
    const fit = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await fit();
    const nav = page.locator('#navigation');
    await expect(nav).toBeVisible(); await expect(page.locator('.nav-toggle')).toHaveCount(0);
    await page.getByRole('button', { name: 'Enlarge café photo', exact: true }).tap({ position: { x: 80, y: 120 } });
    const viewer = page.getByRole('dialog', { name: 'After Coffee café enlarged photo', exact: true });
    await viewer.getByRole('button', { name: 'Previous photo', exact: true }).tap();
    await expect(viewer.getByRole('status')).toHaveText('Photo 10 of 10');
    await expect(viewer.locator('img')).toHaveAttribute('src', /takeaway-and-pastry-1280\.webp$/);
    await viewer.getByRole('button', { name: 'Previous photo', exact: true }).tap();
    await expect(viewer.getByRole('status')).toHaveText('Photo 9 of 10');
    await expect(viewer.locator('img')).toHaveAttribute('src', /iced-drinks-at-the-window-1280\.webp$/);
    const frame = await viewer.boundingBox();
    expect(frame.x).toBeGreaterThanOrEqual(0); expect(frame.y).toBeGreaterThanOrEqual(0);
    expect(frame.x + frame.width).toBeLessThanOrEqual(width); expect(frame.y + frame.height).toBeLessThanOrEqual(height);
    await viewer.getByRole('button', { name: 'Close enlarged café photo' }).tap();
    const search = page.getByRole('searchbox', { name: 'Search drinks', exact: true });
    await search.fill('classic latte'); await expect(page.locator('[data-menu-item]:visible')).toHaveCount(1);
    const latte = page.locator('#classic-latte'); await latte.locator('[data-composition-trigger]').tap();
    await expect(latte.locator('.drink-composition')).toBeVisible();
    await latte.getByRole('button', { name: 'Hot', exact: true }).tap();
    await expect(latte.locator('.drink-art')).toHaveAttribute('data-temperature', 'hot');
    await expect(latte.locator('.drink-prices dd:visible')).toHaveText(['₱90']);
    await page.getByRole('button', { name: 'Take-out (cup)', exact: true }).tap();
    await latte.getByRole('button', { name: 'Iced', exact: true }).tap();
    await expect(latte.locator('.drink-prices dd:visible')).toHaveText(['₱80', '₱90']); await fit();
    await page.getByRole('button', { name: 'plan your Visit', exact: true }).tap();
    const visit = page.getByRole('dialog', { name: 'Meet you in Gagalangin.', exact: true });
    await expect(visit).toBeVisible(); await visit.getByRole('button', { name: 'Close', exact: true }).tap();
    const clock = page.getByRole('button', { name: 'After Coffee clock and opening status', exact: true });
    await clock.tap(); await expect(clock).toHaveAttribute('aria-expanded', 'true');
    await clock.tap(); await expect(clock).toHaveAttribute('aria-expanded', 'false');
    const scene = page.locator('[data-corner-walk]'), toggle = scene.locator('[data-walk-toggle]');
    await expect(toggle).toHaveCSS('-webkit-tap-highlight-color', 'rgba(0, 0, 0, 0)');
    await toggle.tap(); await toggle.tap(); await expect(scene).toHaveAttribute('data-paused', 'true');
    await scene.locator('[data-walk-switch]').first().tap(); await expect(scene).toHaveAttribute('data-visitor', 'girl');
    await expect(scene).toHaveAttribute('data-paused', 'true'); await toggle.tap();
    for (const phase of ['dining', 'counter-in', 'awaiting-order']) {
      await scene.locator('[data-walker]:visible').evaluate(el => el.getAnimations().forEach(a => a.finish()));
      await expect(scene).toHaveAttribute('data-walk-state', phase);
    }
    await scene.getByRole('button', { name: 'Pasta', exact: true }).tap();
    await expect(scene).toHaveAttribute('data-order', 'pasta');
    await scene.locator('[data-walker]:visible').evaluate(el => el.getAnimations().forEach(a => a.finish()));
    await expect(scene).toHaveAttribute('data-cup', 'true');
    await scene.getByRole('button', { name: 'Reset the walk to the beginning' }).tap();
    await expect(scene).toHaveAttribute('data-walk-state', 'idle'); await fit();
    await expect(page.locator('.email-link')).toHaveCSS('text-decoration-line', 'none');
    await expect(page.locator('.footer-signature')).toHaveText('Your coffee, uniquely crafted since 2023.');
    const footerBoxes = await page.locator('.footer-bottom > *').evaluateAll(elements => elements.map(el => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, right: r.right, bottom: r.bottom }; }));
    for (const [i, a] of footerBoxes.entries()) {
      expect(a.x).toBeGreaterThanOrEqual(0); expect(a.right).toBeLessThanOrEqual(width);
      for (const b of footerBoxes.slice(i + 1)) expect(a.right <= b.x || b.right <= a.x || a.bottom <= b.y || b.bottom <= a.y).toBe(true);
    }
    await page.locator('[data-filter="Pasta"]').tap();
    await expect(page.locator('.pastry-plate:visible')).toHaveCount(11);
    await fit();
    if (width === 390) await scene.screenshot({ path: 'work/qa/mobile-release-journey.png' });
    expect(errors).toEqual([]); report.push({ width, height, touch: true, errors });
    await context.close();
  }
  require('node:fs').writeFileSync('work/qa/mobile-release-latest.json', JSON.stringify(report, null, 2));
});

test('guest notes persist across independent browsers, use literal text and keep real links', async ({ browser }) => {
  const a = await browser.newContext(), b = await browser.newContext();
  const page = await a.newPage(), reader = await b.newPage();
  const created = [];
  try {
    await page.goto('http://127.0.0.1:4322/#visit');
    const book = page.locator('[data-guestbook]');
    await book.locator('summary').click();
    await book.getByRole('radio', { name: 'Female', exact: true }).check();
    await book.locator('[name=name]').fill('Browser test visitor');
    await book.locator('[name=location]').fill('Test location');
    const text = `TEST ONLY ${Date.now()} <img src=x onerror=alert(1)>`;
    await book.locator('[name=message]').fill(text);
    const posted = page.waitForResponse(response => response.url().endsWith('/api/guestbook') && response.request().method() === 'POST');
    await book.getByRole('button', { name: 'Pin your note' }).click();
    const result = await (await posted).json(); created.push(result.note.id);
    await expect(book.locator('[data-note-message]').filter({ hasText: text })).toBeVisible();
    await reader.goto('http://127.0.0.1:4322/#visit');
    await reader.locator('[data-guestbook]').scrollIntoViewIfNeeded();
    const note = reader.locator('.guest-note').filter({ hasText: text });
    await expect(note).toBeVisible(); await expect(note.locator('use')).toHaveAttribute('href', '#note-avatar-female');
    await expect(note.locator('[data-note-name]')).toHaveText('Browser test visitor');
    await expect(note.locator('img')).toHaveCount(0);
    await reader.reload(); await expect(reader.locator('.guest-note').filter({ hasText: text })).toBeVisible();
    const google = page.getByRole('link', { name: /Visit Google reviews/ });
    await expect(google).toHaveAttribute('href', /#lrd=0x3397b5dc4742ce11:0x6794c42b2a3b922a,1/);
    const email = new URL(await page.getByRole('link', { name: /Write to After Coffee/ }).getAttribute('href'));
    expect(email.searchParams.get('to')).toBe('aftercph@gmail.com'); expect(email.searchParams.get('su')).toBe('A suggestion for After Coffee');
  } finally {
    await a.close(); await b.close();
    const { unlink } = require('node:fs/promises');
    for (const id of created) { expect(id).toMatch(/^\d+-[a-f0-9-]+$/); await unlink(require('node:path').join(process.cwd(), 'work', 'guestbook-preview', `${id}.json`)); }
  }
});

test('guestbook form fits mobile, preserves unsaved text on failure and respects reduced motion', async ({ browser }) => {
  for (const width of [320, 390, 768]) {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width, height: 844 }, reducedMotion: 'reduce' });
    const page = await context.newPage(); await page.goto('http://127.0.0.1:4322/#visit');
    const book = page.locator('[data-guestbook]'); await book.locator('summary').tap();
    await book.locator('[name=message]').fill('TEST ONLY — unsaved message for error handling.');
    await page.route('**/api/guestbook*', route => route.request().method() === 'POST' ? route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'Test storage unavailable; please try again.' }) }) : route.continue());
    await book.getByRole('button', { name: 'Pin your note' }).tap();
    await expect(book.getByRole('status')).toHaveText('Test storage unavailable; please try again.');
    await expect(book.locator('[name=message]')).toHaveValue('TEST ONLY — unsaved message for error handling.');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const field of await book.locator('input:not([tabindex="-1"]),textarea,select').all()) {
      const box = await field.boundingBox(); if (box) { expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(width); }
    }
    await context.close();
  }
});

test('50 guest notes stay compact at home and paginate without overlap on desktop and mobile', async ({ browser }) => {
  const samples = Array.from({ length: 50 }, (_, i) => ({ id: `${1762387200000 + i}-abcd`, name: i === 49 ? 'X'.repeat(40) : `Layout sample ${i + 1}`, location: i === 49 ? 'Y'.repeat(60) : 'Example location', avatar: i % 2 ? 'female' : 'male', topic: 'visit', message: i === 49 ? 'Z'.repeat(600) : 'Layout sample only. This text checks that visitor notes have room to wrap.', createdAt: '2026-11-06T00:00:00Z' })).reverse();
  for (const width of [1440, 768, 390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 }, hasTouch: width < 1000, isMobile: width < 1000, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.route('**/api/guestbook*', route => {
      const url = new URL(route.request().url()), limit = Number(url.searchParams.get('limit') || 12), before = url.searchParams.get('before');
      const eligible = before ? samples.filter(note => note.id < before) : samples;
      const notes = eligible.slice(0, limit);
      return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ notes, total: 50, nextCursor: eligible.length > limit ? notes.at(-1).id : null, mode: 'preview' }) });
    });
    await page.goto('http://127.0.0.1:4322/#visit');
    await page.locator('[data-guestbook]').scrollIntoViewIfNeeded();
    await expect(page.locator('.guest-note')).toHaveCount(4);
    await page.getByRole('link', { name: 'Read all guest notes' }).click();
    await expect(page).toHaveURL(/\/guest-notes\/$/);
    const seen = [];
    for (let number = 1; number <= 5; number++) {
      await expect(page.locator('[data-notes-page]')).toHaveText(`Page ${number}`);
      await expect(page.locator('.guest-note')).toHaveCount(number === 5 ? 2 : 12);
      seen.push(...await page.locator('[data-note-name]').allTextContents());
      const overlaps = await page.locator('.guest-note').evaluateAll(cards => {
        const rects = cards.map(card => card.getBoundingClientRect());
        return rects.some((a, i) => rects.some((b, j) => j > i && a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1));
      });
      expect(overlaps).toBe(false);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (number < 5) await page.getByRole('button', { name: 'Next', exact: true }).click();
    }
    expect(seen).toHaveLength(50); expect(new Set(seen).size).toBe(50);
    await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeDisabled();
    await page.getByRole('button', { name: 'Previous', exact: true }).click();
    await expect(page.locator('[data-notes-page]')).toHaveText('Page 4');
    await context.close();
  }
});

test('eleven distinct pastry drawings animate on click or touch without composition text or prices', async ({ page, browser }) => {
  await page.addInitScript(() => { window.pastryMotion = []; const animate = Element.prototype.animate; Element.prototype.animate = function(frames, options) { if (this.closest('[data-pastry-item]')) window.pastryMotion.push({ part: this.getAttribute('class'), frames }); return animate.call(this, frames, options); }; });
  await page.goto('/?menu=Pasta');
  await expect(page.locator('[data-pastry-item]')).toHaveCount(11);
  const names = require('../src/data/pastries.json').map(pastry => pastry.name);
  await expect(page.locator('[data-pastry-item] h5')).toHaveText(names);
  expect(await page.locator('.pastry-menu').evaluate(el => !!(document.querySelector('.pasta-grid').compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  for (const card of await page.locator('[data-pastry-item]').all()) {
    await expect(card.locator('.pastry-plate')).toHaveCount(1);
    const before = await page.evaluate(() => window.pastryMotion.length);
    await card.getByRole('button').click();
    expect(await page.evaluate(() => window.pastryMotion.length)).toBeGreaterThan(before);
    await expect(card.locator('.drink-composition')).toHaveCount(0);
    expect(await card.textContent()).not.toContain('₱');
  }
  const quiche = await page.locator('#spinach-cheese-quiche svg').innerHTML();
  const spinach = await page.locator('#spinach-croissant svg').innerHTML();
  expect(quiche).not.toBe(spinach);
  const detail = page.locator('#spinach-cheese-quiche [data-art-ingredient]').first();
  await detail.locator('.ingredient-hit path').first().hover(); await expect(detail.locator(':scope > .ingredient-visual')).not.toHaveCSS('transform', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const before = await page.evaluate(() => window.pastryMotion.length);
  await page.locator('#butter-croissant button').click(); expect(await page.evaluate(() => window.pastryMotion.length)).toBe(before);
  const context = await browser.newContext({ viewport: { width: 320, height: 844 }, hasTouch: true, isMobile: true });
  const phone = await context.newPage(); await phone.goto('http://127.0.0.1:4322/?menu=Pasta');
  await phone.locator('#strawberry-danish button').tap();
  expect(await phone.locator('#strawberry-danish .pastry-body').evaluate(el => el.getAnimations().length)).toBeGreaterThan(0);
  expect(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await context.close();
});

test('all drinks animate as one illustration and ten page bands retain readable contrast', async ({ page }) => {
  await page.addInitScript(() => {
    window.recordedMotion = new WeakMap();
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      window.recordedMotion.set(this, frames);
      return animate.call(this, frames, options);
    };
  });
  await page.goto('/');
  for (const item of await page.locator('[data-menu-item]').all()) {
    await item.locator('[data-composition-trigger]').click();
    const art = item.locator('.drink-art, .viet-drink-art');
    expect(await art.evaluate(svg => window.recordedMotion.get(svg)?.some(frame => String(frame.transform).includes('rotate')))).toBe(true);
    await expect(art).toHaveAttribute('data-temperature', 'iced');
  }
  const first = page.locator('#americano');
  await first.locator('[data-composition-trigger]').focus(); await page.keyboard.press('Enter');
  expect(await first.locator('svg').evaluate(svg => svg.getAnimations().length)).toBe(0);
  await first.locator('[data-composition-trigger]').click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await first.locator('svg').evaluate(svg => svg.getAnimations({ subtree: true }).length)).toBe(0);
  const bands = await page.evaluate(() => {
    const luminance = color => {
      const channels = color.match(/[\d.]+/g).slice(0, 3).map(Number).map(n => { n /= 255; return n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4; });
      return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
    };
    const sections = ['body', '.signatures', '.menu-surface', '.offers-intro-band', '.boxes-panel', '.cart-panel', '.event-feature', '.offer-contact', '.visit-section', '.site-footer'];
    const controls = ['.filter-group button[aria-pressed=true]', '.vessel-group button[aria-pressed=true]', '.temperature-group button[aria-pressed=true]', '.header-socials a', '.hero-description'];
    return [...sections, ...controls].map(selector => {
      const style = getComputedStyle(document.querySelector(selector));
      const background = selector === '.hero-description' ? getComputedStyle(document.body).backgroundColor : style.backgroundColor;
      const bg = luminance(background), fg = luminance(style.color);
      return { selector, luminance: bg, background: style.backgroundColor, contrast: (Math.max(bg, fg) + .05) / (Math.min(bg, fg) + .05) };
    });
  });
  expect(new Set(bands.slice(0, 10).map(band => band.background)).size).toBe(10);
  expect(bands[0].luminance).toBeGreaterThan(.85);
  expect(bands[4].luminance).toBeLessThan(.2);
  expect(bands[8].luminance).toBeGreaterThan(.85);
  expect(bands[9].luminance).toBeLessThan(.05);
  expect(new Set(bands.slice(10, 13).map(band => band.background)).size).toBe(1);
  for (const band of bands) expect(band.contrast, band.selector).toBeGreaterThanOrEqual(4.5);
});

test('offer galleries keep table setups first and support selection, keyboard, touch and reduced motion', async ({ page, browser }) => {
  await page.goto('/?menu=Pasta#offers');
  const offers = page.locator('#offers');
  await expect(offers).toBeVisible();
  await expect(offers.locator('article > .offer-copy h3, article > .wrap > .event-intro h3')).toHaveText(['Coffee boxand bottles.', 'After,on the move.', 'Event at After.']);
  await expect(offers.locator('[data-offer-gallery]')).toHaveCount(4);
  const tables = page.getByRole('region', { name: 'Table setups photos', exact: true });
  const details = page.getByRole('region', { name: 'Event details photos', exact: true });
  expect(await tables.evaluate(el => !!(el.compareDocumentPosition(document.querySelector('.event-details')) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await expect(tables.locator('.gallery-photo:visible img')).toHaveAttribute('src', /15-long-table-blue/);
  await expect(tables.locator('[data-gallery-index]')).toHaveCount(10);
  for (const gallery of await offers.locator('[data-offer-gallery]').all()) {
    await gallery.locator('[data-gallery-step="1"]').click();
    await expect(gallery.locator('[data-gallery-count]')).toHaveText('02');
    await expect(gallery.locator('.gallery-photo:visible')).toHaveCount(1);
    await expect(gallery.locator('[data-gallery-index="1"]')).toHaveAttribute('aria-current', 'true');
    const last = gallery.locator('[data-gallery-index]').last();
    await last.focus();
    await page.keyboard.press('Enter');
    await expect(last).toHaveAttribute('aria-current', 'true');
    await gallery.locator('[data-gallery-step="1"]').click();
    await expect(gallery.locator('[data-gallery-count]')).toHaveText('01');
    await expect(gallery.locator('.gallery-photo:visible img')).toHaveJSProperty('complete', true);
    expect(await gallery.locator('.gallery-photo:visible img').evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(details.locator('[data-gallery-count]')).toHaveText('01');
  await expect(offers.locator('.box-photos')).toHaveCSS('transform', 'none');
  await expect(offers.locator('.photo-open')).toHaveCount(0);
  const backgrounds = await offers.locator('.boxes-panel, .cart-panel, .event-feature').evaluateAll(panels => panels.map(panel => getComputedStyle(panel).backgroundColor));
  expect(new Set(backgrounds).size).toBe(3);
  for (const rail of await offers.locator('.gallery-thumbnails').all()) {
    await expect(rail).toHaveCSS('overflow-x', 'auto');
    expect(await rail.evaluate(el => getComputedStyle(el).scrollbarWidth)).not.toBe('none');
  }
  const initialURL = page.url();
  const zoom = tables.locator('.gallery-photo:visible');
  await zoom.click();
  const viewer = tables.getByRole('dialog', { name: 'Table setups enlarged photo' });
  await expect(viewer).toBeVisible();
  await expect(viewer.locator('img')).toHaveAttribute('src', /15-long-table-blue-1280.webp/);
  await expect(viewer.getByRole('button', { name: 'Close enlarged photo' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  await expect(zoom).toBeFocused();
  await zoom.click();
  await viewer.getByRole('button', { name: 'Close enlarged photo' }).click();
  await expect(viewer).toBeHidden();
  expect(page.url()).toBe(initialURL);
  expect(page.context().pages()).toHaveLength(1);
  await expect(offers.getByRole('link', { name: /Contact us for inquiries/ })).toHaveAttribute('href', 'tel:+639496238146');
  await expect(offers.locator('.offer-socials a')).toHaveCount(3);
  for (const link of await offers.locator('.offer-socials a').all()) await expect(link).toHaveAttribute('target', '_blank');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await tables.locator('[data-gallery-step="1"]').click();
  expect(await tables.locator('.gallery-photo:visible').evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  const mobile = await browser.newContext({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });
  const phone = await mobile.newPage();
  await phone.goto('http://127.0.0.1:4322/#offers');
  await phone.locator('#offers [data-gallery-step="1"]').first().tap();
  await expect(phone.locator('#offers [data-gallery-count]').first()).toHaveText('02');
  await phone.locator('#offers .gallery-photo:visible').first().tap();
  const mobileViewer = phone.getByRole('dialog', { name: 'Coffee box and bottles enlarged photo' });
  await expect(mobileViewer).toBeVisible();
  expect(await mobileViewer.evaluate(el => { const r = el.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; })).toBe(true);
  await mobileViewer.getByRole('button', { name: 'Close enlarged photo' }).tap();
  await expect(mobileViewer).toBeHidden();
  for (const width of [320, 390, 700, 768, 1050, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await offers.evaluate(section => [...section.querySelectorAll('.gallery-stage, .offer-copy, .event-intro, .offer-contact-inner')].every(el => { const r = el.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }))).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await mobile.close();
});

test('only drawn ingredient parts animate on hover; composition text remains click-only', async ({ page, browser }) => {
  await page.goto('/?menu=Pasta');
  const card = page.locator('#truffle-pasta');
  const trigger = card.locator('[data-composition-trigger]');
  await trigger.hover();
  await expect(card.locator('.drink-composition')).toBeHidden();
  const mushroom = card.locator('[data-art-ingredient="mushroom"]').first();
  const mushroomVisual = mushroom.locator('.ingredient-visual');
  await expect(mushroom).toBeVisible();
  const mushroomHitTransform = await mushroom.locator('.ingredient-hit').evaluate(el => getComputedStyle(el).transform);
  mkdirSync('work/qa', { recursive: true });
  await page.mouse.move(0, 0);
  await card.screenshot({ path: 'work/qa/ingredient-rest.png' });
  await mushroom.hover();
  await expect(mushroomVisual).not.toHaveCSS('transform', 'none');
  await expect(mushroom.locator('.ingredient-hit')).toHaveCSS('transform', mushroomHitTransform);
  await expect(card.locator('.pasta-art')).toHaveCSS('transform', 'none');
  await expect(card.locator('.pasta-art>ellipse').first()).toHaveCSS('transform', 'none');
  await expect(card.locator('[data-art-ingredient="bread"] .ingredient-visual').first()).toHaveCSS('transform', 'none');
  await expect(card.locator('.drink-composition')).toBeHidden();
  await card.screenshot({ path: 'work/qa/ingredient-mushroom-hover.png' });
  await page.mouse.move(0, 0);
  await expect(mushroomVisual).toHaveCSS('transform', 'none');
  await trigger.click();
  await expect(card.locator('.drink-composition')).toBeVisible();
  expect(await card.locator('.drink-composition').evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  await card.locator('.composition-list li').first().hover();
  await expect(card.locator('.composition-list li').first()).toHaveCSS('transform', 'none');
  await page.mouse.move(0, 0);
  await expect(card.locator('.drink-composition')).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await mushroom.hover();
  await expect(mushroomVisual).toHaveCSS('transform', 'none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const coffeeFilter = page.getByRole('button', { name: 'coffee-based', exact: true });
  await coffeeFilter.hover();
  await expect(coffeeFilter).toHaveCSS('translate', '0px -3px');
  await coffeeFilter.click();
  const latte = page.locator('#classic-latte');
  const surface = latte.locator('.iced-only .glass-only [data-art-ingredient="surface"]').first();
  await surface.hover();
  await expect(surface.locator('.ingredient-visual')).not.toHaveCSS('transform', 'none');
  await expect(latte.locator('.drink-composition')).toBeHidden();
  await expect(latte.locator('.drink-art')).toHaveAttribute('data-temperature', 'iced');
  await expect(latte.locator('.drink-prices dd:visible')).toHaveText(['₱80', '₱90']);
  const liquid = latte.locator('.iced-only .glass-only [data-art-ingredient="liquid"]');
  const { x, y, width, height } = await liquid.locator('.ingredient-hit').boundingBox();
  await page.mouse.down();
  await page.mouse.move(x + width / 2, y + height * .75, { steps: 8 });
  await expect(liquid.locator('.ingredient-visual')).not.toHaveCSS('transform', 'none');
  await page.mouse.up();
  await expect(latte.locator('.drink-composition')).toBeHidden();
  await latte.locator('.drink-visual').screenshot({ path: 'work/qa/ingredient-sweep.png' });
  await surface.click();
  await expect(latte.locator('.drink-composition')).toBeVisible();
  await latte.getByRole('button', { name: 'Hot', exact: true }).click();
  await page.getByRole('button', { name: 'Take-out (cup)', exact: true }).click();
  const hotMilkArt = latte.locator('.hot-only .takeaway-only [data-art-ingredient="milk-art"]');
  await hotMilkArt.hover();
  await expect(hotMilkArt.locator('.ingredient-visual')).not.toHaveCSS('transform', 'none');
  await expect(latte.locator('.drink-art')).toHaveCSS('transform', 'none');
  await expect(latte.locator('.drink-prices dd:visible')).toHaveText(['₱90']);
  await latte.screenshot({ path: 'work/qa/ingredient-hot-milk-hover.png' });
  await page.mouse.move(0, 0);
  await page.getByRole('button', { name: 'All drinks', exact: true }).click();
  const counts = await page.locator('[data-menu-item]').evaluateAll(cards => cards.map(card => card.querySelectorAll(':scope svg>.iced-only [data-art-ingredient]').length));
  expect(counts.every(count => count > 0)).toBe(true);
  const ids = await page.locator('[id]').evaluateAll(nodes => nodes.map(node => node.id));
  expect(new Set(ids).size).toBe(ids.length);
  const touch = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  const phone = await touch.newPage();
  await phone.goto('http://127.0.0.1:4322/?menu=Pasta');
  const phonePart = phone.locator('#lasagna [data-art-ingredient="cheese"]').first();
  await phonePart.dispatchEvent('pointerenter', { pointerType: 'touch' });
  await expect(phonePart.locator('.ingredient-visual')).toHaveCSS('transform', 'none');
  const phoneTrigger = phone.locator('#lasagna [data-composition-trigger]');
  await expect(phone.locator('#lasagna-composition')).toBeHidden();
  await phoneTrigger.tap();
  await expect(phone.locator('#lasagna-composition')).toBeVisible();
  await phoneTrigger.tap();
  await expect(phone.locator('#lasagna-composition')).toBeHidden();
  await touch.close();
});

test('egg coffees have hot dine-in and take-out artwork with the supplied prices', async ({ page }) => {
  await page.goto('/?menu=Viet-Coffee');
  for (const [id, price] of [['classic-egg-coffee', '₱130'], ['grilled-egg-coffee', '₱140']]) {
    const card = page.locator(`#${id}`);
    await card.getByRole('button', { name: 'Hot', exact: true }).click();
    await expect(card.locator('.viet-drink-art')).toHaveAttribute('data-temperature', 'hot');
    await expect(card.locator('.hot-only .glass-only')).toBeVisible();
    await expect(card.locator('.iced-only')).toBeHidden();
    await expect(card.locator('.drink-prices dt:visible')).toHaveText(['Hot (1 size only)']);
    await expect(card.locator('.drink-prices dd:visible')).toHaveText([price]);
    await card.locator('[data-composition-trigger]').click();
    await expect(card.locator('.composition-label')).toHaveText('In your cup');
    await expect(card.locator('.drink-composition')).not.toContainText('Draft description');
    await expect(card.locator('.viet-drink-art')).toHaveAttribute('data-temperature', 'hot');
  }
  await page.getByRole('button', { name: 'Take-out (cup)', exact: true }).click();
  for (const id of ['classic-egg-coffee', 'grilled-egg-coffee']) {
    await expect(page.locator(`#${id} .hot-only .takeaway-only`)).toBeVisible();
    await expect(page.locator(`#${id} .hot-only .glass-only`)).toBeHidden();
  }
  await page.locator('.drink-grid').screenshot({ path: 'work/qa/viet-egg-hot-takeaway.png', animations: 'disabled' });
  await page.getByRole('button', { name: 'Dine-in (glass)', exact: true }).click();
  await page.locator('.drink-grid').screenshot({ path: 'work/qa/viet-egg-hot-dine-in.png', animations: 'disabled' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#grilled-egg-coffee').screenshot({ path: 'work/qa/viet-egg-hot-mobile.png', animations: 'disabled' });
  const iced = page.locator('#grilled-egg-coffee').getByRole('button', { name: 'Iced', exact: true });
  await iced.focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#grilled-egg-coffee .drink-prices dd:visible')).toHaveText(['₱140']);
  expect(await page.locator('#grilled-egg-coffee .viet-drink-art').evaluate(svg => svg.getAnimations({ subtree: true }).length)).toBe(0);
});

test('Viet takeout cups keep coffee fixed and egg foam layers joined during hover', async ({ page }) => {
  await page.goto('/?menu=Viet-Coffee');
  await page.getByRole('button', { name: 'Take-out (cup)', exact: true }).click();
  for (const id of ['ca-phe-sua-da', 'salty-coffee', 'classic-egg-coffee', 'grilled-egg-coffee']) {
    const card = page.locator(`#${id}`);
    const cup = card.locator('.iced-only .takeaway-only');
    await expect(cup).toBeVisible();
    await expect(card.locator('.iced-only .glass-only')).toBeHidden();
    const coffee = cup.locator('[data-art-ingredient="coffee"]');
    await coffee.hover({ position: { x: 45, y: 85 } });
    await expect(coffee.locator('.ingredient-visual')).toHaveCSS('transform', 'none');
    await expect(card.locator('.drink-composition')).toBeHidden();
    if (id.includes('egg-coffee')) {
      const foam = cup.locator('[data-art-ingredient="egg-foam"]');
      await expect(foam).toHaveCount(1);
      await expect(foam.locator('[data-art-ingredient]')).toHaveCount(0);
      const coating = id === 'grilled-egg-coffee' ? 'toasted-foam' : 'chocolate-powder';
      await expect(foam.locator(`.ingredient-visual [data-art-part="${coating}"]`)).toHaveCount(1);
      await foam.hover();
      await expect(foam.locator(':scope > .ingredient-visual')).not.toHaveCSS('transform', 'none');
      await expect(card.locator('.drink-prices dd:visible')).toHaveText([id === 'grilled-egg-coffee' ? '₱140' : '₱130']);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(foam.locator(':scope > .ingredient-visual')).toHaveCSS('transform', 'none');
      await page.emulateMedia({ reducedMotion: 'no-preference' });
    }
  }
});

test('Pasta has both photo-referenced dishes and shows their compositions', async ({ page }) => {
  await page.goto('/?menu=Pasta');
  await expect(page.locator('[data-food-item]:visible')).toHaveCount(2);
  await expect(page.locator('#menu-count')).toHaveText('2 pasta dishes · 11 pastries · ask about today’s availability');
  const truffle = page.locator('#truffle-pasta');
  const lasagna = page.locator('#lasagna');
  await truffle.locator('[data-composition-trigger]').click();
  await expect(truffle.locator('.drink-composition li')).toHaveText(['Garlic bread', 'Bacon', 'Mushroom', 'Truffle sauce', 'Pasta', 'Parmesan cheese']);
  await expect(truffle.locator('.composition-label')).toHaveText('In your dish');
  await lasagna.locator('[data-composition-trigger]').click();
  await expect(lasagna.locator('.composition-label')).toHaveText('In your dish');
  await expect(lasagna.locator('.drink-composition li')).toHaveText(['Pasta', 'Cheese', 'Lasagna sauce', 'Parsley']);
  await expect(lasagna.locator('.drink-composition')).not.toContainText('Draft description');
  expect(await page.locator('.pasta-section').innerText()).not.toMatch(/₱\d|beef|pork/i);
  await expect(page.locator('.pasta-section').getByRole('link', { name: /Contact the shop/ })).toHaveAttribute('href', /100088184349261/);
  await page.locator('.pasta-section').screenshot({ path: 'work/qa/pasta-dishes-desktop.png', animations: 'disabled' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.pasta-section').screenshot({ path: 'work/qa/pasta-dishes-mobile.png', animations: 'disabled' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'All drinks', exact: true }).click();
  await expect(page.locator('[data-menu-item]:visible')).toHaveCount(33);
  await expect(page.locator('[data-food-item]:visible')).toHaveCount(0);
});

test('Viet drink illustrations follow the four supplied photo appearances', async ({ page }) => {
  await page.goto('/?menu=Viet-Coffee');
  await expect(page.locator('.viet-drink-art')).toHaveCount(4);
  await expect(page.locator('.viet-phin-art')).toHaveCount(0);
  await expect(page.locator('#grilled-egg-coffee [data-viet-detail="toasted-top"]')).toHaveCount(1);
  await expect(page.locator('#classic-egg-coffee [data-viet-detail="chocolate-powder"]')).toHaveCount(1);
  await expect(page.locator('#salty-coffee [data-viet-detail="white-base"]')).toHaveCount(1);
  await expect(page.locator('#ca-phe-sua-da [data-viet-detail="crema-and-ice"]')).toHaveCount(1);
  for (const art of await page.locator('.viet-drink-art').all()) {
    expect(await art.evaluate(svg => [...svg.querySelectorAll('[clip-path],[fill^="url("]')].every(node => {
      const value = node.getAttribute('clip-path') || node.getAttribute('fill');
      const id = value?.match(/url\(#(.+)\)/)?.[1];
      return !id || !!svg.querySelector(`[id="${id}"]`);
    }))).toBe(true);
  }
  await page.locator('.menu-toolbar').evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await page.screenshot({ path: 'work/qa/viet-photo-art-desktop.png' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#ca-phe-sua-da').evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await page.screenshot({ path: 'work/qa/viet-photo-art-mobile.png' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('Who we are opens a coming soon page and Pasta offers daily availability contacts', async ({ page }) => {
  await page.goto('/');
  const about = page.getByRole('link', { name: 'Who we are', exact: true });
  await expect(about).toHaveAttribute('href', '/who-we-are/');
  await about.click();
  await expect(page).toHaveURL(/\/who-we-are\/$/);
  await expect(page).toHaveTitle('Who we are | After Coffee PH');
  await expect(page.getByRole('heading', { name: 'Coming soon…' })).toBeVisible();
  await page.getByRole('link', { name: /Explore the drinks/ }).click();
  await expect(page).toHaveURL(/\/#drinks$/);
  await page.goto('/?menu=Pasta');
  await expect(page.locator('.pasta-section')).toContainText('Stop by or message us to find out which pastries and pasta are available today.');
  await expect(page.locator('.pasta-section').getByRole('link', { name: /Contact the shop/ })).toHaveAttribute('href', /100088184349261/);
  await expect(page.locator('.pasta-section').getByRole('link', { name: /Visit our place/ })).toHaveAttribute('href', '#visit');
  await page.locator('.menu-toolbar').evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await page.screenshot({ path: 'work/qa/pasta-availability-desktop.png' });
  for (const width of [320, 390, 700, 768, 820, 1024, 1178, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (width > 700) expect(await page.locator('.site-header').evaluate(header => header.querySelector('nav').getBoundingClientRect().bottom <= header.getBoundingClientRect().bottom)).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.pasta-section').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'work/qa/pasta-availability-mobile.png' });
  await page.goto('/');
  await page.getByRole('link', { name: 'Who we are', exact: true }).click();
  await expect(page).toHaveURL(/\/who-we-are\/$/);
});

test('cup clicks reveal composition without changing temperature or price', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('#americano');
  const trigger = card.getByRole('button', { name: 'Americano composition', exact: true });
  const panel = card.locator('.drink-composition');
  await expect(trigger).toBeEnabled({ timeout: 1500 });
  await expect(panel).toBeHidden();
  await trigger.click();
  await expect(panel).toBeVisible();
  expect(await panel.evaluate(el => el.getAnimations({ subtree: true }).length)).toBeGreaterThan(0);
  await expect(card.locator('.drink-visual > .drink-composition')).toBeVisible();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(panel.locator('li')).toHaveText(['Espresso', 'Water']);
  await expect(card.locator('.drink-art')).toHaveAttribute('data-temperature', 'iced');
  await expect(card.locator('.drink-prices dd:visible')).toHaveText(['₱70', '₱80']);
  await card.getByRole('button', { name: 'Hot', exact: true }).click();
  await expect(panel).toBeVisible();
  await expect(card.locator('.drink-art')).toHaveAttribute('data-temperature', 'hot');
  await expect(card.locator('.drink-prices dd:visible')).toHaveText(['₱80']);
  await trigger.click({ clickCount: 3, delay: 25 });
  await expect(panel).toBeHidden();
  await expect(card.locator('.drink-art')).toHaveAttribute('data-temperature', 'hot');
  await trigger.focus(); await page.keyboard.press('Enter');
  await expect(panel).toBeVisible();
  expect(await panel.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  await page.keyboard.press('Enter');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await trigger.click();
  await expect(panel).toBeVisible();
  expect(await panel.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  for (const [id, ingredients] of Object.entries(compositionSource)) {
    const item = page.locator(`#${id}`);
    if (id !== 'americano') await item.locator('[data-composition-trigger]').click();
    if (ingredients) await expect(item.locator('.drink-composition li')).toHaveText(ingredients);
    else await expect(item.locator('.drink-composition')).toContainText('Composition details coming soon.');
  }
  await page.locator('#drinks').screenshot({ path: 'work/qa/compositions-desktop.png', animations: 'disabled' });
  await page.setViewportSize({ width: 320, height: 740 });
  await card.screenshot({ path: 'work/qa/composition-mobile.png', animations: 'disabled' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('every drink shows its composition inside its illustration without clipped ingredients', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('[data-menu-item] .drink-visual > .drink-composition')).toHaveCount(33);
  for (const button of await page.locator('[data-menu-item] [data-composition-trigger]').all()) await button.click();
  for (const width of [1440, 1050, 901, 900, 768, 706, 700, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const clipped = await page.locator('[data-menu-item] .drink-composition').evaluateAll(panels => panels.filter(panel => {
      const visual = panel.closest('.drink-visual').getBoundingClientRect();
      const children = [...panel.querySelectorAll('.composition-label, li, .composition-pending')].map(el => el.getBoundingClientRect());
      return children.some(r => r.left < visual.left || r.right > visual.right || r.top < visual.top || r.bottom > visual.bottom - 24);
    }).map(panel => panel.id));
    expect(clipped, `Clipped composition at ${width}px`).toEqual([]);
    await page.locator('#americano').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `work/qa/compositions-inside-${width}.png`, animations: 'disabled' });
  }
});

test('Viet-Coffee precedes Pasta, has only photographed sizes and joins search', async ({ page }) => {
  await page.goto('/?menu=Viet-Coffee');
  await expect(page.locator('[data-filter]').nth(4)).toHaveText('Viet-coffee');
  await expect(page.locator('[data-filter]').nth(5)).toHaveText('pasta and pastries');
  await expect(page.locator('[data-menu-item]:visible')).toHaveCount(4);
  await expect(page.locator('#menu-count')).toHaveText('4 drinks to explore');
  await expect(page.locator('.vessel-group')).toBeVisible();
  await expect(page.locator('.cup-instruction')).toContainText('Use Iced/Hot to view the other glass or cup.');
  for (const [id, sizes, prices] of [
    ['ca-phe-sua-da', ['Mid-cup · 12 oz', 'Full-cup · 16 oz'], ['₱110', '₱120']],
    ['salty-coffee', ['Mid-cup · 12 oz', 'Full-cup · 16 oz'], ['₱130', '₱140']],
    ['classic-egg-coffee', ['Mid-cup · 12 oz'], ['₱130']],
    ['grilled-egg-coffee', ['Mid-cup · 12 oz'], ['₱140']],
  ]) {
    const card = page.locator(`#${id}`);
    await expect(card.locator('.drink-prices dt:visible')).toHaveText(sizes);
    await expect(card.locator('.drink-prices dd:visible')).toHaveText(prices);
    await expect(card.locator('.temperature-group')).toHaveCount(id.includes('egg-coffee') ? 1 : 0);
    await card.locator('[data-composition-trigger]').click();
    await expect(card.locator('.composition-label')).toHaveText('In your cup');
    await expect(card.locator('.drink-composition')).not.toContainText('Draft description');
  }
  await page.locator('.menu-toolbar').evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await page.screenshot({ path: 'work/qa/viet-coffee-desktop.png' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#ca-phe-sua-da').evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await page.screenshot({ path: 'work/qa/viet-coffee-mobile.png' });
  const search = page.getByRole('searchbox', { name: 'Search drinks', exact: true });
  await search.fill('Ca Phe');
  await expect(page.locator('[data-menu-item]:visible')).toHaveCount(1);
  await expect(page.locator('#ca-phe-sua-da')).toBeVisible();
  await search.fill('not a drink');
  await expect(page.locator('.menu-empty')).toBeVisible();
  await page.locator('[data-menu-reset]').click();
  await expect(page.locator('[data-menu-item]:visible')).toHaveCount(33);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('drink prices follow Hot and Iced buttons independently from composition', async ({ page }) => {
  await page.goto('/');
  for (const drink of menuSource) {
    const card = page.locator('[data-menu-item]').filter({ has: page.getByRole('heading', { name: drink.name, exact: true }) });
    const prices = card.locator('.drink-prices');
    await expect(prices.locator('dt:visible')).toHaveText(['Mid-cup · 12 oz', 'Full-cup · 16 oz']);
    await expect(prices.locator('dd:visible')).toHaveText([`₱${drink.prices.icedMid}`, `₱${drink.prices.icedFull}`]);
    if (drink.hot) {
      await card.getByRole('button', { name: 'Hot', exact: true }).click();
      await expect(prices.locator('dt:visible')).toHaveText(['Hot (1 size only)']);
      await expect(prices.locator('dd:visible')).toHaveText([`₱${drink.prices.hot}`]);
      await card.getByRole('button', { name: 'Iced', exact: true }).click();
      await expect(prices.locator('dd:visible')).toHaveText([`₱${drink.prices.icedMid}`, `₱${drink.prices.icedFull}`]);
    }
  }
  const americano = page.locator('#americano');
  const initialHeight = await americano.evaluate(el => el.getBoundingClientRect().height);
  await americano.getByRole('button', { name: 'Hot', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(americano.locator('.drink-prices dt:visible')).toHaveText(['Hot (1 size only)']);
  await expect(americano.locator('.drink-prices dd:visible')).toHaveText(['₱80']);
  expect(await americano.evaluate(el => el.getBoundingClientRect().height)).toBe(initialHeight);
  await page.getByRole('button', { name: 'Take-out (cup)', exact: true }).click();
  await expect(americano.locator('.drink-prices dd:visible')).toHaveText(['₱80']);
  await page.getByRole('button', { name: 'Dine-in (glass)', exact: true }).click();
  await expect(americano.locator('.drink-prices dd:visible')).toHaveText(['₱80']);
  await page.locator('.menu-toolbar').evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await page.screenshot({ path: 'work/qa/menu-prices-desktop.png' });
  await page.setViewportSize({ width: 320, height: 740 });
  await page.locator('#americano').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'work/qa/menu-prices-mobile.png' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await americano.getByRole('button', { name: 'Iced', exact: true }).click();
  await expect(americano.locator('.drink-prices dd:visible')).toHaveText(['₱70', '₱80']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('Pasta follows Viet-Coffee and shows an honest placeholder until details are supplied', async ({ page }) => {
  await page.goto('/?menu=Pasta');
  const pasta = page.getByRole('button', { name: 'pasta and pastries', exact: true });
  await expect(page.locator('[data-filter]').last()).toHaveText('pasta and pastries');
  await expect(page.locator('#pasta-title')).toHaveText('pasta and pastries');
  await expect(page.locator('[data-filter]').nth(4)).toHaveText('Viet-coffee');
  await expect(pasta).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-menu-item]:visible')).toHaveCount(0);
  await expect(page.locator('.pasta-section')).toBeVisible();
  await expect(page.locator('.pasta-section')).toContainText('which pastries and pasta are available today');
  await expect(page.locator('.menu-empty')).toBeHidden();
  await expect(page.locator('.vessel-group')).toBeHidden();
  await expect(page.getByRole('searchbox', { name: 'Search drinks', exact: true })).toBeHidden();
  await expect(page.locator('#menu-count')).toHaveText('2 pasta dishes · 11 pastries · ask about today’s availability');
  await page.getByRole('button', { name: 'non-coffee', exact: true }).click();
  await page.getByRole('searchbox', { name: 'Search drinks', exact: true }).fill('matcha');
  await pasta.click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.pasta-section').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'work/qa/pasta-placeholder-mobile.png' });
  await expect(page.locator('.pasta-section')).toBeVisible();
  await expect(page.locator('.menu-empty')).toBeHidden();
  await page.locator('[data-signature-link]').first().click();
  await expect(page.locator('.pasta-section')).toBeHidden();
  await expect(page.locator('[data-menu-item]:visible')).toHaveCount(33);
  await expect(page.getByRole('searchbox', { name: 'Search drinks', exact: true })).toHaveValue('');
  await expect(page.locator('.vessel-group')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('corrected drink layers and base details match the supplied references', async ({ page }) => {
  await page.goto('/');
  const matcha = page.locator('#ichigo-matcha svg');
  await expect(matcha.locator('[id="menu-ichigo-matcha-foam-cap"]')).toHaveCount(1, { timeout: 1500 });
  const matchaColors = await matcha.locator('linearGradient').first().locator('stop').evaluateAll(stops => stops.map(stop => stop.getAttribute('stop-color')));
  expect(matchaColors[0]).toBe('#73874e');
  expect(matchaColors.at(-1)).toBe('#f1ebd9');
  const bubblegum = page.locator('#bubblegum-latte svg');
  const bubblegumColors = await bubblegum.locator('linearGradient').first().locator('stop').evaluateAll(stops => stops.map(stop => stop.getAttribute('stop-color')));
  expect(bubblegumColors[0]).toBe('#ecd0d4');
  expect(bubblegumColors).toContain('#a8d7db');
  await expect(page.locator('#little-mary-burst-tea [data-art-detail="passion-fruit-seeds"] ellipse')).toHaveCount(18);
  await expect(page.locator('#golden-dust-tea [data-art-detail="nata-de-coco"] path')).toHaveCount(8);
  await expect(page.locator('#golden-dust-tea [data-art-detail="gold-glitter"] circle')).toHaveCount(52);
  const lecheColors = await page.locator('#after-con-leche linearGradient').first().locator('stop').evaluateAll(stops => stops.map(stop => stop.getAttribute('stop-color')));
  expect(lecheColors[0]).toBe('#e7d4af');
  expect(lecheColors.at(-1)).toBe('#94612e');
  const selected = ['ichigo-matcha', 'bubblegum-latte', 'little-mary-burst-tea', 'golden-dust-tea', 'after-con-leche'];
  await page.locator('[data-menu-item]').evaluateAll((items, ids) => items.forEach(item => { item.hidden = !ids.includes(item.id); }), selected);
  await page.locator('.drink-grid').screenshot({ path: 'work/qa/corrected-drinks-glass.png', animations: 'disabled' });
  await page.getByRole('button', { name: 'Take-out (cup)', exact: true }).click();
  await page.locator('.drink-grid').screenshot({ path: 'work/qa/corrected-drinks-takeaway.png', animations: 'disabled' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => document.activeElement?.blur());
  await page.mouse.move(0, 0);
  await page.locator('.drink-grid').screenshot({ path: 'work/qa/corrected-drinks-mobile.png', animations: 'disabled' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('temperature buttons retain interruptible motion and accessible instant alternatives', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('#morning-crunch-latte');
  const hot = card.getByRole('button', { name: 'Hot', exact: true });
  const iced = card.getByRole('button', { name: 'Iced', exact: true });
  const art = card.locator('svg.drink-art');
  await art.evaluate(svg => svg.addEventListener('transitionrun', event => { if (event.propertyName === 'opacity') svg.dataset.sawTemperatureTransition = 'true'; }));
  await hot.click();
  await expect(art).toHaveAttribute('data-saw-temperature-transition', 'true');
  await expect(art).toHaveAttribute('data-temperature', 'hot');
  await expect(hot).toHaveAttribute('aria-pressed', 'true');
  await expect(art.locator('.hot-only')).toHaveCSS('transition-duration', '0.22s, 0.22s, 0s');
  await iced.click(); await hot.click(); await iced.click();
  await expect(art).toHaveAttribute('data-temperature', 'iced');
  await expect(art.locator('.hot-only')).toBeHidden();
  await expect(art.locator('.iced-only')).toHaveCSS('opacity', '1');
  await hot.focus(); await page.keyboard.press('Enter');
  await expect(art).toHaveAttribute('data-temperature', 'hot');
  expect(await art.evaluate(svg => svg.getAnimations({ subtree: true }).length)).toBe(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await iced.click();
  await expect(art).toHaveAttribute('data-temperature', 'iced');
  expect(await art.evaluate(svg => svg.getAnimations({ subtree: true }).length)).toBe(0);
  await expect(page.locator('[data-menu-item] [data-composition-trigger]')).toHaveCount(33);
  await expect(page.locator('#kafe-ichigo [data-composition-trigger]')).toHaveCount(1);
});

test('search combines with categories, handles punctuation and offers a reset', async ({ page }) => {
  await page.goto('/');
  const search = page.getByRole('searchbox', { name: 'Search drinks', exact: true });
  await expect(search).toBeVisible({ timeout: 1500 });
  await search.fill('  CHOCO ICHIGO  ');
  await expect(page.locator('[data-menu-item]:visible')).toHaveCount(1);
  await expect(page.locator('#choco-ichigo')).toBeVisible();
  await page.locator('#drinks').screenshot({ path: 'work/qa/drink-search-desktop.png' });
  await page.setViewportSize({ width: 320, height: 740 });
  await page.locator('#drinks').screenshot({ path: 'work/qa/drink-search-mobile.png' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Signature', exact: true }).click();
  await expect(page.locator('[data-menu-item]:visible')).toHaveCount(0);
  await expect(page.getByText('No drinks found.', { exact: true })).toBeVisible();
  await expect(page.locator('#menu-count')).toHaveText('0 drinks found');
  await page.locator('#drinks').screenshot({ path: 'work/qa/drink-search-empty.png' });
  await page.getByRole('button', { name: 'Reset search and filters', exact: true }).click();
  await expect(search).toHaveValue('');
  await expect(page.locator('[data-menu-item]:visible')).toHaveCount(33);
  await search.fill('latte');
  await page.getByRole('button', { name: 'Clear search', exact: true }).click();
  await expect(search).toBeFocused();
  await expect(page.locator('[data-menu-item]:visible')).toHaveCount(33);
  await search.fill('nothing matches this');
  await page.locator('[data-signature-link]').first().click();
  await expect(search).toHaveValue('');
  await expect(page.locator('#after-con-leche')).toBeVisible();
});

test('each eligible drink switches hot or iced in both vessels and shares its state with the hero', async ({ page }) => {
  await page.goto('/');
  const choices = page.locator('[data-menu-item] [role="group"][aria-label$=" temperature"]');
  await expect(choices).toHaveCount(21, { timeout: 1500 });
  const ids = await choices.evaluateAll(groups => groups.map(group => group.closest('article').id));
  for (const id of ids) {
    const card = page.locator(`#${id}`);
    const hot = card.getByRole('button', { name: 'Hot', exact: true });
    await hot.click();
    await expect(hot).toHaveAttribute('aria-pressed', 'true');
    await expect(card.locator('svg[data-temperature]')).toHaveAttribute('data-temperature', 'hot');
    await expect(card.locator('.hot-only .glass-only')).toBeVisible();
    await expect(card.locator('.iced-only')).toBeHidden();
  }
  for (const id of ['kafe-ichigo', 'cirro-cloud-americano', 'choco-ichigo']) {
    await expect(page.locator(`#${id}`).getByRole('button', { name: 'Hot', exact: true })).toHaveCount(0);
  }
  await page.getByRole('button', { name: 'Take-out (cup)', exact: true }).click();
  await expect(page.locator('#classic-latte .hot-only .takeaway-only')).toBeVisible();
  await expect(page.locator('#classic-latte .hot-only .glass-only')).toBeHidden();
  await expect(page.locator('#kafe-ichigo .iced-only .takeaway-only')).toBeVisible();
  await expect(page.locator('.signature-item svg[data-drink="morning-crunch-latte"]')).toHaveAttribute('data-temperature', 'hot');
  const next = page.getByRole('button', { name: 'Show next drink', exact: true });
  for (let i = 0; i < 29; i++) {
    if (await page.locator('[data-hero-picker]').getAttribute('data-current') === 'classic-latte') break;
    await next.click();
  }
  await expect(page.locator('.hero-art svg')).toHaveAttribute('data-temperature', 'hot');
  await page.locator('#classic-latte').getByRole('button', { name: 'Iced', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.hero-art svg')).toHaveAttribute('data-temperature', 'iced');
  await page.locator('#classic-latte').getByRole('button', { name: 'Hot', exact: true }).click();
  await page.locator('#classic-latte').screenshot({ path: 'work/qa/hot-takeaway.png', animations: 'disabled' });
  await page.getByRole('button', { name: 'Dine-in (glass)', exact: true }).click();
  await page.locator('#classic-latte').screenshot({ path: 'work/qa/hot-dine-in.png', animations: 'disabled' });
  await page.setViewportSize({ width: 320, height: 740 });
  await page.locator('#classic-latte').screenshot({ path: 'work/qa/hot-mobile.png', animations: 'disabled' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.locator('[data-menu-item]').evaluateAll((items, hotIds) => items.forEach(item => { item.hidden = !hotIds.includes(item.id); }), ids);
  await page.evaluate(() => document.activeElement?.blur());
  await page.mouse.move(0, 0);
  await page.locator('.drink-grid').screenshot({ path: 'work/qa/hot-drinks-dine-in.png', animations: 'disabled' });
  await page.getByRole('button', { name: 'Take-out (cup)', exact: true }).click();
  await page.evaluate(() => document.activeElement?.blur());
  await page.mouse.move(0, 0);
  await page.locator('.drink-grid').screenshot({ path: 'work/qa/hot-drinks-takeaway.png', animations: 'disabled' });
});
test('all drinks, filters, vessel choice and verified contact destinations', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('[data-menu-item]')).toHaveCount(33);
  await expect(page.locator('a.solid-link')).toHaveCSS('color', 'rgb(255, 243, 219)');
  await page.locator('a.solid-link').hover();
  await expect(page.locator('a.solid-link')).toHaveCSS('color', 'rgb(255, 243, 219)');
  for (const [category, count] of [['Coffee-based', 13], ['Signature', 5], ['Non-coffee', 11], ['Viet-Coffee', 4], ['All drinks', 33]]) {
    const button = page.getByRole('button', { name: ({ 'Coffee-based': 'coffee-based', 'Non-coffee': 'non-coffee', 'Viet-Coffee': 'Viet-coffee', Pasta: 'pasta and pastries' }[category] || category), exact: true });
    await button.click();
    await expect(page.locator('[data-menu-item]:visible')).toHaveCount(count);
    await expect(page.locator('#menu-count')).toHaveText(`${count} drinks to explore`);
    await expect(button).toBeFocused();
  }
  await page.getByRole('button', { name: 'Take-out (cup)', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-vessel', 'takeaway');
  await expect(page.locator('#americano .iced-only .takeaway-only')).toBeVisible();
  await expect(page.locator('#americano .iced-only .glass-only')).toBeHidden();
  await page.getByRole('button', { name: 'Dine-in (glass)', exact: true }).click();
  await expect(page.locator('#americano .iced-only .glass-only')).toBeVisible();
  await expect(page.getByRole('link', { name: /Get directions/ })).toHaveAttribute('href', /630\+Del\+Fierro/);
  await expect(page.locator('#visit').getByRole('link', { name: '0949 623 8146' })).toHaveAttribute('href', 'tel:+639496238146');
  await expect(page.getByRole('link', { name: /Message via our Facebook page/ })).toHaveAttribute('href', /100088184349261/);
  const socials = page.locator('.shop-socials');
  await expect(socials.getByText('Come say hello on our socials')).toBeVisible();
  await expect(socials.getByRole('link', { name: /Visit us on Instagram/ })).toHaveAttribute('href', 'https://www.instagram.com/aftercoffeeph');
  await expect(socials.getByRole('link', { name: /Follow along on TikTok/ })).toHaveAttribute('href', 'https://www.tiktok.com/@_aftercoffeeph?is_from_webapp=1&sender_device=pc');
  await expect(socials.locator('a[target="_blank"][rel="noopener noreferrer"] svg')).toHaveCount(3);
  await expect(socials.locator('.social-arrow')).toHaveCount(3);
  await expect(page.locator('.site-footer')).not.toContainText('Find us on Facebook');
  await expect(page.locator('#americano .drink-prices dd:visible')).toHaveText(['₱70', '₱80']);
  expect(errors).toEqual([]);
});
test('filter deep links and signature links reveal their target', async ({ page }) => {
  await page.goto('/?menu=Non-coffee');
  await expect(page.locator('[data-menu-item]:visible')).toHaveCount(11);
  await page.locator('[data-signature-link]').first().click();
  await expect(page.locator('#after-con-leche')).toBeVisible();
  await expect(page.locator('[data-menu-item]:visible')).toHaveCount(33);
});
test('mobile keyboard navigation and narrow layout', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: /^Menu/ })).toHaveCount(0);
  const navigation = page.getByRole('navigation', { name: 'Main navigation' });
  for (const width of [320, 360, 390, 430, 700, 768, 1050, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    for (const control of [...await navigation.getByRole('link').all(), navigation.getByRole('button', { name: 'plan your Visit', exact: true })]) {
      await expect(control).toBeVisible();
      const box = await control.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      if (width <= 700) expect(box.height).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const card of await page.locator('.signature-item').all()) {
      await expect(card).toHaveCSS('border-left-width', '0px');
      await expect(card).toHaveCSS('border-right-width', '0px');
    }
  }
  await page.setViewportSize({ width: 320, height: 740 });
  const drinks = navigation.getByRole('link', { name: 'the Drinks', exact: true });
  await drinks.focus(); await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#drinks$/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
});
test('complete menu remains readable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 740 } });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4322');
  await expect(page.locator('[data-menu-item]:visible')).toHaveCount(33);
  await expect(page.locator('[data-filter]').first()).not.toBeVisible();
  await expect(page.getByRole('searchbox', { name: 'Search drinks', exact: true })).not.toBeVisible();
  await expect(page.locator('.temperature-group').first()).not.toBeVisible();
  await expect(page.locator('#classic-latte .serving-fallback')).toHaveText('Hot or iced');
  await expect(page.locator('#americano .drink-composition')).toBeVisible();
  await expect(page.locator('#americano .drink-composition li')).toHaveText(['Espresso', 'Water']);
  await expect(page.locator('#americano [data-composition-trigger]')).toBeDisabled();
  await expect(page.locator('#classic-latte .drink-prices dd')).toHaveText(['₱90', '₱80', '₱90']);
  await expect(page.locator('#classic-latte .hot-only')).toBeHidden();
  await expect(page.locator('#navigation')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await context.close();
});
test('larger type and motion respect accessibility preferences', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('.hero-description').evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(18);
  expect(await page.locator('.drink-details h3').first().evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(28);
  await expect(page.locator('.hero-copy h1')).toHaveCSS('animation-name', 'arrive');
  await page.locator('.signature-grid').scrollIntoViewIfNeeded();
  expect(await page.locator('.signature-item').first().evaluate(el => el.getAnimations().length)).toBe(0);
  await expect(page.locator('.hero-image img:visible')).toHaveCSS('animation-name', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.hero-copy h1')).toHaveCSS('animation-name', 'none');
  expect(await page.locator('.signature-item').first().evaluate(el => el.getAnimations().length)).toBe(0);
  await page.reload();
  await page.locator('.signature-grid').scrollIntoViewIfNeeded();
  expect(await page.locator('.signature-item').first().evaluate(el => el.getAnimations().length)).toBe(0);
  await page.setViewportSize({ width: 320, height: 740 });
  await page.reload();
  expect(await page.locator('.drink-details h3').first().evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(23);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test('only the warm theme remains, including old comparison links', async ({ page }) => {
  for (const url of ['/', '/?theme=studio', '/?theme=neighborhood&menu=Non-coffee']) {
    await page.goto(url);
    await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(255, 253, 247)');
    await expect(page.getByRole('group', { name: 'Website theme' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Quiet studio', exact: true })).toHaveCount(0);
    await expect(page.locator('[data-journey], .coffee-journey')).toHaveCount(0);
    await expect(page.getByText('Make a little', { exact: false })).toHaveCount(0);
  }
  await expect(page.locator('[data-menu-item]:visible')).toHaveCount(11);
  await page.getByRole('button', { name: 'All drinks', exact: true }).click();
  await expect(page.locator('[data-menu-item]:visible')).toHaveCount(33);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
test('hero cup cycles through all 29 drinks without overlapping illustrations', async ({ page }) => {
  await page.goto('/');
  const picker = page.locator('[data-hero-picker]');
  const trigger = page.getByRole('button', { name: 'Show next drink', exact: true });
  await expect(trigger).toBeEnabled();
  const expected = await page.locator('[data-menu-item]').evaluateAll(items => items.filter(item => item.querySelector('.drink-art')).map(item => item.id));
  const first = await picker.getAttribute('data-current');
  const seen = new Set();
  for (let i = 0; i < 29; i++) {
    seen.add(await picker.getAttribute('data-current'));
    await trigger.click();
    await expect(picker.locator('svg.drink-art')).toHaveCount(1);
  }
  expect([...seen].sort()).toEqual(expected.sort());
  await expect(picker).toHaveAttribute('data-current', first);
  await expect(trigger).toBeFocused();
  expect(await picker.evaluate(el => [...el.querySelectorAll('[id]')].every(node => document.querySelectorAll(`[id="${node.id}"]`).length === 1))).toBe(true);
  await page.getByRole('button', { name: 'non-coffee', exact: true }).click();
  await trigger.focus(); await page.keyboard.press('Enter');
  await expect(picker).not.toHaveAttribute('data-current', first);
  expect(await picker.locator('.hero-art').evaluate(el => el.getAnimations().length)).toBe(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await trigger.click();
  expect(await picker.locator('.hero-art').evaluate(el => el.getAnimations().length)).toBe(0);
  await expect(page.locator('[data-menu-item]:visible')).toHaveCount(11);
});

test('restored heading treatment, edited copy and larger authentic visit emblem', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1 em')).toHaveText('anytime.');
  await expect(page.locator('h1 em')).toHaveCSS('font-style', 'italic');
  await expect(page.locator('.hero-description')).toHaveText('A little company, and whatever comes after.Stay for a conversation, or take a quiet moment for yourself.');
  await expect(page.locator('.footer-top > p')).toHaveText('See you around the corner.');
  const logo = page.locator('.visit-heading img');
  await logo.scrollIntoViewIfNeeded();
  await expect(logo).toHaveCSS('width', '176px');
  expect(await logo.evaluate(img => img.complete && img.naturalWidth >= 176)).toBe(true);
  await page.locator('#visit').screenshot({ path: 'work/qa/visit-emblem.png' });
  await page.setViewportSize({ width: 320, height: 740 });
  await expect(logo).toHaveCSS('width', '136px');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('.hero-image').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'Show next drink', exact: true }).click();
  await page.locator('.hero-image').screenshot({ path: 'work/qa/hero-picker-mobile.png' });
});

test('shadcn visit dialog traps focus, closes with Escape and restores focus', async ({ page }) => {
  await page.goto('/?theme=neighborhood');
  const trigger = page.getByRole('button', { name: 'plan your Visit', exact: true });
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  expect(await trigger.evaluate(el => getComputedStyle(el).color !== getComputedStyle(el).backgroundColor)).toBe(true);
  await trigger.focus(); await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Meet you in Gagalangin.' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('630 Del Fierro St.', { exact: false })).toBeVisible();
  await expect(dialog.getByRole('link', { name: /Open directions/ })).toHaveAttribute('href', /630\+Del\+Fierro/);
  expect(await dialog.getByRole('link', { name: /Open directions/ }).evaluate(el => getComputedStyle(el).color !== getComputedStyle(el).backgroundColor)).toBe(true);
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate(el => el.contains(document.activeElement))).toBe(true);
  }
  await page.screenshot({ path: 'work/qa/visit-dialog.png' });
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden(); await expect(trigger).toBeFocused();
  await page.setViewportSize({ width: 320, height: 740 });
  await trigger.click(); await expect(dialog).toBeVisible();
  expect(await dialog.evaluate(el => { const rect = el.getBoundingClientRect(); return rect.left >= 0 && rect.right <= innerWidth && rect.top >= 0 && rect.bottom <= innerHeight; })).toBe(true);
  await dialog.getByRole('button', { name: 'Close', exact: true }).click();
});
test('desktop and mobile visual evidence, assets and unique SVG references', async ({ page }) => {
  mkdirSync('work/qa', { recursive: true });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await page.locator('img').evaluateAll(images => Promise.all(images.map(img => { img.loading = 'eager'; return img.decode(); })));
  expect(await page.locator('img').evaluateAll(images => images.every(img => img.complete && img.naturalWidth > 0))).toBe(true);
  const ids = await page.locator('[id]').evaluateAll(nodes => nodes.map(node => node.id));
  expect(new Set(ids).size).toBe(ids.length);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'work/qa/desktop.png', fullPage: true });
  await page.getByRole('button', { name: 'Take-out (cup)', exact: true }).click();
  await page.locator('.drink-grid').screenshot({ path: 'work/qa/takeaway-menu.png' });
  const menuIds = await page.locator('[data-menu-item]').evaluateAll(items => items.map(item => item.id));
  for (let start = 0; start < menuIds.length; start += 8) {
    await page.locator('[data-menu-item]').evaluateAll((items, selected) => items.forEach(item => { item.hidden = !selected.includes(item.id); }), menuIds.slice(start, start + 8));
    await page.locator('.drink-grid').screenshot({ path: `work/qa/drink-art-board-${start / 8 + 1}.png`, animations: 'disabled' });
  }
  await page.getByRole('button', { name: 'All drinks', exact: true }).click();
  await page.getByRole('button', { name: 'Dine-in (glass)', exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/'); await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'work/qa/mobile.png', fullPage: true });
  await page.screenshot({ path: 'work/qa/mobile-top.png' });
});

test('photo-referenced drink art works in both vessels and keeps SVG links local', async ({ page }) => {
  await page.goto('/');
  const drinks = ['kafe-ichigo', 'morning-crunch-latte', 'bis-coffee', 'cirro-cloud-americano', 'chocolat', 'purple-purr', 'midnight-butterfly-pea-tea-ade', 'choco-ichigo', 'pink-latte', 'pan-de-latte', 'sea-salt-latte'];
  for (const id of drinks) {
    const art = page.locator(`#${id} svg`);
    const layers = art.locator('linearGradient').first();
    await expect(layers).toHaveAttribute('x1', '110');
    await expect(layers).toHaveAttribute('x2', '110');
    expect(await layers.locator('stop').count()).toBeGreaterThanOrEqual(3);
    for (const vessel of ['glass', 'takeaway']) {
      await expect(art.locator(`.iced-only .${vessel}-only use[href="#menu-${id}-reference"]`)).toHaveCount(1);
      await expect(art.locator(`.iced-only .${vessel}-only use[href="#menu-${id}-topping"]`)).toHaveCount(1);
    }
  }
  // Show the photo-referenced menu cards together for a consistent visual comparison.
  await page.locator('[data-menu-item]').evaluateAll((items, selected) => items.forEach(item => { item.hidden = !selected.includes(item.id); }), drinks);
  await page.locator('.drink-grid').screenshot({ path: 'work/qa/reference-drinks-glass.png' });
  await page.getByRole('button', { name: 'Take-out (cup)', exact: true }).click();
  await page.locator('.drink-grid').screenshot({ path: 'work/qa/reference-drinks-takeaway.png' });
  await page.locator('[data-menu-item]').evaluateAll(items => items.forEach(item => { item.hidden = !['pink-latte', 'pan-de-latte', 'sea-salt-latte'].includes(item.id); }));
  await page.locator('.drink-grid').screenshot({ path: 'work/qa/new-reference-drinks.png', animations: 'disabled' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Dine-in (glass)', exact: true }).click();
  await page.locator('.drink-grid').screenshot({ path: 'work/qa/reference-drinks-mobile.png' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Show next drink', exact: true }).click();
  expect(await page.locator('svg.drink-art').evaluateAll(artworks => artworks.every(svg => [...svg.querySelectorAll('*')].every(node => [...node.attributes].every(attribute => {
    const refs = [...attribute.value.matchAll(/url\(#([^)]*)\)/g)].map(match => match[1]);
    if (attribute.name === 'href' && attribute.value.startsWith('#')) refs.push(attribute.value.slice(1));
    return refs.every(id => [...svg.querySelectorAll('[id]')].some(target => target.id === id));
  }))))).toBe(true);
});

test('optimized fonts load and the homepage defers guestbook reads until the board approaches', async ({ page }) => {
  const reads = [];
  page.on('request', request => { if (request.url().includes('/api/guestbook')) reads.push(request.url()); });
  await page.goto('/'); await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('[data-inquiry-form],#inquiries')).toHaveCount(0);
  expect(reads).toHaveLength(0);
  const fonts = await page.evaluate(() => performance.getEntriesByType('resource').filter(entry => /\/fonts\//.test(entry.name)).map(entry => entry.name));
  expect(fonts.length).toBeGreaterThan(0); expect(fonts.every(url => url.endsWith('.woff2'))).toBe(true);
  await expect(page.locator('link[rel=preload][as=image]')).toHaveAttribute('href', '/images/after-coffee-space.jpg');
  await page.locator('[data-guestbook]').scrollIntoViewIfNeeded();
  await expect.poll(() => reads.length).toBeGreaterThan(0);
  const fs = require('node:fs'), files = fs.readdirSync('public/fonts');
  const bytes = extension => files.filter(name => name.endsWith(extension)).reduce((total, name) => total + fs.statSync(`public/fonts/${name}`).size, 0);
  expect(bytes('.woff2')).toBeLessThan(bytes('.ttf') * .4);
  const headers = fs.readFileSync('dist/_headers', 'utf8');
  expect(headers).toContain('/_astro/*\n  Cache-Control: public, max-age=31536000, immutable');
  expect(headers).toContain('/api/guestbook\n  Cache-Control: no-store');
});
