
export type Ingredient = 'flour' | 'sugar' | 'spice' | 'honey';

export interface Gingerbread {
  id: string;
  name: string;
  type: 'heart' | 'star' | 'bear' | 'house';
  rarity: 'common' | 'rare' | 'legendary';
  description: string;
  lovePoints: number;
}

export interface GameState {
  ingredients: Record<Ingredient, number>;
  craftedCookies: Gingerbread[];
  loveLevel: number;
  totalGiven: number;
  isBaking: boolean;
  messages: Array<{ role: 'ai' | 'player'; text: string }>;
}

export enum GingerbreadType {
  HEART = 'heart',
  STAR = 'star',
  BEAR = 'bear',
  HOUSE = 'house'
}
