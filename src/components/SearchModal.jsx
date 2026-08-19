import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Search, ChevronRight, Zap } from 'lucide-react';
import { curriculumModules } from '../data/curriculumData';
import { bengaliExplanations } from '../data/bengaliExplanations';

export const SearchModal = ({ isOpen, onClose, onSelectModule }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  // Auto-focus on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSelectedIndex(0);
      setQuery('');
    }
  }, [isOpen]);

  // Precomputed multi-field search index
  const searchIndex = useMemo(() => {
    return curriculumModules.map((mod) => {
      const bn = bengaliExplanations[mod.id] || {};
      const searchable = [
        mod.title,
        mod.summary,
        mod.handsOnLab || '',
        ...mod.keyConcepts,
        bn.title || '',
        bn.summary || '',
        ...(bn.topics || []),
        ...(bn.labs ? bn.labs.map((l) => `${l.title} ${l.desc}`) : []),
      ].join(' ').toLowerCase();

      return {
        ...mod,
        bnTitle: bn.title,
        bnSummary: bn.summary,
        searchable,
      };
    });
  }, []);

  // Filtered results
  const filtered = useMemo(() => {
    if (!query.trim()) return searchIndex.slice(0, 8); // Top default modules
    const q = query.toLowerCase().trim();
    return searchIndex.filter((item) => item.searchable.includes(q));
  }, [query, searchIndex]);

  // Global & modal keyboard listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % Math.max(1, filtered.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filtered.length) % Math.max(1, filtered.length));
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        onSelectModule(filtered[selectedIndex].id);
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filtered, selectedIndex, onSelectModule, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="search-modal-title"
      className="fixed inset-0 z-[70] flex items-start justify-center pt-16 sm:pt-20 p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl rounded-3xl glass-surface-elevated shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
      >
        {/* Search input bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-white/[0.08] bg-black/20">
          <Search size={18} className="text-[#1EC1CB] mr-3 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            id="search-modal-title"
            type="text"
            placeholder="Search CUDA kernels, FlashAttention, Triton, vLLM, LangGraph, or বাংলা topics..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            className="w-full bg-transparent text-slate-100 placeholder-slate-400 font-sans text-sm focus:outline-none"
          />
          <kbd className="hidden sm:inline px-2 py-0.5 rounded-lg glass-pill text-[10px] text-slate-300 font-mono ml-2">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div ref={listRef} className="overflow-y-auto p-3 space-y-1.5">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-slate-400 font-mono text-xs">
              কোনো ফলাফল পাওয়া যায়নি / No modules match your query "{query}"
            </div>
          ) : (
            filtered.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelectModule(item.id);
                    onClose();
                  }}
                  className={`p-3 rounded-2xl cursor-pointer flex items-center justify-between transition-all ${
                    isSelected
                      ? 'bg-[#1EC1CB]/20 border border-[#1EC1CB]/60 text-white shadow-md'
                      : 'glass-card text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 pr-2">
                    <span className="w-8 h-8 rounded-xl glass-button flex items-center justify-center text-xs font-mono font-bold text-[#1EC1CB] shrink-0">
                      #{item.id}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white truncate font-sans">
                          {item.bnTitle || item.title}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-md glass-pill text-slate-300 font-mono">
                          Phase {item.phase}
                        </span>
                        {item.interactiveType && (
                          <span className="text-[10px] px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 font-mono flex items-center gap-0.5 border border-amber-500/30">
                            <Zap size={9} /> Sim
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 truncate mt-0.5 font-sans">
                        {item.bnSummary || item.summary}
                      </p>
                    </div>
                  </div>
                  <ChevronRight size={16} className={`shrink-0 ${isSelected ? 'text-[#1EC1CB]' : 'text-slate-500'}`} />
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts helper */}
        <div className="p-3 px-5 border-t border-white/[0.08] bg-black/30 flex items-center justify-between text-[11px] font-mono text-slate-400">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1.5 py-0.5 rounded glass-pill text-slate-300 text-[10px]">↑</kbd>{' '}
              <kbd className="px-1.5 py-0.5 rounded glass-pill text-slate-300 text-[10px]">↓</kbd> navigate
            </span>
            <span>
              <kbd className="px-2 py-0.5 rounded glass-pill text-slate-300 text-[10px]">Enter</kbd> select
            </span>
          </div>
          <span>StudyHub of Akram Global Search</span>
        </div>
      </div>
    </div>
  );
};

export default SearchModal;
