import React, { useState } from 'react';
import { Zap, Database, ArrowDown, Activity, Cpu, Sparkles } from 'lucide-react';
import MathFormula from '../MathFormula';

export const FlashAttentionVisualizer = () => {
  const [seqLen, setSeqLen] = useState(4096);
  const [blockSize, setBlockSize] = useState(64);
  const [mode, setMode] = useState('flash'); // 'standard' vs 'flash'

  // Calculations
  const headDim = 64; // d = 64
  const bytesPerElement = 2; // FP16 = 2 bytes

  // Standard Attention memory IO:
  // 1. Q, K from HBM -> compute S = Q * K^T (N x N matrix written to HBM) -> Size = N^2 * 2 bytes
  // 2. S read from HBM -> compute P = softmax(S) (N x N matrix written to HBM) -> Size = N^2 * 2 bytes
  // 3. P, V read from HBM -> compute O = P * V -> Size = N x d * 2 bytes
  // Total HBM IO ≈ O(N^2 + N*d)
  const standardAttnScoreMemoryMB = (seqLen * seqLen * bytesPerElement) / (1024 * 1024);
  const standardTotalHbmIOMB = (seqLen * headDim * bytesPerElement * 3 + 2 * seqLen * seqLen * bytesPerElement) / (1024 * 1024);

  // FlashAttention memory IO:
  // Tiles Q into Br blocks, K,V into Bc blocks. Computes online softmax in fast SRAM.
  // Never writes N x N attention matrix to HBM!
  // Total HBM IO ≈ O(N*d)
  const flashTotalHbmIOMB = (seqLen * headDim * bytesPerElement * 4) / (1024 * 1024);
  const memoryReductionFactor = (standardTotalHbmIOMB / flashTotalHbmIOMB).toFixed(1);

  return (
    <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 text-slate-100 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-amber-950 text-amber-400 border border-amber-800/60">
              GPU KERNEL ARCHITECTURE
            </span>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Zap className="text-amber-400" size={20} />
              FlashAttention Tiling & Online Softmax vs Standard Attention
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Understanding IO-Aware Attention: Eliminating $O(N^2)$ High-Bandwidth Memory (HBM) intermediate materialization
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setMode('standard')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              mode === 'standard'
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            Standard Attention (PyTorch Default)
          </button>
          <button
            onClick={() => setMode('flash')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              mode === 'flash'
                ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/30 glow-amber'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            FlashAttention-2 / 3 (Tiled SRAM)
          </button>
        </div>
      </div>

      {/* Interactive Controls */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 font-mono text-xs">
        <div>
          <label className="text-slate-400 block mb-1">Sequence Length (N):</label>
          <select
            value={seqLen}
            onChange={(e) => setSeqLen(Number(e.target.value))}
            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-cyan-300 font-mono focus:outline-none"
          >
            <option value={1024}>1,024 Tokens</option>
            <option value={2048}>2,048 Tokens</option>
            <option value={4096}>4,096 Tokens</option>
            <option value={8192}>8,192 Tokens</option>
            <option value={16384}>16,384 Tokens</option>
            <option value={32768}>32,768 Tokens (Long Context)</option>
          </select>
        </div>
        <div>
          <span className="text-slate-400 block mb-1">N×N Attention Matrix:</span>
          <span className="text-rose-400 font-bold text-sm">
            {standardAttnScoreMemoryMB >= 1024
              ? `${(standardAttnScoreMemoryMB / 1024).toFixed(2)} GB`
              : `${standardAttnScoreMemoryMB.toFixed(1)} MB`}
          </span>
        </div>
        <div>
          <span className="text-slate-400 block mb-1">Total HBM Data Transferred:</span>
          <span className={`font-bold text-sm ${mode === 'flash' ? 'text-emerald-400' : 'text-rose-400'}`}>
            {mode === 'flash'
              ? `${flashTotalHbmIOMB.toFixed(2)} MB`
              : standardTotalHbmIOMB >= 1024
              ? `${(standardTotalHbmIOMB / 1024).toFixed(2)} GB`
              : `${standardTotalHbmIOMB.toFixed(1)} MB`}
          </span>
        </div>
        <div>
          <span className="text-slate-400 block mb-1">Memory IO Speedup:</span>
          <span className="text-amber-300 font-bold text-sm">
            {mode === 'flash' ? `${memoryReductionFactor}× Less IO` : '1.0× (Baseline)'}
          </span>
        </div>
      </div>

      {/* Architecture Diagram Comparison */}
      <div className="p-5 bg-[#080d1a] rounded-xl border border-slate-800">
        {mode === 'standard' ? (
          <div>
            <div className="text-xs font-bold text-rose-400 font-mono mb-3 flex items-center gap-2">
              <Database size={15} />
              Standard Attention Memory Bottleneck: 3 round-trips to Slow HBM (High Bandwidth Memory)
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-center text-xs font-mono">
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <div className="text-slate-400 mb-1">Step 1: MatMul (Q × Kᵀ)</div>
                <div className="text-cyan-300 font-bold">Read Q, K (HBM)</div>
                <div className="text-rose-400 font-bold mt-1">Write S [N×N] ➔ HBM ({standardAttnScoreMemoryMB.toFixed(1)}MB)</div>
              </div>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <div className="text-slate-400 mb-1">Step 2: Softmax(S)</div>
                <div className="text-rose-400 font-bold">Read S [N×N] from HBM</div>
                <div className="text-rose-400 font-bold mt-1">Write P [N×N] ➔ HBM ({standardAttnScoreMemoryMB.toFixed(1)}MB)</div>
              </div>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <div className="text-slate-400 mb-1">Step 3: MatMul (P × V)</div>
                <div className="text-rose-400 font-bold">Read P [N×N], V from HBM</div>
                <div className="text-emerald-400 font-bold mt-1">Write Output O ➔ HBM</div>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div className="text-xs font-bold text-emerald-400 font-mono mb-3 flex items-center gap-2">
              <Sparkles size={15} className="text-amber-400" />
              FlashAttention Tiled Execution: Online Softmax entirely inside Fast On-Chip SRAM (19 TB/s Bandwidth)
            </div>

            <div className="p-4 bg-slate-950 rounded-lg border border-emerald-800/40">
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="text-cyan-300">GPU Global Memory (HBM3e)</span>
                <span className="text-amber-300">On-Chip SRAM (L1/Shared Memory)</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                <div className="p-3 bg-slate-900 rounded border border-slate-800">
                  <div className="text-slate-400">Stream Q, K, V in Tiles:</div>
                  <div className="text-cyan-300 mt-1">Q_i (Br × d) & K_j, V_j (Bc × d)</div>
                  <div className="text-emerald-400 font-bold mt-2">Zero [N × N] tensors written to HBM!</div>
                </div>
                <div className="p-3 bg-emerald-950/40 rounded border border-emerald-700/50">
                  <div className="text-amber-300 font-bold">Online Softmax Rescaling:</div>
                  <div className="text-slate-300 mt-1 text-[11px]">
                    m_new = max(m_prev, rowmax(S_ij))<br />
                    l_new = e^(m_prev - m_new) * l_prev + rowsum(e^(S_ij - m_new))<br />
                    O_i = (l_prev/l_new) * e^(m_prev - m_new) * O_i + (1/l_new) * P_ij * V_j
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300 leading-relaxed">
        <span className="text-amber-400 font-bold">Why This Matters: </span>
        Modern GPUs have massive compute capacity (e.g. H100 delivers ~2,000 TFLOPS FP16), but memory bandwidth from HBM is only 3.35 TB/s. Standard attention is strictly <strong>memory-bandwidth bound</strong>. FlashAttention fuses Softmax and GEMMs into a single kernel using SRAM tiling and the <em>Online Softmax algorithm (Milakov & Gimelshein, 2018)</em>, yielding a <strong>2× to 4× end-to-end wall-clock speedup</strong> while reducing peak memory from $O(N^2)$ to $O(N)$.
      </div>
    </div>
  );
};

export default FlashAttentionVisualizer;
