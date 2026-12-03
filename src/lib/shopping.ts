/**
 * Product discovery is kept separate from AI ideas.
 *
 * A verified shopping provider (real names, images, prices, URLs) can be plugged in by
 * implementing ShoppingProvider on the server. None is configured yet, so the UI shows the
 * AI idea with an estimated price and a clearly labelled external search link.
 * Search links below are plain search queries, never product URLs.
 */
export interface VerifiedProduct {
  name: string;
  imageUrl: string;
  price: number;
  url: string;
}

export interface ShoppingProvider {
  search(query: string, maxPrice: number): Promise<VerifiedProduct[]>;
}

export function externalSearchLinks(giftName: string) {
  const q = encodeURIComponent(giftName);
  return [
    { label: "Search on Google Shopping", url: `https://www.google.com/search?tbm=shop&q=${q}` },
    { label: "Search on Amazon.in", url: `https://www.amazon.in/s?k=${q}` },
  ];
}
