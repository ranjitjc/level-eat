/**
 * SAMPLE DATA (FR-MENU-06, NFR-DATA-10): made-up names and prices for the pilot, replaced later.
 * IDs are fixed here and never generated, so renames and reloads keep them (NFR-EXT-02).
 * Never reuse or renumber a key.
 */
import { DEFAULT_STORE_ID } from '@level-eat/shared';

const uuid = (kind: number, key: number) =>
  `${kind}0000000-0000-4000-8000-${String(key).padStart(12, '0')}`;

export const STORE = {
  id: DEFAULT_STORE_ID,
  name: 'LEVEL eat (sample store)',
  timeZone: 'America/New_York',
};

/** Every day, sample values until the owner gives real ones (A7). */
export const HOURS = { opens: '10:00', closes: '22:00' };

export const STAFF = [
  { id: uuid(2, 1), name: 'Morgan', signInName: 'morgan', role: 'manager' as const },
  { id: uuid(2, 2), name: 'Riley', signInName: 'riley', role: 'crew' as const },
  { id: uuid(2, 3), name: 'Sam', signInName: 'sam', role: 'crew' as const },
];

/** [key, name, price when added to an item]. No name ends with another's, or an item's. */
const INGREDIENTS: [number, string, number][] = [
  [1, 'Sourdough', 0],
  [2, 'Seeded roll', 0],
  [3, 'Ciabatta', 50],
  [4, 'Marble rye', 0],
  [5, 'Herb flatbread', 75],
  [10, 'Roast chicken', 300],
  [11, 'Braised beef', 350],
  [12, 'Smoked turkey', 300],
  [13, 'Falafel', 250],
  [14, 'Crispy tofu', 250],
  [15, 'Glazed ham', 275],
  [20, 'Aged cheddar', 100],
  [21, 'Swiss cheese', 100],
  [22, 'Fresh mozzarella', 125],
  [23, 'Pepper jack', 100],
  [30, 'Tomato', 0],
  [31, 'Crisp lettuce', 0],
  [32, 'Pickled onion', 0],
  [33, 'Cucumber', 0],
  [34, 'Roasted peppers', 50],
  [35, 'Baby spinach', 0],
  [36, 'Avocado', 175],
  [37, 'Shaved cabbage', 0],
  [40, 'House mayo', 0],
  [41, 'Chipotle crema', 0],
  [42, 'Basil pesto', 75],
  [43, 'Honey mustard', 0],
];

export const INGREDIENT_ROWS = INGREDIENTS.map(([key, name]) => ({ id: uuid(3, key), name }));

interface GroupSpec {
  key: number;
  name: string;
  min: number;
  max: number;
  ingredients: number[];
}
const bread = (...ingredients: number[]): GroupSpec => ({
  key: 1,
  name: 'Bread',
  min: 1,
  max: 1,
  ingredients,
});
const protein: GroupSpec = {
  key: 2,
  name: 'Protein',
  min: 0,
  max: 2,
  ingredients: [10, 11, 12, 13, 14, 15],
};
const cheese: GroupSpec = {
  key: 3,
  name: 'Cheese',
  min: 0,
  max: 2,
  ingredients: [20, 21, 22, 23],
};
const toppings: GroupSpec = {
  key: 4,
  name: 'Toppings',
  min: 1,
  max: 4,
  ingredients: [30, 31, 32, 33, 34, 35, 36, 37],
};
const sauce: GroupSpec = {
  key: 5,
  name: 'Sauce',
  min: 0,
  max: 2,
  ingredients: [40, 41, 42, 43],
};
const sandwich = [bread(1, 2, 3, 4), protein, cheese, toppings, sauce];
const wrap = [bread(5, 3, 2, 1), protein, cheese, toppings, sauce];

/** [category key, name, items as [key, name, base price, groups]]. */
const CATEGORIES: [number, string, [number, string, number, GroupSpec[]][]][] = [
  [
    1,
    'Sandwiches',
    [
      [1, 'Build your own sandwich', 900, sandwich],
      [2, 'Corner Club', 1050, sandwich],
      [3, 'Harbor Stack', 1100, sandwich],
    ],
  ],
  [
    2,
    'Melts and wraps',
    [
      [4, 'Big Board Melt', 1000, sandwich],
      [5, 'Market Wrap', 950, wrap],
      [6, 'Garden Wrap', 900, wrap],
    ],
  ],
  [
    3,
    'Sides',
    [
      [7, 'Rosemary fries', 425, []],
      [8, 'Side salad', 475, []],
      [9, 'Kettle chips', 250, []],
    ],
  ],
  [
    4,
    'Drinks',
    [
      [10, 'Lemonade', 300, []],
      [11, 'Iced tea', 275, []],
      [12, 'Sparkling water', 250, []],
    ],
  ],
];

export const CATEGORY_ROWS = CATEGORIES.map(([key, name], position) => ({
  id: uuid(4, key),
  name,
  position,
}));

const items = CATEGORIES.flatMap(([categoryKey, , list]) =>
  list.map(([key, name, basePriceCents, groups], position) => ({
    key,
    groups,
    row: { id: uuid(5, key), categoryId: uuid(4, categoryKey), name, basePriceCents, position },
  })),
);

export const ITEM_ROWS = items.map((i) => i.row);

export const GROUP_ROWS = items.flatMap((item) =>
  item.groups.map((g, position) => ({
    id: uuid(6, item.key * 100 + g.key),
    menuItemId: item.row.id,
    name: g.name,
    min: g.min,
    max: g.max,
    position,
  })),
);

export const OPTION_ROWS = items.flatMap((item) =>
  item.groups.flatMap((g) =>
    g.ingredients.map((ingredient, position) => ({
      id: uuid(7, item.key * 100_000 + g.key * 1000 + ingredient),
      groupId: uuid(6, item.key * 100 + g.key),
      ingredientId: uuid(3, ingredient),
      priceCents: INGREDIENTS.find(([key]) => key === ingredient)![2],
      position,
    })),
  ),
);
