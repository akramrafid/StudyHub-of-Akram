import React, { useState } from 'react';
import { Search, Database, Layers, Filter, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';

export const RagPipelineVisualizer = () => {
  const [query, setQuery] = useState('How does FlashAttention optimize GPU memory bandwidth?');
  const [pipelineStage, setPipelineStage] = useState(0); // 0: Query, 1: Dense+Sparse Retrieval, 2: RRF Fusion, 3: Cross-Encoder Reranking, 4: Context Injection

  const sampleCorpus = [
    { id: 'Doc-1', title: 'FlashAttention: Fast and Memory-Efficient Exact Attention', text: 'FlashAttention computes exact softmax without writing N x N intermediate matrices to slow HBM.', denseScore: 0.94, bm25Score: 0.88, crossEncoderScore: 0.98 },
    { id: 'Doc-2', title: 'PagedAttention for LLM Serving (vLLM)', text: 'PagedAttention manages KV cache like OS virtual memory paging to reduce external memory fragmentation.', denseScore: 0.72, bm25Score: 0.45, crossEncoderScore: 0.35 },
    { id: 'Doc-3', title: 'GPU Memory Hierarchy: HBM vs SRAM', text: 'NVIDIA H100 features 3.35 TB/s HBM3 bandwidth and 19 TB/s high-speed on-chip SRAM cache.', denseScore: 0.86, bm25Score: 0.79, crossEncoderScore: 0.91 },
    { id: 'Doc-4', title: 'Triton Block Matrix Multiplication', text: 'Writing custom GPU kernels in OpenAI Triton for high-throughput FP16 GEMM operations.', denseScore: 0.65, bm25Score: 0.30, crossEncoderScore: 0.22 },
  ];

  const stages = [
    { title: '1. User Query & Multi-Representation', desc: 'Query is vectorized with Dense Embeddings (e.g. BGE-M3 / OpenAI text-embedding-3) & tokenized for BM25 Sparse search' },
    { title: '2. Hybrid Search Retrieval (Dense + BM25)', desc: 'Parallel retrieval from Vector DB (HNSW Index) and Inverted Index for semantic + exact keyword matches' },
    { title: '3. Reciprocal Rank Fusion (RRF)', desc: 'Combines rankings using RRF formula: RRF_score(d) = Σ 1 / (k + rank_i(d)) with k = 60' },
    { title: '4. Cross-Encoder Re-Ranking', desc: 'Full attention across [CLS] Query [SEP] Document using heavy Cross-Encoder to accurately score semantic relevance' },
    { title: '5. Context Injection & LLM Generation', desc: 'Top-2 re-ranked documents formatted into prompt system context for grounded generation' }
  ];

  return (
    <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 text-slate-100 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800/60">
              RAG & VECTOR SEARCH
            </span>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Database className="text-emerald-400" size={20} />
              Production Hybrid RAG & Cross-Encoder Pipeline
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Simulate end-to-end modern RAG: Dense HNSW + Sparse BM25 + Reciprocal Rank Fusion + Cross-Encoder
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setPipelineStage((s) => (s < 4 ? s + 1 : 0))}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs shadow-lg shadow-emerald-600/30 transition-all"
          >
            <Sparkles size={14} />
            {pipelineStage === 4 ? 'Restart Pipeline' : 'Next RAG Stage'}
          </button>
        </div>
      </div>

      {/* Query Bar */}
      <div className="mb-6 p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center gap-3">
        <Search className="text-cyan-400" size={18} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full bg-transparent text-sm text-slate-200 focus:outline-none font-mono"
        />
      </div>

      {/* Stage indicators */}
      <div className="grid grid-cols-5 gap-2 mb-6 text-center text-xs font-mono">
        {stages.map((st, i) => (
          <div
            key={i}
            onClick={() => setPipelineStage(i)}
            className={`p-2 rounded-lg border cursor-pointer transition-all ${
              pipelineStage === i
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold glow-emerald'
                : pipelineStage > i
                ? 'bg-slate-900 border-slate-700 text-slate-400'
                : 'bg-slate-950/40 border-slate-800/60 text-slate-600'
            }`}
          >
            <div className="text-[10px] opacity-75">Stage {i + 1}</div>
            <div className="truncate">{st.title.split('.')[1]}</div>
          </div>
        ))}
      </div>

      {/* Stage detail cards */}
      <div className="p-4 bg-[#080d1a] rounded-xl border border-slate-800">
        <div className="text-xs font-bold text-emerald-400 font-mono mb-2 flex items-center gap-1.5">
          <span>{stages[pipelineStage].title}</span>
        </div>
        <p className="text-xs text-slate-300 font-mono mb-4">{stages[pipelineStage].desc}</p>

        {/* Dynamic Corpus Table based on stage */}
        <div className="space-y-2">
          {sampleCorpus
            .slice()
            .sort((a, b) => {
              if (pipelineStage >= 3) return b.crossEncoderScore - a.crossEncoderScore;
              if (pipelineStage >= 1) return b.denseScore - a.denseScore;
              return 0;
            })
            .map((doc, idx) => {
              const isTopPick = pipelineStage >= 3 && idx < 2;
              return (
                <div
                  key={doc.id}
                  className={`p-3 rounded-lg border text-xs font-mono flex flex-wrap items-center justify-between gap-2 transition-all ${
                    isTopPick
                      ? 'bg-emerald-950/50 border-emerald-500 text-emerald-100 glow-emerald'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex-1 min-w-[200px]">
                    <div className="font-bold text-cyan-300 flex items-center gap-2">
                      <span>{doc.title}</span>
                      {isTopPick && (
                        <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 text-[10px] border border-emerald-500/50">
                          Selected for Context
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{doc.text}</div>
                  </div>

                  <div className="flex items-center gap-3 text-[11px]">
                    {pipelineStage >= 1 && (
                      <div className="text-right">
                        <span className="text-slate-500 block text-[9px]">Dense Cosine</span>
                        <span className="text-cyan-400 font-bold">{doc.denseScore}</span>
                      </div>
                    )}
                    {pipelineStage >= 1 && (
                      <div className="text-right">
                        <span className="text-slate-500 block text-[9px]">BM25 Sparse</span>
                        <span className="text-amber-400 font-bold">{doc.bm25Score}</span>
                      </div>
                    )}
                    {pipelineStage >= 3 && (
                      <div className="text-right">
                        <span className="text-slate-500 block text-[9px]">Cross-Encoder</span>
                        <span className="text-emerald-400 font-bold">{doc.crossEncoderScore}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};

export default RagPipelineVisualizer;
