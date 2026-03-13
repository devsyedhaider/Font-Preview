'use client';

import React, { useState } from 'react';
import { Search, Heart, Type } from 'lucide-react';
import { POPULAR_FONTS } from '@/lib/fonts-data';
import { useFontPreview } from '@/stores/FontPreviewContext';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const CATEGORIES = ['All', 'Favorites', 'Detected', 'Sans-Serif', 'Serif', 'Display', 'Handwriting', 'Monospace'];

export function Sidebar() {
  const { activeFont, setActiveFont, favorites, toggleFavorite, detectedFonts } = useFontPreview();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const allAvailableFonts = React.useMemo(() => {
    const fonts = [...POPULAR_FONTS];
    detectedFonts.forEach(df => {
      if (!fonts.some(f => f.family.toLowerCase() === df.toLowerCase())) {
        fonts.push({
          family: df,
          category: 'detected',
          variants: ['regular'],
          subsets: ['latin'],
          version: '',
          lastModified: '',
          files: {}
        });
      }
    });
    return fonts;
  }, [detectedFonts]);

  const filteredFonts = allAvailableFonts.filter((font) => {
    const matchesSearch = font.family.toLowerCase().includes(search.toLowerCase());
    
    if (selectedCategory === 'Favorites') {
      return matchesSearch && favorites.includes(font.family);
    }
    
    if (selectedCategory === 'Detected') {
      return matchesSearch && (detectedFonts.includes(font.family) || detectedFonts.some(df => df.toLowerCase() === font.family.toLowerCase()));
    }

    const matchesCategory = selectedCategory === 'All' || font.category.toLowerCase() === selectedCategory.toLowerCase().replace('-', '');
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="w-80 h-full border-r border-[var(--border)] flex flex-col bg-[var(--background)] overflow-hidden">
      <div className="p-4 space-y-4">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Type className="text-primary" />
          FontPlay
        </h1>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-foreground" />
          <input
            type="text"
            placeholder="Search fonts..."
            className="w-full pl-10 pr-4 py-2 bg-secondary rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors",
                selectedCategory === cat
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        {filteredFonts.map((font) => (
          <div
            key={font.family}
            role="button"
            tabIndex={0}
            onClick={() => setActiveFont(font.family)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setActiveFont(font.family); }}
            className={cn(
              "w-full text-left p-3 rounded-xl transition-all group relative overflow-hidden cursor-pointer",
              activeFont === font.family
                ? "bg-primary/10 border-primary/20 border shadow-sm"
                : "hover:bg-secondary/50 border border-transparent"
            )}
          >
            <div className="flex justify-between items-center mb-1">
              <span className={cn(
                "text-sm font-semibold truncate",
                activeFont === font.family ? "text-primary" : "text-foreground"
              )}>
                {font.family}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavorite(font.family);
                }}
                className={cn(
                  "p-1 rounded-md transition-colors",
                  favorites.includes(font.family) 
                    ? "text-red-500 bg-red-500/10" 
                    : "text-secondary-foreground opacity-0 group-hover:opacity-100 hover:bg-secondary"
                )}
              >
                <Heart size={14} fill={favorites.includes(font.family) ? "currentColor" : "none"} />
              </button>
            </div>
            
            <p 
              className="text-lg truncate text-foreground/80"
              style={{ fontFamily: `'${font.family}', sans-serif` }}
            >
              The quick brown fox
            </p>
            
            <div className="flex items-center gap-2 mt-2">
              <span className="text-[10px] uppercase tracking-wider text-secondary-foreground font-medium">
                {font.category}
              </span>
              <span className="text-[10px] text-secondary-foreground/60">
                {font.variants.length} styles
              </span>
            </div>

            {/* Google Font Embed for Preview */}
            <link
              rel="stylesheet"
              href={`https://fonts.googleapis.com/css2?family=${font.family.replace(/ /g, '+')}&display=swap`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
