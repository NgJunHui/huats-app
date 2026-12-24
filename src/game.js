import { DECKS, dealDeck } from './decks';

// Rules for the order players draw in.
//
// Each player taps one tile per deck, in the same seating order every time.
// The deck that started being drawn first (usually Tiles) labels its tiles
// 1st, 2nd, 3rd, 4th. The other deck labels each pick with what the same
// player drew in the first deck: draw winds first and the animals show 南, 東...;
// draw animals first and the winds show Cat, Rat...
//
// "First" is tracked with a counter (state.clock) that ticks on every tap, and
// each round remembers the tick of its first tap (deal.startedAt). Reshuffling
// a deck clears its round, so the other deck then leads.

const ORDINALS = ['1st', '2nd', '3rd', '4th'];
const ordinal = (rank) => ORDINALS[rank] ?? `${rank + 1}th`;

const deckById = (deckId) => DECKS.find((deck) => deck.id === deckId);

export const pickTile = (state, deckId, position) => {
    const deal = state.deals[deckId];
    if (deal.picks.includes(position)) return state;
    const clock = state.clock + 1;
    return {
        ...state,
        clock,
        deals: {
            ...state.deals,
            [deckId]: {
                ...deal,
                picks: [...deal.picks, position],
                startedAt: deal.startedAt ?? clock,
            },
        },
    };
};

export const reshuffleDeck = (state, deckId) => ({
    ...state,
    deals: { ...state.deals, [deckId]: dealDeck(deckById(deckId)) },
});

// The deck whose picks label this one's: another deck that started earlier.
const leaderOf = (state, deckId) => {
    const own = state.deals[deckId];
    let leader = null;
    for (const deck of DECKS) {
        const deal = state.deals[deck.id];
        if (deck.id === deckId || deal.startedAt === null) continue;
        if (own.startedAt !== null && deal.startedAt > own.startedAt) continue;
        if (!leader || deal.startedAt < state.deals[leader.id].startedAt) leader = deck;
    }
    return leader;
};

// The label in the corner of a revealed tile, or null if it's face down.
//   kind:   "order" ("1st"), "char" (a wind, 南) or "image" (an animal's drawing)
//   text:   the order, the character, or the animal's name
//   image:  the drawing, for kind "image"
//   spoken: for screen readers ("picked 1st", "for South", "for Cat")
export const badgeFor = (state, deckId, position) => {
    const rank = state.deals[deckId].picks.indexOf(position);
    if (rank === -1) return null;

    const leader = leaderOf(state, deckId);
    const leaderDeal = leader && state.deals[leader.id];
    const leaderPosition = leaderDeal?.picks[rank];
    if (leaderPosition !== undefined) {
        const item = leader.items[leaderDeal.order[leaderPosition]];
        const spoken = `for ${item.name}`;
        if (item.image) return { kind: 'image', text: item.name, image: item.image, spoken };
        return { kind: 'char', text: item.char, spoken };
    }
    // Drawn first, or further ahead than the leading deck: just the order.
    return { kind: 'order', text: ordinal(rank), spoken: `picked ${ordinal(rank)}` };
};

// The tile's name for screen readers, e.g. "Tile 2: Cat, for South".
export const describeTile = (state, deck, position) => {
    const item = deck.items[state.deals[deck.id].order[position]];
    const badge = badgeFor(state, deck.id, position);
    return badge
        ? `Tile ${position + 1}: ${item.name}, ${badge.spoken}`
        : `Reveal tile ${position + 1}`;
};
