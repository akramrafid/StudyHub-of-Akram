import React from 'react';
import { ArrowRight, CheckCircle2, Award, Layers, Cpu, Sparkles, FastForward, Database, Bot, Server, ShieldCheck, PlayCircle, ListOrdered } from 'lucide-react';
import { phases } from '../data/phaseData';
import { curriculumModules } from '../data/curriculumData';
import { bengaliExplanations } from '../data/bengaliExplanations';

export const RoadmapView = ({ onSelectModule, completedModules }) => {
  const getPhaseIcon = (phaseNum) => {
    switch (phaseNum) {
      case 1: return <Layers size={22} className="text-[#1EC1CB]" />;
      case 2: return <Cpu size={22} className="text-[#1CC28A]" />;
      case 3: return <Sparkles size={22} className="text-violet-400" />;
      case 4: return <FastForward size={22} className="text-amber-400" />;
      case 5: return <Database size={22} className="text-[#1EC1CB]" />;
      case 6: return <Bot size={22} className="text-rose-400" />;
      case 7: return <Server size={22} className="text-blue-400" />;
      case 8: return <ShieldCheck size={22} className="text-[#1CC28A]" />;
      default: return <Layers size={22} />;
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Frosted Glass Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl glass-surface p-8 sm:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-96 h-96 rounded-full bg-[#1EC1CB]/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-10 w-80 h-80 rounded-full bg-[#1CC28A]/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold glass-pill text-[#1EC1CB] border border-[#1EC1CB]/30">
              <Award size={14} /> STUDYHUB OF AKRAM • MASTER ROADMAP
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-amber-500/15 text-amber-300 border border-amber-500/30 backdrop-blur-md">
              <Sparkles size={12} className="text-amber-400" /> In loving Memory of Jihad Hossain
            </div>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight font-display">
            StudyHub of Akram — <span className="text-gradient-bi">এআই ইঞ্জিনিয়ারিং মাস্টার রোডম্যাপ</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-200 font-sans leading-relaxed">
            পাইটর্চ ফ্রেমওয়ার্ক ইন্টারনালস, C++/CUDA ও Triton কার্নেল প্রোগ্রামিং থেকে শুরু করে Transformers, FlashAttention-3, PagedAttention (vLLM) সার্ভিং, Speculative Decoding, Multi-Agent LangGraph এবং প্রোডাকশন MLOps-এর সম্পূর্ণ ৩২টি মডিউল ও হ্যান্ডস-অন ল্যাব। অন্য কোনো ওয়েবসাইটে যাওয়ার প্রয়োজন ছাড়া এখান থেকেই আয়ত্ত করুন সম্পূর্ণ থিওরি ও কোড।
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-mono text-slate-300">
            <span className="flex items-center gap-1.5 glass-pill px-3 py-1.5 rounded-xl">
              <Layers size={14} className="text-[#1EC1CB]" /> ৩২টি পূর্ণাঙ্গ মডিউল
            </span>
            <span className="flex items-center gap-1.5 glass-pill px-3 py-1.5 rounded-xl">
              <ListOrdered size={14} className="text-amber-400" /> ৬০+ হ্যান্ডস-অন প্র্যাকটিক্যাল ল্যাব
            </span>
            <span className="flex items-center gap-1.5 glass-pill px-3 py-1.5 rounded-xl">
              <Cpu size={14} className="text-[#1CC28A]" /> ৯টি লাইভ ইন্টারঅ্যাক্টিভ সিমুলেটর
            </span>
          </div>
        </div>
      </div>

      {/* 8 Phase Track Cards */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2 font-display">
          <Layers className="text-[#1EC1CB]" size={20} />
          কারিকুলাম রোডম্যাপ ও ফেজসমূহ
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {phases.map((phase) => {
            const phaseMods = curriculumModules.filter((m) => m.phase === phase.phaseNumber);
            const phaseCompleted = phaseMods.filter((m) => completedModules.includes(m.id)).length;

            return (
              <div
                key={phase.id}
                className="group relative rounded-2xl glass-surface p-6 hover:border-[#1EC1CB]/50 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Phase Header */}
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-2xl glass-button text-white shadow-md">
                        {getPhaseIcon(phase.phaseNumber)}
                      </div>
                      <div>
                        <span className="text-[11px] font-mono font-bold text-[#1EC1CB]">
                          PHASE {phase.phaseNumber} • {phase.duration}
                        </span>
                        <h3 className="text-base font-bold text-white group-hover:text-[#1EC1CB] transition-colors font-display">
                          {phase.title}
                        </h3>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold glass-pill text-slate-300">
                      {phase.level}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 font-sans leading-relaxed mb-4">
                    {phase.description}
                  </p>

                  {/* Module Pill Badges */}
                  <div className="space-y-2 mb-4">
                    {phaseMods.map((mod) => {
                      const isDone = completedModules.includes(mod.id);
                      const bn = bengaliExplanations[mod.id] || {};
                      const labsCount = (bn.labs || []).length;

                      return (
                        <div
                          key={mod.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => onSelectModule(mod.id)}
                          onKeyDown={(e) => e.key === 'Enter' && onSelectModule(mod.id)}
                          className="p-3 rounded-xl glass-card cursor-pointer text-xs font-mono transition-all focus-ring-accessible"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 truncate pr-2">
                              <span className="text-[#1EC1CB] font-bold text-[10px]">#{mod.id}</span>
                              <span className="text-slate-100 truncate font-semibold font-sans">
                                {bn.title ? bn.title : mod.title.replace(/^Module \d+:\s*/, '')}
                              </span>
                            </div>
                            {isDone ? (
                              <CheckCircle2 size={15} className="text-[#1CC28A] shrink-0" />
                            ) : (
                              <ArrowRight size={14} className="text-slate-500 group-hover:text-[#1EC1CB] shrink-0" />
                            )}
                          </div>
                          
                          {/* Mini Labs tag */}
                          {labsCount > 0 && (
                            <div className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-400 font-sans">
                              <ListOrdered size={11} className="text-amber-400" />
                              <span>{labsCount}টি হ্যান্ডস-অন ল্যাব (Labs)</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Progress bar footer */}
                <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">
                    অগ্রগতি: {phaseCompleted}/{phaseMods.length} মডিউল সম্পন্ন
                  </span>
                  <button
                    onClick={() => onSelectModule(phaseMods[0].id)}
                    className="flex items-center gap-1.5 text-[#1EC1CB] hover:text-cyan-300 font-bold glass-button px-3 py-1 rounded-lg"
                  >
                    <span>ফেজ শুরু করুন</span>
                    <PlayCircle size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RoadmapView;
