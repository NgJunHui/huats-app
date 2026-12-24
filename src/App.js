import { Component, lazy, Suspense, useCallback, useEffect, useState } from 'react';
import Loader, { LOADER_FADE_MS } from './Loader';

// The page opens on a full-page loader (drawn by public/index.html before any
// script runs, then by <Loader /> here) until the app's code and the tile font
// are ready, and for at least MIN_LOADER_MS from the moment the page started
// loading. Then the loader fades out while the app fades in beneath it.
const MIN_LOADER_MS = 1000;
const FONT_TIMEOUT_MS = 3000;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));

// Browsers only download a font once some text uses it, and the tiles start
// face down. Load it up front so a revealed tile never waits on it, but never
// hold the app back for long if the font is slow or blocked.
const tileFont = () =>
    Promise.race([
        document.fonts?.load('1em "Yuji Boku"', '東南西北發').catch(() => {}),
        wait(FONT_TIMEOUT_MS),
    ]);

const Home = lazy(() =>
    Promise.all([import('./Home'), tileFont(), wait(MIN_LOADER_MS - performance.now())]).then(
        ([module]) => module,
    ),
);

// Renders nothing; mounts (and reports) once everything in its Suspense
// boundary, i.e. the app, is ready to show.
const Ready = ({ onReady }) => {
    useEffect(() => {
        onReady();
    }, [onReady]);
    return null;
};

// If the app's code can't be fetched (offline, or a new version was deployed
// mid-visit), say so and offer a reload instead of leaving a blank page.
class LoadError extends Component {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    render() {
        if (!this.state.failed) return this.props.children;
        return (
            <div className="loader" role="alert">
                <div className="load-error">
                    <p>The app couldn't load. Check your connection and try again.</p>
                    <button type="button" className="action" onClick={() => window.location.reload()}>
                        Try again
                    </button>
                </div>
            </div>
        );
    }
}

const App = () => {
    // loading -> leaving (loader fading out over the app) -> done
    const [stage, setStage] = useState('loading');
    const onReady = useCallback(() => setStage((now) => (now === 'loading' ? 'leaving' : now)), []);

    useEffect(() => {
        if (stage !== 'leaving') return undefined;
        const timer = setTimeout(() => setStage('done'), LOADER_FADE_MS);
        return () => clearTimeout(timer);
    }, [stage]);

    return (
        <LoadError>
            <Suspense fallback={null}>
                <Home />
                <Ready onReady={onReady} />
            </Suspense>
            {stage !== 'done' && <Loader leaving={stage === 'leaving'} />}
        </LoadError>
    );
};

export default App;
