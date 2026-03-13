'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface FontSettings {
  family: string;
  weight: string;
  size: string;
  lineHeight: string;
  letterSpacing: string;
  color: string;
}

interface FontPreviewContextType {
  url: string;
  setUrl: (url: string) => void;
  activeFont: string;
  setActiveFont: (font: string) => void;
  settings: FontSettings;
  updateSettings: (settings: Partial<FontSettings>) => void;
  favorites: string[];
  toggleFavorite: (fontFamily: string) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  viewport: 'desktop' | 'tablet' | 'mobile';
  setViewport: (v: 'desktop' | 'tablet' | 'mobile') => void;
  compareMode: boolean;
  setCompareMode: (enabled: boolean) => void;
  comparisonFonts: string[];
  setComparisonFonts: (fonts: string[]) => void;
  detectedFonts: string[];
  setDetectedFonts: (fonts: string[]) => void;
  showPreview: boolean;
  setShowPreview: (show: boolean) => void;
}

const FontPreviewContext = createContext<FontPreviewContextType | undefined>(undefined);

export function FontPreviewProvider({ children }: { children: React.ReactNode }) {
  const [url, setUrl] = useState('https://repoarena.vercel.app');
  const [activeFont, setActiveFont] = useState('Inter');
  const [settings, setSettings] = useState<FontSettings>({
    family: 'Inter',
    weight: '400',
    size: '16px',
    lineHeight: '1.5',
    letterSpacing: 'normal',
    color: '#000000',
  });
  const [favorites, setFavorites] = useState<string[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [compareMode, setCompareMode] = useState(false);
  const [comparisonFonts, setComparisonFonts] = useState<string[]>([]);
  const [detectedFonts, setDetectedFonts] = useState<string[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Initialize from localStorage
  useEffect(() => {
    const savedPreview = localStorage.getItem('fontplay-show-preview');
    if (savedPreview) {
      setShowPreview(savedPreview === 'true');
    }

    const savedFavorites = localStorage.getItem('fontplay-favorites');
    if (savedFavorites) {
      try {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setFavorites(JSON.parse(savedFavorites));
      } catch (e) {
        console.error('Failed to parse favorites', e);
      }
    }

    const savedTheme = localStorage.getItem('fontplay-theme') as 'light' | 'dark';
    if (savedTheme) {
      setTheme(savedTheme);
    }
    
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('fontplay-favorites', JSON.stringify(favorites));
    }
  }, [favorites, mounted]);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('fontplay-show-preview', String(showPreview));
    }
  }, [showPreview, mounted]);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('fontplay-theme', theme);
      document.documentElement.setAttribute('data-theme', theme);
    }
  }, [theme, mounted]);

  const updateSettings = (newSettings: Partial<FontSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const toggleFavorite = (fontFamily: string) => {
    setFavorites((prev) =>
      prev.includes(fontFamily)
        ? prev.filter((f) => f !== fontFamily)
        : [...prev, fontFamily]
    );
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return null;
  }

  return (
    <FontPreviewContext.Provider
      value={{
        url,
        setUrl,
        activeFont,
        setActiveFont,
        settings,
        updateSettings,
        favorites,
        toggleFavorite,
        theme,
        toggleTheme,
        viewport,
        setViewport,
        compareMode,
        setCompareMode,
        comparisonFonts,
        setComparisonFonts,
        detectedFonts,
        setDetectedFonts,
        showPreview,
        setShowPreview,
      }}
    >
      {children}
    </FontPreviewContext.Provider>
  );
}

export function useFontPreview() {
  const context = useContext(FontPreviewContext);
  if (context === undefined) {
    throw new Error('useFontPreview must be used within a FontPreviewProvider');
  }
  return context;
}
