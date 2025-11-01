import React, { useState, useRef, useEffect, useMemo } from 'react';
// FIX: Imported Personality and SafetyLevel to resolve 'Cannot find name' errors.
import { Page, Message, Role, Conversation, Character, User, Personality, SafetyLevel, MessageAttachment } from '../types';
import { getChatResponse } from '../services/geminiService';
import ChatMessage from './ChatMessage';
import CharacterEditorModal from './CharacterEditorModal';
import { 
    SendIcon, SparklesIcon, ArrowLeftIcon, SearchIcon, 
    SidebarRightIcon, ImageIcon, XMarkIcon, PencilIcon, TrashIcon
} from './icons';

interface ChatPageProps {
  navigate: (page: Page) => void;
  character: Character | null; // The character selected from landing page to start a new chat
  characters: Character[];
  setCharacterToChat: (character: Character | null) => void;
  currentUser: User | null;
  conversations: Conversation[];
  setConversations: React.Dispatch<React.SetStateAction<Conversation[]>>;
  isAdmin: boolean;
  setCharacters: React.Dispatch<React.SetStateAction<Character[]>>;
}


// --- Sub-components defined within ChatPage.tsx ---

const ConversationList: React.FC<{
    conversations: Conversation[];
    characters: Character[];
    activeConversationId: string | null;
    onSelect: (id: string) => void;
}> = ({ conversations, characters, activeConversationId, onSelect }) => {
    const getCharacter = (id?: string) => characters.find(c => c.id === id);

    return (
        <div className="flex flex-col h-full bg-slate-900">
            <div className="p-4 border-b border-slate-700">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-white">چت‌ها</h2>
                </div>
                <div className="relative">
                    <input type="text" placeholder="جستجوی پروفایل..." className="w-full bg-slate-900 border border-slate-700 rounded-full py-2 pl-10 pr-4 text-sm focus:ring-rose-500 focus:border-rose-500" />
                    <SearchIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                </div>
            </div>
            <div className="flex-1 overflow-y-auto">
                {conversations.map(conv => {
                    const char = getCharacter(conv.characterId);
                    if (!char) return null;
                    const lastMessage = conv.messages[conv.messages.length - 1];
                    return (
                        <div key={conv.id} onClick={() => onSelect(conv.id)}
                             className={`group flex items-center justify-between gap-3 p-3 cursor-pointer border-r-4 transition-colors ${activeConversationId === conv.id ? 'bg-slate-700/50 border-rose-500' : 'border-transparent hover:bg-slate-700/30'}`}>
                            <div className="flex items-center gap-3 flex-1 overflow-hidden">
                                <img src={char.imageUrl} alt={char.name} className="w-12 h-12 rounded-full object-cover" />
                                <div className="flex-1 overflow-hidden">
                                    <div className="flex justify-between items-center">
                                        <p className="font-semibold text-white truncate">{char.name}</p>
                                        <p className="text-xs text-slate-400">{lastMessage ? new Date(lastMessage.timestamp).toLocaleTimeString('fa-IR', {hour: '2-digit', minute:'2-digit'}) : ''}</p>
                                    </div>
                                    <p className="text-sm text-slate-400 truncate">{lastMessage?.content || '...'}</p>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};


const CharacterProfile: React.FC<{ character: Character | null }> = ({ character }) => {
    if (!character) return <div className="p-6 text-center text-slate-400">شخصیتی انتخاب نشده است.</div>;
    return (
        <div className="flex flex-col h-full bg-slate-900 p-4 overflow-y-auto">
            <div className="relative aspect-[3/4] rounded-lg overflow-hidden mb-4">
                <img src={character.imageUrl} alt={character.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            </div>
            <h3 className="text-2xl font-bold text-white">{character.name}</h3>
            <p className="text-slate-300 mb-4">{character.bio}</p>
            <div className="mt-6 border-t border-slate-700 pt-4">
                <h4 className="text-lg font-semibold text-white mb-2">درباره من:</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="bg-slate-700/50 p-3 rounded-lg">
                        <p className="text-slate-400">سن</p>
                        <p className="font-semibold text-white">{character.age}</p>
                    </div>
                    <div className="bg-slate-700/50 p-3 rounded-lg">
                        <p className="text-slate-400">اندام</p>
                        <p className="font-semibold text-white">لاغر</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

const LoginPromptModal: React.FC<{ onAuth: () => void; onClose: () => void; }> = ({ onAuth, onClose }) => (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div className="bg-slate-800 rounded-lg shadow-xl w-full max-w-sm text-center p-6" onClick={e => e.stopPropagation()} dir="rtl">
          <SparklesIcon className="w-12 h-12 text-rose-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">ورود برای امکانات بیشتر!</h3>
          <p className="text-slate-300 mb-6">
              با ورود به حساب کاربری خود می‌توانید به صورت <strong>رایگان</strong> عکس ارسال کنید و مکالمات خود را ذخیره کنید.
          </p>
          <div className="flex flex-col gap-3">
              <button
                  onClick={onAuth}
                  className="w-full py-2 px-4 font-semibold text-white bg-rose-600 rounded-md hover:bg-rose-700 transition"
              >
                  ورود / ثبت‌نام
              </button>
              <button
                  onClick={onClose}
                  className="w-full py-2 px-4 font-semibold text-slate-300 bg-slate-700 rounded-md hover:bg-slate-600 transition"
              >
                  ادامه به عنوان مهمان
              </button>
          </div>
      </div>
    </div>
);


// --- Main ChatPage Component ---

const ChatPage: React.FC<ChatPageProps> = ({ navigate, character, characters, setCharacterToChat, currentUser, conversations, setConversations, isAdmin, setCharacters }) => {
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  
  const userConversations = useMemo(() => {
    return conversations
      .filter(c => c.userId === (currentUser?.id || 'guest'))
      .sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());
  }, [conversations, currentUser]);

  const activeConversation = useMemo(() => {
    return conversations.find(c => c.id === activeConversationId);
  }, [conversations, activeConversationId]);
  
  const activeCharacter = useMemo(() => {
      if (!activeConversation) return null;
      return characters.find(c => c.id === activeConversation.characterId);
  }, [activeConversation, characters]);
  
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showProfile, setShowProfile] = useState(true);
  const [imageAttachment, setImageAttachment] = useState<MessageAttachment | null>(null);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  const startNewChatWithCharacter = (char: Character) => {
    // Check if a conversation with this character already exists for the user
    const existingConv = conversations.find(c => c.characterId === char.id && c.userId === (currentUser?.id || 'guest'));
    if (existingConv) {
        setActiveConversationId(existingConv.id);
        return;
    }

    const newConversation: Conversation = {
      id: `conv_${char.id}_${Date.now()}`,
      title: `چت با ${char.name}`,
      messages: [],
      personality: Personality.FRIENDLY,
      systemPrompt: char.systemPrompt,
      safetyLevel: SafetyLevel.DEFAULT,
      lastUpdated: new Date().toISOString(),
      characterId: char.id,
      userId: currentUser?.id || 'guest',
    };
    setConversations(prev => [newConversation, ...prev]);
    setActiveConversationId(newConversation.id);
  };
  
  useEffect(() => {
    if (character) { // If a character was passed from landing page
      startNewChatWithCharacter(character);
      setCharacterToChat(null); // Reset the character to chat prop
    } else if (!activeConversationId && userConversations.length > 0) {
      setActiveConversationId(userConversations[0].id)
    } else if (userConversations.length === 0 && !character) {
        navigate('landing');
    }
  }, [character, userConversations, activeConversationId, navigate, setCharacterToChat]);
  
  useEffect(() => {
    scrollToBottom();
  }, [activeConversation?.messages]);

  const updateConversation = (updatedConversation: Conversation) => {
    setConversations(prev => 
        prev.map(c => c.id === updatedConversation.id ? updatedConversation : c)
    );
  };

  const setMessages = (newMessages: Message[]) => {
    if (activeConversation) {
        updateConversation({...activeConversation, messages: newMessages, lastUpdated: new Date().toISOString()});
    }
  }

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result?.toString().split(',')[1];
        if (base64String) {
          setImageAttachment({
            mimeType: file.type,
            data: base64String,
          });
        }
      };
      reader.readAsDataURL(file);
    }
    if (e.target) {
      e.target.value = '';
    }
  };

  const handleSendMessage = async () => {
    const trimmedInput = input.trim();
    if ((trimmedInput === '' && !imageAttachment) || isLoading || !activeConversation) return;

    if (!currentUser && activeConversation.messages.length === 0) {
        setShowLoginPrompt(true);
    }

    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      role: Role.USER,
      content: trimmedInput,
      timestamp: new Date().toISOString(),
      ...(imageAttachment && { attachment: imageAttachment }),
    };

    const updatedMessages = [...activeConversation.messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setImageAttachment(null);
    setIsLoading(true);

    try {
      const aiResponse = await getChatResponse(updatedMessages, activeConversation.systemPrompt, activeConversation.safetyLevel);
      const assistantMessage: Message = {
        id: `msg_${Date.now() + 1}`,
        role: Role.ASSISTANT,
        content: aiResponse,
        timestamp: new Date().toISOString(),
      };
      setMessages([...updatedMessages, assistantMessage]);
    } catch (error) {
      console.error(error);
      const errorMessage: Message = {
        id: `msg_${Date.now() + 1}`,
        role: Role.ASSISTANT,
        content: 'متاسفانه خطایی رخ داد. لطفا دوباره تلاش کنید.',
        timestamp: new Date().toISOString(),
      };
      setMessages([...updatedMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSaveCharacter = (updatedCharacter: Character) => {
    setCharacters(prev => prev.map(c => c.id === updatedCharacter.id ? updatedCharacter : c));
    if (activeConversation && activeConversation.systemPrompt !== updatedCharacter.systemPrompt) {
        updateConversation({
            ...activeConversation,
            systemPrompt: updatedCharacter.systemPrompt,
        });
    }
    setIsEditorOpen(false);
  };

  const handleDeleteConversation = (idToDelete: string) => {
    if (window.confirm("آیا از حذف کامل این مکالمه و تمام حافظه آن مطمئن هستید؟ این عمل غیرقابل بازگشت است.")) {
        const newConversations = conversations.filter(c => c.id !== idToDelete);

        // This is the most important call. It updates the persisted state.
        setConversations(newConversations);

        // If the deleted conversation was the one being viewed, decide what to show next.
        if (activeConversationId === idToDelete) {
            const remainingUserConversations = newConversations
                .filter(c => c.userId === (currentUser?.id || 'guest'))
                .sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());

            if (remainingUserConversations.length > 0) {
                // Switch to the next available conversation.
                setActiveConversationId(remainingUserConversations[0].id);
            } else {
                // No conversations left, so go back to the main character selection screen.
                navigate('landing');
            }
        }
        // If the deleted conversation was NOT the active one, we don't need to do anything else.
        // The conversation list will just update in the background.
    }
  };
  
  if (userConversations.length === 0 && !character) {
      // This condition might be met briefly after deleting the last chat, before navigation happens.
      // The `!character` check prevents this from firing when a new chat is being created.
      return (
        <div className="flex h-screen items-center justify-center bg-slate-900">
          <p className="text-slate-400">هنوز مکالمه‌ای ندارید. برای انتخاب شخصیت به صفحه اصلی بازگردید.</p>
          <button onClick={() => navigate('landing')} className="ml-4 px-4 py-2 bg-rose-600 rounded">صفحه اصلی</button>
        </div>
      );
  }

  if (!activeConversation || !activeCharacter) {
    return <div className="flex h-screen items-center justify-center bg-slate-900"><p>...در حال بارگذاری</p></div>
  }

  return (
    <div className="flex h-screen bg-slate-900 text-slate-200">
        {/* Left Sidebar: Conversations */}
        <div className="w-full md:w-1/4 xl:w-1/5 border-r border-slate-700 hidden md:block">
            <ConversationList 
                conversations={userConversations}
                characters={characters}
                activeConversationId={activeConversationId}
                onSelect={setActiveConversationId}
            />
        </div>

        {/* Center: Chat Panel */}
        <div className="flex-1 flex flex-col bg-slate-900">
            {/* Chat Header */}
            <header className="flex items-center justify-between p-3 border-b border-slate-700 bg-slate-900">
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate('landing')} className="p-2 rounded-full hover:bg-slate-700 transition">
                        <ArrowLeftIcon className="w-6 h-6" />
                    </button>
                    <img src={activeCharacter.imageUrl} alt={activeCharacter.name} className="w-10 h-10 rounded-full object-cover" />
                    <h1 className="text-lg font-bold text-white">{activeCharacter.name}</h1>
                </div>
                <div className="flex items-center gap-2">
                    {isAdmin && (
                        <button onClick={() => setIsEditorOpen(true)} className="p-2 rounded-full hover:bg-slate-700 transition" title="ویرایش شخصیت">
                            <PencilIcon className="w-5 h-5 text-amber-400" />
                        </button>
                    )}
                    <button 
                        onClick={() => handleDeleteConversation(activeConversation.id)} 
                        className="p-2 rounded-full hover:bg-slate-700 transition" 
                        title="حذف این چت"
                    >
                        <TrashIcon className="w-5 h-5 text-red-400" />
                    </button>
                    <button onClick={() => setShowProfile(!showProfile)} className="p-2 rounded-full hover:bg-slate-700 transition hidden lg:block">
                        <SidebarRightIcon className="w-5 h-5" />
                    </button>
                </div>
            </header>
            
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4">
                {activeConversation.messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center text-slate-400">
                        <SparklesIcon className="w-16 h-16 text-slate-600 mb-4"/>
                        <p className="text-lg">این شروع چت شما با {activeCharacter.name} است.</p>
                        <p>برای شروع گفتگو، یک پیام ارسال کنید!</p>
                    </div>
                )}
                {activeConversation.messages.map(msg => <ChatMessage key={msg.id} message={msg} />)}
                {isLoading && (
                  <div className="flex items-start gap-3 my-4 justify-start">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">
                      <SparklesIcon className="w-5 h-5 text-rose-400 animate-pulse" />
                    </div>
                    <div className="max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-2xl shadow-md bg-slate-700 text-slate-200 rounded-bl-lg">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                        <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                        <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce" style={{animationDelay: '0.3s'}}></div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-slate-700 bg-slate-900">
                {imageAttachment && (
                    <div className="relative w-24 h-24 mb-2 p-1 border border-slate-700 rounded-lg">
                        <img 
                            src={`data:${imageAttachment.mimeType};base64,${imageAttachment.data}`} 
                            alt="پیش‌نمایش" 
                            className="w-full h-full object-cover rounded-md"
                        />
                        <button 
                            onClick={() => setImageAttachment(null)} 
                            className="absolute -top-2 -right-2 p-1 bg-slate-800 rounded-full text-white hover:bg-slate-600 transition-colors"
                        >
                            <XMarkIcon className="w-4 h-4" />
                        </button>
                    </div>
                )}
                <div className="flex items-center gap-2">
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        hidden 
                        accept="image/*"
                        onChange={handleImageSelect}
                    />
                    {currentUser && (
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isLoading}
                            className="p-2 rounded-full hover:bg-slate-700 disabled:opacity-50 transition-colors"
                            aria-label="پیوست تصویر"
                        >
                            <ImageIcon className="w-6 h-6 text-slate-400" />
                        </button>
                    )}
                    <div className="relative flex-1">
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSendMessage();
                              }
                            }}
                            placeholder="پیام خود را بنویسید..."
                            className="w-full pl-4 pr-12 py-2 bg-slate-700 text-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none placeholder:text-slate-400"
                            rows={1}
                            disabled={isLoading}
                        />
                        <button
                            onClick={handleSendMessage}
                            disabled={isLoading || (input.trim() === '' && !imageAttachment)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-rose-600 text-white hover:bg-rose-700 disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors"
                        >
                            <SendIcon className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>

        {/* Right Sidebar: Character Profile */}
        {showProfile && (
            <div className="w-1/4 xl:w-1/5 border-l border-slate-700 hidden lg:block">
                <CharacterProfile character={activeCharacter} />
            </div>
        )}
        
        {isEditorOpen && activeCharacter && (
            <CharacterEditorModal 
                character={activeCharacter}
                onSave={handleSaveCharacter}
                onClose={() => setIsEditorOpen(false)}
            />
        )}

        {showLoginPrompt && (
          <LoginPromptModal
            onClose={() => setShowLoginPrompt(false)}
            onAuth={() => {
              setShowLoginPrompt(false);
              navigate('auth');
            }}
          />
        )}
    </div>
  );
};

export default ChatPage;