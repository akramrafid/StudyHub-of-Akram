import React from 'react';
import { Search, Calculator, Bot, CheckCircle2, Layers, Languages } from 'lucide-react';

export const Navbar = ({
  completedModulesCount,
  totalModulesCount,
  onOpenSearch,
  onOpenCalculator,
  onOpenAssistant,
  currentView,
  onViewChange,
  language = 'bn',
  onToggleLanguage,
  onOpenMemorial,
}) => {
  const percent = Math.round((completedModulesCount / totalModulesCount) * 100);

  return (
    <header className="sticky top-0 z-40 w-full glass-nav select-none">
      <div className="flex h-16 items-center justify-between px-3 sm:px-6 max-w-7xl mx-auto gap-2">
        {/* Left Branding - Clean, no bounding box outline */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => onViewChange('roadmap')}
          onKeyDown={(e) => e.key === 'Enter' && onViewChange('roadmap')}
          className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group focus-ring-accessible rounded-xl py-1 pr-2 transition-opacity hover:opacity-95 shrink-0"
        >
          {/* Brand Icon Box */}
          <div className="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-[#1EC1CB] to-[#1CC28A] shadow-md shadow-[#1EC1CB]/25 group-hover:scale-105 transition-transform shrink-0">
            <Layers className="text-slate-950 stroke-[2.5]" size={20} />
          </div>

          {/* Brand Typography */}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="font-display font-extrabold tracking-tight text-white text-sm sm:text-base md:text-lg whitespace-nowrap">
                STUDYHUB <span className="text-gradient-bi">OF AKRAM</span>
              </span>
              <span className="hidden xs:inline-block px-1.5 sm:px-2 py-0.2 sm:py-0.5 rounded text-[9px] sm:text-[10px] font-mono font-bold glass-pill text-[#1EC1CB] border border-[#1EC1CB]/30 shrink-0">
                {language === 'bn' ? 'বাংলা' : 'AI MASTER'}
              </span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenMemorial?.();
              }}
              className="text-[10px] sm:text-[11px] text-slate-400 hover:text-amber-300 transition-colors font-sans text-left cursor-pointer truncate max-w-[160px] xs:max-w-[220px] sm:max-w-none block"
              title="Click to view In loving Memory of Jihad Hossain tribute screen"
            >
              {language === 'bn' ? 'এআই ইঞ্জিনিয়ারিং • জিহাদ হোসাইনের স্মরণে' : 'AI Engineering • In Memory of Jihad Hossain'}
            </button>
          </div>
        </div>

        {/* Center Progress Bar (Visible on tablet & desktop md+) */}
        <div className="hidden md:flex items-center gap-3 px-3.5 py-1.5 rounded-full glass-pill text-xs font-mono shrink-0">
          <div className="flex items-center gap-1.5 text-[#1EC1CB] font-semibold">
            <CheckCircle2 size={14} />
            <span>
              {language === 'bn' ? 'অগ্রগতি:' : 'Progress:'} {completedModulesCount}/{totalModulesCount} ({percent}%)
            </span>
          </div>
          <div className="w-20 lg:w-28 h-1.5 rounded-full bg-black/40 border border-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#1EC1CB] to-[#1CC28A] transition-all duration-500 shadow-[0_0_10px_#1EC1CB]"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        {/* Right Actions (Fully Responsive) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Language Switcher */}
          <button
            type="button"
            onClick={onToggleLanguage}
            className={`flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all focus-ring-accessible ${
              language === 'bn'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50 shadow-sm backdrop-blur-md'
                : 'glass-button text-slate-300 hover:text-white'
            }`}
            title="Switch Language / ভাষা পরিবর্তন (L)"
            aria-label="Switch Language"
          >
            <Languages size={15} className="text-amber-400 shrink-0" />
            <span className="hidden sm:inline">{language === 'bn' ? 'বাংলা' : 'EN'}</span>
          </button>

          {/* Quick Search */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl glass-button text-slate-300 hover:text-white text-xs font-mono transition-all focus-ring-accessible"
            title="Search (Ctrl+K / Cmd+K)"
            aria-label="Search modules"
          >
            <Search size={14} className="text-[#1EC1CB] shrink-0" />
            <span className="hidden md:inline">{language === 'bn' ? 'অনুসন্ধান' : 'Search'}</span>
            <kbd className="hidden lg:inline px-1.5 py-0.2 rounded bg-white/[0.06] text-[10px] text-slate-400 border border-white/10 font-mono">
              Ctrl+K
            </kbd>
          </button>

          {/* GPU VRAM Calculator */}
          <button
            type="button"
            onClick={onOpenCalculator}
            className="flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl glass-button text-[#1CC28A] hover:text-teal-300 text-xs font-mono font-medium transition-all focus-ring-accessible"
            title="GPU Sizing Calculator (Ctrl+G)"
            aria-label="GPU VRAM Calculator"
          >
            <Calculator size={14} className="shrink-0" />
            <span className="hidden lg:inline">{language === 'bn' ? 'VRAM ক্যালকুলেটর' : 'VRAM Calc'}</span>
          </button>

          {/* AI Mentor TensorBot */}
          <button
            type="button"
            onClick={onOpenAssistant}
            className="flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#1EC1CB] to-[#1CC28A] hover:brightness-110 text-slate-950 text-xs font-bold shadow-md shadow-[#1EC1CB]/25 transition-all hover:scale-[1.02] active:scale-[0.98] focus-ring-accessible"
            title="AI Mentor TensorBot (Ctrl+J)"
            aria-label="Open AI Mentor"
          >
            <Bot size={15} className="stroke-[2.5] shrink-0" />
            <span className="hidden xs:inline">TensorBot</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default React.memo(Navbar);
