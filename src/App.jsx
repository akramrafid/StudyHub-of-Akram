import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import RoadmapView from './components/RoadmapView';
import ModuleDetail from './components/ModuleDetail';
import IntroMemorialScreen from './components/IntroMemorialScreen';
import { useProgress } from './hooks/useProgress';
import { useNotes } from './hooks/useNotes';
import { useCurriculum } from './hooks/useCurriculum';
import { Menu, X, ArrowLeft } from 'lucide-react';

// Lazy-load heavier modal overlays
const SearchModal = lazy(() => import('./components/SearchModal'));
const GpuCalculatorModal = lazy(() => import('./components/GpuCalculatorModal'));
const AIAssistantModal = lazy(() => import('./components/AIAssistantModal'));

export function App() {
  // Initial loading memorial tribute screen - always displays on page load
  const [showIntro, setShowIntro] = useState(true);

  const {
    activeModuleId,
    currentModule,
    curriculumModules,
    language,
    toggleLanguage,
    selectModule,
    nextModule,
    prevModule,
    hasNext,
    hasPrev,
  } = useCurriculum(1);

  const {
    completedModules,
    toggleComplete,
    stats,
  } = useProgress(curriculumModules.length);

  const {
    allNotes,
    saveNoteManually,
  } = useNotes(activeModuleId);

  const [view, setView] = useState('roadmap'); // 'roadmap' | 'module'
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Modal dialog open states
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  const handleSelectModule = useCallback((moduleId) => {
    selectModule(moduleId);
    setView('module');
  }, [selectModule]);

  // Global keyboard shortcuts (Ctrl+K search, Ctrl+J TensorBot, Ctrl+G GPU Calc, Alt+L language toggle, [ ] module navigation)
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      // Don't trigger hotkeys if user is typing in an input or textarea
      const tag = e.target?.tagName?.toLowerCase();
      const isInput = tag === 'input' || tag === 'textarea' || e.target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowIntro(false);
        setIsSearchOpen((prev) => !prev);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setShowIntro(false);
        setIsAssistantOpen((prev) => !prev);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'g') {
        e.preventDefault();
        setShowIntro(false);
        setIsCalculatorOpen((prev) => !prev);
        return;
      }
      if (e.altKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        toggleLanguage();
        return;
      }

      if (!isInput && view === 'module') {
        if (e.key === '[') {
          e.preventDefault();
          if (hasPrev) prevModule();
        } else if (e.key === ']') {
          e.preventDefault();
          if (hasNext) nextModule();
        } else if (e.key.toLowerCase() === 'm') {
          e.preventDefault();
          toggleComplete(activeModuleId);
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [view, hasPrev, hasNext, activeModuleId, prevModule, nextModule, toggleComplete, toggleLanguage]);

  return (
    <div className="min-h-screen bg-[#04070d] text-slate-100 font-sans flex flex-col selection:bg-[#1EC1CB]/30 selection:text-[#1EC1CB] antialiased relative overflow-x-hidden">
      {/* Ambient Lighting Orbs for Glassmorphic Refraction */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        <div className="absolute -top-40 -left-40 w-[650px] h-[650px] rounded-full bg-[#1EC1CB]/[0.08] blur-[150px] animate-pulse-slow" />
        <div className="absolute top-1/4 -right-40 w-[600px] h-[600px] rounded-full bg-[#1CC28A]/[0.08] blur-[150px]" />
        <div className="absolute top-2/3 left-1/4 w-[550px] h-[550px] rounded-full bg-violet-600/[0.06] blur-[160px]" />
        <div className="absolute -bottom-32 right-1/4 w-[650px] h-[650px] rounded-full bg-amber-500/[0.05] blur-[170px]" />
      </div>

      {/* Memorial Tribute Splash Intro Screen */}
      {showIntro && <IntroMemorialScreen onComplete={() => setShowIntro(false)} />}

      {/* Top Frosted Glass Navbar */}
      <Navbar
        completedModulesCount={stats.count}
        totalModulesCount={stats.total}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenCalculator={() => setIsCalculatorOpen(true)}
        onOpenAssistant={() => setIsAssistantOpen(true)}
        currentView={view}
        onViewChange={(newView) => setView(newView)}
        language={language}
        onToggleLanguage={toggleLanguage}
        onOpenMemorial={() => setShowIntro(true)}
      />

      {/* Mobile Drawer Trigger Bar */}
      <div className="lg:hidden flex items-center justify-between px-4 py-2.5 glass-nav border-b border-white/[0.08] text-xs font-mono relative z-20">
        <button
          type="button"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="flex items-center gap-2 text-slate-300 hover:text-white glass-button px-3 py-1.5 rounded-xl focus-ring-accessible"
        >
          {isSidebarOpen ? <X size={18} /> : <Menu size={18} />}
          <span>{isSidebarOpen ? 'Close Menu' : (language === 'bn' ? '৩২টি মডিউল দেখুন' : 'Browse 32 Modules')}</span>
        </button>

        {view === 'module' && (
          <button
            type="button"
            onClick={() => setView('roadmap')}
            className="flex items-center gap-1 text-[#1EC1CB] font-bold glass-button px-3 py-1.5 rounded-xl focus-ring-accessible"
          >
            <ArrowLeft size={14} /> {language === 'bn' ? 'রোডম্যাপে ফিরে যান' : 'Back to Roadmap'}
          </button>
        )}
      </div>

      {/* Main Workspace Container */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto relative z-10">
        {/* Left Sidebar */}
        <Sidebar
          activeModuleId={activeModuleId}
          onSelectModule={handleSelectModule}
          completedModules={completedModules}
          onToggleComplete={toggleComplete}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 max-w-5xl">
          {view === 'roadmap' ? (
            <RoadmapView
              onSelectModule={handleSelectModule}
              completedModules={completedModules}
            />
          ) : (
            <div className="space-y-4">
              {/* Back to Roadmap button */}
              <button
                type="button"
                onClick={() => setView('roadmap')}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl glass-button text-slate-300 hover:text-white text-xs font-mono transition-all mb-2 focus-ring-accessible"
              >
                <ArrowLeft size={14} className="text-[#1EC1CB]" />
                <span>{language === 'bn' ? '← রোডম্যাপে ফিরে যান' : '← Back to Track Roadmap Overview'}</span>
              </button>

              <ModuleDetail
                module={currentModule}
                onNavigateNext={nextModule}
                onNavigatePrev={prevModule}
                isCompleted={completedModules.includes(currentModule.id)}
                onToggleComplete={toggleComplete}
                userNotes={allNotes}
                onSaveNote={saveNoteManually}
                language={language}
              />
            </div>
          )}
        </main>
      </div>

      {/* Frosted Glass Modern Footer */}
      <footer className="border-t border-white/[0.08] glass-nav py-6 px-4 text-center text-xs font-mono text-slate-400 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-slate-300">
            <span className="font-bold text-white">StudyHub of Akram</span>
            <span>•</span>
            <button
              type="button"
              onClick={() => setShowIntro(true)}
              className="text-amber-400 hover:text-amber-300 underline underline-offset-2 transition-colors cursor-pointer"
              title="Click to replay memorial tribute"
            >
              In loving Memory of Jihad Hossain
            </button>
            <span>•</span>
            <span>AI Engineering Career Track</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 text-[11px]">
            <span className="px-2.5 py-1 rounded-lg glass-pill text-[#1EC1CB] font-mono">CUDA & Triton</span>
            <span className="px-2.5 py-1 rounded-lg glass-pill text-violet-300 font-mono">vLLM & Attention</span>
            <span className="px-2.5 py-1 rounded-lg glass-pill text-[#1CC28A] font-mono">Distributed AI</span>
          </div>
        </div>
      </footer>

      {/* Suspense Wrappers for Modals */}
      <Suspense fallback={null}>
        {isSearchOpen && (
          <SearchModal
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            onSelectModule={handleSelectModule}
          />
        )}
        {isCalculatorOpen && (
          <GpuCalculatorModal
            isOpen={isCalculatorOpen}
            onClose={() => setIsCalculatorOpen(false)}
          />
        )}
        {isAssistantOpen && (
          <AIAssistantModal
            isOpen={isAssistantOpen}
            onClose={() => setIsAssistantOpen(false)}
            currentModule={currentModule}
            language={language}
          />
        )}
      </Suspense>
    </div>
  );
}

export default App;
