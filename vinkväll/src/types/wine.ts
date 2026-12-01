export type WineCategory = 'Mousserande' | 'Vitt vin' | 'Rött vin';

export interface Wine {
  id: string;
  order: number;
  name: string;
  producer?: string;
  vintage?: string;
  country: string;
  region?: string;
  grape: string;
  category: WineCategory;
  priceSek?: number;
  articleNumber?: string;
  imageUrl?: string;
  fallbackImageUrl?: string;
  isCutoutImage?: boolean;
  labelSubtitle?: string;
  tastingHint: string;
  servingTemp: string;
  systembolagetUrl?: string;
  systembolagetQuery: string;
  isCustom?: boolean;
}

export interface TastingReview {
  rating: number; // 0 = unrated, 1..5
  comment: string;
  aromaTags: string[];
  priceNote: string;
  articleNumber: string;
  updatedAt: string;
}

export interface FavoriteList {
  id: string;
  name: string;
  description?: string;
  wineIds: string[];
  createdAt: string;
}
