export const categories = ['Coffee-based', 'Signature', 'Non-coffee', 'Viet-Coffee', 'Pasta'] as const;
export type Category = typeof categories[number];
export type Drink = { id: string; name: string; category: Category; hot: boolean; iced: boolean; composition: string[] | null; prices: { hot: number | null; icedMid: number; icedFull: number } };

export const drinks: Drink[] = [
  { id: 'americano', name: 'Americano', category: 'Coffee-based', hot: true, iced: true, composition: ['Espresso', 'Water'], prices: { hot: 80, icedMid: 70, icedFull: 80 } },
  { id: 'cappuccino', name: 'Cappuccino', category: 'Coffee-based', hot: true, iced: true, composition: ['Espresso', 'Milk', 'Thick layer of foam'], prices: { hot: 90, icedMid: 80, icedFull: 90 } },
  { id: 'classic-latte', name: 'Classic Latte', category: 'Coffee-based', hot: true, iced: true, composition: ['Espresso', 'Milk'], prices: { hot: 90, icedMid: 80, icedFull: 90 } },
  { id: 'hazelnut-latte', name: 'Hazelnut Latte', category: 'Coffee-based', hot: true, iced: true, composition: ['Espresso', 'Milk', 'Nutty syrup'], prices: { hot: 110, icedMid: 100, icedFull: 110 } },
  { id: 'vanilla-latte', name: 'Vanilla Latte', category: 'Coffee-based', hot: true, iced: true, composition: ['Espresso', 'Milk', 'Vanilla syrup'], prices: { hot: 110, icedMid: 100, icedFull: 110 } },
  { id: 'caramel-macchiato', name: 'Caramel Macchiato', category: 'Coffee-based', hot: true, iced: true, composition: ['Espresso', 'Milk', 'Syrup', 'Caramel sauce'], prices: { hot: 130, icedMid: 120, icedFull: 130 } },
  { id: 'white-chocolate-mocha', name: 'White Chocolate Mocha', category: 'Coffee-based', hot: true, iced: true, composition: ['Espresso', 'Milk', 'White chocolate'], prices: { hot: 120, icedMid: 110, icedFull: 120 } },
  { id: 'dark-mocha', name: 'Dark Mocha', category: 'Coffee-based', hot: true, iced: true, composition: ['Espresso', 'Milk', 'Chocolate sauce', 'Whip cream with chocolate drizzle'], prices: { hot: 120, icedMid: 110, icedFull: 120 } },
  { id: 'salted-caramel', name: 'Salted Caramel', category: 'Coffee-based', hot: true, iced: true, composition: ['Espresso', 'Milk', 'Syrup', 'Salted caramel sauce'], prices: { hot: 130, icedMid: 120, icedFull: 130 } },
  { id: 'kafe-ichigo', name: 'Kafe Ichigo', category: 'Coffee-based', hot: false, iced: true, composition: ['Espresso', 'Milk', 'Strawberry foam'], prices: { hot: null, icedMid: 140, icedFull: 150 } },
  { id: 'pan-de-latte', name: 'Pan de Latte', category: 'Coffee-based', hot: false, iced: true, composition: ['Espresso', 'Milk', 'Peanut butter foam'], prices: { hot: null, icedMid: 130, icedFull: 140 } },
  { id: 'coconut-latte', name: 'Coconut Latte', category: 'Coffee-based', hot: true, iced: true, composition: ['Espresso', 'Coconut milk', 'Roasted coconut topping'], prices: { hot: 120, icedMid: 110, icedFull: 120 } },
  { id: 'bis-coffee', name: 'Bis-Coffee', category: 'Coffee-based', hot: true, iced: true, composition: ['Espresso', 'Milk', 'Biscoff', 'Sweet foam', 'Crumbs'], prices: { hot: 180, icedMid: 160, icedFull: 180 } },
  { id: 'after-con-leche', name: 'After Con Leche', category: 'Signature', hot: true, iced: true, composition: ['Espresso', 'Milk', 'Condense', 'After special ingredients'], prices: { hot: 120, icedMid: 110, icedFull: 120 } },
  { id: 'sea-salt-latte', name: 'Sea Salt Latte', category: 'Signature', hot: true, iced: true, composition: ['Espresso', 'Milk', 'Sea salt creamy foam'], prices: { hot: 130, icedMid: 120, icedFull: 130 } },
  { id: 'cirro-cloud-americano', name: 'Cirro Cloud Americano', category: 'Signature', hot: false, iced: true, composition: ['Espresso', 'Water', 'Sweet foam'], prices: { hot: null, icedMid: 100, icedFull: 110 } },
  { id: 'burnt-creme-latte', name: 'Burnt Creme Latte', category: 'Signature', hot: true, iced: true, composition: ['Espresso', 'Milk', 'Syrup', 'Burnt cream foam'], prices: { hot: 130, icedMid: 120, icedFull: 130 } },
  { id: 'morning-crunch-latte', name: 'Morning Crunch Latte', category: 'Signature', hot: true, iced: true, composition: ['Espresso', 'Milk', 'Cream foam', 'Cereal'], prices: { hot: 150, icedMid: 140, icedFull: 150 } },
  { id: 'pink-latte', name: 'Pink Latte', category: 'Non-coffee', hot: false, iced: true, composition: ['Strawberry puree', 'Milk', 'Syrup'], prices: { hot: null, icedMid: 100, icedFull: 110 } },
  { id: 'matcha-latte', name: 'Matcha Latte', category: 'Non-coffee', hot: true, iced: true, composition: ['Premium matcha', 'Milk'], prices: { hot: 130, icedMid: 120, icedFull: 130 } },
  { id: 'chocolat', name: 'Chocolat', category: 'Non-coffee', hot: true, iced: true, composition: ['Chocolate', 'Milk', 'Whip cream'], prices: { hot: 110, icedMid: 100, icedFull: 110 } },
  { id: 'bubblegum-latte', name: 'Bubblegum Latte', category: 'Non-coffee', hot: false, iced: true, composition: ['Bubblegum flavor', 'Milk'], prices: { hot: null, icedMid: 100, icedFull: 110 } },
  { id: 'midnight-butterfly-pea-tea-ade', name: 'Midnight Butterfly Pea Tea Ade', category: 'Non-coffee', hot: false, iced: true, composition: ['Butterfly pea tea', 'Soda', 'Citrus'], prices: { hot: null, icedMid: 100, icedFull: 110 } },
  { id: 'golden-dust-tea', name: 'Golden Dust Tea', category: 'Non-coffee', hot: false, iced: true, composition: ['Lychee', 'Black tea', 'Nata'], prices: { hot: null, icedMid: 100, icedFull: 110 } },
  { id: 'little-mary-burst-tea', name: 'Little Mary Burst Tea', category: 'Non-coffee', hot: false, iced: true, composition: ['Passion fruit', 'Black tea', 'Puree'], prices: { hot: null, icedMid: 100, icedFull: 110 } },
  { id: 'ichigo-matcha', name: 'Ichigo Matcha', category: 'Non-coffee', hot: false, iced: true, composition: ['Matcha', 'Strawberry foam'], prices: { hot: null, icedMid: 130, icedFull: 140 } },
  { id: 'choco-ichigo', name: 'Choco-Ichigo', category: 'Non-coffee', hot: false, iced: true, composition: ['Strawberry milk', 'Chocolate foam'], prices: { hot: null, icedMid: 120, icedFull: 130 } },
  { id: 'purple-purr', name: 'Purple Purr', category: 'Non-coffee', hot: true, iced: true, composition: ['Ube', 'Milk', 'Cream foam'], prices: { hot: 120, icedMid: 100, icedFull: 120 } },
  { id: 'hojicha', name: 'Hojicha', category: 'Non-coffee', hot: true, iced: true, composition: ['Roasted matcha', 'Milk'], prices: { hot: 130, icedMid: 120, icedFull: 130 } },
];

