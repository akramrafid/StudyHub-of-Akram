import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronRight, CheckCircle2, Circle, Layers, Cpu, Sparkles, FastForward, Database, Bot, Server, ShieldCheck, Zap, X } from 'lucide-react';
import { phases } from '../data/phaseData';
import { curriculumModules } from '../data/curriculumData';

export const Sidebar = ({
  activeModuleId,
  onSelectModule,
  completedModules,
  onToggleComplete,
  isOpen,
  onClose,
}) => {
  const [filterType, setFilterType] = useState('all'); // 'all' | 'sim' | 'incomplete'
  const [expandedPhases, setExpandedPhases] = useState({
    1: true,
    2: true,
    3: true,
    4: true,
    5: true,
    6: true,
    7: true,
    8: true,
  });

  // Close mobile sidebar on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const togglePhase = (phaseNum) => {
    setExpandedPhases((prev) => ({
      ...prev,
      [phaseNum]: !prev[phaseNum],
    }));
  };

  const getPhaseIcon = (phaseNum) => {
    switch (phaseNum) {
      case 1: return <Layers size={14} className="text-[#1EC1CB]" />;
      case 2: return <Cpu size={14} className="text-[#1CC28A]" />;
      case 3: return <Sparkles size={14} className="text-violet-400" />;
      case 4: return <FastForward size={14} className="text-amber-400" />;
      case 5: return <Database size={14} className="text-[#1EC1CB]" />;
      case 6: return <Bot size={14} className="text-rose-400" />;
      case 7: return <Server size={14} className="text-blue-400" />;
      case 8: return <ShieldCheck size={14} className="text-[#1CC28A]" />;
      default: return <Layers size={14} />;
    }
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          role="presentation"
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-30 lg:hidden animate-fadeIn"
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Curriculum Navigation Sidebar"
        className={`fixed lg:sticky top-16 left-0 z-40 h-[calc(100vh-4rem)] w-[85vw] max-w-xs sm:w-80 shrink-0 glass-nav border-r border-white/[0.08] overflow-y-auto transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="p-3.5 space-y-3 font-mono text-xs">
          {/* Header & Stats with Mobile Close Button */}
          <div className="flex items-center justify-between px-2 py-1 text-slate-400 uppercase tracking-wider text-[11px] font-bold border-b border-white/[0.06] pb-2">
            <span className="flex items-center gap-1.5">
              <Layers size={13} className="text-[#1EC1CB]" />
              <span>Curriculum (32)</span>
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[#1EC1CB] font-bold">{completedModules.length}/32 Done</span>
              <button
                type="button"
                onClick={onClose}
                className="lg:hidden p-1 rounded-lg glass-button text-slate-400 hover:text-white"
                aria-label="Close drawer"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Quick Filter Bar */}
          <div className="flex items-center justify-between gap-1 p-1 glass-pill rounded-xl text-[10px]">
            <div className="flex items-center gap-1 w-full">
              <button
                onClick={() => setFilterType('all')}
                className={`flex-1 py-1 rounded-lg transition-all text-center ${
                  filterType === 'all'
                    ? 'bg-[#1EC1CB]/20 text-[#1EC1CB] font-bold border border-[#1EC1CB]/40 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                All (32)
              </button>
              <button
                onClick={() => setFilterType('sim')}
                className={`flex-1 py-1 rounded-lg transition-all flex items-center justify-center gap-1 ${
                  filterType === 'sim'
                    ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Zap size={10} className="text-amber-400" /> Sim (9)
              </button>
              <button
                onClick={() => setFilterType('incomplete')}
                className={`flex-1 py-1 rounded-lg transition-all text-center ${
                  filterType === 'incomplete'
                    ? 'bg-violet-500/20 text-violet-300 font-bold border border-violet-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Pending ({32 - completedModules.length})
              </button>
            </div>
          </div>

          {/* Phase List */}
          <div className="space-y-2.5">
            {phases.map((phase) => {
              let phaseMods = curriculumModules.filter((m) => m.phase === phase.phaseNumber);

              if (filterType === 'sim') {
                phaseMods = phaseMods.filter((m) => m.interactiveType);
              } else if (filterType === 'incomplete') {
                phaseMods = phaseMods.filter((m) => !completedModules.includes(m.id));
              }

              if (phaseMods.length === 0 && filterType !== 'all') return null;

              const isExpanded = expandedPhases[phase.phaseNumber];
              const phaseCompletedCount = phaseMods.filter((m) => completedModules.includes(m.id)).length;

              return (
                <div key={phase.id} className="rounded-xl glass-card overflow-hidden">
                  {/* Phase Header */}
                  <button
                    type="button"
                    onClick={() => togglePhase(phase.phaseNumber)}
                    className="w-full p-2.5 flex items-center justify-between text-left hover:bg-white/[0.04] transition-colors focus-ring-accessible"
                  >
                    <div className="flex items-center gap-2 min-w-0 pr-2">
                      {getPhaseIcon(phase.phaseNumber)}
                      <span className="font-bold text-slate-200 text-xs truncate">
                        Phase {phase.phaseNumber}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-400 shrink-0">
                      <span className="text-[10px] px-1.5 py-0.2 rounded glass-pill">
                        {phaseCompletedCount}/{phaseMods.length}
                      </span>
                      {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </div>
                  </button>

                  {/* Module Items */}
                  {isExpanded && (
                    <div className="p-1.5 space-y-1 border-t border-white/[0.06] bg-black/20 backdrop-blur-md">
                      {phaseMods.map((mod) => {
                        const isSelected = activeModuleId === mod.id;
                        const isDone = completedModules.includes(mod.id);

                        return (
                          <div
                            key={mod.id}
                            role="button"
                            tabIndex={0}
                            className={`group flex items-center justify-between px-2.5 py-2 rounded-lg cursor-pointer transition-all border-l-2 ${
                              isSelected
                                ? 'bg-[#1EC1CB]/20 text-[#1EC1CB] font-bold border-[#1EC1CB] shadow-[inset_0_1px_0_0_rgba(30,193,203,0.3)]'
                                : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-200 border-transparent'
                            }`}
                            onClick={() => {
                              onSelectModule(mod.id);
                              if (onClose) onClose();
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                onSelectModule(mod.id);
                                if (onClose) onClose();
                              }
                            }}
                          >
                            <div className="flex items-center gap-2 flex-1 pr-2 truncate">
                              <span className="text-[10px] text-slate-500 font-mono w-5 shrink-0">
                                #{mod.id}
                              </span>
                              <span className="truncate text-xs font-sans">
                                {mod.title.replace(/^Module \d+:\s*/, '')}
                              </span>
                              {mod.interactiveType && (
                                <Zap size={11} className="text-amber-400 shrink-0" title="Has Interactive Simulator" />
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleComplete(mod.id);
                              }}
                              aria-label={isDone ? `Mark module ${mod.id} as incomplete` : `Mark module ${mod.id} as complete`}
                              className="p-1.5 -mr-1 text-slate-500 hover:text-[#1CC28A] transition-colors rounded-lg focus-ring-accessible"
                              title={isDone ? 'Mark Incomplete' : 'Mark Completed'}
                            >
                              {isDone ? (
                                <CheckCircle2 size={15} className="text-[#1CC28A]" />
                              ) : (
                                <Circle size={15} className="group-hover:text-slate-400" />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </aside>
    </>
  );
};

export default React.memo(Sidebar);
