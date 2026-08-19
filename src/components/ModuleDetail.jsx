import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import {
  BookOpen,
  Code2,
  Activity,
  HelpCircle,
  Video,
  FileText,
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ExternalLink,
  Zap,
  Clock,
  Layers,
  Award,
  Languages,
  ListOrdered,
  Target,
  Download,
  Cpu,
  AlertTriangle,
  Compass,
  Bookmark,
  Hash,
  Type,
  LayoutTemplate,
  Library,
} from 'lucide-react';
import MathFormula from './MathFormula';
import CodeBlock from './CodeBlock';
import CodePlayground from './CodePlayground';
import MarkdownRenderer from './MarkdownRenderer';
import { bengaliExplanations } from '../data/bengaliExplanations';

// Safe confetti trigger utility
const triggerConfetti = async (options) => {
  try {
    const { default: confetti } = await import('canvas-confetti');
    confetti(options);
  } catch (err) {
    // Graceful fallback
  }
};

// Lazy-loaded Visualizers for fast initial bundle
const AutogradVisualizer = lazy(() => import('./InteractiveVisualizers/AutogradVisualizer'));
const MemoryLayoutVisualizer = lazy(() => import('./InteractiveVisualizers/MemoryLayoutVisualizer'));
const CudaWarpVisualizer = lazy(() => import('./InteractiveVisualizers/CudaWarpVisualizer'));
const TritonBlockVisualizer = lazy(() => import('./InteractiveVisualizers/TritonBlockVisualizer'));
const FlashAttentionVisualizer = lazy(() => import('./InteractiveVisualizers/FlashAttentionVisualizer'));
const PagedAttentionVisualizer = lazy(() => import('./InteractiveVisualizers/PagedAttentionVisualizer'));
const SpeculativeDecodingVisualizer = lazy(() => import('./InteractiveVisualizers/SpeculativeDecodingVisualizer'));
const RagPipelineVisualizer = lazy(() => import('./InteractiveVisualizers/RagPipelineVisualizer'));
const AgentReActVisualizer = lazy(() => import('./InteractiveVisualizers/AgentReActVisualizer'));

const VisualizerSkeleton = () => (
  <div className="p-8 rounded-2xl glass-surface min-h-[380px] flex flex-col items-center justify-center space-y-3 animate-pulse">
    <div className="w-12 h-12 rounded-2xl glass-button flex items-center justify-center">
      <Activity className="text-[#1EC1CB] animate-spin" size={24} />
    </div>
    <div className="h-4 w-48 bg-white/10 rounded-md" />
    <div className="h-3 w-64 bg-white/5 rounded-md" />
  </div>
);

// Reusable Section Banner Component with Glassmorphism styling
const SectionBanner = ({
  id,
  badgeText,
  badgeIcon: BadgeIcon,
  title,
  subtitle,
  theme = 'cyan', // 'cyan' | 'violet' | 'amber' | 'emerald' | 'rose' | 'indigo'
  children
}) => {
  const glassThemeClass = {
    cyan: 'glass-banner-cyan',
    amber: 'glass-banner-amber',
    violet: 'glass-banner-violet',
    emerald: 'glass-banner-emerald',
    teal: 'glass-banner-teal',
    rose: 'glass-banner-rose',
    indigo: 'glass-banner-indigo',
  }[theme] || 'glass-banner-cyan';

  const badgeThemeStyle = {
    cyan: 'text-[#1EC1CB] border-[#1EC1CB]/40 bg-[#1EC1CB]/15',
    amber: 'text-amber-300 border-amber-500/40 bg-amber-500/15',
    violet: 'text-violet-300 border-violet-500/40 bg-violet-500/15',
    emerald: 'text-[#1CC28A] border-[#1CC28A]/40 bg-[#1CC28A]/15',
    teal: 'text-[#1CC28A] border-[#1CC28A]/40 bg-[#1CC28A]/15',
    rose: 'text-rose-300 border-rose-500/40 bg-rose-500/15',
    indigo: 'text-indigo-300 border-indigo-500/40 bg-indigo-500/15',
  }[theme] || 'text-[#1EC1CB] border-[#1EC1CB]/40 bg-[#1EC1CB]/15';

  return (
    <section
      id={id}
      className={`scroll-mt-32 rounded-3xl ${glassThemeClass} p-5 sm:p-7 space-y-5 transition-all duration-300 hover:border-opacity-60`}
    >
      {/* Section Top Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
        <div className="flex items-start sm:items-center gap-3">
          <div className={`w-10 h-10 rounded-2xl glass-button flex items-center justify-center shrink-0 shadow-lg ${badgeThemeStyle}`}>
            {BadgeIcon && <BadgeIcon size={20} />}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider border ${badgeThemeStyle}`}>
                {badgeText}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2 font-display">
              <span>{title}</span>
            </h2>
          </div>
        </div>

        {subtitle && (
          <span className="text-xs font-mono text-slate-300 max-w-sm sm:text-right">
            {subtitle}
          </span>
        )}
      </div>

      {/* Section Content */}
      <div className="space-y-4">
        {children}
      </div>
    </section>
  );
};