export type VietDrink = { id: string; name: string; category: 'Viet-Coffee'; composition: string[] | null; draft: boolean; hot: boolean; hotPrice: number | null; sizes: { label: string; price: number }[] };
export const vietDrinks: VietDrink[] = [
  { id: 'ca-phe-sua-da', name: 'CaPhe Sua Da', category: 'Viet-Coffee', composition: ['Vietnamese coffee', 'Condensed milk', 'Ice'], draft: true, hot: false, hotPrice: null, sizes: [{ label: '12 oz', price: 110 }, { label: '16 oz', price: 120 }] },
  { id: 'salty-coffee', name: 'Salty Coffee', category: 'Viet-Coffee', composition: ['Vietnamese coffee', 'Vietnamese chili oil', 'Salted cream', 'Ice'], draft: true, hot: false, hotPrice: null, sizes: [{ label: '12 oz', price: 130 }, { label: '16 oz', price: 140 }] },
  { id: 'classic-egg-coffee', name: 'Classic Egg Coffee', category: 'Viet-Coffee', composition: ['Vietnamese coffee', 'Egg foam', 'Condensed milk', 'Chocolate powder'], draft: true, hot: true, hotPrice: 130, sizes: [{ label: '12 oz', price: 130 }] },
  { id: 'grilled-egg-coffee', name: 'Grilled Egg Coffee', category: 'Viet-Coffee', composition: ['Vietnamese coffee', 'Grilled egg foam', 'Condensed milk'], draft: true, hot: true, hotPrice: 140, sizes: [{ label: '12 oz', price: 140 }] },
];

export type PastaDish = { id: string; name: string; composition: string[]; draft: boolean };
export const pastas: PastaDish[] = [
  { id: 'truffle-pasta', name: 'Truffle Pasta', composition: ['Garlic bread', 'Bacon', 'Mushroom', 'Truffle sauce', 'Pasta', 'Parmesan cheese'], draft: false },
  { id: 'lasagna', name: 'Lasagna', composition: ['Pasta', 'Cheese', 'Lasagna sauce', 'Parsley'], draft: true },
];
