import React, { useState } from 'react';
import { X, Cpu, Calculator, Server, Zap, ShieldAlert } from 'lucide-react';

export const GpuCalculatorModal = ({ isOpen, onClose }) => {
  // Preset models
  const modelPresets = [
    { name: 'LLaMA-3-8B', paramsB: 8, layers: 32, kvHeads: 8, headDim: 128, defaultTp: 1 },
    { name: 'LLaMA-3-70B', paramsB: 70, layers: 80, kvHeads: 8, headDim: 128, defaultTp: 8 },
    { name: 'Mistral-7B', paramsB: 7.2, layers: 32, kvHeads: 8, headDim: 128, defaultTp: 1 },
    { name: 'Mixtral-8x7B (MoE)', paramsB: 46.7, layers: 32, kvHeads: 8, headDim: 128, defaultTp: 4 },
    { name: 'DeepSeek-V3 (671B)', paramsB: 671, layers: 61, kvHeads: 128, headDim: 128, defaultTp: 8 },
  ];

  const gpuPresets = [
    { name: 'NVIDIA H100 (80GB SXM5)', vramGB: 80, bandwidthTB: 3.35 },
    { name: 'NVIDIA A100 (80GB SXM4)', vramGB: 80, bandwidthTB: 2.03 },
    { name: 'NVIDIA A100 (40GB PCIe)', vramGB: 40, bandwidthTB: 1.55 },
    { name: 'NVIDIA RTX 4090 (24GB)', vramGB: 24, bandwidthTB: 1.00 },
    { name: 'NVIDIA L40S (48GB)', vramGB: 48, bandwidthTB: 0.86 },
    { name: 'NVIDIA H200 (141GB HBM3e)', vramGB: 141, bandwidthTB: 4.80 },
  ];

  const [selectedModel, setSelectedModel] = useState(modelPresets[0]);
  const [selectedGpu, setSelectedGpu] = useState(gpuPresets[0]);
  const [precision, setPrecision] = useState('fp16'); // 'fp16' (2 bytes), 'fp8' (1 byte), 'int4' (0.5 byte)
  const [contextLength, setContextLength] = useState(4096);
  const [concurrency, setConcurrency] = useState(16);
  const [tensorParallel, setTensorParallel] = useState(1);

  if (!isOpen) return null;

  // Calculations
  const precisionBytes = precision === 'fp16' ? 2 : precision === 'fp8' ? 1 : 0.5;
  const weightMemoryGB = selectedModel.paramsB * precisionBytes;
  
  // KV Cache per token (in bytes): 2 (K & V) * layers * kv_heads * head_dim * precision_bytes
  const kvBytesPerToken = 2 * selectedModel.layers * selectedModel.kvHeads * selectedModel.headDim * 2;
  const totalKvCacheGB = (kvBytesPerToken * contextLength * concurrency) / (1024 ** 3);
  
  // Total VRAM required
  const totalSystemVramGB = weightMemoryGB + totalKvCacheGB + 2.0; // 2GB CUDA runtime overhead
  const vramPerGpuGB = totalSystemVramGB / tensorParallel;
  const isOOM = vramPerGpuGB > selectedGpu.vramGB;

  // Maximum theoretical single-stream decode speed
  const weightsPerGpuGB = weightMemoryGB / tensorParallel;
  const maxSingleStreamDecodeTokensPerSec = (selectedGpu.bandwidthTB * 1000) / weightsPerGpuGB;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gpu-calc-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl rounded-3xl glass-surface-elevated p-6 sm:p-8 overflow-y-auto max-h-[90vh] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl glass-button text-[#1EC1CB] shadow-md">
              <Calculator size={22} />
            </div>
            <div>
              <h2 id="gpu-calc-title" className="text-lg font-bold text-white flex items-center gap-2 font-display">
                LLM VRAM & Serving Capacity Sizing Calculator
              </h2>
              <p className="text-xs text-slate-400 font-sans">
                Accurately estimate Model Weights, KV-Cache memory, Tensor Parallelism shards, and Decode throughput
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close calculator"
            className="p-2 rounded-xl glass-button text-slate-400 hover:text-white transition-all focus-ring-accessible"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 text-xs font-mono">
          {/* Model Selection */}
          <div className="p-4 rounded-2xl glass-card">
            <label className="text-slate-300 block mb-2 font-bold flex items-center gap-1.5">
              <Cpu size={14} className="text-[#1EC1CB]" /> Target Model Architecture:
            </label>
            <select
              value={selectedModel.name}
              onChange={(e) => {
                const found = modelPresets.find((m) => m.name === e.target.value);
                if (found) {
                  setSelectedModel(found);
                  setTensorParallel(found.defaultTp);
                }
              }}
              className="w-full glass-input rounded-xl p-2.5 text-white font-mono focus:outline-none"
            >
              {modelPresets.map((m) => (
                <option key={m.name} value={m.name} className="bg-void-950 text-white">
                  {m.name} ({m.paramsB}B Params)
                </option>
              ))}
            </select>
          </div>

          {/* GPU Hardware Selection */}
          <div className="p-4 rounded-2xl glass-card">
            <label className="text-slate-300 block mb-2 font-bold flex items-center gap-1.5">
              <Server size={14} className="text-[#1CC28A]" /> Target GPU Device:
            </label>
            <select
              value={selectedGpu.name}
              onChange={(e) => {
                const found = gpuPresets.find((g) => g.name === e.target.value);
                if (found) setSelectedGpu(found);
              }}
              className="w-full glass-input rounded-xl p-2.5 text-white font-mono focus:outline-none"
            >
              {gpuPresets.map((g) => (
                <option key={g.name} value={g.name} className="bg-void-950 text-white">
                  {g.name} - {g.vramGB}GB VRAM ({g.bandwidthTB} TB/s)
                </option>
              ))}
            </select>
          </div>

          {/* Precision */}
          <div className="p-4 rounded-2xl glass-card">
            <label className="text-slate-300 block mb-2 font-bold">Weight Precision / Quantization:</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'fp16', label: 'FP16 / BF16 (16-bit)' },
                { id: 'fp8', label: 'FP8 (8-bit)' },
                { id: 'int4', label: 'AWQ / GPTQ (4-bit)' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPrecision(p.id)}
                  className={`p-2 rounded-xl text-center transition-all ${
                    precision === p.id
                      ? 'bg-gradient-to-r from-[#1EC1CB] to-[#1CC28A] text-slate-950 font-bold shadow-md'
                      : 'glass-button text-slate-300'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tensor Parallelism */}
          <div className="p-4 rounded-2xl glass-card">
            <label className="text-slate-300 block mb-2 font-bold">
              Tensor Parallelism Shards (TP = {tensorParallel} GPUs):
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 4, 8].map((tp) => (
                <button
                  key={tp}
                  type="button"
                  onClick={() => setTensorParallel(tp)}
                  className={`p-2 rounded-xl text-center transition-all ${
                    tensorParallel === tp
                      ? 'bg-violet-600 border border-violet-400 text-white font-bold shadow-md'
                      : 'glass-button text-slate-300'
                  }`}
                >
                  TP = {tp}
                </button>
              ))}
            </div>
          </div>

          {/* Context Length */}
          <div className="p-4 rounded-2xl glass-card">
            <div className="flex justify-between mb-1">
              <label className="text-slate-300 font-bold">Context Length:</label>
              <span className="text-[#1EC1CB] font-bold">{contextLength.toLocaleString()} Tokens</span>
            </div>
            <input
              type="range"
              min="512"
              max="32768"
              step="512"
              value={contextLength}
              onChange={(e) => setContextLength(Number(e.target.value))}
              className="w-full accent-[#1EC1CB]"
            />
          </div>

          {/* Concurrency */}
          <div className="p-4 rounded-2xl glass-card">
            <div className="flex justify-between mb-1">
              <label className="text-slate-300 font-bold">Concurrent Streams:</label>
              <span className="text-[#1CC28A] font-bold">{concurrency} Concurrent Users</span>
            </div>
            <input
              type="range"
              min="1"
              max="128"
              step="1"
              value={concurrency}
              onChange={(e) => setConcurrency(Number(e.target.value))}
              className="w-full accent-[#1CC28A]"
            />
          </div>
        </div>

        {/* Results Box */}
        <div className={`p-5 rounded-2xl border font-mono ${isOOM ? 'bg-rose-950/40 border-rose-600 backdrop-blur-md' : 'glass-banner-cyan'}`}>
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-2">
              <Zap size={16} className={isOOM ? 'text-rose-400' : 'text-[#1EC1CB]'} />
              Cluster Memory & Throughput Sizing Report
            </span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${isOOM ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'}`}>
              {isOOM ? 'OUT OF MEMORY (OOM)!' : 'HEALTHY DEPLOYMENT'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 glass-card rounded-xl">
              <span className="text-slate-400 block text-[10px]">Model Weights:</span>
              <span className="text-[#1EC1CB] font-bold text-sm">{weightMemoryGB.toFixed(1)} GB</span>
            </div>
            <div className="p-3 glass-card rounded-xl">
              <span className="text-slate-400 block text-[10px]">Total KV Cache:</span>
              <span className="text-violet-300 font-bold text-sm">{totalKvCacheGB.toFixed(1)} GB</span>
            </div>
            <div className="p-3 glass-card rounded-xl">
              <span className="text-slate-400 block text-[10px]">VRAM Required / GPU:</span>
              <span className={`font-bold text-sm ${isOOM ? 'text-rose-400' : 'text-[#1CC28A]'}`}>
                {vramPerGpuGB.toFixed(1)} / {selectedGpu.vramGB} GB
              </span>
            </div>
            <div className="p-3 glass-card rounded-xl">
              <span className="text-slate-400 block text-[10px]">Max Single-Stream Decode:</span>
              <span className="text-amber-300 font-bold text-sm">
                ~{maxSingleStreamDecodeTokensPerSec.toFixed(0)} tok/s
              </span>
            </div>
          </div>

          {isOOM && (
            <div className="mt-3 text-[11px] text-rose-300 flex items-center gap-1.5">
              <ShieldAlert size={14} />
              Recommendation: Increase Tensor Parallelism shards to TP={tensorParallel * 2} or switch to 4-bit/8-bit quantization to fit inside {selectedGpu.name}.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GpuCalculatorModal;
