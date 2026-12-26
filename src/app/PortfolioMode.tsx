import { publicData } from '../data';
import { TraditionalPortfolio } from '../traditional/TraditionalPortfolio';

/** Selects the experience to show. The 3D journey is added in later phases; until then only the traditional portfolio exists. */
export function PortfolioMode() {
  return <TraditionalPortfolio data={publicData} />;
}
