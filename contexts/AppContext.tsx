import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import useStore from '../hooks/useStore';
import type { User } from '../types';

type Theme = 'light' | 'dark';

interface AppContextType {
  theme: Theme;
  toggleTheme: () => void;
  currentUser: User | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  signup: (username: string, password: string) => User | null;
  updateCurrentUserProfile: (updates: Partial<Pick<User, 'username' | 'bio' | 'profilePictureUrl' | 'privacy'>>) => User | null;
  store: ReturnType<typeof useStore>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// FIX: Switched to a dedicated interface for props to avoid potential parsing issues with inline types.
interface AppProviderProps {
  children: ReactNode;
}

// FIX: Changed AppProvider to be of type React.FC to correctly handle the 'children' prop.
export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>('dark');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const store = useStore();

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme | null;
    if (savedTheme) {
      setTheme(savedTheme);
    } else {
      setTheme('dark');
    }
  }, []);

  useEffect(() => {
    const loggedInUserId = localStorage.getItem('loggedInUser');
    if (loggedInUserId) {
      const user = store.getUserById(loggedInUserId);
      if (user) {
        setCurrentUser(user);
      }
    }
  }, [store.getUserById]);
  
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };
  
  const login = (username: string, password: string): boolean => {
    const user = store.getUserByUsername(username);
    if (user && user.passwordHash === password) { // Plain text check for mock
      setCurrentUser(user);
      localStorage.setItem('loggedInUser', user.id);
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('loggedInUser');
  };
  
  const signup = (username: string, password: string): User | null => {
    const existingUser = store.getUserByUsername(username);
    if (existingUser) {
        return null; // User already exists
    }
    const newUser = store.createUser(username, password);
    setCurrentUser(newUser);
    localStorage.setItem('loggedInUser', newUser.id);
    return newUser;
  };

  const updateCurrentUserProfile = (updates: Partial<Pick<User, 'username' | 'bio' | 'profilePictureUrl' | 'privacy'>>): User | null => {
    if (!currentUser) return null;

    if (updates.username && updates.username !== currentUser.username) {
      if (store.getUserByUsername(updates.username)) {
        return null; // Username taken
      }
    }

    const updatedUser = store.updateUser(currentUser.id, updates);
    if (updatedUser) {
      setCurrentUser(updatedUser);
    }
    return updatedUser;
  };

  const value = {
    theme,
    toggleTheme,
    currentUser,
    login,
    logout,
    signup,
    updateCurrentUserProfile,
    store,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
