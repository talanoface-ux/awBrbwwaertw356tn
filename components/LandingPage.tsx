import React, { useMemo, useState } from 'react';
import { Character, Page, User } from '../types';
import { LogoutIcon, MenuIcon } from './icons';

interface LandingPageProps {
  onCharacterSelect: (character: Character) => void;
  characters: Character[];
  navigate: (page: Page) => void;
  currentUser: User | null;
  onLogout: () => void;
  isAdmin: boolean;
}

const CharacterCard: React.FC<{ 
  character: Character; 
  onSelect: () => void;
}> = ({ character, onSelect }) => {
  return (
    <div
      className="relative rounded-lg overflow-hidden shadow-lg group aspect-[2/3] cursor-pointer"
      onClick={onSelect}
    >
      <img
        src={character.imageUrl}
        alt={character.name}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
      />
      <div 
        className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"
      />
      <div className="absolute bottom-0 left-0 p-4 text-white w-full">
        <h3 className="text-xl font-bold">{character.name}, {character.age}</h3>
        <div className="flex flex-wrap gap-1 mt-2">
          {character.tags?.slice(0, 3).map(tag => (
            <span key={tag} className="text-xs bg-white/20 backdrop-blur-sm text-white px-2 py-0.5 rounded-full">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

const LandingPage: React.FC<LandingPageProps> = ({ onCharacterSelect, characters, navigate, currentUser, onLogout, isAdmin }) => {
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const mainTags = ['دختر', 'پسر', 'انیمه'];

  const filteredCharacters = useMemo(() => {
    if (!activeTag) return characters;
    return characters.filter(c => c.tags?.includes(activeTag));
  }, [characters, activeTag]);

  const TagFilterButton: React.FC<{ tag: string }> = ({ tag }) => (
    <button 
      onClick={() => setActiveTag(tag === activeTag ? null : tag)}
      className={`relative px-4 py-2 text-lg font-bold transition-colors duration-200 ${
        activeTag === tag ? 'text-white' : 'text-slate-400 hover:text-white'
      }`}
    >
      {tag}
      {activeTag === tag && (
        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4/5 h-0.5 bg-rose-500 rounded-full"></span>
      )}
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-900">
      <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-lg border-b border-slate-700/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
            <div className="flex items-center justify-between h-16">
                <div className="flex items-center gap-4">
                    <button className="text-slate-200">
                        <MenuIcon className="w-6 h-6" />
                    </button>
                    <h1 className="text-2xl font-bold text-rose-400 tracking-wider">
                        IRAN WIFEY
                    </h1>
                </div>

                <div className="hidden md:flex items-center gap-2">
                    {mainTags.map(tag => <TagFilterButton key={tag} tag={tag} />)}
                </div>

                <div className="flex items-center gap-3">
                    {currentUser ? (
                        <>
                            {isAdmin && (
                                <button 
                                    onClick={() => navigate('admin')}
                                    className="px-4 py-2 text-sm font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition hidden sm:block"
                                >
                                    پنل ادمین
                                </button>
                            )}
                            <button 
                                onClick={() => navigate('profile')}
                                className="px-4 py-2 text-sm font-semibold bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition hidden sm:block"
                            >
                                پروفایل
                            </button>
                            <button 
                                onClick={onLogout}
                                className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-rose-600 text-white rounded-full hover:bg-rose-700 transition"
                            >
                                <LogoutIcon className="w-5 h-5" />
                                <span className="hidden sm:inline">خروج</span>
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                onClick={() => navigate('auth')}
                                className="px-4 py-2 text-sm font-semibold text-white hover:text-rose-400 transition"
                            >
                                ورود
                            </button>
                            <button 
                                onClick={() => navigate('auth')}
                                className="px-5 py-2 text-sm font-semibold bg-rose-600 text-white rounded-full hover:bg-rose-700 transition-transform hover:scale-105"
                            >
                                ایجاد حساب کاربری رایگان
                            </button>
                        </>
                    )}
                </div>
            </div>
            <div className="md:hidden flex items-center justify-center gap-2 border-t border-slate-800 py-2 overflow-x-auto">
                 {mainTags.map(tag => <TagFilterButton key={tag} tag={tag} />)}
            </div>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6">
          {filteredCharacters.map((char) => (
            <CharacterCard
              key={char.id}
              character={char}
              onSelect={() => onCharacterSelect(char)}
            />
          ))}
        </div>
      </main>

      <footer className="text-center py-8 text-slate-500 text-sm">
        <p>تمام شخصیت‌ها توسط هوش مصنوعی ساخته شده و صرفاً برای سرگرمی هستند.</p>
        <div className="mt-4">
          <button onClick={() => navigate('admin')} className="hover:text-rose-400 transition-colors">
            ورود به پنل ادمین
          </button>
          <span className="mx-2">|</span>
           <button onClick={() => navigate('privacy')} className="hover:text-rose-400 transition-colors">
            حریم خصوصی و شرایط
          </button>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;