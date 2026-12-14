/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Copy, Check } from 'lucide-react';
import { buildBookmarkletCode } from './utils/bookmarklet';

export default function App() {
  const [copied, setCopied] = useState(false);
  const [dragHint, setDragHint] = useState(false);
  const dragLinkRef = useRef<HTMLAnchorElement>(null);

  const bookmarkletCode = useMemo(() => buildBookmarkletCode(), []);

  // Bind href directly via DOM Ref to avoid React's javascript: URL sanitization
  useEffect(() => {
    if (dragLinkRef.current) {
      dragLinkRef.current.setAttribute('href', bookmarkletCode);
      dragLinkRef.current.setAttribute('draggable', 'true');
    }
  }, [bookmarkletCode]);

  const fallbackCopy = (text: string) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch {
      // Ignore if copy is blocked
    }
    ta.remove();
  };

  const handleCopy = () => {
    const finish = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(bookmarkletCode).then(finish).catch(() => {
        fallbackCopy(bookmarkletCode);
        finish();
      });
    } else {
      fallbackCopy(bookmarkletCode);
      finish();
    }
  };

  return (
    <div className="min-h-screen bg-[#dbe3ee] dark:bg-[#070d19] text-slate-900 dark:text-slate-100 font-sans selection:bg-blue-600 selection:text-white flex flex-col items-center justify-center p-4 relative overflow-x-hidden">
      {/* Background drafting grid */}
      <div
        className="fixed inset-0 pointer-events-none opacity-40 dark:opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(15, 23, 42, 0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.1) 1px, transparent 1px)',
          backgroundSize: '16px 16px',
        }}
      />

      {/* Drag & Install Card */}
      <main className="relative z-10 w-full max-w-[360px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-5 rounded-xl border border-slate-300 dark:border-slate-700 shadow-lg text-center space-y-3.5">
        <div className="flex items-center justify-center">
          <h1 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
            Angela&apos;s Bookmarklet
          </h1>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          Drag the button below directly into your browser&apos;s bookmarks bar to install the floating scale calculator:
        </p>

        {/* Draggable Bookmarklet Button */}
        <div className="flex items-center justify-center gap-2 pt-1">
          <a
            ref={dragLinkRef}
            onClick={(e) => {
              e.preventDefault();
              setDragHint(true);
              setTimeout(() => setDragHint(false), 3000);
            }}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold rounded-lg text-xs shadow-md cursor-grab active:cursor-grabbing inline-flex items-center transition-colors whitespace-nowrap"
            title="Angela's Calculator"
          >
            <span>Angela&apos;s Calculator</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            title="Copy bookmarklet code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        {dragHint && (
          <p className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
            Drag the button up to your bookmarks bar instead of clicking it, or use Copy to paste into a new bookmark.
          </p>
        )}

        <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1">
          <div>
            Show Bookmarks Bar: <kbd className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px] border border-slate-200 dark:border-slate-700">Ctrl+Shift+B</kbd> or <kbd className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px] border border-slate-200 dark:border-slate-700">Cmd+Shift+B</kbd>
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400">
            Open any webpage before clicking the bookmark—browsers block bookmarklets on blank New Tab pages.
          </div>
        </div>
      </main>
    </div>
  );
}
