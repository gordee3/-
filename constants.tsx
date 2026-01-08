
import React from 'react';
import { Heart, Star, Sparkles, Home, Cookie, Wheat, Droplet, Flame } from 'lucide-react';
import { GingerbreadType, Ingredient } from './types';

export const RECIPES = [
  {
    type: GingerbreadType.HEART,
    name: 'Любовь Чубарова',
    description: 'Фирменный пряник-сердце, в котором сладость меда встречается с теплом души.',
    costs: { flour: 10, sugar: 5, spice: 2, honey: 5 },
    points: 20,
    icon: <Heart className="w-8 h-8 text-red-500 fill-current" />
  },
  {
    type: GingerbreadType.STAR,
    name: 'Сияние Чубарова',
    description: 'Звездный пряник, покрытый золотой глазурью по старинному рецепту.',
    costs: { flour: 15, sugar: 10, spice: 5, honey: 8 },
    points: 35,
    icon: <Star className="w-8 h-8 text-yellow-500 fill-current" />
  },
  {
    type: GingerbreadType.BEAR,
    name: 'Мишка Чубарова',
    description: 'Самый мягкий и добрый пряник для тех, кто ищет тепла и объятий.',
    costs: { flour: 25, sugar: 15, spice: 10, honey: 12 },
    points: 70,
    icon: <Sparkles className="w-8 h-8 text-amber-700" />
  },
  {
    type: GingerbreadType.HOUSE,
    name: 'Усадьба Чубарова',
    description: 'Настоящий пряничный замок — символ вечной и крепкой любви.',
    costs: { flour: 50, sugar: 40, spice: 30, honey: 25 },
    points: 250,
    icon: <Home className="w-8 h-8 text-orange-900 fill-current" />
  }
];

export const INGREDIENT_ICONS: Record<Ingredient, React.ReactNode> = {
  flour: <Wheat className="w-5 h-5 text-yellow-600" />,
  sugar: <Cookie className="w-5 h-5 text-gray-200" />,
  spice: <Flame className="w-5 h-5 text-red-600" />,
  honey: <Droplet className="w-5 h-5 text-orange-400" />
};
