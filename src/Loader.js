import { DRAGON_TILES } from './icons';

// How long the loader takes to fade out (match .loader's transition in
// public/index.html).
export const LOADER_FADE_MS = 450;

// The full-page loader: the three dragon tiles (紅中, 發財, 白板) bouncing one
// after another. public/index.html draws the same markup (and holds its
// styles) so it shows before any script has loaded. `leaving` fades it out
// over the app once the app is ready.
const Loader = ({ leaving = false }) => (
    <div
        className={leaving ? 'loader is-leaving' : 'loader'}
        role="status"
        aria-label="Loading"
        aria-hidden={leaving || undefined}
    >
        <div className="loader-tiles">
            {DRAGON_TILES.map((DragonTile, index) => (
                <div className="loader-mark" key={index}>
                    <DragonTile />
                </div>
            ))}
        </div>
    </div>
);

export default Loader;
