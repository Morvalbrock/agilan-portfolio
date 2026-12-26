import publicJson from './public.json';
import type { PublicData } from '../types/portfolio.types';

/** Reviewed public content. Validity is enforced by tests/unit/publicData.test.ts (runs in CI before build). */
export const publicData = publicJson as PublicData;
