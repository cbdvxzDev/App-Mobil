import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'light' | 'dark';

interface ThemeContextType {
  mode: ThemeMode;
  isDark: boolean;
  toggleTheme: () => void;
  themeLoaded: boolean;
}

const STORAGE_KEY = 'GIBORSEC_THEME';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [mode, setMode]          = useState<ThemeMode>('light');
  const [themeLoaded, setLoaded] = useState(false);

  useEffect(() => {
    // Timeout de seguridad: si AsyncStorage no responde en 300ms, continúa igual
    const timeout = setTimeout(() => setLoaded(true), 300);

    AsyncStorage.getItem(STORAGE_KEY)
      .then(saved => {
        if (saved === 'dark' || saved === 'light') setMode(saved);
      })
      .catch(() => {})
      .finally(() => {
        clearTimeout(timeout);
        setLoaded(true);
      });

    return () => clearTimeout(timeout);
  }, []);

  const toggleTheme = () => {
    setMode(prev => {
      const next = prev === 'light' ? 'dark' : 'light';
      AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
      return next;
    });
  };

  return (
    <ThemeContext.Provider value={{ mode, isDark: mode === 'dark', toggleTheme, themeLoaded }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};