import { render, screen, fireEvent, within, waitFor } from '@testing-library/react';
import App from './App';
import Home from './Home';

const STORAGE_KEY = 'mahjong:v2';

const faceDownTiles = () => screen.queryAllByRole('button', { name: /^Reveal tile/ });
const revealedTiles = () => screen.queryAllByRole('button', { name: /^Tile \d:/ });
const tile = (n) => screen.getByRole('button', { name: new RegExp(`^(Reveal tile|Tile) ${n}\\b`) });
// "Tile 2: East, picked 1st" -> "East"
const nameOf = (element) => element.getAttribute('aria-label').split(': ')[1].split(', ')[0];

const WINDS = { East: '東', South: '南', West: '西', North: '北' };

beforeEach(() => {
    window.localStorage.clear();
});

test('starts with four face-down tiles and nothing to reshuffle', () => {
    render(<Home />);
    expect(screen.getByRole('heading', { name: 'Mahjong' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Tiles' })).toHaveAttribute('aria-selected', 'true');
    expect(faceDownTiles()).toHaveLength(4);
    expect(screen.getByRole('button', { name: 'Reshuffle' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('© JH')).toBeInTheDocument();
});

test('tapping a tile reveals it with its pick order, and it stays revealed', () => {
    render(<Home />);
    fireEvent.click(tile(2));

    const revealed = tile(2);
    expect(revealed).toHaveAccessibleName(/^Tile 2: (East|South|West|North), picked 1st$/);
    expect(revealed).toHaveAttribute('aria-disabled', 'true');
    expect(within(revealed).getByText('1st')).toBeInTheDocument();
    // Screen readers hear what was drawn.
    expect(screen.getByText(revealed.getAttribute('aria-label'), { selector: '[aria-live]' })).toBeInTheDocument();

    fireEvent.click(revealed);
    expect(revealedTiles()).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Reshuffle' })).toHaveAttribute('aria-disabled', 'false');
});

test('tiles are numbered in the order they are tapped, not where they sit', () => {
    render(<Home />);
    fireEvent.click(tile(3));
    fireEvent.click(tile(1));
    fireEvent.click(tile(4));
    fireEvent.click(tile(2));
    expect(within(tile(3)).getByText('1st')).toBeInTheDocument();
    expect(within(tile(1)).getByText('2nd')).toBeInTheDocument();
    expect(within(tile(4)).getByText('3rd')).toBeInTheDocument();
    expect(within(tile(2)).getByText('4th')).toBeInTheDocument();
});

test('animals drawn after the winds show the wind of the same player', () => {
    render(<Home />);
    fireEvent.click(tile(4)); // 1st player's wind
    fireEvent.click(tile(2)); // 2nd player's wind
    const firstWind = nameOf(tile(4));
    const secondWind = nameOf(tile(2));

    fireEvent.click(screen.getByRole('tab', { name: 'Animals' }));
    fireEvent.click(tile(1));
    fireEvent.click(tile(3));
    expect(within(tile(1)).getByText(WINDS[firstWind])).toBeInTheDocument();
    expect(tile(1)).toHaveAccessibleName(new RegExp(`, for ${firstWind}$`));
    expect(within(tile(3)).getByText(WINDS[secondWind])).toBeInTheDocument();
});

test('winds drawn after the animals show the animal of the same player', () => {
    render(<Home />);
    fireEvent.click(screen.getByRole('tab', { name: 'Animals' }));
    fireEvent.click(tile(2));
    const firstAnimal = nameOf(tile(2));
    expect(within(tile(2)).getByText('1st')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Tiles' }));
    fireEvent.click(tile(3));
    // Its badge is the animal's drawing.
    expect(within(tile(3)).getByAltText(firstAnimal)).toBeInTheDocument();
    expect(tile(3)).toHaveAccessibleName(new RegExp(`, for ${firstAnimal}$`));
});

test('switching tabs keeps what was revealed on each tab', () => {
    render(<Home />);
    fireEvent.click(tile(1));
    fireEvent.click(tile(3));
    const tilesBefore = revealedTiles().map((element) => element.getAttribute('aria-label'));

    fireEvent.click(screen.getByRole('tab', { name: 'Animals' }));
    expect(faceDownTiles()).toHaveLength(4);
    fireEvent.click(tile(4));

    fireEvent.click(screen.getByRole('tab', { name: 'Tiles' }));
    expect(revealedTiles().map((element) => element.getAttribute('aria-label'))).toEqual(tilesBefore);
    expect(faceDownTiles()).toHaveLength(2);
});

test('the round, pick order and labels survive a reload', () => {
    const { unmount } = render(<Home />);
    fireEvent.click(tile(2));
    fireEvent.click(screen.getByRole('tab', { name: 'Animals' }));
    fireEvent.click(tile(1));
    const before = tile(1).getAttribute('aria-label');
    unmount();

    render(<Home />);
    expect(screen.getByRole('tab', { name: 'Animals' })).toHaveAttribute('aria-selected', 'true');
    expect(tile(1)).toHaveAttribute('aria-label', before);
});

test('reshuffle turns every tile face down again, only on the current tab', () => {
    render(<Home />);
    fireEvent.click(screen.getByRole('tab', { name: 'Animals' }));
    fireEvent.click(tile(2));
    fireEvent.click(screen.getByRole('tab', { name: 'Tiles' }));
    faceDownTiles().forEach((element) => fireEvent.click(element));

    fireEvent.click(screen.getByRole('button', { name: 'Reshuffle' }));
    expect(faceDownTiles()).toHaveLength(4);
    expect(screen.getByRole('button', { name: 'Reshuffle' })).toHaveAttribute('aria-disabled', 'true');

    fireEvent.click(screen.getByRole('tab', { name: 'Animals' }));
    expect(revealedTiles()).toHaveLength(1);
});

test('every deal is a full set of the four tiles', () => {
    render(<Home />);
    faceDownTiles().forEach((element) => fireEvent.click(element));
    expect(revealedTiles().map(nameOf).sort()).toEqual(['East', 'North', 'South', 'West']);
});

test('arrow keys move between tabs', () => {
    render(<Home />);
    const tilesTab = screen.getByRole('tab', { name: 'Tiles' });
    tilesTab.focus();
    fireEvent.keyDown(tilesTab, { key: 'ArrowRight' });
    const animalsTab = screen.getByRole('tab', { name: 'Animals' });
    expect(animalsTab).toHaveAttribute('aria-selected', 'true');
    expect(animalsTab).toHaveFocus();
});

test('broken saved data is ignored instead of crashing', () => {
    window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
            active: 'nope',
            clock: 'x',
            deals: {
                tiles: { order: ['east', 'south', 'west', 'north'], picks: [0, 0], startedAt: 1 },
                animals: { order: ['rat', 'cat', 'chicken', 'centipede'], picks: [9], startedAt: 2 },
            },
        }),
    );
    render(<Home />);
    expect(screen.getByRole('tab', { name: 'Tiles' })).toHaveAttribute('aria-selected', 'true');
    expect(faceDownTiles()).toHaveLength(4);
});

test('a round saved by the old version is cleared out', () => {
    window.localStorage.setItem('mahjong:v1', JSON.stringify({ active: 'animals', deals: {} }));
    render(<Home />);
    expect(window.localStorage.getItem('mahjong:v1')).toBeNull();
    expect(faceDownTiles()).toHaveLength(4);
});

test('a saved round with a stale clock still orders new picks after it', () => {
    window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
            active: 'animals',
            clock: 0,
            deals: {
                tiles: { order: ['east', 'south', 'west', 'north'], picks: [1], startedAt: 7 },
                animals: { order: ['rat', 'cat', 'chicken', 'centipede'], picks: [], startedAt: null },
            },
        }),
    );
    render(<Home />);
    fireEvent.click(tile(1));
    // The winds were started first, so the animal shows the wind (南), not "1st".
    expect(within(tile(1)).getByText('南')).toBeInTheDocument();
});

test('the app opens on a loader, then fades over to the game', async () => {
    render(<App />);
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Mahjong' }, { timeout: 3000 })).toBeInTheDocument();
    // The loader fades out over the game, then goes.
    await waitFor(() => expect(screen.queryByRole('status', { name: 'Loading' })).not.toBeInTheDocument());
});
