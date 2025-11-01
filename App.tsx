import React, { useState, useCallback } from 'react';
import LandingPage from './components/LandingPage';
import ChatPage from './components/ChatPage';
import AdminDashboard from './components/AdminDashboard';
import PrivacyPage from './components/PrivacyPage';
import AuthPage from './components/AuthPage';
import UserProfilePage from './components/UserProfilePage';
import { Page, Character, User, Conversation } from './types';
import useLocalStorage from './hooks/useLocalStorage';
import { characters as defaultCharacters } from './data/characters';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  
  // User Management State
  const [users, setUsers] = useLocalStorage<User[]>('ai-users', []);
  const [currentUser, setCurrentUser] = useLocalStorage<User | null>('ai-currentUser', null);
  
  // Character and Conversation State
  const [characterToChat, setCharacterToChat] = useState<Character | null>(null);
  const [characters, setCharacters] = useLocalStorage<Character[]>('ai-characters', defaultCharacters);
  const [conversations, setConversations] = useLocalStorage<Conversation[]>('ai-conversations', []);
  
  // Admin State
  const [isAdmin, setIsAdmin] = useState(false);

  const navigate = useCallback((page: Page) => {
    setCurrentPage(page);
  }, []);

  const handleLogout = useCallback(() => {
    setCurrentUser(null);
    setIsAdmin(false); // Also log out from admin
    navigate('landing');
  }, [setCurrentUser, navigate]);

  const handleCharacterSelect = (character: Character) => {
    if (!currentUser) {
      // For guests, we can decide to either prompt login or allow guest chat
      // For now, we allow guest chat, but it won't be saved to an account
    }
    setCharacterToChat(character);
    navigate('chat');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'landing':
        return <LandingPage onCharacterSelect={handleCharacterSelect} characters={characters} navigate={navigate} currentUser={currentUser} onLogout={handleLogout} isAdmin={isAdmin} />;
      case 'chat':
        return <ChatPage 
                  navigate={navigate} 
                  character={characterToChat} 
                  characters={characters}
                  setCharacterToChat={setCharacterToChat}
                  currentUser={currentUser}
                  conversations={conversations}
                  setConversations={setConversations}
                  isAdmin={isAdmin}
                  setCharacters={setCharacters}
                />;
      case 'admin':
        return <AdminDashboard 
                  navigate={navigate} 
                  setIsAdmin={setIsAdmin} 
                  isAdmin={isAdmin} 
                  characters={characters} 
                  setCharacters={setCharacters}
                  users={users}
                  setUsers={setUsers}
                  conversations={conversations}
                  setConversations={setConversations}
                />;
      case 'privacy':
        return <PrivacyPage navigate={navigate} />;
      case 'auth':
        return <AuthPage navigate={navigate} users={users} setUsers={setUsers} setCurrentUser={setCurrentUser} />;
      case 'profile':
        return <UserProfilePage navigate={navigate} currentUser={currentUser} onLogout={handleLogout} />;
      default:
        return <LandingPage onCharacterSelect={handleCharacterSelect} characters={characters} navigate={navigate} currentUser={currentUser} onLogout={handleLogout} isAdmin={isAdmin}/>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200">
      {renderPage()}
    </div>
  );
};

export default App;