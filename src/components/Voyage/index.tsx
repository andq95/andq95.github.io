import {useEffect, useRef, useState, type ReactNode} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {useColorMode} from '@docusaurus/theme-common';
import type {VoyageGame} from './game';
import {BUG_COUNT, INTRO, ISLANDS, TREASURES, bugNote, type Bit} from './story';
import styles from './styles.module.css';

/** Pixel art of 9 x 9, one path for each. */
const SUN = 'M4 0h1v1h-1zM4 8h1v1h-1zM0 4h1v1h-1zM8 4h1v1h-1zM1 1h1v1h-1zM7 1h1v1h-1zM1 7h1v1h-1zM7 7h1v1h-1zM3 2h3v1h1v3h-1v1h-3v-1h-1v-3h1z';
const MOON = 'M3 0h3v1h-1v1h-1v3h1v1h1v1h3v1h-1v1h-5v-1h-1v-1h-1v-1h-1v-3h1v-1h1v-1h1z';

type Status = 'loading' | 'ready' | 'failed';
interface Note { title: string; when: string; text: string }

const HELP = {
  loading: 'The turtle is waking up.',
  ready: 'Press "Drift on" and I swim from island to island. Or steer with the arrow keys, or tap the sea. Look for treasure chests and sleeping bugs: tap a bug, or press E near it.',
  small: 'Tap the sea to steer. Find the treasure chests and the sleeping bugs.',
  failed: 'The sea did not load. You can still read the whole trip with the buttons.',
} satisfies Record<Status | 'small', string>;

/** How long the turtle rests at an island: enough to read the text. */
const restFor = (text: string) => 3000 + text.length * 40;
const STORED = 'voyage-animations';

const noteOf = ({name, when, text}: Bit): Note => ({title: name, when, text});
const withNew = (all: string[], id: string) => (all.includes(id) ? all : [...all, id]);

