import { DECKS, dealDeck } from './decks';

// The round is saved in the browser so that switching tabs, switching apps
// (phones often reload a page left in the background) or refreshing keeps it.
// v2 saves the order tiles were picked in; v1 (face up or not) is dropped.
const STORAGE_KEY = 'mahjong:v2';
const OLD_KEYS = ['mahjong:v1'];

const isValidDeal = (deal, deck) => {
    const ids = Object.keys(deck.items);
    if (!Array.isArray(deal?.order) || !Array.isArray(deal?.picks)) return false;
    const { order, picks, startedAt } = deal;
    return (
        order.length === ids.length &&
        ids.every((id) => order.includes(id)) &&
        picks.length <= ids.length &&
        new Set(picks).size === picks.length &&
        picks.every((p) => Number.isInteger(p) && p >= 0 && p < ids.length) &&
        // A round has a start time exactly when something has been picked.
        (picks.length === 0 ? startedAt === null : Number.isFinite(startedAt))
    );
};

const readSaved = () => {
    try {
        for (const key of OLD_KEYS) window.localStorage.removeItem(key);
        return JSON.parse(window.localStorage.getItem(STORAGE_KEY)) ?? {};
    } catch {
        return {};
    }
};

// Whatever was saved, as long as it still matches the decks; anything missing
// or out of date is dealt fresh.
export const loadState = () => {
    const saved = readSaved();
    const deals = {};
    for (const deck of DECKS) {
        const deal = saved.deals?.[deck.id];
        deals[deck.id] = isValidDeal(deal, deck) ? deal : dealDeck(deck);
    }
    const active = DECKS.some((deck) => deck.id === saved.active)
        ? saved.active
        : DECKS[0].id;
    // The clock must be ahead of every saved start time, or the next tap
    // could look older than a round already under way.
    const latestStart = Math.max(0, ...Object.values(deals).map((deal) => deal.startedAt ?? 0));
    const clock = Number.isFinite(saved.clock) ? Math.max(saved.clock, latestStart) : latestStart;
    return { active, clock, deals };
};

export const saveState = (state) => {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
        // Storage can be full or blocked (private browsing): the app still
        // works, it just won't remember the round after a reload.
    }
};
