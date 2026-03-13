'use client';

import React from 'react';
import { Settings, Copy, Code, Check, Save, Sliders, Type, Palette, Layers } from 'lucide-react';
import { useFontPreview } from '@/stores/FontPreviewContext';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function ControlPanel() {
  const { activeFont, settings, updateSettings, favorites, toggleFavorite } = useFontPreview();
  const [copied, setCopied] = React.useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const cssCode = `font-family: '${activeFont}', sans-serif;
font-weight: ${settings.weight};
font-size: ${settings.size};
line-height: ${settings.lineHeight};
letter-spacing: ${settings.letterSpacing};`;

  const linkCode = `<link href="https://fonts.googleapis.com/css2?family=${activeFont.replace(/ /g, '+')}:wght@${settings.weight}&display=swap" rel="stylesheet">`;

  return (
    <div className="w-80 h-full border-l border-[var(--border)] bg-[var(--background)] flex flex-col overflow-y-auto pb-8">
      <div className="p-6 border-b border-[var(--border)]">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Settings size={20} className="text-primary" />
          Settings
        </h2>
      </div>

      <div className="p-6 space-y-8">
        {/* Font Controls */}
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-sm font-semibold flex items-center gap-2">
                <Layers size={16} /> Weight
              </label>
              <select 
                value={settings.weight}
                onChange={(e) => updateSettings({ weight: e.target.value })}
                className="text-xs bg-secondary px-2 py-1 rounded text-secondary-foreground border-none focus:ring-1 focus:ring-primary"
              >
                {['100', '200', '300', '400', '500', '600', '700', '800', '900'].map(w => (
                  <option key={w} value={w}>{w}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-sm font-semibold flex items-center gap-2">
                <Sliders size={16} /> Size
              </label>
              <span className="text-xs bg-secondary px-2 py-0.5 rounded text-secondary-foreground">
                {settings.size}
              </span>
            </div>
            <input
              type="range"
              min="12"
              max="120"
              value={parseInt(settings.size)}
              onChange={(e) => updateSettings({ size: `${e.target.value}px` })}
              className="w-full accent-primary"
            />
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-sm font-semibold flex items-center gap-2">
                <Type size={16} /> Letter Spacing
              </label>
              <span className="text-xs bg-secondary px-2 py-0.5 rounded text-secondary-foreground">
                {settings.letterSpacing}
              </span>
            </div>
            <input
              type="range"
              min="-5"
              max="20"
              step="0.5"
              value={settings.letterSpacing === 'normal' ? 0 : parseFloat(settings.letterSpacing)}
              onChange={(e) => updateSettings({ letterSpacing: `${e.target.value}px` })}
              className="w-full accent-primary"
            />
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-sm font-semibold flex items-center gap-2">
                <Palette size={16} /> Line Height
              </label>
              <span className="text-xs bg-secondary px-2 py-0.5 rounded text-secondary-foreground">
                {settings.lineHeight}
              </span>
            </div>
            <input
              type="range"
              min="0.8"
              max="2.5"
              step="0.1"
              value={parseFloat(settings.lineHeight)}
              onChange={(e) => updateSettings({ lineHeight: e.target.value })}
              className="w-full accent-primary"
            />
          </div>
        </div>

        {/* Export Section */}
        <div className="space-y-4 border-t border-[var(--border)] pt-8">
          <h3 className="text-sm font-bold flex items-center gap-2 mb-4">
            <Code size={18} /> Export Code
          </h3>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-medium text-secondary-foreground">HTML Link</span>
                <button 
                  onClick={() => copyToClipboard(linkCode, 'link')}
                  className="p-1.5 hover:bg-secondary rounded-md"
                >
                  {copied === 'link' ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                </button>
              </div>
              <pre className="p-3 bg-secondary rounded-lg text-[11px] font-mono overflow-x-auto whitespace-pre-wrap leading-relaxed">
                {linkCode}
              </pre>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-medium text-secondary-foreground">CSS Rules</span>
                <button 
                  onClick={() => copyToClipboard(cssCode, 'css')}
                  className="p-1.5 hover:bg-secondary rounded-md"
                >
                  {copied === 'css' ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                </button>
              </div>
              <pre className="p-3 bg-secondary rounded-lg text-[11px] font-mono whitespace-pre leading-relaxed">
                {cssCode}
              </pre>
            </div>
          </div>
        </div>

        <button 
          onClick={() => toggleFavorite(activeFont)}
          className={cn(
            "w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold shadow-lg transition-all active:scale-95",
            favorites.includes(activeFont)
              ? "bg-secondary text-foreground border border-[var(--border)]"
              : "bg-primary text-primary-foreground shadow-primary/20 hover:bg-primary/90"
          )}
        >
          {favorites.includes(activeFont) ? (
            <>
              <Check size={18} />
              Saved to Favorites
            </>
          ) : (
            <>
              <Save size={18} />
              Save to Favorites
            </>
          )}
        </button>
      </div>
    </div>
  );
}
