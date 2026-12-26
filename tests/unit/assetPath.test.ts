import { describe, expect, it } from 'vitest';
import { assetPath } from '../../src/utils/assetPath';

describe('assetPath', () => {
  it('joins onto a root base', () => {
    expect(assetPath('assets/a.png', '/')).toBe('/assets/a.png');
  });
  it('joins onto a sub-path base with or without trailing slash', () => {
    expect(assetPath('assets/a.png', '/agilan-portfolio/')).toBe('/agilan-portfolio/assets/a.png');
    expect(assetPath('/assets/a.png', '/agilan-portfolio')).toBe('/agilan-portfolio/assets/a.png');
  });
});