export default function Voyage(): ReactNode {
  const page = useRef<HTMLDivElement>(null);
  const sea = useRef<HTMLDivElement>(null);
  const game = useRef<VoyageGame | null>(null);
  const base = useBaseUrl('/game/sprites');
  const [status, setStatus] = useState<Status>('loading');
  /** The island of the trip, or -1 before the first one. */
  const [at, setAt] = useState(-1);
  const [note, setNote] = useState<Note | null>(null);
  const [islands, setIslands] = useState<string[]>([]);
  const [treasures, setTreasures] = useState<string[]>([]);
  const [bugs, setBugs] = useState<string[]>([]);
  /** The island that the turtle swims to on its own. */
  const [goal, setGoal] = useState<number | null>(null);
  /** The turtle goes on to the next island after each rest. */
  const [drifting, setDrifting] = useState(false);
  const [calm, setCalm] = useState(false);
  const {colorMode, setColorMode} = useColorMode(), night = colorMode === 'dark';

  function arrive(id: string) {
    setAt(ISLANDS.findIndex((island) => island.id === id));
    setNote(null);
    setGoal(null);
    setIslands((all) => withNew(all, id));
  }

  useEffect(() => {
    let gone = false;
    const stored = localStorage.getItem(STORED), still = stored ? stored === 'off' : matchMedia('(prefers-reduced-motion: reduce)').matches;
    setCalm(still);
    // Phaser is big and needs a browser, so only this page loads it, and only there.
    import('./game').then(({startVoyage}) => {
      if (gone || !sea.current) return;
      game.current = startVoyage(sea.current, base, still, {
        onReady: () => setStatus('ready'),
        onFail: () => setStatus('failed'),
        onIsland: arrive,
        onTreasure: (id) => {
          const bit = TREASURES.find((b) => b.id === id);
          if (!bit) return;
          setNote({...noteOf(bit), when: `Hidden treasure, ${bit.when}`});
          setTreasures((all) => withNew(all, id));
        },
        onSteer: rest,
        onBug: (id) => setBugs((all) => withNew(all, id)),
      });
    }).catch(() => setStatus('failed'));
    return () => {
      gone = true;
      game.current?.destroy();
      game.current = null;
    };
  }, [base]);

  // The arrow keys steer while the game is in view. Below it they scroll the page, as always.
  useEffect(() => {
    if (status !== 'ready' || !page.current) return;
    let playing = true;
    const watch = new IntersectionObserver(([{intersectionRatio}]) => {
      playing = intersectionRatio > 0.5;
      game.current?.setActive(playing);
    }, {threshold: [0, 0.5, 1]});
    const steer = (event: KeyboardEvent) => {
      if (playing && event.key.startsWith('Arrow') && !event.altKey && !event.ctrlKey && !event.metaKey) event.preventDefault();
    };
    watch.observe(page.current);
    window.addEventListener('keydown', steer);
    return () => {
      watch.disconnect();
      window.removeEventListener('keydown', steer);
    };
  }, [status]);

  // The text of a bug says how many are left, so it waits for the new number.
  useEffect(() => {
    if (bugs.length) setNote(bugNote(bugs.length));
  }, [bugs]);

  function rest() {
    setDrifting(false);
    setGoal(null);
  }

  function go(index: number) {
    const {id} = ISLANDS[index];
    if (status !== 'ready' || !game.current) return arrive(id);
    setGoal(index);
    game.current.swimTo(id);
  }

  function startOver() {
    rest();
    setAt(-1);
    setNote(null);
    setIslands([]);
    setTreasures([]);
    setBugs([]);
    if (status === 'ready') game.current?.restart();
  }

  function pressNext() {
    if (drifting) {
      game.current?.stop();
      rest();
    } else if (last) startOver();
    else {
      setDrifting(status === 'ready');
      go(at + 1);
    }
  }

  function switchAnimations() {
    localStorage.setItem(STORED, calm ? 'on' : 'off');
    game.current?.setCalm(!calm);
    setCalm(!calm);
  }

  const island = ISLANDS[at], last = at === ISLANDS.length - 1;
  const {title, when, text} = note ?? island ?? INTRO;
  const resting = drifting && goal === null && !last;

  // Reading another text starts the rest again.
  useEffect(() => {
    if (drifting && goal === null && last) setDrifting(false);
    if (!resting) return;
    const timer = setTimeout(() => go(at + 1), restFor(text));
    return () => clearTimeout(timer);
  }, [drifting, goal, last, resting, at, text]);

  return (
    <div ref={page} className={styles.voyage}>
      <div className={styles.sea}>
        <div ref={sea} className={styles.canvas} role="img" aria-label="A pixel-art sea with seven islands and a turtle" />
        <div className={styles.dusk} />
        {status !== 'ready' && <p className={styles.waiting}>{HELP[status]}</p>}
        {goal !== null && <p className={styles.stop}>Next stop: {ISLANDS[goal].title}</p>}
        {status === 'ready' && (
          <div className={styles.switches}>
            <button type="button" onClick={() => setColorMode(night ? 'light' : 'dark')} title={night ? 'Switch to day' : 'Switch to night'}>
              <svg className={styles.sky} viewBox="0 0 9 9" aria-hidden="true"><path d={night ? MOON : SUN} /></svg>
              {night ? "It's night time" : "It's sunny"}
            </button>
            <button type="button" onClick={switchAnimations}>Animations: {calm ? 'off' : 'on'}</button>
          </div>
        )}
      </div>
      <section className={styles.card} aria-label="The trip">
        <div className={styles.words} aria-live="polite">
          <h2 className={styles.title}>{title}</h2>
          <p className={styles.when}>{when}</p>
          <p className={styles.text}>{text}</p>
          {!island && !note && status === 'ready' && (
            <p className={styles.help}><span className={styles.forBig}>{HELP.ready}</span><span className={styles.forSmall}>{HELP.small}</span></p>
          )}
          {!note && island?.links && (
            <p className={styles.links}>
              {island.links.map(({label, href}) => <a key={href} href={href}>{label}</a>)}
            </p>
          )}
        </div>
        <div className={styles.steer}>
          <button type="button" className={styles.back} onClick={() => { setDrifting(false); go(at - 1); }} disabled={at < 1} aria-label="Back to the previous island">Back</button>
          <button type="button" className={styles.next} onClick={pressNext}>
            {drifting ? 'Rest here' : last ? 'Start over' : 'Drift on'}
            {resting && <span key={text} className={styles.rest} style={{animationDuration: `${restFor(text)}ms`}} />}
          </button>
          <p className={styles.score}>
            {islands.length} of {ISLANDS.length} islands<br />
            {treasures.length} of {TREASURES.length} treasures<br />
            {bugs.length} of {BUG_COUNT} bugs
          </p>
        </div>
        {!!island?.bits.length && (
          <div className={styles.bits}>
            {note && <button type="button" onClick={() => setNote(null)}>About this island</button>}
            {island.bits.map((bit) => (
              <button key={bit.name} type="button" aria-pressed={note?.title === bit.name} onClick={() => setNote(noteOf(bit))}>
                {bit.name}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
