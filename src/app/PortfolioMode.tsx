import { lazy, Suspense, useSyncExternalStore } from 'react';
import { publicData } from '../data';
import { TraditionalPortfolio } from '../traditional/TraditionalPortfolio';

const WorldPreview = lazy(() => import('./WorldPreview'));
const CharacterPreview = lazy(() => import('./CharacterPreview'));
const JourneyPreview = lazy(() => import('./JourneyPreview'));

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};
const getHash = () => window.location.hash;

/**
 * Selects the experience. The traditional portfolio is the default; the 3D world is only an interim
 * preview at #world-preview until the guided journey UI is built (it is not linked from the page).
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
  if (hash === '#journey-preview') {
    return (
      <Suspense fallback={null}>
        <JourneyPreview />
      </Suspense>
    );
  }
  return <TraditionalPortfolio data={publicData} />;
}
