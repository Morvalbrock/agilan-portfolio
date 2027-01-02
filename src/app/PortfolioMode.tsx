import { lazy, Suspense, useSyncExternalStore } from 'react';
import { publicData } from '../data';
import { TraditionalPortfolio } from '../traditional/TraditionalPortfolio';

const WorldPreview = lazy(() => import('./WorldPreview'));
const CharacterPreview = lazy(() => import('./CharacterPreview'));
const JourneyPreview = lazy(() => import('./JourneyPreview'));
const ShowcasePage = lazy(() => import('../showcase/ShowcasePage'));
const DemoPage = lazy(() => import('../showcase/DemoPage'));

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};
const getHash = () => window.location.hash;

/**
 * Selects the experience. The traditional portfolio is the default and the 3D journey lives at #journey
 * ("Start My Journey"; that screen shows an accessible fallback when WebGL is unavailable, so the landing
 * page never has to create a WebGL context just to decide whether to show the button). #journey-preview is the same journey with a
 * diagnostic readout for tests; the world and character previews are unlinked inspection tools.
 * #portfolio is the client-facing showcase, the first entry in the menu, and #demo/<key> is one of its
 * working demos.
 */
export function PortfolioMode() {
  const hash = useSyncExternalStore(subscribe, getHash, () => '');
  if (hash === '#world-preview') {
    return (
      <Suspense fallback={null}>
        <WorldPreview />
      </Suspense>
    );
  }
  if (hash === '#character-preview') {
    return (
      <Suspense fallback={null}>
        <CharacterPreview />
      </Suspense>
    );
  }
  if (hash === '#journey' || hash === '#journey-preview') {
    return (
      <Suspense fallback={null}>
        <JourneyPreview debug={hash === '#journey-preview'} />
      </Suspense>
    );
  }
  if (hash.startsWith('#demo/')) {
    return (
      <Suspense fallback={null}>
        <DemoPage demoId={decodeURIComponent(hash.slice('#demo/'.length))} data={publicData} />
      </Suspense>
    );
  }
  if (hash === '#portfolio') {
    return (
      <Suspense fallback={null}>
        <ShowcasePage data={publicData} />
      </Suspense>
    );
  }
  return (
    <TraditionalPortfolio
      data={publicData}
      onStartJourney={() => {
        window.location.hash = '#journey';
      }}
    />
  );
}
