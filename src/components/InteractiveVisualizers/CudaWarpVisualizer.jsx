import React, { useState } from 'react';
import { Cpu, Zap, AlertTriangle, ShieldCheck, Play, Shuffle } from 'lucide-react';

export const CudaWarpVisualizer = () => {
  const [stridePattern, setStridePattern] = useState(1); // 1 = coalesced, 2 = 2-way strided, 32 = bank conflict/serialized
  const [selectedThread, setSelectedThread] = useState(null);
  const [activeWarp, setActiveWarp] = useState(0); // 0 or 1

  // 32 threads in a Warp (threads 0 to 31)
  const threads = Array.from({ length: 32 }, (_, i) => i);
  // 32 Shared Memory Banks (Bank 0 to 31)
  const numBanks = 32;

  // Calculate which bank thread i accesses based on stride pattern
  const getBankForThread = (threadIdx) => {
    return (threadIdx * stridePattern) % numBanks;
  };

  // Check conflicts
  const bankAccessCounts = Array(numBanks).fill(0);
  threads.forEach((t) => {
    const bank = getBankForThread(t);
    bankAccessCounts[bank] += 1;
  });

  const maxConflict = Math.max(...bankAccessCounts);
  const hasConflict = maxConflict > 1;

  return (
    <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 text-slate-100 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800/60">
              GPU HARDWARE LAB
            </span>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Cpu className="text-emerald-400" size={20} />
              CUDA Warp Execution & Shared Memory Bank Conflicts
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Simulate GPU SIMT execution: 32 threads in lockstep accessing 32 4-byte Shared Memory Banks
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setStridePattern(1)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              stridePattern === 1
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            Stride = 1 (Coalesced / No Conflict)
          </button>
          <button
            onClick={() => setStridePattern(2)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              stridePattern === 2
                ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            Stride = 2 (2-Way Conflict)
          </button>
          <button
            onClick={() => setStridePattern(32)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              stridePattern === 32
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            Stride = 32 (32-Way Serialized!)
          </button>
        </div>
      </div>

      {/* Metrics Header */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 font-mono text-xs">
        <div>
          <span className="text-slate-400 block mb-1">Execution Unit:</span>
          <span className="text-emerald-300 font-bold text-sm">Warp 0 (32 Threads)</span>
        </div>
        <div>
          <span className="text-slate-400 block mb-1">Memory Transaction:</span>
          <span className="text-cyan-300 font-bold text-sm font-mono">
            {stridePattern === 1 ? '1 Clock Cycle' : `${maxConflict} Clock Cycles (Serialized)`}
          </span>
        </div>
        <div>
          <span className="text-slate-400 block mb-1">Shared Mem Banks:</span>
          <span className="text-slate-200 font-bold text-sm">32 Banks (4 Bytes/each)</span>
        </div>
        <div>
          <span className="text-slate-400 block mb-1">Bank Conflict Status:</span>
          <span className={`font-bold text-sm flex items-center gap-1.5 ${hasConflict ? 'text-rose-400' : 'text-emerald-400'}`}>
            {hasConflict ? (
              <>
                <AlertTriangle size={15} /> {maxConflict}-Way Conflict!
              </>
            ) : (
              <>
                <ShieldCheck size={15} /> Zero Conflict (100% Peak BW)
              </>
            )}
          </span>
        </div>
      </div>

      {/* Visual representation: Threads mapping to Banks */}
      <div className="p-4 bg-[#080d1a] rounded-xl border border-slate-800 space-y-6">
        {/* Top: 32 Threads */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-300 font-mono flex items-center gap-1.5">
              <Zap size={14} className="text-amber-400" />
              Warp Threads (threadIdx.x: 0 to 31)
            </span>
            <span className="text-[11px] font-mono text-slate-500">Hover thread to trace memory request</span>
          </div>

          <div className="grid grid-cols-8 sm:grid-cols-16 lg:grid-cols-32 gap-1">
            {threads.map((t) => {
              const bank = getBankForThread(t);
              const isSelected = selectedThread === t;
              const isConflictBank = bankAccessCounts[bank] > 1;

              return (
                <div
                  key={t}
                  onMouseEnter={() => setSelectedThread(t)}
                  onMouseLeave={() => setSelectedThread(null)}
                  className={`p-1.5 rounded text-center cursor-pointer border transition-all text-xs font-mono ${
                    isSelected
                      ? 'bg-amber-500 text-black font-bold scale-110 border-white z-10 glow-amber'
                      : isConflictBank && stridePattern > 1
                      ? 'bg-rose-950/70 border-rose-800 text-rose-300 hover:border-rose-400'
                      : 'bg-emerald-950/60 border-emerald-800/70 text-emerald-300 hover:border-emerald-400'
                  }`}
                  title={`Thread ${t} -> Requests Bank ${bank}`}
                >
                  <div className="text-[9px] opacity-70">T</div>
                  <div>{t}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Middle: Connection / Stride Info */}
        <div className="flex items-center justify-center">
          <div className="px-4 py-1.5 rounded-full bg-slate-800/80 border border-slate-700 text-xs font-mono text-cyan-300 flex items-center gap-2">
            <span>Access Pattern: <code className="text-white">smem[threadIdx.x * {stridePattern}]</code></span>
            <span className="text-slate-500">➔</span>
            <span>Target Bank: <code className="text-amber-300">(threadIdx.x * {stridePattern}) % 32</code></span>
          </div>
        </div>

        {/* Bottom: 32 Shared Memory Banks */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-300 font-mono flex items-center gap-1.5">
              <Cpu size={14} className="text-cyan-400" />
              Shared Memory Physical Banks (Bank 0 to 31)
            </span>
            <span className="text-[11px] font-mono text-slate-500">Each bank handles 1 request/cycle</span>
          </div>

          <div className="grid grid-cols-8 sm:grid-cols-16 lg:grid-cols-32 gap-1">
            {Array.from({ length: 32 }).map((_, b) => {
              const count = bankAccessCounts[b];
              const isTargetOfSelected = selectedThread !== null && getBankForThread(selectedThread) === b;
              const hasConflictOnThisBank = count > 1;

              return (
                <div
                  key={b}
                  className={`p-1.5 rounded text-center border transition-all text-xs font-mono ${
                    isTargetOfSelected
                      ? 'bg-amber-400 text-black font-bold scale-110 border-white z-10'
                      : hasConflictOnThisBank
                      ? 'bg-rose-600/30 border-rose-500 text-rose-200'
                      : count === 1
                      ? 'bg-cyan-950/60 border-cyan-800 text-cyan-300'
                      : 'bg-slate-900/60 border-slate-800 text-slate-600'
                  }`}
                  title={`Bank ${b}: ${count} concurrent thread requests`}
                >
                  <div className="text-[9px] opacity-70">B{b}</div>
                  <div className="font-bold">{count}req</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300 leading-relaxed">
        <span className="text-emerald-400 font-bold">CUDA Architecture Rule: </span>
        Shared Memory is divided into 32 equally-sized memory modules called <strong>banks</strong>. If multiple threads within the same warp request different addresses that map to the <em>same bank</em>, access is serialized into multiple memory transactions, degrading kernel performance. Padding shared memory arrays (e.g., <code className="text-cyan-300">__shared__ float tile[32][33]</code>) offsets bank indices to restore full 1-cycle bandwidth!
      </div>
    </div>
  );
};

export default CudaWarpVisualizer;
