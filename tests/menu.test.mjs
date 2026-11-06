import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { drinks, categories, vietDrinks, pastas } from '../src/data/menu.ts';

test('all 29 drinks retain their source category and serving availability', () => {
  const expected = JSON.parse(readFileSync(new URL('./menu-source.json', import.meta.url)));
  assert.equal(drinks.length, 29);
  assert.deepEqual(drinks.map(({ name, category, hot, iced, prices }) => ({ name, category, hot, iced, prices })), expected);
  assert.equal(new Set(drinks.map(drink => drink.id)).size, 29);
  assert.deepEqual(categories.map(category => drinks.filter(drink => drink.category === category).length), [13, 5, 11, 0, 0]);
});

test('compositions use the supplied menu and leave unlisted recipes unknown', () => {
  const expected = JSON.parse(readFileSync(new URL('./composition-source.json', import.meta.url)));
  assert.deepEqual(Object.fromEntries(drinks.map(drink => [drink.id, drink.composition])), expected);
});

test('prices match serving availability without invented descriptions', () => {
  for (const drink of drinks) {
    assert.deepEqual(Object.keys(drink).sort(), ['category', 'composition', 'hot', 'iced', 'id', 'name', 'prices']);
    assert.equal(drink.prices.hot !== null, drink.hot);
    for (const price of Object.values(drink.prices)) {
      assert.ok(price === null || (Number.isInteger(price) && price > 0));
    }
    assert.match(drink.id, /^[a-z]+(?:-[a-z]+)*$/);
  }
});

test('Viet-Coffee has only the names and size prices shown in its reference', () => {
  assert.deepEqual(vietDrinks.map(({ name, sizes }) => ({ name, sizes })), [
    { name: 'CaPhe Sua Da', sizes: [{ label: '12 oz', price: 110 }, { label: '16 oz', price: 120 }] },
    { name: 'Salty Coffee', sizes: [{ label: '12 oz', price: 130 }, { label: '16 oz', price: 140 }] },
    { name: 'Classic Egg Coffee', sizes: [{ label: '12 oz', price: 130 }] },
    { name: 'Grilled Egg Coffee', sizes: [{ label: '12 oz', price: 140 }] },
  ]);
  assert.equal(new Set([...drinks, ...vietDrinks].map(item => item.id)).size, 33);
  assert.ok(vietDrinks.every(item => item.category === 'Viet-Coffee'));
  assert.ok(vietDrinks.every(item => item.draft));
  assert.deepEqual(vietDrinks.map(item => item.composition), [
    ['Vietnamese coffee', 'Condensed milk', 'Ice'],
    ['Vietnamese coffee', 'Vietnamese chili oil', 'Salted cream', 'Ice'],
    ['Vietnamese coffee', 'Egg foam', 'Condensed milk', 'Chocolate powder'],
    ['Vietnamese coffee', 'Grilled egg foam', 'Condensed milk'],
  ]);
  assert.deepEqual(vietDrinks.map(item => [item.hot, item.hotPrice]), [[false, null], [false, null], [true, 130], [true, 140]]);
  assert.deepEqual(categories.slice(-2), ['Viet-Coffee', 'Pasta']);
});

test('pasta keeps supplied ingredients separate from generated drafts and has no invented prices', () => {
  assert.deepEqual(pastas[0].composition, ['Garlic bread', 'Bacon', 'Mushroom', 'Truffle sauce', 'Pasta', 'Parmesan cheese']);
  assert.equal(pastas[0].draft, false);
  assert.deepEqual(pastas[1].composition, ['Pasta', 'Cheese', 'Lasagna sauce', 'Parsley']);
  assert.equal(pastas[1].draft, true);
  assert.ok(pastas.every(dish => !('price' in dish)));
});
