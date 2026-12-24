import { DECKS } from './decks';
import { badgeFor, describeTile, pickTile, reshuffleDeck } from './game';

const tiles = DECKS.find((deck) => deck.id === 'tiles');
const animals = DECKS.find((deck) => deck.id === 'animals');

// A table laid out in a known order, so every result is predictable.
//   tiles:   0 東 east   1 南 south   2 西 west    3 北 north
//   animals: 0 rat       1 cat        2 chicken    3 centipede
const table = () => ({
    active: 'tiles',
    clock: 0,
    deals: {
        tiles: { order: ['east', 'south', 'west', 'north'], picks: [], startedAt: null },
        animals: { order: ['rat', 'cat', 'chicken', 'centipede'], picks: [], startedAt: null },
    },
});

const pick = (state, deckId, positions) =>
    positions.reduce((next, position) => pickTile(next, deckId, position), state);

// The badges of a deck's revealed tiles, in the order they were picked.
const badges = (state, deckId) =>
    state.deals[deckId].picks.map((position) => badgeFor(state, deckId, position).text);

test('the deck drawn first shows the pick order', () => {
    const state = pick(table(), 'tiles', [1, 3, 0, 2]);
    expect(badges(state, 'tiles')).toEqual(['1st', '2nd', '3rd', '4th']);
    expect(badgeFor(state, 'tiles', 1)).toEqual({ kind: 'order', text: '1st', spoken: 'picked 1st' }); // 南 was tapped first
    expect(badgeFor(table(), 'tiles', 0)).toBeNull(); // face down: no badge
});

test('the second deck shows the wind the same player drew', () => {
    let state = pick(table(), 'tiles', [1, 3, 0, 2]); // 南 北 東 西
    state = pick(state, 'animals', [2, 0]); // chicken, rat

    expect(badgeFor(state, 'animals', 2)).toEqual({ kind: 'char', text: '南', spoken: 'for South' });
    expect(badgeFor(state, 'animals', 0)).toEqual({ kind: 'char', text: '北', spoken: 'for North' });
    expect(badges(state, 'tiles')).toEqual(['1st', '2nd', '3rd', '4th']);
});

test('drawing animals first shows their order, and the winds show the animal', () => {
    let state = pick(table(), 'animals', [1, 0]); // cat, rat
    state = pick(state, 'tiles', [3, 2]); // 北, 西

    expect(badges(state, 'animals')).toEqual(['1st', '2nd']);
    // The winds show the animal's own drawing.
    expect(badgeFor(state, 'tiles', 3)).toEqual({
        kind: 'image',
        text: 'Cat',
        image: animals.items.cat.image,
        spoken: 'for Cat',
    });
    expect(badgeFor(state, 'tiles', 2).text).toBe('Rat');
});

test('a pick ahead of the leading deck shows its order until the leader catches up', () => {
    let state = pick(table(), 'tiles', [0]); // 東
    state = pick(state, 'animals', [3, 1]); // centipede, cat
    expect(badges(state, 'animals')).toEqual(['東', '2nd']);

    state = pickTile(state, 'tiles', 2); // 西
    expect(badges(state, 'animals')).toEqual(['東', '西']);
});

test('reshuffling the leading deck hands the lead to the other deck', () => {
    let state = pick(table(), 'tiles', [0, 1]);
    state = pick(state, 'animals', [0, 1]);
    expect(badges(state, 'animals')).toEqual(['東', '南']);

    state = reshuffleDeck(state, 'tiles');
    expect(state.deals.tiles.picks).toEqual([]);
    expect(badges(state, 'animals')).toEqual(['1st', '2nd']);

    // New wind picks now take their labels from the animals: rat was 1st.
    state = pickTile(state, 'tiles', 0);
    expect(badgeFor(state, 'tiles', 0).text).toBe('Rat');
});

test('reshuffling the second deck keeps the first deck leading', () => {
    let state = pick(table(), 'tiles', [2, 0]); // 西 東
    state = pick(state, 'animals', [0]);
    state = reshuffleDeck(state, 'animals');
    state = pickTile(state, 'animals', 3);
    expect(badgeFor(state, 'animals', 3).text).toBe('西');
});

test('tapping a tile that is already revealed changes nothing', () => {
    const state = pickTile(table(), 'tiles', 0);
    expect(pickTile(state, 'tiles', 0)).toBe(state);
});

test('screen readers hear the tile, and its badge', () => {
    let state = pickTile(table(), 'tiles', 1);
    state = pickTile(state, 'animals', 2);
    expect(describeTile(state, tiles, 1)).toBe('Tile 2: South, picked 1st');
    expect(describeTile(state, animals, 2)).toBe('Tile 3: Chicken, for South');
    expect(describeTile(state, animals, 0)).toBe('Reveal tile 1');
});
