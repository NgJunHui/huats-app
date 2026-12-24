import React, { useEffect, useRef, useState } from "react";
import "./App.css";
import { DECKS } from "./decks";
import { badgeFor, describeTile, pickTile, reshuffleDeck } from "./game";
import { loadState, saveState } from "./storage";
import Tile from "./Tile";
import { Logo, ShuffleIcon, TAB_ICONS } from "./icons";

const Home = () => {
    const [state, setState] = useState(loadState);
    // Read out by screen readers only, e.g. "Tile 2: Cat, for South".
    const [announcement, setAnnouncement] = useState("");
    const tabRefs = useRef({});

    useEffect(() => {
        saveState(state);
    }, [state]);

    const activeIndex = DECKS.findIndex((deck) => deck.id === state.active);
    const activeDeck = DECKS[activeIndex];
    const pickedCount = state.deals[state.active].picks.length;

    const selectTab = (deckId) => setState((prev) => ({ ...prev, active: deckId }));

    // Arrow keys move between tabs, as in any tab bar.
    const onTabKeyDown = (event) => {
        const moves = {
            ArrowRight: activeIndex + 1,
            ArrowLeft: activeIndex - 1,
            Home: 0,
            End: DECKS.length - 1,
        };
        if (!(event.key in moves)) return;
        event.preventDefault();
        const next = DECKS[(moves[event.key] + DECKS.length) % DECKS.length];
        selectTab(next.id);
        tabRefs.current[next.id]?.focus();
    };

    const reveal = (deck, index) => {
        setAnnouncement(describeTile(pickTile(state, deck.id, index), deck, index));
        setState((prev) => pickTile(prev, deck.id, index));
    };

    const reshuffle = () => {
        setAnnouncement(`${activeDeck.label} reshuffled`);
        setState((prev) => reshuffleDeck(prev, activeDeck.id));
    };

    return (
        <main className="app">
            <header className="app-header">
                <h1 className="app-title">
                    <Logo />
                    Mahjong
                </h1>
            </header>

            {/* --active moves the sliding highlight under the selected tab. */}
            <div
                className="tabs"
                role="tablist"
                aria-label="Deck"
                onKeyDown={onTabKeyDown}
                style={{ "--active": activeIndex, "--count": DECKS.length }}
            >
                {DECKS.map((deck) => {
                    const selected = deck.id === state.active;
                    const Icon = TAB_ICONS[deck.id];
                    return (
                        <button
                            key={deck.id}
                            ref={(node) => (tabRefs.current[deck.id] = node)}
                            type="button"
                            role="tab"
                            id={`tab-${deck.id}`}
                            className="tab"
                            aria-selected={selected}
                            aria-controls={`panel-${deck.id}`}
                            tabIndex={selected ? 0 : -1}
                            onClick={() => selectTab(deck.id)}
                        >
                            {Icon && <Icon />}
                            <span className="tab-label">{deck.label}</span>
                        </button>
                    );
                })}
            </div>

            {/* Both decks stay mounted; the hidden one just isn't shown. */}
            <div className="board">
                {DECKS.map((deck) => {
                    const deal = state.deals[deck.id];
                    return (
                        <section
                            key={deck.id}
                            role="tabpanel"
                            id={`panel-${deck.id}`}
                            className="tile-grid"
                            aria-labelledby={`tab-${deck.id}`}
                            hidden={deck.id !== state.active}
                        >
                            {deal.order.map((itemId, index) => (
                                <Tile
                                    key={index}
                                    item={deck.items[itemId]}
                                    label={describeTile(state, deck, index)}
                                    badge={badgeFor(state, deck.id, index)}
                                    onReveal={() => reveal(deck, index)}
                                />
                            ))}
                        </section>
                    );
                })}
            </div>

            {/* aria-disabled rather than disabled, so keyboard focus stays on
                the button after a reshuffle instead of jumping to the page. */}
            <button
                type="button"
                className="action"
                onClick={pickedCount === 0 ? undefined : reshuffle}
                aria-disabled={pickedCount === 0}
            >
                <ShuffleIcon />
                Reshuffle
            </button>

            <footer className="app-credit">
                <small>© JH</small>
            </footer>

            <p className="sr-only" aria-live="polite">
                {announcement}
            </p>
        </main>
    );
};

export default Home;
