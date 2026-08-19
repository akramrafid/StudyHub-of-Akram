import React, { useState } from 'react';
import { Database, Plus, Sparkles, RefreshCw, Cpu, Layers, CheckCircle2 } from 'lucide-react';

export const PagedAttentionVisualizer = () => {
  // Block size (e.g. 4 tokens per physical block)
  const blockSize = 4;
  const totalPhysicalBlocks = 12;

  // Requests state
  const [requests, setRequests] = useState([
    { id: 'Req-A', prompt: 'Summarize quantum computing', tokens: ['Sum', 'mar', 'ize', 'quan', 'tum', 'comp', 'uting', 'in'], physicalBlocks: [0, 4] },
    { id: 'Req-B', prompt: 'Write a CUDA kernel', tokens: ['Write', 'a', 'CU', 'DA', 'ker', 'nel'], physicalBlocks: [1, 7] },
  ]);

  // Physical memory pool tracking which block is allocated to which request
  // Block index 0 to 11
  const physicalPool = Array(totalPhysicalBlocks).fill(null);
  requests.forEach((req) => {
    req.physicalBlocks.forEach((blockIdx, i) => {
      const startTok = i * blockSize;
      const endTok = Math.min(startTok + blockSize, req.tokens.length);
      physicalPool[blockIdx] = {
        reqId: req.id,
        blockNumber: i,
        tokens: req.tokens.slice(startTok, endTok),
        slotsUsed: endTok - startTok,
      };
    });
  });

  const generateTokenForReq = (reqId) => {
    setRequests((prev) =>
      prev.map((req) => {
        if (req.id !== reqId) return req;
        const nextTokenIndex = req.tokens.length + 1;
        const newTokens = [...req.tokens, `t_${nextTokenIndex}`];
        
        // Check if we need to allocate a new physical block
        const neededBlocks = Math.ceil(newTokens.length / blockSize);
        const currentBlocks = req.physicalBlocks.length;
        
        let updatedBlocks = [...req.physicalBlocks];
        if (neededBlocks > currentBlocks) {
          // Find first unallocated block in physical pool
          const freeBlockIdx = physicalPool.findIndex((slot) => slot === null);
          if (freeBlockIdx !== -1) {
            updatedBlocks.push(freeBlockIdx);
          }
        }

        return {
          ...req,
          tokens: newTokens,
          physicalBlocks: updatedBlocks,
        };
      })
    );
  };

  const resetSimulation = () => {
    setRequests([
      { id: 'Req-A', prompt: 'Summarize quantum computing', tokens: ['Sum', 'mar', 'ize', 'quan', 'tum', 'comp', 'uting', 'in'], physicalBlocks: [0, 4] },
      { id: 'Req-B', prompt: 'Write a CUDA kernel', tokens: ['Write', 'a', 'CU', 'DA', 'ker', 'nel'], physicalBlocks: [1, 7] },
    ]);
  };

  const totalTokens = requests.reduce((acc, r) => acc + r.tokens.length, 0);
  const allocatedPhysicalBlocksCount = requests.reduce((acc, r) => acc + r.physicalBlocks.length, 0);
  const totalAllocatedSlots = allocatedPhysicalBlocksCount * blockSize;
  const memoryUtilization = ((totalTokens / totalAllocatedSlots) * 100).toFixed(1);

  return (
    <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 text-slate-100 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-cyan-950 text-cyan-400 border border-cyan-800/60">
              vLLM SERVING INTERNALS
            </span>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Database className="text-cyan-400" size={20} />
              PagedAttention Virtual Memory & Block Table Simulator
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Inspired by OS Paging: Non-contiguous KV-cache memory allocation eliminating 96% memory fragmentation
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={resetSimulation}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium"
          >
            <RefreshCw size={13} /> Reset
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 font-mono text-xs">
        <div>
          <span className="text-slate-400 block mb-1">Block Size (B):</span>
          <span className="text-cyan-300 font-bold text-sm">{blockSize} Tokens / Block</span>
        </div>
        <div>
          <span className="text-slate-400 block mb-1">Active KV Tokens:</span>
          <span className="text-white font-bold text-sm">{totalTokens} Tokens</span>
        </div>
        <div>
          <span className="text-slate-400 block mb-1">KV Cache Memory Waste:</span>
          <span className="text-emerald-400 font-bold text-sm">&lt; 4% (Zero External Frag)</span>
        </div>
        <div>
          <span className="text-slate-400 block mb-1">Paged Memory Efficiency:</span>
          <span className="text-amber-300 font-bold text-sm">{memoryUtilization}% Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Logical Request Sequences & Block Tables */}
        <div className="lg:col-span-5 space-y-4">
          <div className="text-xs font-bold text-slate-300 font-mono flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Layers size={14} className="text-cyan-400" />
              Logical KV Sequences & Block Tables
            </span>
            <span className="text-slate-500 text-[10px]">Virtual Memory Address</span>
          </div>

          {requests.map((req) => (
            <div key={req.id} className="p-3.5 bg-slate-950 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-bold text-cyan-400">{req.id}</span>
                <button
                  onClick={() => generateTokenForReq(req.id)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-700/60 text-[11px] font-mono transition-all"
                >
                  <Plus size={12} /> Decode Next Token
                </button>
              </div>

              <div className="text-[11px] font-mono text-slate-400 mb-2">
                Tokens ({req.tokens.length}):{' '}
                <span className="text-slate-200">{req.tokens.join(' ')}</span>
              </div>

              {/* Block Table Mapping */}
              <div className="mt-2 pt-2 border-t border-slate-900">
                <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
                  Block Table Mapping (Logical ➔ Physical):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {req.physicalBlocks.map((physBlockIdx, logIdx) => (
                    <div
                      key={logIdx}
                      className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-[11px] font-mono flex items-center gap-1"
                    >
                      <span className="text-slate-400">Log #{logIdx}</span>
                      <span className="text-slate-600">➔</span>
                      <span className="text-amber-400 font-bold">Phys #{physBlockIdx}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right column: Physical GPU DRAM Memory Blocks Pool */}
        <div className="lg:col-span-7">
          <div className="text-xs font-bold text-slate-300 font-mono flex items-center justify-between mb-4">
            <span className="flex items-center gap-1.5">
              <Database size={14} className="text-violet-400" />
              Physical GPU DRAM Block Pool (Global Memory)
            </span>
            <span className="text-slate-500 text-[10px]">{totalPhysicalBlocks} Total Physical Blocks</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {physicalPool.map((slot, idx) => {
              const isOccupied = slot !== null;
              return (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border transition-all text-xs font-mono min-h-[90px] flex flex-col justify-between ${
                    isOccupied
                      ? slot.reqId === 'Req-A'
                        ? 'bg-cyan-950/40 border-cyan-700/70 text-cyan-200'
                        : 'bg-amber-950/40 border-amber-700/70 text-amber-200'
                      : 'bg-slate-950/60 border-slate-800 text-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[11px]">Phys Block #{idx}</span>
                    {isOccupied ? (
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-900 border border-slate-700 font-bold">
                        {slot.reqId}
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-600 font-medium">Free</span>
                    )}
                  </div>

                  {isOccupied ? (
                    <div>
                      <div className="text-[10px] text-slate-400 mb-1">
                        Slots: {slot.slotsUsed}/{blockSize} Used
                      </div>
                      <div className="flex gap-1">
                        {Array.from({ length: blockSize }).map((_, slotIdx) => (
                          <div
                            key={slotIdx}
                            className={`h-2 flex-1 rounded-sm ${
                              slotIdx < slot.slotsUsed
                                ? slot.reqId === 'Req-A'
                                  ? 'bg-cyan-400'
                                  : 'bg-amber-400'
                                : 'bg-slate-800'
                            }`}
                            title={slot.tokens[slotIdx] || 'Empty'}
                          />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-[10px] text-slate-600">Available</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300 leading-relaxed">
        <span className="text-cyan-400 font-bold">Why PagedAttention Revolutionized LLM Serving: </span>
        Traditional serving systems (Hugging Face / naive PyTorch) allocated a contiguous maximum context length buffer (e.g. 4096 tokens) in advance for every incoming request. 60–80% of GPU memory was wasted on internal/external fragmentation. <strong>PagedAttention (Kwon et al., UC Berkeley / vLLM)</strong> manages the KV cache as fixed-size virtual memory pages, enabling <strong>2.5× to 4× higher serving concurrency</strong> on the same GPU hardware!
      </div>
    </div>
  );
};

export default PagedAttentionVisualizer;
