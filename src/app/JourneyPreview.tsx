import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import type { MoveInput } from '../character/character.types';
import { ControlTip } from '../components/hud/ControlGuide';
import { JourneyHud } from '../components/hud/JourneyHud';
import { MiniMap } from '../components/hud/MiniMap';
import { ErrorBoundary } from '../components/loading/ErrorBoundary';
import { LoadingScreen } from '../components/loading/LoadingScreen';
import { WebGLFallback } from '../components/loading/WebGLFallback';
import { ClickTravel } from '../controls/ClickTravel';
import { VirtualJoystick } from '../controls/VirtualJoystick';
import { useDocumentLanguage } from '../hooks/useDocumentLanguage';
import { isEditableTarget, useKeyboardInput } from '../hooks/useKeyboard';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { useTouchDevice } from '../hooks/useTouchDevice';
import { useWebGLSupport } from '../hooks/useWebGLSupport';
import { useTranslation } from '../i18n/useTranslation';
import { publicData } from '../data';
import { CHAPTER_LABEL } from '../journey/chapterLabels';
import { Journey } from '../journey/Journey';
import { ScrollMap } from '../journey/ScrollMap';
import { useDialogue } from '../journey/useDialogue';
import { ChapterPanel } from '../ui/ChapterPanel';
import { DialogueBubble } from '../ui/DialogueBubble';
import { livePosition, useCharacterStore } from '../stores/useCharacterStore';
import { useJourneyStore, type JourneyMode } from '../stores/useJourneyStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { START_YAW } from '../world/WorldScene';
import type { ChapterId } from '../types/world.types';

const JourneyCanvas = lazy(() => import('../world/JourneyCanvas'));

/** Page heights of scroll that map to the whole journey. */
const SCROLL_SCREENS = 9;

const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;

/**
 * The 3D journey screen (#journey): guided mode scrolls the avatar along the path; free mode is keyboard,
 * stick and click. `debug` (#journey-preview) adds a diagnostic readout that the browser tests read.
 */
