// One face-down tile. The face is always rendered (so images are fetched up
// front and revealing is instant) but stays hidden until the tile is revealed.
// `badge` (see game.js) is the corner label of a revealed tile: the pick order,
// or what the same player drew in the other deck.
const Tile = ({ item, label, badge, onReveal }) => {
    const revealed = badge !== null;
    return (
        <button
            type="button"
            className={revealed ? 'tile is-revealed' : 'tile'}
            aria-disabled={revealed}
            aria-label={label}
            onClick={revealed ? undefined : onReveal}
        >
            <span className="tile-face" aria-hidden="true">
                {badge && (
                    <span className={`tile-badge is-${badge.kind}`}>
                        {badge.kind === 'image' ? (
                            <img src={badge.image} alt={badge.text} draggable="false" />
                        ) : (
                            badge.text
                        )}
                    </span>
                )}
                {item.char ? (
                    <span className="tile-symbol tile-char">{item.char}</span>
                ) : (
                    <img
                        className="tile-symbol tile-img"
                        src={item.image}
                        alt=""
                        draggable="false"
                        decoding="async"
                    />
                )}
            </span>
        </button>
    );
};

export default Tile;
