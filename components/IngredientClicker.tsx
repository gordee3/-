
import React from 'react';
import { INGREDIENT_ICONS } from '../constants';
import { Ingredient } from '../types';

interface Props {
  onCollect: (type: Ingredient) => void;
  amounts: Record<Ingredient, number>;
}

const IngredientClicker: React.FC<Props> = ({ onCollect, amounts }) => {
  const ingredients: Ingredient[] = ['flour', 'sugar', 'spice', 'honey'];

  return (
    <div className="grid grid-cols-2 gap-4 p-6 bg-orange-100/40 rounded-[2rem] border-2 border-orange-200 shadow-inner backdrop-blur-sm">
      {ingredients.map((ing) => (
        <button
          key={ing}
          onClick={() => onCollect(ing)}
          className="group relative flex flex-col items-center justify-center p-5 bg-white rounded-2xl shadow-sm border border-orange-100 hover:border-orange-400 transition-all hover:scale-105 active:scale-95 hover:shadow-lg"
        >
          <div className="absolute top-2 right-2 text-[8px] font-bold text-orange-200 uppercase pointer-events-none group-hover:text-orange-400 transition-colors">Чубаров</div>
          <div className="mb-2 transition-transform group-hover:scale-125 bg-orange-50 p-3 rounded-full">
            {INGREDIENT_ICONS[ing]}
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-orange-900/70">{ing === 'flour' ? 'Отборная Мука' : ing === 'sugar' ? 'Сахарный Песок' : ing === 'spice' ? 'Специи Востока' : 'Лесной Мёд'}</span>
          <div className="mt-3 px-4 py-1 bg-orange-800 rounded-full text-xs font-bold text-white shadow-md">
            {amounts[ing]}
          </div>
        </button>
      ))}
    </div>
  );
};

export default IngredientClicker;
