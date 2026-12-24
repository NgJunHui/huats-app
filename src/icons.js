// Small mahjong tiles drawn in colour, used for the logo and the tab icons.
// Same drawing as public/favicon.svg (minus its outline).

const MiniTile = ({ className, children }) => (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
        <rect x="11" y="9" width="42" height="52" rx="8" fill="#27744b" />
        <rect x="11" y="3" width="42" height="53" rx="8" fill="#fbfaf6" />
        {children}
    </svg>
);

// 中, the red dragon.
const RedDragon = () => (
    <g fill="none" stroke="#c8352b" strokeWidth="5.5">
        <rect x="19.5" y="20.5" width="25" height="15" rx="2" />
        <path d="M32 11v37" />
    </g>
);

// 白板 (Bai ban), the white dragon: a blank face with a blue frame.
const WhiteDragon = () => (
    <rect x="18" y="10" width="28" height="39" rx="3" fill="none" stroke="#2a5ea8" strokeWidth="4.5" />
);

// 發 (Fa cai), the green dragon, in the tile font (its subset includes 發).
const GreenDragon = () => (
    <text
        x="32"
        y="30"
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="'Yuji Boku', 'Kaiti SC', 'STKaiti', 'KaiTi', serif"
        fontSize="36"
        fill="#1f7a3f"
    >
        發
    </text>
);

export const Logo = ({ className = 'app-logo' }) => (
    <MiniTile className={className}>
        <RedDragon />
    </MiniTile>
);

// The three dragons, in their usual order (紅中, 發財, 白板), for the loader.
export const DRAGON_TILES = [
    () => (
        <MiniTile className="loader-tile">
            <RedDragon />
        </MiniTile>
    ),
    () => (
        <MiniTile className="loader-tile">
            <GreenDragon />
        </MiniTile>
    ),
    () => (
        <MiniTile className="loader-tile">
            <WhiteDragon />
        </MiniTile>
    ),
];

// One icon per deck, keyed by the deck id in decks.js. With the 中 logo, the
// three dragons.
export const TAB_ICONS = {
    tiles: () => (
        <MiniTile className="tab-icon">
            <WhiteDragon />
        </MiniTile>
    ),
    animals: () => (
        <MiniTile className="tab-icon">
            <GreenDragon />
        </MiniTile>
    ),
};

export const ShuffleIcon = () => (
    <svg className="action-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
            d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16m0 4v-4h-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);
