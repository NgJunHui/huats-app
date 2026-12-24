import ratUrl from './images/rat.svg';
import catUrl from './images/cat.svg';
import chickenUrl from './images/chicken.svg';
import centipedeUrl from './images/centipede.svg';

// Each deck is a set of four tiles that get shuffled and drawn face down.
// The keys are what gets saved, so keep them stable if you rename a tile.
export const DECKS = [
    {
        id: 'tiles',
        label: 'Tiles',
        items: {
            east: { name: 'East', char: '東' },
            south: { name: 'South', char: '南' },
            west: { name: 'West', char: '西' },
            north: { name: 'North', char: '北' },
        },
    },
    {
        id: 'animals',
        label: 'Animals',
        items: {
            rat: { name: 'Rat', image: ratUrl },
            cat: { name: 'Cat', image: catUrl },
            chicken: { name: 'Chicken', image: chickenUrl },
            centipede: { name: 'Centipede', image: centipedeUrl },
        },
    },
];

// Fisher-Yates: every order is equally likely.
const shuffle = (list) => {
    const result = [...list];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
};

// A fresh round: the deck's tiles in a random order, all face down.
//   order:     tile id at each position on the table
//   picks:     positions in the order they were tapped
//   startedAt: when the first tile of this round was tapped (see game.js)
export const dealDeck = (deck) => ({
    order: shuffle(Object.keys(deck.items)),
    picks: [],
    startedAt: null,
});