export const ModuleDetail = ({
  module,
  onNavigateNext,
  onNavigatePrev,
  isCompleted,
  onToggleComplete,
  userNotes = {},
  onSaveNote,
  language = 'bn',
}) => {
  // Reading mode state: 'book' (continuous chapter view inspired by systemdesignbangla.com) vs 'tabs'
  const [viewMode, setViewMode] = useState('book');
  const [activeTab, setActiveTab] = useState('theory');
  const [fontSize, setFontSize] = useState('base'); // 'sm' | 'base' | 'lg'
  const [activeAnchor, setActiveAnchor] = useState('intuition');
  const [scrollProgress, setScrollProgress] = useState(0);

  // Quiz & Notes state
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [noteText, setNoteText] = useState(userNotes[module.id] || '');
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);
  const [completedLabs, setCompletedLabs] = useState({});

  const containerRef = useRef(null);
  const bnData = bengaliExplanations[module.id] || {};
  const isBn = language === 'bn';

  // Sync note text when module changes
  useEffect(() => {
    setNoteText(userNotes[module.id] || '');
    setQuizAnswers({});
    setQuizSubmitted(false);
  }, [module.id, userNotes]);

  // Scroll Progress
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const currentProgress = (window.scrollY / totalHeight) * 100;
        setScrollProgress(Math.min(100, Math.max(0, currentProgress)));
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Typography font size classes
  const fontSizeClass = {
    sm: 'text-xs sm:text-sm leading-relaxed',
    base: 'text-sm sm:text-base leading-relaxed',
    lg: 'text-base sm:text-lg leading-loose',
  }[fontSize];

  // Lab completion toggle
  const toggleLabComplete = (labId) => {
    setCompletedLabs((prev) => ({
      ...prev,
      [labId]: !prev[labId],
    }));
  };

  // Trigger celebration on module completion
  const handleComplete = () => {
    onToggleComplete(module.id);
    if (!isCompleted) {
      triggerConfetti({
        particleCount: 90,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#1EC1CB', '#1CC28A', '#8b5cf6', '#f59e0b'],
      });
    }
  };

  const handleSaveNote = () => {
    onSaveNote(module.id, noteText);
    setNoteSavedFeedback(true);
    setTimeout(() => setNoteSavedFeedback(false), 2000);
  };

  const handleQuizOptionSelect = (qIdx, optIdx) => {
    setQuizAnswers((prev) => ({
      ...prev,
      [qIdx]: optIdx,
    }));
  };

  const submitQuiz = () => {
    setQuizSubmitted(true);
    const totalQ = module.quiz.length;
    const correctCount = module.quiz.filter((q, idx) => quizAnswers[idx] === q.correctIndex).length;
    if (correctCount === totalQ) {
      triggerConfetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.5 },
        colors: ['#1EC1CB', '#1CC28A', '#8b5cf6', '#f59e0b'],
      });
    }
  };

  // Smooth scroll to anchor in book mode or switch tab in tab mode
  const handleAnchorClick = (anchorId, tabEquivalent) => {
    setActiveAnchor(anchorId);
    if (viewMode === 'book') {
      const el = document.getElementById(`section-${anchorId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      setActiveTab(tabEquivalent);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Render proper interactive visualizer component
  const renderVisualizer = () => (
    <Suspense fallback={<VisualizerSkeleton />}>
      {(() => {
        switch (module.interactiveType) {
          case 'autograd':
            return <AutogradVisualizer />;
          case 'memory':
            return <MemoryLayoutVisualizer />;
          case 'cuda':
            return <CudaWarpVisualizer />;
          case 'triton':
            return <TritonBlockVisualizer />;
          case 'flash_attention':
            return <FlashAttentionVisualizer />;
          case 'paged_attention':
            return <PagedAttentionVisualizer />;
          case 'speculative':
            return <SpeculativeDecodingVisualizer />;
          case 'rag':
            return <RagPipelineVisualizer />;
          case 'agent':
            return <AgentReActVisualizer />;
          default:
            return (
              <CodePlayground
                defaultCode={module.codeSnippets[0]?.code}
                defaultLanguage={module.codeSnippets[0]?.language}
              />
            );
        }
      })()}
    </Suspense>
  );

  // Chapter Anchors list
  const chapterAnchors = [
    { id: 'intuition', tab: 'theory', label: isBn ? 'বিগ পিকচার' : 'Big Picture', icon: Compass },
    { id: 'architecture', tab: 'theory', label: isBn ? 'আর্কিটেকচার' : 'Architecture', icon: Layers },
    { id: 'hardware', tab: 'theory', label: isBn ? 'হার্ডওয়্যার' : 'Hardware & SRAM', icon: Cpu },
    { id: 'math', tab: 'theory', label: isBn ? 'ম্যাথ প্রুফ' : 'Math Proofs', icon: Sparkles },
    { id: 'pitfalls', tab: 'theory', label: isBn ? 'পিটফলস' : 'Pitfalls & OOM', icon: AlertTriangle },
    { id: 'labs', tab: 'labs', label: isBn ? 'হ্যান্ডস-অন ল্যাব' : 'Hands-on Labs', icon: ListOrdered },
    { id: 'interactive', tab: 'interactive', label: isBn ? 'সিমুলেটর' : 'Simulator', icon: Activity },
    { id: 'code', tab: 'code', label: isBn ? 'কোড' : 'Code', icon: Code2 },
    { id: 'quiz', tab: 'quiz', label: isBn ? 'কুইজ' : 'Interview Quiz', icon: HelpCircle },
    { id: 'resources', tab: 'resources', label: isBn ? 'রিসোর্স' : 'Lectures & Papers', icon: Video },
    { id: 'notes', tab: 'notes', label: isBn ? 'নোট' : 'My Notes', icon: FileText },
  ];

  return (
    <div ref={containerRef} className="space-y-6 animate-fadeIn pb-16">
      {/* Top Reading Progress Bar */}
      <div className="sticky top-0 z-30 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-1.5 glass-nav border-b border-white/[0.08]">
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-300 mb-1">
          <span className="flex items-center gap-1.5 text-[#1EC1CB] font-bold">
            <Bookmark size={12} />
            {isBn ? `মডিউল ${module.id}: ${bnData.title ? bnData.title : module.title}` : `Module ${module.id}: ${module.title}`}
          </span>
          <span className="hidden sm:inline text-slate-400">
            {Math.round(scrollProgress)}% {isBn ? 'পঠিত' : 'Read'}
          </span>
        </div>
        <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden border border-white/5">
          <div
            className="h-full bg-gradient-to-r from-[#1EC1CB] via-[#1CC28A] to-emerald-400 transition-all duration-150 shadow-[0_0_10px_#1EC1CB]"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      </div>

      {/* Module Master Frosted Glass Header Card */}
      <div className="rounded-3xl glass-surface p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#1EC1CB]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold glass-pill text-[#1EC1CB] border border-[#1EC1CB]/30">
              {isBn ? `ফেজ ${module.phase} • মডিউল ${module.id}/৩২` : `PHASE ${module.phase} • MODULE ${module.id} OF 32`}
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-mono glass-pill text-violet-300 border border-violet-500/30">
              {module.difficulty}
            </span>
            <span className="flex items-center gap-1 text-xs font-mono text-slate-300 glass-pill px-2.5 py-1 rounded-full">
              <Clock size={13} className="text-[#1EC1CB]" /> {module.estimatedHours} {isBn ? 'ঘণ্টা কারিকুলাম' : 'Hours'}
            </span>
            <span className="flex items-center gap-1 text-xs font-mono text-amber-300 bg-amber-500/15 px-2.5 py-1 rounded-full border border-amber-500/30 backdrop-blur-md">
              <Sparkles size={13} /> {isBn ? '~১৫ মিনিট পাঠ' : '~15 min read'}
            </span>
          </div>

          {/* Module Complete Action */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleComplete}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all focus-ring-accessible ${
                isCompleted
                  ? 'bg-gradient-to-r from-[#1EC1CB] to-[#1CC28A] text-slate-950 font-bold shadow-lg shadow-[#1EC1CB]/30'
                  : 'glass-button text-slate-200 hover:text-white'
              }`}
            >
              <CheckCircle2 size={16} className={isCompleted ? 'text-slate-950' : 'text-slate-400'} />
              <span>
                {isCompleted
                  ? isBn ? 'মডিউল সম্পন্ন (Completed)' : 'Completed! (Review)'
                  : isBn ? 'সম্পন্ন চিহ্নিত করুন' : 'Mark Completed'}
              </span>
            </button>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight mb-3 font-display">
          {isBn && bnData.title ? bnData.title : module.title}
        </h1>

        <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-sans max-w-4xl font-normal">
          {isBn && bnData.summary ? bnData.summary : module.summary}
        </p>

        {/* Learning Objectives Checklist */}
        {bnData.objectives && bnData.objectives.length > 0 && (
          <div className="mt-6 pt-5 border-t border-white/[0.08]">
            <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5 mb-3">
              <Target size={15} /> {isBn ? 'লার্নিং অবজেক্টিভস / মূল শিক্ষণীয় বিষয়সমূহ:' : 'Key Learning Objectives:'}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {bnData.objectives.map((obj, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 text-xs sm:text-sm font-sans text-slate-200 glass-card p-3 rounded-2xl"
                >
                  <span className="w-5 h-5 rounded-md glass-button text-[#1EC1CB] flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    ✓
                  </span>
                  <span className="leading-snug">{obj}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Key Topics Covered Pills */}
        <div className="flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-white/[0.08]">
          <span className="text-xs font-mono text-slate-400 font-bold mr-1 flex items-center gap-1">
            <Hash size={13} /> {isBn ? 'কভার্ড টপিকস:' : 'Topics:'}
          </span>
          {(isBn && bnData.topics ? bnData.topics : module.keyConcepts).map((concept, idx) => (
            <span
              key={idx}
              className="px-3 py-1 rounded-xl text-xs font-mono glass-pill text-[#1EC1CB] hover:border-[#1EC1CB]/40 transition-colors"
            >
              • {concept}
            </span>
          ))}
        </div>
      </div>

      {/* Reader Ergonomics Toolbar & Chapter Navigation Bar */}
      <div className="sticky top-11 z-20 rounded-2xl glass-surface p-3 shadow-2xl space-y-3">
        {/* Top Controls: View Mode & Font Size Adjuster */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-white/[0.08] text-xs font-mono">
          {/* Mode Switcher */}
          <div className="flex items-center gap-1 p-1 glass-pill rounded-xl">
            <button
              onClick={() => setViewMode('book')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'book'
                  ? 'bg-[#1EC1CB]/25 text-[#1EC1CB] border border-[#1EC1CB]/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Library size={14} />
              <span>{isBn ? 'বই রিডার মোড' : 'Book View'}</span>
            </button>

            <button
              onClick={() => setViewMode('tabs')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'tabs'
                  ? 'bg-[#1EC1CB]/25 text-[#1EC1CB] border border-[#1EC1CB]/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LayoutTemplate size={14} />
              <span>{isBn ? 'ট্যাব মোড' : 'Tabs View'}</span>
            </button>
          </div>

          {/* Typography Font Size Scaler */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400 flex items-center gap-1 text-[11px]">
              <Type size={13} /> {isBn ? 'হরফের সাইজ:' : 'Font Size:'}
            </span>
            <div className="flex items-center gap-1 p-1 glass-pill rounded-lg">
              <button
                onClick={() => setFontSize('sm')}
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  fontSize === 'sm' ? 'bg-[#1EC1CB]/30 text-[#1EC1CB] border border-[#1EC1CB]/50' : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Compact Font (14px)"
              >
                A-
              </button>
              <button
                onClick={() => setFontSize('base')}
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  fontSize === 'base' ? 'bg-[#1EC1CB]/30 text-[#1EC1CB] border border-[#1EC1CB]/50' : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Standard Font (16px)"
              >
                A
              </button>
              <button
                onClick={() => setFontSize('lg')}
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  fontSize === 'lg' ? 'bg-[#1EC1CB]/30 text-[#1EC1CB] border border-[#1EC1CB]/50' : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Spacious Font (18px)"
              >
                A+
              </button>
            </div>
          </div>
        </div>

        {/* Quick Chapter Anchor Navigation Jump Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 text-xs font-mono">
          <span className="text-slate-400 text-[11px] shrink-0 mr-1 hidden sm:inline">
            {isBn ? 'চ্যাপ্টার জাম্প:' : 'Jump To:'}
          </span>
          {chapterAnchors.map((anchor) => {
            const Icon = anchor.icon;
            const isCurrent = activeAnchor === anchor.id || (viewMode === 'tabs' && activeTab === anchor.tab);

            return (
              <button
                key={anchor.id}
                onClick={() => handleAnchorClick(anchor.id, anchor.tab)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl whitespace-nowrap transition-all shrink-0 ${
                  isCurrent
                    ? 'bg-[#1EC1CB]/25 text-[#1EC1CB] border border-[#1EC1CB]/50 shadow-md font-bold'
                    : 'glass-button text-slate-300 hover:text-white'
                }`}
              >
                <Icon size={13} className={isCurrent ? 'text-[#1EC1CB]' : 'text-slate-400'} />
                <span>{anchor.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================================================= */}
      {/* SECTION VIEW: BOOK READER MODE (Continuous Chapter View)  */}
      {/* ========================================================= */}
      {viewMode === 'book' && (
        <div className="space-y-8">
          {/* SECTION 1: Big Picture & Core Intuition */}
          <div id="section-intuition">
            <SectionBanner
              badgeText={isBn ? 'সেকশন ০১ • বিগ পিকচার ও কোর ইন্টুইশন' : 'SECTION 01 • BIG PICTURE & CORE INTUITION'}
              badgeIcon={Compass}
              title={isBn ? 'সহজ বাংলায় কোর কনসেপ্ট ও রিয়েল-ওয়ার্ল্ড অ্যানালজি' : 'Big Picture & Real-World Intuition'}
              subtitle={isBn ? 'বাস্তব জীবনের অ্যানালজির মাধ্যমে সহজ ভাষায় কনসেপ্ট বোঝা' : 'Intuitive mental models & foundational analogies'}
              theme="amber"
            >
              {isBn && bnData.simpleExplanation ? (
                <div className={`p-5 rounded-2xl glass-card text-slate-200 ${fontSizeClass}`}>
                  <MarkdownRenderer content={bnData.simpleExplanation} />
                </div>
              ) : (
                <div className={`p-5 rounded-2xl glass-card text-slate-200 ${fontSizeClass}`}>
                  <p className="leading-relaxed">{module.summary}</p>
                </div>
              )}
            </SectionBanner>
          </div>

          {/* SECTION 2: Step-by-Step Architecture */}
          <div id="section-architecture">
            <SectionBanner
              badgeText={isBn ? 'সেকশন ০২ • সিস্টেম আর্কিটেকচার ও ডিপ-ডাইভ' : 'SECTION 02 • SYSTEM ARCHITECTURE'}
              badgeIcon={Layers}
              title={isBn ? 'টেকনিক্যাল ডিপ-ডাইভ ও আর্কিটেকচারাল মেকানিক্স' : 'Step-by-Step System Architecture & Deep Dive'}
              subtitle={isBn ? 'কম্পিউটেশনাল গ্রাফ, এক্সিকিউশন ইন্টারনালস ও ফ্রেমওয়ার্ক আর্কিটেকচার' : 'Detailed architectural walkthrough and component pipeline'}
              theme="indigo"
            >
              <div className="p-5 rounded-2xl glass-card">
                <MarkdownRenderer content={module.theoryMarkdown} className={fontSizeClass} />
              </div>
            </SectionBanner>
          </div>

          {/* SECTION 3: Hardware & Memory Mechanics */}
          {((module.hardwareMechanics && module.hardwareMechanics.length > 0) || bnData.hardwareMechanics) && (
            <div id="section-hardware">
              <SectionBanner
                badgeText={isBn ? 'সেকশন ০৩ • হার্ডওয়্যার ও মেমোরি মেকানিক্স' : 'SECTION 03 • HARDWARE & MEMORY MECHANICS'}
                badgeIcon={Cpu}
                title={isBn ? 'হার্ডওয়্যার ও মেমোরি ইন্টারনালস (GPU, SRAM, HBM, Caching Allocator)' : 'Hardware & Memory Mechanics (SRAM, HBM, TFLOPS)'}
                subtitle={isBn ? 'GPU মেমোরি হায়ারার্কি, ব্যান্ডউইথ বনাম কম্পিউট বাউন্ড মেকানিক্স' : 'Deep dive into GPU registers, SRAM bandwidth, and memory pool allocations'}
                theme="cyan"
              >
                <div className="grid grid-cols-1 gap-3">
                  {isBn && bnData.hardwareMechanics ? (
                    <div className={`p-5 rounded-2xl glass-card text-slate-200 ${fontSizeClass}`}>
                      <MarkdownRenderer content={bnData.hardwareMechanics} />
                    </div>
                  ) : (
                    (module.hardwareMechanics || []).map((mech, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 glass-card p-4 rounded-2xl"
                      >
                        <Zap size={15} className="text-[#1EC1CB] shrink-0 mt-0.5" />
                        <div className={`text-slate-200 ${fontSizeClass}`}>
                          {mech}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </SectionBanner>
            </div>
          )}

          {/* SECTION 4: Mathematical Proofs & Formulas */}
          {module.mathFormulas && module.mathFormulas.length > 0 && (
            <div id="section-math">
              <SectionBanner
                badgeText={isBn ? 'সেকশন ০৪ • গাণিতিক সমীকরণ ও থিওরেম' : 'SECTION 04 • MATHEMATICAL PROOFS & FORMULAS'}
                badgeIcon={Sparkles}
                title={isBn ? 'গাণিতিক সমীকরণ, অ্যানালিটিক্যাল ডেরিভেশন ও থিওরেম' : 'Mathematical Proofs, Derivations & Formulations'}
                subtitle={isBn ? 'ক্যালকুলাস চেইন রুল, গ্রেডিয়েন্ট ডেরিভেশন ও অপটিমাইজার ইকুয়েশন' : 'Formal mathematical definitions, update equations, and calculus proofs'}
                theme="violet"
              >
                <div className="grid grid-cols-1 gap-4 font-mono text-xs">
                  {module.mathFormulas.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 sm:p-5 rounded-2xl glass-card space-y-2"
                    >
                      <div className="flex items-center gap-2 text-violet-300 font-bold text-xs">
                        <span className="px-2 py-0.5 rounded-md glass-pill text-[10px] text-violet-300 border-violet-500/40">
                          FORMULA #{idx + 1}
                        </span>
                        <span>{item.label}:</span>
                      </div>
                      <div className="p-3 glass-input rounded-xl overflow-x-auto">
                        <MathFormula math={item.formula} block={true} />
                      </div>
                    </div>
                  ))}
                </div>
              </SectionBanner>
            </div>
          )}

          {/* SECTION 5: Case Studies & Production Pitfalls */}
          {((module.failureModes && module.failureModes.length > 0) || bnData.failureModes) && (
            <div id="section-pitfalls">
              <SectionBanner
                badgeText={isBn ? 'সেকশন ০৫ • প্রোডাকশন পিটফলস ও কেস স্টাডি' : 'SECTION 05 • CASE STUDIES & PRODUCTION PITFALLS'}
                badgeIcon={AlertTriangle}
                title={isBn ? 'প্রোডাকশন ফেইলিউর মোডস ও রিয়েল-ওয়ার্ল্ড পিটফলস (OOM, Race Conditions)' : 'Case Studies & Production Failure Modes (OOM & Race Conditions)'}
                subtitle={isBn ? 'বাস্তব প্রোডাকশনে ঘটা সাধারণ ভুল, মেমোরি লিক ও ওওএম প্রতিরোধের কৌশল' : 'High-consequence edge cases, memory fragmentation traps, and debugging strategies'}
                theme="rose"
              >
                <div className="grid grid-cols-1 gap-3">
                  {isBn && bnData.failureModes ? (
                    <div className={`p-5 rounded-2xl glass-card text-rose-200 ${fontSizeClass}`}>
                      <MarkdownRenderer content={bnData.failureModes} />
                    </div>
                  ) : (
                    (module.failureModes || []).map((fail, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 bg-rose-950/20 backdrop-blur-md p-4 rounded-2xl border border-rose-500/30"
                      >
                        <AlertTriangle size={15} className="text-rose-400 shrink-0 mt-0.5" />
                        <div className={`text-rose-200 ${fontSizeClass}`}>
                          {fail}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </SectionBanner>
            </div>
          )}

          {/* SECTION 6: Hands-on Practical Labs */}
          <div id="section-labs">
            <SectionBanner
              badgeText={isBn ? 'সেকশন ০৬ • হ্যান্ডস-অন ল্যাব অ্যাসাইনমেন্টসমূহ' : 'SECTION 06 • HANDS-ON LAB ASSIGNMENTS'}
              badgeIcon={ListOrdered}
              title={isBn ? 'হ্যান্ডস-অন ল্যাব অ্যাসাইনমেন্টসমূহ ও প্র্যাকটিস' : 'Hands-on Lab Assignments & Practical Exercises'}
              subtitle={isBn ? 'ধাপে ধাপে কোড ইমপ্লিমেন্ট করুন এবং প্র্যাকটিক্যাল দক্ষতা তৈরি করুন' : 'Master each core component through structured guided programming'}
              theme="emerald"
            >
              <div className="space-y-3 font-mono text-xs">
                {(bnData.labs || []).map((lab, idx) => {
                  const isDone = !!completedLabs[lab.id];
                  return (
                    <div
                      key={idx}
                      onClick={() => toggleLabComplete(lab.id)}
                      className={`p-4 rounded-2xl cursor-pointer transition-all flex items-start gap-4 ${
                        isDone
                          ? 'bg-[#1CC28A]/20 border border-[#1CC28A]/60 text-emerald-100 shadow-md backdrop-blur-md'
                          : 'glass-card text-slate-300'
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {isDone ? (
                          <CheckCircle2 size={18} className="text-[#1CC28A]" />
                        ) : (
                          <Circle size={18} className="text-slate-500 hover:text-slate-300" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 rounded-md glass-pill text-[#1EC1CB] font-bold text-[10px]">
                            {lab.id}
                          </span>
                          <span className="font-bold text-white text-sm font-display">{lab.title}</span>
                        </div>
                        <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-sans mt-1">
                          {lab.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </SectionBanner>
          </div>

          {/* SECTION 7: Interactive Simulator */}
          <div id="section-interactive">
            <SectionBanner
              badgeText={isBn ? 'সেকশন ০৭ • ইন্টারঅ্যাক্টিভ সিমুলেটর' : 'SECTION 07 • INTERACTIVE SIMULATOR'}
              badgeIcon={Activity}
              title={isBn ? 'ইন্টারঅ্যাক্টিভ ভিজ্যুয়ালাইজার ও সিমুলেশন' : 'Interactive Visualizer & Runtime Simulator'}
              subtitle={isBn ? 'রিয়েল-টাইমে মেমোরি, গ্রাফ ও কার্নেল এক্সিকিউশন সিমুলেট করুন' : 'Real-time interactive playground to visualize inner execution state'}
              theme="cyan"
            >
              {renderVisualizer()}
            </SectionBanner>
          </div>

          {/* SECTION 8: Reference Code Implementation */}
          <div id="section-code">
            <SectionBanner
              badgeText={isBn ? 'সেকশন ০৮ • রেফারেন্স প্রোডাকশন কোড' : 'SECTION 08 • REFERENCE PRODUCTION CODE'}
              badgeIcon={Code2}
              title={isBn ? 'রেফারেন্স কোড ও ইন-ব্রাউজার প্লে-গ্রাউন্ড' : 'Reference Production Implementation & Code Playground'}
              subtitle={isBn ? 'হাই-পারফরম্যান্স পাইটর্চ / কার্নেল ইমপ্লিমেন্টেশন' : 'Production-grade architecture reference implementation'}
              theme="violet"
            >
              <div className="space-y-4">
                {module.codeSnippets.map((snippet, idx) => (
                  <CodeBlock
                    key={idx}
                    code={snippet.code}
                    language={snippet.language}
                    filename={snippet.filename}
                  />
                ))}

                <div className="pt-4 border-t border-white/[0.08]">
                  <h4 className="text-xs font-mono font-bold text-[#1EC1CB] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Zap size={14} /> {isBn ? 'ইন-ব্রাউজার ইন্টারঅ্যাক্টিভ কোড রানার:' : 'In-Browser Interactive Playground:'}
                  </h4>
                  <CodePlayground
                    defaultCode={module.codeSnippets[0]?.code}
                    defaultLanguage={module.codeSnippets[0]?.language}
                  />
                </div>
              </div>
            </SectionBanner>
          </div>

          {/* SECTION 9: Interview Knowledge Check */}
          <div id="section-quiz">
            <SectionBanner
              badgeText={isBn ? 'সেকশন ০৯ • ইন্টারভিউ কুইজ' : 'SECTION 09 • INTERVIEW KNOWLEDGE CHECK'}
              badgeIcon={HelpCircle}
              title={isBn ? `টেকনিক্যাল ইন্টারভিউ যাচাই (${module.quiz.length}টি প্রশ্ন)` : `Technical Interview Knowledge Check (${module.quiz.length} Questions)`}
              subtitle={isBn ? 'OpenAI, Anthropic, NVIDIA ও Meta FAIR এর রিয়েল ইন্টারভিউ প্রশ্ন' : 'Real technical questions asked at leading AI research labs'}
              theme="amber"
            >
              <div className="space-y-6 font-mono text-xs">
                {quizSubmitted && (
                  <div className="p-4 rounded-2xl bg-[#07373b]/60 backdrop-blur-md border border-[#1EC1CB]/50 flex items-center justify-between">
                    <span className="font-bold text-[#1EC1CB] text-sm">
                      {isBn ? 'আপনার মোট স্কোর:' : 'Evaluation Score:'}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-mono font-bold glass-pill text-[#1EC1CB] border border-[#1EC1CB]/40">
                      {module.quiz.filter((q, idx) => quizAnswers[idx] === q.correctIndex).length} / {module.quiz.length} Correct
                    </span>
                  </div>
                )}

                {module.quiz.map((q, qIdx) => {
                  const selectedOpt = quizAnswers[qIdx];
                  const isAnswered = selectedOpt !== undefined;

                  return (
                    <div key={qIdx} className="p-5 rounded-2xl glass-card text-xs font-mono space-y-3">
                      <div className="font-bold text-slate-100 text-sm">
                        Q{qIdx + 1}: {q.question}
                      </div>

                      <div className="space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const isThisOption = selectedOpt === optIdx;
                          const isOptionCorrect = optIdx === q.correctIndex;

                          let btnStyle = "glass-button text-slate-300";
                          if (quizSubmitted) {
                            if (isOptionCorrect) {
                              btnStyle = "bg-[#1CC28A]/25 border-[#1CC28A] text-[#1CC28A] font-bold";
                            } else if (isThisOption && !isOptionCorrect) {
                              btnStyle = "bg-rose-950/50 border-rose-500 text-rose-300";
                            }
                          } else if (isThisOption) {
                            btnStyle = "bg-[#1EC1CB]/25 border-[#1EC1CB] text-[#1EC1CB] font-bold";
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => handleQuizOptionSelect(qIdx, optIdx)}
                              className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${btnStyle}`}
                            >
                              <span className="w-5 h-5 rounded-full glass-pill flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                                {String.fromCharCode(65 + optIdx)}
                              </span>
                              <span className="leading-relaxed">{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <div className="p-3.5 rounded-xl glass-input text-slate-300 text-xs">
                          <span className="font-bold text-[#1EC1CB]">{isBn ? 'ব্যাখ্যা: ' : 'Explanation: '}</span>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="flex justify-end pt-2">
                  <button
                    onClick={submitQuiz}
                    disabled={Object.keys(quizAnswers).length < module.quiz.length}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#1EC1CB] to-[#1CC28A] hover:brightness-110 disabled:opacity-50 text-slate-950 font-mono text-xs font-bold shadow-lg shadow-[#1EC1CB]/30 transition-all focus-ring-accessible"
                  >
                    {quizSubmitted
                      ? isBn ? 'পুনরায় উত্তর পরীক্ষা করুন' : 'Re-Evaluate Answers'
                      : isBn ? 'উত্তর সাবমিট করুন' : 'Submit Knowledge Check'}
                  </button>
                </div>
              </div>
            </SectionBanner>
          </div>

          {/* SECTION 10: Curated Resources & Papers */}
          <div id="section-resources">
            <SectionBanner
              badgeText={isBn ? 'সেকশন ১০ • ভিডিও লেকচার ও রিসার্চ পেপার' : 'SECTION 10 • LECTURES & PAPERS'}
              badgeIcon={Video}
              title={isBn ? 'ভিডিও লেকচার ও সেমিনাল রিসার্চ পেপার' : 'Curated Video Lectures & Seminal Papers'}
              subtitle={isBn ? 'টপ এআই গবেষক ও ইঞ্জিনিয়ারদের মাস্টারক্লাস' : 'Deep dive into canonical academic papers and lectures'}
              theme="rose"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
                {/* Lectures */}
                <div className="p-4 rounded-2xl glass-card space-y-3">
                  <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    <Video size={14} className="text-rose-400" /> {isBn ? 'ভিডিও মাস্টারক্লাস:' : 'Video Lectures:'}
                  </span>
                  {(module.videoLectures || []).map((vid, idx) => (
                    <a
                      key={idx}
                      href={vid.url}
                      target="_blank"
                      rel="noreferrer"
                      className="p-3 rounded-xl glass-button flex items-center justify-between transition-all group"
                    >
                      <div>
                        <div className="font-bold text-slate-200 group-hover:text-rose-300 transition-colors">
                          {vid.title}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">Speaker: {vid.author}</div>
                      </div>
                      <ExternalLink size={14} className="text-slate-500 group-hover:text-rose-400 shrink-0 ml-2" />
                    </a>
                  ))}
                </div>

                {/* Papers */}
                <div className="p-4 rounded-2xl glass-card space-y-3">
                  <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText size={14} className="text-[#1EC1CB]" /> {isBn ? 'মূল রিসার্চ পেপার:' : 'Seminal Papers:'}
                  </span>
                  {(module.seminalPapers || []).map((paper, idx) => (
                    <a
                      key={idx}
                      href={paper.link}
                      target="_blank"
                      rel="noreferrer"
                      className="p-3 rounded-xl glass-button flex items-center justify-between transition-all group"
                    >
                      <div>
                        <div className="font-bold text-slate-200 group-hover:text-[#1EC1CB] transition-colors">
                          {paper.title}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{paper.authors}</div>
                      </div>
                      <ExternalLink size={14} className="text-slate-500 group-hover:text-[#1EC1CB] shrink-0 ml-2" />
                    </a>
                  ))}
                </div>
              </div>
            </SectionBanner>
          </div>

          {/* SECTION 11: Personal Study Notes */}
          <div id="section-notes">
            <SectionBanner
              badgeText={isBn ? 'সেকশন ১১ • ব্যক্তিগত স্টাডি নোট' : 'SECTION 11 • PERSONAL STUDY NOTES'}
              badgeIcon={FileText}
              title={isBn ? 'আমার ব্যক্তিগত স্টাডি নোট ও সামারি' : 'My Personal Study Notes & Synthesis'}
              subtitle={isBn ? 'এই মডিউলের গুরুত্বপূর্ণ পয়েন্ট লিখে রাখুন (অটো-সেভ সক্রিয়)' : 'Save personalized key takeaways and export as Markdown'}
              theme="emerald"
            >
              <div className="space-y-4 font-mono text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-[11px]">
                    {isBn ? 'অটো-সেভ সক্রিয় • রিয়েল-টাইমে সেভ হয়' : 'Auto-Save enabled • Synced to local workspace'}
                  </span>
                  <div className="flex items-center gap-3">
                    {noteSavedFeedback && (
                      <span className="text-[#1CC28A] font-bold text-xs flex items-center gap-1">
                        <CheckCircle2 size={13} /> {isBn ? 'সংরক্ষিত!' : 'Saved!'}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const blob = new Blob([`# StudyHub Notes: Module ${module.id} - ${module.title}\n\n${noteText}`], { type: 'text/markdown' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `studyhub-module-${module.id}-notes.md`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-button text-slate-300 hover:text-white transition-all text-xs"
                      title="Export notes as Markdown"
                    >
                      <Download size={13} />
                      <span>{isBn ? 'ডাউনলোড (.md)' : 'Export (.md)'}</span>
                    </button>
                  </div>
                </div>

                <textarea
                  value={noteText}
                  onChange={(e) => {
                    setNoteText(e.target.value);
                    onSaveNote(module.id, e.target.value);
                    setNoteSavedFeedback(true);
                    setTimeout(() => setNoteSavedFeedback(false), 2000);
                  }}
                  placeholder={isBn ? 'এই মডিউলের গুরুত্বপূর্ণ পয়েন্ট, প্রশ্ন বা সারমর্ম এখানে লিখে রাখুন...' : 'Write key takeaways, mathematical notes, or questions here...'}
                  rows={10}
                  className="w-full glass-input rounded-2xl p-4 font-mono text-xs text-slate-200 leading-relaxed focus:outline-none resize-y"
                />
              </div>
            </SectionBanner>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SECTION VIEW: TABS MODE (Classic Tabbed Breakdown)       */}
      {/* ========================================================= */}
      {viewMode === 'tabs' && (
        <div className="space-y-6">
          {activeTab === 'theory' && (
            <div className="space-y-6">
              {/* Bengali Intuition */}
              {isBn && bnData.simpleExplanation && (
                <div className="rounded-3xl glass-banner-amber p-6 shadow-xl space-y-4">
                  <div className="flex items-center gap-2 text-amber-400 font-bold text-sm uppercase tracking-wider font-mono">
                    <Compass size={18} />
                    <span>সহজ বাংলায় কোর কনসেপ্ট ও রিয়েল-ওয়ার্ল্ড অ্যানালজি</span>
                  </div>
                  <div className={`text-slate-200 ${fontSizeClass}`}>
                    <MarkdownRenderer content={bnData.simpleExplanation} />
                  </div>
                </div>
              )}

              {/* Theory Markdown */}
              <div className="rounded-3xl glass-surface p-6 shadow-xl space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                  <Layers size={16} className="text-[#1EC1CB]" /> {isBn ? 'টেকনিক্যাল ডিপ-ডাইভ ও আর্কিটেকচারাল মেকানিক্স' : 'Deep-Dive Architecture'}
                </h3>
                <MarkdownRenderer content={module.theoryMarkdown} className={fontSizeClass} />
              </div>

              {/* Hardware Mechanics */}
              {((module.hardwareMechanics && module.hardwareMechanics.length > 0) || bnData.hardwareMechanics) && (
                <div className="rounded-3xl glass-banner-cyan p-6 shadow-xl space-y-3">
                  <div className="flex items-center gap-2 text-[#1EC1CB] font-bold text-sm uppercase tracking-wider font-mono">
                    <Cpu size={18} />
                    <span>{isBn ? 'হার্ডওয়্যার ও মেমোরি ইন্টারনালস (SRAM, HBM, TFLOPS)' : 'Hardware & Memory Mechanics'}</span>
                  </div>
                  <div className={`text-slate-200 ${fontSizeClass}`}>
                    {isBn && bnData.hardwareMechanics ? (
                      <MarkdownRenderer content={bnData.hardwareMechanics} />
                    ) : (
                      (module.hardwareMechanics || []).map((mech, idx) => (
                        <div key={idx} className="flex items-start gap-2 glass-card p-3 rounded-xl mb-2">
                          <Zap size={14} className="text-[#1EC1CB] shrink-0 mt-0.5" />
                          <span>{mech}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'labs' && (
            <div className="rounded-3xl glass-surface p-6 shadow-xl space-y-4 font-mono text-xs">
              <h3 className="text-base font-bold text-white flex items-center gap-2 font-display">
                <ListOrdered size={18} className="text-[#1EC1CB]" />
                {isBn ? 'হ্যান্ডস-অন ল্যাব অ্যাসাইনমেন্টসমূহ' : 'Hands-On Lab Assignments'}
              </h3>
              <div className="space-y-3">
                {(bnData.labs || []).map((lab, idx) => {
                  const isDone = !!completedLabs[lab.id];
                  return (
                    <div
                      key={idx}
                      onClick={() => toggleLabComplete(lab.id)}
                      className={`p-4 rounded-2xl cursor-pointer transition-all flex items-start gap-4 ${
                        isDone
                          ? 'bg-[#1CC28A]/20 border border-[#1CC28A]/60 text-emerald-100 shadow-md backdrop-blur-md'
                          : 'glass-card text-slate-300'
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {isDone ? (
                          <CheckCircle2 size={18} className="text-[#1CC28A]" />
                        ) : (
                          <Circle size={18} className="text-slate-500" />
                        )}
                      </div>
                      <div className="flex-1">
                        <span className="font-bold text-white text-sm block mb-1">{lab.title}</span>
                        <p className="text-slate-400 text-xs">{lab.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'interactive' && (
            <div className="space-y-6">
              {renderVisualizer()}
            </div>
          )}

          {activeTab === 'code' && (
            <div className="space-y-6">
              <div className="rounded-3xl glass-surface p-6 shadow-xl space-y-4">
                {module.codeSnippets.map((snippet, idx) => (
                  <CodeBlock
                    key={idx}
                    code={snippet.code}
                    language={snippet.language}
                    filename={snippet.filename}
                  />
                ))}
              </div>
              <CodePlayground
                defaultCode={module.codeSnippets[0]?.code}
                defaultLanguage={module.codeSnippets[0]?.language}
              />
            </div>
          )}

          {activeTab === 'quiz' && (
            <div className="rounded-3xl glass-surface p-6 shadow-xl space-y-6 font-mono text-xs">
              <h3 className="text-base font-bold text-white flex items-center gap-2 font-display">
                <HelpCircle size={18} className="text-amber-400" />
                {isBn ? `ইন্টারভিউ কুইজ (${module.quiz.length}টি প্রশ্ন)` : `Interview Knowledge Check`}
              </h3>
              {module.quiz.map((q, qIdx) => (
                <div key={qIdx} className="p-5 rounded-2xl glass-card space-y-3">
                  <div className="font-bold text-slate-200 text-sm">Q{qIdx + 1}: {q.question}</div>
                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => (
                      <button
                        key={optIdx}
                        onClick={() => handleQuizOptionSelect(qIdx, optIdx)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                          quizAnswers[qIdx] === optIdx
                            ? 'bg-[#1EC1CB]/25 border-[#1EC1CB] text-[#1EC1CB] font-bold'
                            : 'glass-button text-slate-300'
                        }`}
                      >
                        <span className="w-5 h-5 rounded-full glass-pill flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <div className="flex justify-end">
                <button
                  onClick={submitQuiz}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#1EC1CB] to-[#1CC28A] text-slate-950 font-bold shadow-lg shadow-[#1EC1CB]/30"
                >
                  {isBn ? 'উত্তর সাবমিট করুন' : 'Submit Answers'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'resources' && (
            <div className="rounded-3xl glass-surface p-6 shadow-xl space-y-4 font-mono text-xs">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Video size={16} className="text-rose-400" /> {isBn ? 'ভিডিও লেকচার ও পেপারস' : 'Lectures & Papers'}
              </h3>
              {(module.videoLectures || []).map((vid, idx) => (
                <a
                  key={idx}
                  href={vid.url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-3.5 rounded-xl glass-button flex items-center justify-between"
                >
                  <span className="text-slate-200 font-bold">{vid.title}</span>
                  <ExternalLink size={14} className="text-slate-500" />
                </a>
              ))}
            </div>
          )}

          {activeTab === 'notes' && (
            <div className="rounded-3xl glass-surface p-6 shadow-xl space-y-4 font-mono text-xs">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FileText size={16} className="text-amber-400" /> {isBn ? 'আমার ব্যক্তিগত নোট' : 'My Notes'}
              </h3>
              <textarea
                value={noteText}
                onChange={(e) => {
                  setNoteText(e.target.value);
                  onSaveNote(module.id, e.target.value);
                }}
                rows={10}
                className="w-full glass-input rounded-2xl p-4 font-mono text-xs text-slate-200 focus:outline-none"
              />
            </div>
          )}
        </div>
      )}

      {/* Bottom Module Pagination */}
      <div className="pt-8 border-t border-white/[0.08] flex items-center justify-between font-mono text-xs">
        <button
          onClick={onNavigatePrev}
          disabled={module.id <= 1}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl glass-button text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-md focus-ring-accessible"
        >
          <ChevronLeft size={16} />
          <span>{isBn ? 'পূর্ববর্তী মডিউল' : 'Previous Module'}</span>
        </button>

        <span className="text-slate-400 hidden sm:inline font-bold">
          {isBn ? `মডিউল ${module.id} / ৩২` : `Module ${module.id} of 32`}
        </span>

        <button
          onClick={onNavigateNext}
          disabled={module.id >= 32}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1EC1CB] to-[#1CC28A] text-slate-950 font-bold disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg shadow-[#1EC1CB]/30 focus-ring-accessible"
        >
          <span>{isBn ? 'পরবর্তী মডিউল' : 'Next Module'}</span>
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default React.memo(ModuleDetail);
