import React, { useState } from 'react';
import { Layers, Database, Sparkles, RefreshCw } from 'lucide-react';

export const MemoryLayoutVisualizer = () => {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(4);
  const [isTransposed, setIsTransposed] = useState(false);
  const [selectedCell, setSelectedCell] = useState(null);

  // Original matrix 3x4 contiguous row-major strides: (4, 1)
  // When transposed: shape (4, 3), strides: (1, 4), non-contiguous!
  const shape = isTransposed ? [cols, rows] : [rows, cols];
  const strides = isTransposed ? [1, cols] : [cols, 1];
  const isContiguous = !isTransposed;

  // Flattened 1D storage array (0 to rows*cols-1)
  const totalElements = rows * cols;
  const storage = Array.from({ length: totalElements }, (_, i) => i);

  // Compute 1D memory offset from 2D index (r, c)
  const getMemoryOffset = (r, c) => {
    return r * strides[0] + c * strides[1];
  };

  return (
    <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 text-slate-100 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-violet-950 text-violet-400 border border-violet-800/60">
              TENSOR INTERNALS LAB
            </span>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Layers className="text-violet-400" size={20} />
              Tensor Strides & 1D Memory Storage Layout
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Explore how PyTorch maps multidimensional tensor shapes to flat linear C-contiguous storage buffers
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsTransposed(!isTransposed)}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              isTransposed
                ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
                : 'bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-600/30'
            }`}
          >
            <RefreshCw size={14} />
            {isTransposed ? 'Revert to Original (Contiguous)' : 'Transpose: tensor.t() (Non-contiguous View)'}
          </button>
        </div>
      </div>

      {/* Meta status info */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 font-mono text-xs">
        <div>
          <span className="text-slate-400 block mb-1">Tensor Shape:</span>
          <span className="text-cyan-300 font-bold text-sm">
            ({shape[0]}, {shape[1]})
          </span>
        </div>
        <div>
          <span className="text-slate-400 block mb-1">Tensor Strides:</span>
          <span className="text-violet-300 font-bold text-sm">
            ({strides[0]}, {strides[1]})
          </span>
        </div>
        <div>
          <span className="text-slate-400 block mb-1">Storage Offset:</span>
          <span className="text-slate-200 font-bold text-sm">0</span>
        </div>
        <div>
          <span className="text-slate-400 block mb-1">is_contiguous():</span>
          <span className={`font-bold text-sm px-2 py-0.5 rounded ${isContiguous ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-rose-950 text-rose-400 border border-rose-800'}`}>
            {isContiguous ? 'TRUE (C-order)' : 'FALSE (View)'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 2D Logical View */}
        <div className="p-4 bg-[#080d1a] rounded-xl border border-slate-800">
          <div className="flex items-center justify-between mb-3 text-xs">
            <span className="font-semibold text-slate-300 flex items-center gap-1.5">
              <Layers size={15} className="text-cyan-400" />
              Logical 2D Tensor View (Hover over cells)
            </span>
            <span className="font-mono text-slate-500">Shape: [{shape[0]}, {shape[1]}]</span>
          </div>

          <div className="flex flex-col items-center justify-center p-3 bg-slate-950/50 rounded-lg min-h-[220px]">
            <div
              className="grid gap-2"
              style={{
                gridTemplateColumns: `repeat(${shape[1]}, minmax(48px, 1fr))`,
              }}
            >
              {Array.from({ length: shape[0] }).map((_, r) =>
                Array.from({ length: shape[1] }).map((_, c) => {
                  const offset = getMemoryOffset(r, c);
                  const isHovered = selectedCell === offset;
                  return (
                    <div
                      key={`${r}-${c}`}
                      onMouseEnter={() => setSelectedCell(offset)}
                      onMouseLeave={() => setSelectedCell(null)}
                      className={`cursor-pointer flex flex-col items-center justify-center p-2 rounded-lg border text-center transition-all ${
                        isHovered
                          ? 'bg-cyan-500/30 border-cyan-400 text-white scale-105 glow-cyan'
                          : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <span className="text-[10px] text-slate-500 font-mono">[{r},{c}]</span>
                      <span className="text-sm font-bold font-mono text-cyan-300">{storage[offset]}</span>
                      <span className="text-[9px] text-violet-400 font-mono">idx:{offset}</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          <div className="mt-2 text-[11px] font-mono text-slate-400 text-center">
            Offset Formula: <code className="text-cyan-300 font-bold">offset = r * stride[0] + c * stride[1]</code>
          </div>
        </div>

        {/* 1D Physical Memory Buffer */}
        <div className="p-4 bg-[#080d1a] rounded-xl border border-slate-800">
          <div className="flex items-center justify-between mb-3 text-xs">
            <span className="font-semibold text-slate-300 flex items-center gap-1.5">
              <Database size={15} className="text-violet-400" />
              Underlying 1D Storage Buffer (Flat DRAM)
            </span>
            <span className="font-mono text-slate-500">12 × 4 bytes (Float32)</span>
          </div>

          <div className="flex flex-col justify-center p-3 bg-slate-950/50 rounded-lg min-h-[220px]">
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {storage.map((val, idx) => {
                const isHovered = selectedCell === idx;
                return (
                  <div
                    key={idx}
                    onMouseEnter={() => setSelectedCell(idx)}
                    onMouseLeave={() => setSelectedCell(null)}
                    className={`flex flex-col items-center justify-center p-2 rounded-lg border text-center cursor-pointer transition-all ${
                      isHovered
                        ? 'bg-violet-500/30 border-violet-400 text-white scale-105 glow-violet'
                        : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <span className="text-[10px] text-slate-500 font-mono">0x{idx.toString(16).padStart(2, '0')}</span>
                    <span className="text-sm font-bold font-mono text-violet-300">{val}</span>
                    <span className="text-[9px] text-slate-400 font-mono">pos {idx}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-2 text-[11px] font-mono text-slate-400 text-center">
            Zero-copy view created in <code className="text-violet-300 font-bold">O(1)</code> time without moving memory!
          </div>
        </div>
      </div>

      <div className="mt-4 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300">
        <span className="text-amber-400 font-bold">Key Takeaway: </span>
        When calling <code className="text-cyan-300">tensor.t()</code> or slicing with stride, PyTorch does not copy or allocate new memory. It creates a new Tensor header with swapped strides <code className="text-violet-300">({strides[0]}, {strides[1]})</code> pointing to the exact same storage pointer. Operations requiring contiguous memory (like <code className="text-cyan-300">.view()</code>) will fail unless <code className="text-cyan-300">.contiguous()</code> is called.
      </div>
    </div>
  );
};

export default MemoryLayoutVisualizer;
