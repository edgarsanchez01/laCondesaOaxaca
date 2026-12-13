export function normalizeMenuText(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export function menuSearchTerms(query: string): string[] {
  return normalizeMenuText(query).trim().split(/\s+/u).filter(Boolean);
}

export function matchesMenuSearch(searchText: string, terms: string[]): boolean {
  return terms.every((term) => searchText.includes(term));
}
