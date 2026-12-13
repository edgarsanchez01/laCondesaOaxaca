import { describe, expect, it } from 'vitest';
import { matchesMenuSearch, menuSearchTerms, normalizeMenuText } from '../src/lib/menu-search';

describe('menu search', () => {
  const description = normalizeMenuText('Quesadilla de chapulín · Grasshopper Quesadilla');

  it('folds both composed and decomposed accents', () => {
    expect(menuSearchTerms('  CHAPULI\u0301N   ')).toEqual(['chapulin']);
    expect(matchesMenuSearch(description, ['chapulin'])).toBe(true);
  });

  it('requires every search term, even when the words are separated', () => {
    expect(matchesMenuSearch(description, menuSearchTerms('quesadilla grasshopper'))).toBe(true);
    expect(matchesMenuSearch(description, menuSearchTerms('quesadilla mole'))).toBe(false);
  });

  it('treats an empty or whitespace-only query as unfiltered', () => {
    expect(menuSearchTerms(' \t ')).toEqual([]);
    expect(matchesMenuSearch(description, [])).toBe(true);
  });
});
