import React, { useState } from 'react';
import { FastForward, Check, X, Sparkles, RefreshCw, Cpu, Zap } from 'lucide-react';

export const SpeculativeDecodingVisualizer = () => {
  const [draftLookaheadK, setDraftLookaheadK] = useState(4);
  const [iteration, setIteration] = useState(1);
  const [history, setHistory] = useState([
    {
      iter: 1,
      draftTokens: ['The', 'neural', 'network', 'weights'],
      targetValidations: [true, true, true, false], // 3 accepted, 1 rejected
      bonusToken: 'parameters',
      tokensAcceptedCount: 4, // 3 draft accepted + 1 bonus target token
    },
  ]);

  const simulateStep = () => {
    // Generate simulated speculative round
    const samplePool = [
      ['are', 'optimized', 'using', 'gradient', 'descent'],
      ['are', 'represented', 'as', 'floating', 'point'],
      ['compute', 'forward', 'activations', 'efficiently'],
      ['in', 'GPU', 'shared', 'memory', 'buffers'],
    ];
    const pickedWords = samplePool[iteration % samplePool.length];
    const draftWords = pickedWords.slice(0, draftLookaheadK);

    // Simulated acceptances: randomly 1 to K accepted
    const acceptedCount = Math.floor(Math.random() * (draftLookaheadK + 1));
    const validations = draftWords.map((_, i) => i < acceptedCount);
    const bonus = 't_corrected';

    const newStep = {
      iter: iteration + 1,
      draftTokens: draftWords,
      targetValidations: validations,
      bonusToken: bonus,
      tokensAcceptedCount: acceptedCount + 1,
    };

    setHistory((prev) => [newStep, ...prev]);
    setIteration((i) => i + 1);
  };

  const totalAcceptedTokens = history.reduce((acc, h) => acc + h.tokensAcceptedCount, 0);
  const targetForwardPasses = history.length;
  const speedupRatio = (totalAcceptedTokens / targetForwardPasses).toFixed(2);

  return (
    <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 text-slate-100 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-amber-950 text-amber-400 border border-amber-800/60">
              INFERENCE ACCELERATION
            </span>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <FastForward className="text-amber-400" size={20} />
              Speculative Decoding Draft & Target Verification Simulator
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Generate multiple tokens per expensive target model forward pass using a fast small draft model
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={simulateStep}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/30 hover:bg-amber-400 transition-all"
          >
            <Zap size={14} /> Speculate Next Step
          </button>
          <button
            onClick={() => {
              setHistory([
                {
                  iter: 1,
                  draftTokens: ['The', 'neural', 'network', 'weights'],
                  targetValidations: [true, true, true, false],
                  bonusToken: 'parameters',
                  tokensAcceptedCount: 4,
                },
              ]);
              setIteration(1);
            }}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
            title="Reset"
          >
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 font-mono text-xs">
        <div>
          <span className="text-slate-400 block mb-1">Draft Model (e.g. LLaMA-3-1B):</span>
          <span className="text-cyan-300 font-bold text-sm">Drafts K = {draftLookaheadK} tokens</span>
        </div>
        <div>
          <span className="text-slate-400 block mb-1">Target Model (e.g. LLaMA-3-70B):</span>
          <span className="text-violet-300 font-bold text-sm">1 Single Verification Pass</span>
        </div>
        <div>
          <span className="text-slate-400 block mb-1">Total Tokens Generated:</span>
          <span className="text-emerald-400 font-bold text-sm">{totalAcceptedTokens} Tokens</span>
        </div>
        <div>
          <span className="text-slate-400 block mb-1">Effective Wall-Clock Speedup:</span>
          <span className="text-amber-400 font-bold text-sm">{speedupRatio}× Speedup</span>
        </div>
      </div>

      {/* History Log */}
      <div className="p-4 bg-[#080d1a] rounded-xl border border-slate-800 space-y-3 max-h-[300px] overflow-y-auto">
        <div className="text-xs font-mono text-slate-400 mb-2">Step Verification Breakdown:</div>
        {history.map((stepItem, idx) => (
          <div
            key={idx}
            className="p-3 bg-slate-950 rounded-lg border border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs font-mono"
          >
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-bold">
                Iteration #{stepItem.iter}
              </span>
              <span className="text-slate-500">➔</span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {stepItem.draftTokens.map((tok, tIdx) => {
                  const accepted = stepItem.targetValidations[tIdx];
                  return (
                    <div
                      key={tIdx}
                      className={`flex items-center gap-1 px-2 py-1 rounded border text-[11px] ${
                        accepted
                          ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300'
                          : 'bg-rose-950/60 border-rose-800 text-rose-300 line-through'
                      }`}
                    >
                      <span>{tok}</span>
                      {accepted ? <Check size={11} className="text-emerald-400" /> : <X size={11} className="text-rose-400" />}
                    </div>
                  );
                })}
                <div className="px-2 py-1 rounded bg-amber-950/70 border border-amber-700 text-amber-300 text-[11px] flex items-center gap-1">
                  <span>+ {stepItem.bonusToken}</span>
                  <span className="text-[9px] text-amber-400 font-bold">(Target Bonus)</span>
                </div>
              </div>
            </div>

            <div className="text-right">
              <span className="text-emerald-400 font-bold">+{stepItem.tokensAcceptedCount} Tokens</span>
              <span className="text-slate-500 text-[10px] block">in 1 Target Forward Pass</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300 leading-relaxed">
        <span className="text-amber-400 font-bold">Mathematical Guarantee (Leviathan et al., 2023): </span>
        Speculative decoding uses a speculative rejection sampling schema that guarantees the output token probability distribution is <strong>mathematically identical</strong> to sampling purely from the large target model, with zero degradation in output quality!
      </div>
    </div>
  );
};

export default SpeculativeDecodingVisualizer;
