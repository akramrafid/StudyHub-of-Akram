import React, { useState } from 'react';
import { Bot, Terminal, Play, RotateCcw, Cpu, CheckCircle, ArrowRight, Zap, Code } from 'lucide-react';

export const AgentReActVisualizer = () => {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      type: 'user',
      title: 'User Input Goal',
      content: 'Calculate the maximum sequence length we can serve for LLaMA-3-70B FP16 on 8x H100 80GB GPUs with 32 concurrent streams.',
      badge: 'PROMPT',
      badgeColor: 'bg-cyan-950 text-cyan-400 border-cyan-800',
    },
    {
      type: 'thought',
      title: 'Agent Thought 1 (Decomposition)',
      content: 'I need to check the parameters of LLaMA-3-70B: Model weight memory = 70B * 2 bytes = 140 GB. Across 8 GPUs (Tensor Parallel TP=8), weight memory per GPU = 17.5 GB. Total available memory per GPU = 80 GB. Usable KV cache memory per GPU ≈ (80 - 17.5 - 4 overhead) = 58.5 GB. I will execute the memory sizing tool.',
      badge: 'THOUGHT 1',
      badgeColor: 'bg-amber-950 text-amber-400 border-amber-800',
    },
    {
      type: 'action',
      title: 'Agent Tool Call: execute_kv_calculator()',
      content: `{\n  "model": "meta-llama/Meta-Llama-3-70B",\n  "tensor_parallel": 8,\n  "gpu_vram_gb": 80,\n  "num_layers": 80,\n  "kv_heads": 8,\n  "head_dim": 128,\n  "concurrency": 32\n}`,
      badge: 'TOOL ACTION',
      badgeColor: 'bg-violet-950 text-violet-400 border-violet-800',
    },
    {
      type: 'observation',
      title: 'Environment Observation (Sandbox Result)',
      content: `{\n  "usable_kv_cache_total_gb": 468.0,\n  "bytes_per_token_all_layers": 327680,\n  "max_tokens_total": 1428480,\n  "max_seq_len_per_stream": 44640\n}`,
      badge: 'OBSERVATION',
      badgeColor: 'bg-emerald-950 text-emerald-400 border-emerald-800',
    },
    {
      type: 'thought',
      title: 'Agent Thought 2 (Synthesis)',
      content: 'The calculation returned a maximum supported sequence length of ~44,640 tokens per stream at 32 concurrent requests. Now I formulate the final response for the user with system recommendations.',
      badge: 'THOUGHT 2',
      badgeColor: 'bg-amber-950 text-amber-400 border-amber-800',
    },
    {
      type: 'response',
      title: 'Final Assistant Response',
      content: 'For LLaMA-3-70B FP16 with TP=8 on 8× H100 (80GB), you can support up to **44,640 tokens per stream** at 32 concurrent streams, utilizing ~58.5 GB of KV cache per GPU with PagedAttention enabled.',
      badge: 'FINAL RESPONSE',
      badgeColor: 'bg-cyan-950 text-cyan-300 border-cyan-700',
    },
  ];

  return (
    <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 text-slate-100 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-violet-950 text-violet-400 border border-violet-800/60">
              AGENTIC WORKFLOW LAB
            </span>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Bot className="text-violet-400" size={20} />
              ReAct (Reason + Act) Autonomous Agent State Machine
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Visualizing the cycle of inner-monologue reasoning, function tool invocations, and environmental observations
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentStep((s) => (s < steps.length - 1 ? s + 1 : 0))}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-medium text-xs shadow-lg shadow-violet-600/30 transition-all"
          >
            <Play size={14} />
            {currentStep === steps.length - 1 ? 'Replay Agent Loop' : 'Next Agent Step'}
          </button>
          <button
            onClick={() => setCurrentStep(0)}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
            title="Reset"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      {/* Steps visualization stream */}
      <div className="space-y-3 font-mono">
        {steps.slice(0, currentStep + 1).map((st, idx) => (
          <div
            key={idx}
            className={`p-4 rounded-xl border transition-all ${
              idx === currentStep
                ? 'bg-slate-950 border-violet-500/80 glow-violet'
                : 'bg-slate-950/60 border-slate-800 opacity-90'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-2">
                {st.type === 'user' && <Terminal size={14} className="text-cyan-400" />}
                {st.type === 'thought' && <Cpu size={14} className="text-amber-400" />}
                {st.type === 'action' && <Code size={14} className="text-violet-400" />}
                {st.type === 'observation' && <Zap size={14} className="text-emerald-400" />}
                {st.type === 'response' && <CheckCircle size={14} className="text-cyan-400" />}
                {st.title}
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${st.badgeColor}`}>
                {st.badge}
              </span>
            </div>

            <div className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
              {st.content}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AgentReActVisualizer;
