'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useFontPreview } from '@/stores/FontPreviewContext';
import { Loader2, AlertCircle, Maximize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const VIEWPORT_WIDTHS = {
  desktop: '100%',
  tablet: '768px',
  mobile: '375px',
};

export function PreviewPanel() {
  const { url, activeFont, settings, compareMode, viewport, setDetectedFonts, showPreview, setShowPreview } = useFontPreview();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const compareIframeRef = useRef<HTMLIFrameElement>(null);
  const [loading, setLoading] = useState(true);
  const [error] = useState<string | null>(null);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data.type === 'PROXY_READY') {
        setLoading(false);
        if (event.data.payload?.detectedFonts) {
          setDetectedFonts(event.data.payload.detectedFonts);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [setDetectedFonts]);

  // No longer need this useEffect as we'll use a unique key for the container to reset state
  /* 
  useEffect(() => {
    setLoading(true);
    setError(null);
  }, [url]);
  */

  const updateIframe = React.useCallback((iframe: HTMLIFrameElement | null, font: string) => {
    if (iframe?.contentWindow) {
      iframe.contentWindow.postMessage(
        {
          type: 'UPDATE_FONT',
          payload: {
            fontFamily: font,
            ...settings,
          },
        },
        '*'
      );
    }
  }, [settings]);

  useEffect(() => {
    const handleLoad = () => {
      setLoading(false);
      updateIframe(iframeRef.current, activeFont);
      if (compareMode) {
        updateIframe(compareIframeRef.current, activeFont);
      }
    };

    const iframe = iframeRef.current;
    if (iframe) {
      iframe.addEventListener('load', handleLoad);
    }

    // Update fonts when settings change
    updateIframe(iframeRef.current, activeFont);
    if (compareMode) {
      updateIframe(compareIframeRef.current, activeFont);
    }

    return () => {
      if (iframe) iframe.removeEventListener('load', handleLoad);
    };
  }, [url, activeFont, settings, compareMode, updateIframe]);

  const proxyUrl = `/api/proxy?url=${encodeURIComponent(url)}`;

  if (!showPreview) {
    return (
      <div className="flex-1 bg-secondary/30 flex items-center justify-center p-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl w-full bg-white rounded-3xl shadow-2xl p-12 text-center space-y-8 border border-[var(--border)]"
        >
          <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Maximize2 className="w-10 h-10 text-primary" />
          </div>
          <div className="space-y-4">
            <h2 className="text-4xl font-extrabold tracking-tight text-foreground">
              Ready to <span className="text-primary italic">Visualize</span>?
            </h2>
            <p className="text-lg text-secondary-foreground max-w-md mx-auto leading-relaxed">
              Experience your favorite fonts on any website. Enter a URL or local dev link to start your live preview.
            </p>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-left max-w-sm mx-auto py-6">
            <div className="flex items-center gap-3 text-sm text-secondary-foreground font-medium">
              <div className="w-2 h-2 rounded-full bg-green-500" /> Web Links
            </div>
            <div className="flex items-center gap-3 text-sm text-secondary-foreground font-medium">
              <div className="w-2 h-2 rounded-full bg-blue-500" /> Localhost
            </div>
            <div className="flex items-center gap-3 text-sm text-secondary-foreground font-medium">
              <div className="w-2 h-2 rounded-full bg-purple-500" /> HTML Files
            </div>
            <div className="flex items-center gap-3 text-sm text-secondary-foreground font-medium">
              <div className="w-2 h-2 rounded-full bg-orange-500" /> Comparison
            </div>
          </div>

          <button 
            onClick={() => setShowPreview(true)}
            className="group relative px-8 py-4 bg-primary text-primary-foreground rounded-2xl font-bold text-lg shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all hover:-translate-y-1 active:scale-95 overflow-hidden"
          >
            <div className="relative z-10 flex items-center gap-2">
              Start Live Preview
              <motion.span
                animate={{ x: [0, 5, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                →
              </motion.span>
            </div>
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div key={url} className="flex-1 bg-secondary/30 relative overflow-hidden flex flex-col p-4 md:p-8">
      <div className="flex-1 flex gap-4 transition-all duration-500 ease-in-out">
        {/* Main Preview */}
        <div 
          className="flex-1 rounded-2xl bg-white shadow-2xl border border-[var(--border)] overflow-hidden relative transition-all duration-500"
          style={{ 
            maxWidth: compareMode ? '50%' : VIEWPORT_WIDTHS[viewport], 
            margin: '0 auto',
            width: VIEWPORT_WIDTHS[viewport] 
          }}
        >
          <AnimatePresence>
            {loading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-10 bg-white/80 backdrop-blur-sm flex items-center justify-center flex-col gap-3"
              >
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <p className="text-sm font-medium text-secondary-foreground">Loading preview...</p>
              </motion.div>
            )}
          </AnimatePresence>

          {error ? (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-4">
              <AlertCircle className="w-12 h-12 text-red-500" />
              <h3 className="text-lg font-bold">Failed to load website</h3>
              <p className="text-sm text-secondary-foreground max-w-md">
                The website might be blocking iframe access or our proxy couldn&apos;t reach it.
              </p>
            </div>
          ) : (
            <>
              <div className="absolute top-4 left-4 z-20 px-3 py-1 bg-white/90 backdrop-blur border rounded-full text-[10px] font-bold shadow-sm flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                {activeFont} (Applied)
              </div>
              <iframe
                ref={iframeRef}
                src={proxyUrl}
                className="w-full h-full border-none"
                title="Website Preview"
              />
            </>
          )}
        </div>

        {/* Comparison Preview */}
        <AnimatePresence>
          {compareMode && (
            <motion.div 
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              className="flex-1 rounded-2xl bg-white shadow-2xl border border-[var(--border)] overflow-hidden relative"
            >
              <div className="absolute top-4 left-4 z-20 px-3 py-1 bg-white/90 backdrop-blur border rounded-full text-[10px] font-bold shadow-sm flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                Original / System Font
              </div>
              <iframe
                ref={compareIframeRef}
                src={`${proxyUrl}&noInject=true`}
                className="w-full h-full border-none"
                title="Comparison Preview"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      {/* Viewport Info Overlay (Optional) */}
      <div className="mt-4 flex justify-between items-center px-2">
        <p className="text-[10px] text-secondary-foreground font-medium uppercase tracking-widest">
          Live Preview Panel • {url}
        </p>
        <button 
          onClick={() => window.open(proxyUrl, '_blank')}
          className="text-[10px] text-primary font-bold hover:underline flex items-center gap-1"
        >
          <Maximize2 size={12} /> Open in new tab
        </button>
      </div>
    </div>
  );
}