export default function JourneyPreview({ debug = false }: { debug?: boolean }) {
  const supported = useWebGLSupport();
  const { t, language } = useTranslation();
  useDocumentLanguage(language);
  const reduced = useReducedMotion();
  const mode = useJourneyStore((s) => s.mode);
  const active = useJourneyStore((s) => s.activeChapter);
  const near = useJourneyStore((s) => s.nearChapter);
  const progress = useJourneyStore((s) => s.progress);
  const { x, z, state, yaw } = useCharacterStore();
  const dialogue = useJourneyStore((s) => s.dialogueChapter);
  const panel = useJourneyStore((s) => s.panelChapter);
  const introDone = useJourneyStore((s) => s.introDone);
  const cameraMode = useJourneyStore((s) => s.cameraMode);
  const visited = useJourneyStore((s) => s.visited);
  const guideSeen = useSettingsStore((s) => s.guideSeen);
  const touch = useTouchDevice();
  useDialogue();
  const box = useRef<HTMLDivElement>(null);

  const journey = useMemo(() => new Journey(), []);
  const travel = useMemo(() => new ClickTravel(), []);
  const scrollMap = useMemo(() => new ScrollMap(journey.checkpointProgress), [journey]);
  const { progress: scroll, sync: syncScroll } = useScrollProgress(mode === 'guided');
  const keyboard = useKeyboardInput(box, mode === 'free');
  const joystick = useRef<MoveInput>({ x: 0, z: 0, run: false });
  const inputs = useMemo(
    () => ({ journey, scrollMap, scroll, keyboard, joystick, travel }),
    [journey, scrollMap, scroll, keyboard, joystick, travel],
  );

  // Entering guided mode: set the page scroll to the avatar's nearest path progress so nothing jumps.
  useLayoutEffect(() => {
    if (mode !== 'guided') return;
    const p = journey.nearestProgress(livePosition.x, livePosition.z);
    window.scrollTo({
      top: scrollMap.scrollFromProgress(p) * Math.max(0, maxScroll()),
      behavior: 'instant',
    });
    syncScroll();
  }, [mode, journey, scrollMap, syncScroll]);

  const interact = useCallback(() => {
    const st = useJourneyStore.getState();
    if (!st.interact()) return;
    const chapter = useJourneyStore.getState().nearChapter;
    if (chapter) st.openPanel(chapter);
  }, []);

  // The panel belongs to one chapter: leaving it (scrolling on, walking away) closes the panel.
  useEffect(() => {
    if (panel && (mode === 'guided' ? active : near) !== panel) {
      useJourneyStore.getState().closePanel();
    }
  }, [panel, mode, active, near]);

  // While a panel is open the journey holds still: the page must not scroll under it (wheel, Space,
  // PageDown, arrows, touch). The lock is released on every way out, including leaving this screen.
  const panelOpen = panel !== null;
  useEffect(() => {
    if (!panelOpen) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = before;
    };
  }, [panelOpen]);

  // Escape skips the intro while it plays.
  useEffect(() => {
    if (introDone) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') useJourneyStore.getState().skipIntro();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [introDone]);

  // E interacts, but only while the stage has focus and never inside a text field.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'KeyE' || e.ctrlKey || e.metaKey || e.altKey || isEditableTarget(e.target))
        return;
      if (useJourneyStore.getState().mode === 'free') interact();
    };
    el.addEventListener('keydown', onKey);
    return () => el.removeEventListener('keydown', onKey);
  }, [interact]);

  const goToChapter = (id: ChapterId) => {
    const target = journey.chapterProgress(id);
    if (mode === 'guided') {
      window.scrollTo({
        top: scrollMap.scrollFromProgress(target) * Math.max(0, maxScroll()),
        behavior: reduced ? 'instant' : 'smooth',
      });
      return;
    }
    // Free mode: walk to the road, then along it. Collision still applies, so this is safe by construction.
    const here = journey.nearestProgress(livePosition.x, livePosition.z);
    travel.start([journey.pointAt(here), ...journey.waypointsBetween(here, target)]);
  };

  const reset = () => {
    travel.cancel();
    useCharacterStore.getState().requestTeleport(0, 0, START_YAW);
    if (mode === 'guided') {
      window.scrollTo({ top: 0, behavior: 'instant' });
      syncScroll();
    }
  };

  const setMode = (next: JourneyMode) => {
    travel.cancel();
    useJourneyStore.getState().setMode(next);
  };

  if (!supported) return <WebGLFallback reason="unsupported" />;

  const here = mode === 'guided' ? active : near;
  // Free mode does not publish path progress; the nearest point on the road stands in for it.
  const shown = mode === 'guided' ? progress : journey.nearestProgress(x, z);
  const btn =
    'min-h-11 rounded-full px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2';

  return (
    <>
      <div inert={panel !== null}>
        <JourneyHud
          here={here}
          progress={shown}
          visited={visited.length}
          resume={publicData.contact.resume}
          onChapter={goToChapter}
          onMode={setMode}
          onReset={reset}
        />
        <main>
          <div
            ref={box}
            tabIndex={0}
            role="application"
            aria-label={t(mode === 'guided' ? 'ui.stageGuided' : 'ui.stageFree')}
            className="fixed inset-0 outline-offset-[-4px]"
          >
            <ErrorBoundary fallback={<WebGLFallback reason="error" />}>
              <Suspense fallback={<LoadingScreen />}>
                <JourneyCanvas inputs={inputs} />
              </Suspense>
            </ErrorBoundary>
          </div>

          {/* The scroll track exists only in guided mode; the page scrolls natively and is never trapped. */}
          <div
            aria-hidden="true"
            style={{ height: mode === 'guided' ? `${SCROLL_SCREENS * 100}vh` : 0 }}
          />

          <MiniMap journey={journey} here={here} visited={visited} x={x} z={z} yaw={yaw} />
          {introDone && !guideSeen && !panel && (
            <ControlTip
              mode={mode}
              touch={touch}
              onDismiss={() => useSettingsStore.getState().dismissGuide()}
            />
          )}

          {debug && (
            <dl
              className="pointer-events-none fixed bottom-1 left-1 z-0 flex flex-col rounded-lg bg-cream/80 px-2 py-1 text-xs"
              aria-live="off"
            >
              <div>
                <dt className="inline text-muted">Mode </dt>
                <dd className="inline font-semibold" data-testid="mode">
                  {mode}
                </dd>
              </div>
              <div>
                <dt className="inline text-muted">Chapter </dt>
                <dd className="inline font-semibold" data-testid="chapter" data-id={here ?? ''}>
                  {here ? t(CHAPTER_LABEL[here]) : '—'}
                </dd>
              </div>
              <div>
                <dt className="inline text-muted">Progress </dt>
                <dd
                  className="inline font-mono"
                  data-testid="progress"
                  data-value={progress.toFixed(3)}
                >
                  {Math.round(progress * 100)}%
                </dd>
              </div>
              <div>
                <dt className="inline text-muted">State </dt>
                <dd className="inline font-semibold" data-testid="state" data-yaw={yaw.toFixed(3)}>
                  {state}
                </dd>
              </div>
              <div>
                <dt className="inline text-muted">Camera </dt>
                <dd className="inline font-semibold" data-testid="camera">
                  {cameraMode}
                </dd>
              </div>
              <div>
                <dt className="inline text-muted">Position </dt>
                <dd
                  className="inline font-mono"
                  data-testid="position"
                  data-x={x.toFixed(2)}
                  data-z={z.toFixed(2)}
                >
                  {x.toFixed(1)}, {z.toFixed(1)}
                </dd>
              </div>
            </dl>
          )}

          {!introDone && (
            <button
              type="button"
              onClick={() => useJourneyStore.getState().skipIntro()}
              className={`${btn} fixed bottom-4 left-1/2 z-20 -translate-x-1/2 bg-forest text-cream`}
            >
              {t('ui.skipIntro')}
            </button>
          )}
          <DialogueBubble
            chapter={dialogue}
            onOpen={(c) => useJourneyStore.getState().openPanel(c)}
          />

          {mode === 'free' && touch && (
            <div className="fixed bottom-4 right-4 z-10">
              <VirtualJoystick
                onInput={(v) => {
                  joystick.current = v;
                }}
              />
            </div>
          )}
          {mode === 'free' && near && (
            <button
              type="button"
              onClick={interact}
              className={`${btn} fixed right-4 z-10 bg-forest text-cream ${touch ? 'bottom-36' : 'bottom-4'}`}
            >
              {t('ui.interact')} (E) · {t(CHAPTER_LABEL[near])}
            </button>
          )}
        </main>
      </div>
      {panel && (
        <ChapterPanel
          chapter={panel}
          data={publicData}
          onClose={() => useJourneyStore.getState().closePanel()}
        />
      )}
    </>
  );
}
