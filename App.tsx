
import React, { useState, useEffect, useRef } from 'react';
import { Heart, Sparkles, Info, ChevronRight, Gift, Trophy, Star, Home, Cookie, Flame, Wheat, Droplet, User, Save, Quote, Loader2 } from 'lucide-react';
import { GameState, Ingredient, Gingerbread, GingerbreadType } from './types';
import { RECIPES, INGREDIENT_ICONS } from './constants';
import IngredientClicker from './components/IngredientClicker';
import { getCharacterReaction, getGrandfatherWisdom, playGrandfatherVoice, generateGrandfatherImage, playFinalPhrase } from './services/geminiService';

const SAVE_KEY = 'chubarov_bakery_progress_v1';

const ChubarovBrand: React.FC<{ className?: string }> = ({ className = "" }) => (
  <div className={`flex flex-col items-center justify-center ${className}`}>
    <div className="chubarov-seal w-12 h-12 rounded-full flex items-center justify-center mb-1">
      <span className="text-white font-brand text-xs font-bold">ЧБ</span>
    </div>
    <span className="font-brand text-[10px] uppercase tracking-[0.2em] text-orange-900/60">Чубаров</span>
  </div>
);

type BakingStage = 'WISDOM' | 'REVEAL' | 'LOADING';

const CinematicBaking: React.FC<{ 
  recipe: typeof RECIPES[0], 
  wisdom: string,
  grandpaImage: string,
  onComplete: () => void 
}> = ({ recipe, wisdom, grandpaImage, onComplete }) => {
  const [stage, setStage] = useState<BakingStage>('WISDOM');

  useEffect(() => {
    // Stage 1: Wisdom (4s)
    const t1 = setTimeout(() => {
      setStage('REVEAL');
      playFinalPhrase();
    }, 5500);

    // Stage 2: Grandpa Reveal (4s)
    const t2 = setTimeout(() => {
      onComplete();
    }, 10500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[100] bg-orange-950/98 flex flex-col items-center justify-center animate-cinema overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-orange-900/40 via-transparent to-black opacity-60"></div>
      
      {stage === 'WISDOM' && (
        <>
          <div className="relative flex flex-col items-center">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-orange-500/10 rounded-full blur-[100px]"></div>
            
            {[...Array(25)].map((_, i) => (
              <div 
                key={i} 
                className="magic-particle" 
                style={{ 
                  left: `${Math.random() * 100}%`, 
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 2}s`
                }} 
              />
            ))}

            <div className="relative z-10 p-16 bg-white/5 rounded-full border border-orange-400/20 shadow-[0_0_100px_rgba(251,146,60,0.2)] animate-glow mb-12">
              <div className="scale-[3] transform transition-all duration-[5000ms] animate-rise">
                {recipe.icon}
              </div>
            </div>

            <div className="max-w-2xl text-center px-10">
              <div className="flex justify-center mb-4 text-orange-400/50">
                <Quote className="w-8 h-8" />
              </div>
              <p className="subtitle-text font-handwriting text-3xl md:text-4xl text-orange-100 leading-relaxed drop-shadow-lg">
                {wisdom}
              </p>
            </div>
          </div>
        </>
      )}

      {stage === 'REVEAL' && (
        <div className="flex flex-col items-center justify-center w-full max-w-4xl grandpa-reveal px-6">
          <div className="relative rounded-[3rem] overflow-hidden border-8 border-orange-400 shadow-[0_0_100px_rgba(251,146,60,0.4)] bg-black aspect-video w-full">
            <img 
              src={grandpaImage} 
              alt="Grandfather Baker" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-orange-950/80 to-transparent"></div>
            
            <div className="absolute bottom-12 left-0 right-0 flex flex-col items-center">
              <div className="tray-glow bg-gradient-to-b from-yellow-200 to-yellow-600 px-10 py-6 rounded-[2rem] shadow-2xl border-2 border-yellow-100 flex flex-col items-center">
                 <div className="text-orange-950 font-brand text-4xl font-bold tracking-[0.3em] mb-2">SDK</div>
                 <div className="w-24 h-1 bg-orange-950/20 rounded-full"></div>
              </div>
              <p className="mt-8 text-white font-handwriting text-4xl italic drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                «Вот она, любовь за пряники»
              </p>
            </div>
          </div>
          
          <div className="mt-12 flex items-center space-x-6">
            <div className="h-px w-24 bg-orange-400/30"></div>
            <ChubarovBrand className="scale-125" />
            <div className="h-px w-24 bg-orange-400/30"></div>
          </div>
        </div>
      )}

      {/* Film Strip Overlays */}
      <div className="absolute top-0 w-full h-20 bg-black/40 border-b border-orange-900/20"></div>
      <div className="absolute bottom-0 w-full h-20 bg-black/40 border-t border-orange-900/20 flex items-center justify-center">
        <span className="font-brand text-[10px] uppercase tracking-[1em] text-orange-400/30">Императорская Кондитерская • 1892</span>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const defaultState: GameState = {
    ingredients: { flour: 20, sugar: 10, spice: 5, honey: 10 },
    craftedCookies: [],
    loveLevel: 0,
    totalGiven: 0,
    isBaking: false,
    messages: [
      { role: 'ai', text: 'Добро пожаловать. Пряники Чубарова — это мост между сердцами. Попробуешь ли ты построить его?' }
    ]
  };

  const [state, setState] = useState<GameState>(defaultState);
  const [activeRecipe, setActiveRecipe] = useState<typeof RECIPES[0] | null>(null);
  const [currentWisdom, setCurrentWisdom] = useState("");
  const [grandpaImage, setGrandpaImage] = useState("");
  const [showSaveIndicator, setShowSaveIndicator] = useState(false);
  const [isPreparingBake, setIsPreparingBake] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setState({ ...parsed, isBaking: false });
      } catch (e) {}
    }
  }, []);

  useEffect(() => {
    if (state.totalGiven === 0 && state.ingredients.flour === 20) return;
    const timeout = setTimeout(() => {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ ...state, isBaking: false }));
      setShowSaveIndicator(true);
      setTimeout(() => setShowSaveIndicator(false), 2000);
    }, 2000);
    return () => clearTimeout(timeout);
  }, [state.ingredients, state.craftedCookies, state.loveLevel, state.messages]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.messages]);

  const bakeGingerbread = async (recipe: typeof RECIPES[0]) => {
    const canAfford = Object.entries(recipe.costs).every(
      ([ing, cost]) => state.ingredients[ing as Ingredient] >= (cost as any)
    );

    if (!canAfford || state.isBaking || isPreparingBake) return;

    setIsPreparingBake(true);
    
    // Parallel async tasks: wisdom, image, voice
    const [wisdom, image] = await Promise.all([
      getGrandfatherWisdom(recipe.name),
      generateGrandfatherImage()
    ]);

    setCurrentWisdom(wisdom);
    setGrandpaImage(image);
    
    playGrandfatherVoice(wisdom);
    
    setActiveRecipe(recipe);
    setState(prev => ({ ...prev, isBaking: true }));
    setIsPreparingBake(false);
  };

  const finalizeBaking = () => {
    if (!activeRecipe) return;

    const newGingerbread: Gingerbread = {
      id: Math.random().toString(36).substring(2, 11),
      name: activeRecipe.name,
      type: activeRecipe.type,
      rarity: activeRecipe.points > 100 ? 'legendary' : activeRecipe.points > 40 ? 'rare' : 'common',
      description: activeRecipe.description,
      lovePoints: activeRecipe.points
    };

    setState(prev => {
      const newIngredients = { ...prev.ingredients };
      Object.entries(activeRecipe.costs).forEach(([ing, cost]) => {
        newIngredients[ing as Ingredient] -= (cost as number);
      });

      return {
        ...prev,
        ingredients: newIngredients,
        craftedCookies: [...prev.craftedCookies, newGingerbread],
        isBaking: false
      };
    });
    setActiveRecipe(null);
  };

  const addIngredient = (type: Ingredient) => {
    setState(prev => ({
      ...prev,
      ingredients: { ...prev.ingredients, [type]: prev.ingredients[type] + 1 }
    }));
  };

  const giveGingerbread = async (cookie: Gingerbread) => {
    setState(prev => ({
      ...prev,
      craftedCookies: prev.craftedCookies.filter(c => c.id !== cookie.id),
      messages: [...prev.messages, { role: 'player', text: `Прими этот пряник "${cookie.name}", созданный по рецепту Чубарова.` }]
    }));

    const reaction = await getCharacterReaction(cookie.name, state.loveLevel);
    
    setState(prev => {
      const points = Number(cookie.lovePoints) || 0;
      const newLevel = Math.min(100, prev.loveLevel + (points / 5));
      return {
        ...prev,
        loveLevel: newLevel,
        totalGiven: prev.totalGiven + 1,
        messages: [...prev.messages, { role: 'ai', text: reaction }]
      };
    });
  };

  const resetGame = () => {
    if (confirm("Сбросить историю Чубарова?")) {
      localStorage.removeItem(SAVE_KEY);
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-[#fff5eb] p-4 md:p-8 flex flex-col items-center relative">
      {state.isBaking && activeRecipe && (
        <CinematicBaking 
          recipe={activeRecipe} 
          wisdom={currentWisdom} 
          grandpaImage={grandpaImage}
          onComplete={finalizeBaking} 
        />
      )}

      {/* Save Indicator */}
      <div className={`fixed top-4 right-4 z-50 transition-all duration-500 transform ${showSaveIndicator ? 'translate-y-0 opacity-100' : '-translate-y-10 opacity-0'}`}>
        <div className="bg-orange-800 text-white px-4 py-2 rounded-full shadow-lg flex items-center space-x-2 text-xs font-bold uppercase tracking-widest">
          <Save className="w-4 h-4" />
          <span>Сохранено</span>
        </div>
      </div>

      <header className="w-full max-w-6xl flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
        <div className="flex items-center space-x-4">
          <div className="chubarov-seal w-16 h-16 rounded-full flex items-center justify-center">
            <span className="text-white font-brand text-2xl font-bold">Ч</span>
          </div>
          <div>
            <h1 className="text-4xl font-brand font-bold text-orange-950 tracking-tight leading-none">Кондитерская Чубарова</h1>
            <p className="text-orange-900/60 font-handwriting text-lg italic">Искусство выпекать любовь</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-6">
          <button onClick={resetGame} className="text-[10px] font-bold uppercase text-orange-900/40 hover:text-orange-600 transition-colors">Сбросить</button>
          <div className="bg-white/90 px-6 py-3 rounded-2xl border-2 border-orange-200 flex items-center shadow-md">
            <Trophy className="w-6 h-6 text-yellow-500 mr-3" />
            <p className="font-brand text-xl text-orange-950 leading-none">{state.totalGiven}</p>
          </div>
        </div>
      </header>

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
        <div className="lg:col-span-5 flex flex-col space-y-6">
          <div className="bg-white rounded-[2.5rem] p-8 shadow-2xl border-t-8 border-orange-400 relative overflow-hidden group">
            <div className="flex flex-col items-center">
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-orange-400/20 rounded-full blur-2xl animate-pulse"></div>
                <div className="w-56 h-56 rounded-full border-4 border-orange-100 p-1 floating relative overflow-hidden bg-orange-50">
                   <img 
                    src={`https://picsum.photos/seed/${state.loveLevel > 50 ? 'heart' : 'winter'}/600/600`} 
                    alt="Spirit" 
                    className="w-full h-full object-cover rounded-full mix-blend-multiply"
                  />
                </div>
              </div>

              <div className="text-center mb-6">
                <h2 className="text-3xl font-brand text-orange-950">Дух Корицы</h2>
                <span className="text-[10px] uppercase font-bold text-orange-400 tracking-widest">Тепло: {Math.round(state.loveLevel)}%</span>
              </div>

              <div className="w-full h-4 bg-orange-100 rounded-full overflow-hidden p-1 border border-orange-200 shadow-inner mb-6">
                <div 
                  className="h-full bg-gradient-to-r from-orange-400 via-pink-400 to-red-500 transition-all duration-[2s] rounded-full shadow-lg"
                  style={{ width: `${state.loveLevel}%` }}
                ></div>
              </div>

              <div className="w-full h-56 overflow-y-auto space-y-4 pr-3 custom-scrollbar">
                {state.messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'player' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[90%] p-4 rounded-3xl text-sm leading-relaxed ${
                      msg.role === 'player' ? 'bg-orange-800 text-white shadow-xl' : 'bg-orange-50 text-orange-950 border border-orange-200 italic'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
            </div>
          </div>
          <IngredientClicker onCollect={addIngredient} amounts={state.ingredients} />
        </div>

        <div className="lg:col-span-7 flex flex-col space-y-6">
          <section className="bg-white rounded-[2.5rem] p-8 shadow-2xl border border-orange-100 relative min-h-[500px]">
            <div className="flex items-center justify-between mb-8 border-b border-orange-50 pb-4">
              <h3 className="text-2xl font-brand text-orange-950">Цех Чубарова</h3>
              <ChubarovBrand className="hidden md:flex" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {RECIPES.map((recipe) => {
                const canAfford = Object.entries(recipe.costs).every(
                  ([ing, cost]) => state.ingredients[ing as Ingredient] >= (cost as any)
                );
                return (
                  <div key={recipe.type} className={`p-6 rounded-[2rem] border-2 transition-all group ${canAfford ? 'bg-orange-50/30 border-orange-100 hover:border-orange-400' : 'bg-gray-50 border-gray-100 opacity-60'}`}>
                    <div className="flex items-start justify-between mb-4">
                      <div className="p-4 rounded-2xl shadow-lg bg-white">{recipe.icon}</div>
                      <p className="text-2xl font-brand text-orange-700">+{recipe.points}</p>
                    </div>
                    <h4 className="font-brand text-xl text-orange-950 mb-2">{recipe.name}</h4>
                    <button
                      disabled={!canAfford || state.isBaking || isPreparingBake}
                      onClick={() => bakeGingerbread(recipe)}
                      className={`w-full py-4 rounded-2xl font-bold text-sm uppercase tracking-widest transition-all flex items-center justify-center ${canAfford && !state.isBaking && !isPreparingBake ? 'bg-orange-800 text-white hover:bg-orange-950 shadow-xl' : 'bg-gray-200 text-gray-400'}`}
                    >
                      {isPreparingBake ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                      {isPreparingBake ? 'Подготовка...' : 'Испечь'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-orange-950 rounded-[2.5rem] p-8 shadow-2xl flex-grow border-b-8 border-orange-400">
            <h3 className="text-2xl font-brand text-white mb-8">Готовые Шедевры</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              {state.craftedCookies.map((cookie) => (
                <div key={cookie.id} className="p-5 bg-white/5 border border-orange-400/20 rounded-3xl transition-all group hover:bg-orange-900/40 cursor-pointer" onClick={() => giveGingerbread(cookie)}>
                  <div className="flex flex-col items-center text-center">
                    <div className="mb-4 p-5 bg-white/10 rounded-full group-hover:scale-110 transition-transform">
                      {cookie.type === 'heart' && <Heart className="w-10 h-10 text-red-500 fill-current" />}
                      {cookie.type === 'star' && <Star className="w-10 h-10 text-yellow-500 fill-current" />}
                      {cookie.type === 'bear' && <Sparkles className="w-10 h-10 text-orange-400" />}
                      {cookie.type === 'house' && <Home className="w-10 h-10 text-orange-200 fill-current" />}
                    </div>
                    <h5 className="text-sm font-brand text-white">{cookie.name}</h5>
                    <p className="text-[10px] font-bold text-orange-400 uppercase mt-1">Подарить</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      {state.loveLevel >= 100 && (
        <div className="fixed inset-0 bg-orange-950/60 backdrop-blur-xl z-[150] flex items-center justify-center p-4">
          <div className="bg-white rounded-[4rem] p-12 max-w-lg w-full shadow-2xl text-center border-8 border-orange-400">
            <h2 className="text-5xl font-brand text-orange-950 mb-4 tracking-tighter">Сердце Покорено!</h2>
            <button onClick={() => { localStorage.removeItem(SAVE_KEY); window.location.reload(); }} className="w-full py-5 bg-orange-800 text-white rounded-[2rem] font-brand text-2xl hover:bg-orange-950">Испечь Новую Историю</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
