'use client';

import React, { useState } from 'react';
import { Globe, Share2, Moon, Sun, Monitor, Tablet, Smartphone, Layers } from 'lucide-react';
import { useFontPreview } from '@/stores/FontPreviewContext';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function TopBar() {
  const { url, setUrl, theme, toggleTheme, compareMode, setCompareMode, viewport, setViewport, showPreview, setShowPreview } = useFontPreview();
  const [tempUrl, setTempUrl] = useState(url);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let formattedUrl = tempUrl.trim();
    
    if (formattedUrl) {
      // If it doesn't have a protocol
      if (!/^https?:\/\//i.test(formattedUrl)) {
        // Default to http for localhost, local IPs, or files like index.html
        const isLocal = formattedUrl.includes('localhost') || 
                        formattedUrl.includes('127.0.0.1') || 
                        formattedUrl.includes('0.0.0.0') ||
                        formattedUrl.endsWith('.html') ||
                        !formattedUrl.includes('.');
        
        if (isLocal) {
          formattedUrl = 'http://' + formattedUrl;
        } else {
          formattedUrl = 'https://' + formattedUrl;
        }
      }
      setUrl(formattedUrl);
      setShowPreview(true); // Automatically open preview when submitting a new URL
    }
  };

  return (
    <div className="h-16 border-b border-[var(--border)] bg-[var(--background)]/80 backdrop-blur-md sticky top-0 z-30 px-6 flex items-center justify-between gap-4">
      <div className="flex-1 max-w-2xl">
        <form onSubmit={handleSubmit} className="relative group">
          <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-foreground group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            value={tempUrl}
            onChange={(e) => setTempUrl(e.target.value)}
            placeholder="Enter website URL (e.g. repoarena.vercel.app)..."
            className="w-full pl-11 pr-24 py-2 bg-secondary/50 hover:bg-secondary focus:bg-[var(--background)] rounded-full text-sm border border-transparent focus:border-primary/30 focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-primary text-primary-foreground text-xs font-bold rounded-full hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all active:scale-95"
          >
            Preview
          </button>
        </form>
      </div>

      <div className="flex items-center gap-1 p-1 bg-secondary rounded-lg">
        {( [
          { icon: Monitor, value: 'desktop' },
          { icon: Tablet, value: 'tablet' },
          { icon: Smartphone, value: 'mobile' },
        ] as const).map(({ icon: Icon, value }) => (
          <button
            key={value}
            onClick={() => setViewport(value)}
            className={cn(
              "p-1.5 rounded-md transition-all",
              viewport === value ? "bg-white dark:bg-gray-800 shadow-sm text-primary" : "text-secondary-foreground hover:bg-white/50"
            )}
          >
            <Icon size={18} />
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3 border-l border-[var(--border)] pl-3">
        <button
          onClick={() => setCompareMode(!compareMode)}
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
            compareMode ? "bg-accent/10 text-accent" : "hover:bg-secondary text-secondary-foreground"
          )}
        >
          <Layers size={18} />
          <span>Compare</span>
        </button>

        <button
          onClick={() => setShowPreview(!showPreview)}
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
            showPreview ? "bg-primary/10 text-primary" : "hover:bg-secondary text-secondary-foreground"
          )}
        >
          <Monitor size={18} />
          <span>{showPreview ? 'Preview: On' : 'Preview: Off'}</span>
        </button>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg hover:bg-secondary text-secondary-foreground transition-colors"
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>

        <button className="flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-lg text-sm font-bold hover:opacity-90 transition-opacity">
          <Share2 size={16} />
          Export
        </button>
      </div>
    </div>
  );
}
