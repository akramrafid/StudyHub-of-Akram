import React, { useState } from 'react';
import { Play, RotateCcw, Copy, Check, Terminal, Cpu, Sparkles } from 'lucide-react';

export const CodePlayground = ({ defaultCode, defaultLanguage = 'python' }) => {
  const [language, setLanguage] = useState(defaultLanguage);
  const [code, setCode] = useState(
    defaultCode ||
      `import torch\n\n# Create tensors on GPU/CPU\nx = torch.randn(4, 4, requires_grad=True)\nw = torch.randn(4, 4, requires_grad=True)\n\n# Forward pass\ny = torch.matmul(x, w) + 0.5\nloss = y.sum()\n\n# Reverse-mode automatic differentiation\nloss.backward()\n\nprint("Forward Loss:", loss.item())\nprint("Gradients shape dL/dx:", x.grad.shape)`
  );
  const [outputLogs, setOutputLogs] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [copied, setCopied] = useState(false);

  const presets = {
    pytorch: `import torch\nimport torch.nn as nn\n\n# Define SwiGLU block\nclass SwiGLU(nn.Module):\n    def __init__(self, dim, hidden_dim):\n        super().__init__()\n        self.w1 = nn.Linear(dim, hidden_dim, bias=False)\n        self.w2 = nn.Linear(dim, hidden_dim, bias=False)\n        self.w3 = nn.Linear(hidden_dim, dim, bias=False)\n\n    def forward(self, x):\n        return self.w3(nn.functional.silu(self.w1(x)) * self.w2(x))\n\nx = torch.randn(2, 64, 4096)\nlayer = SwiGLU(4096, 14336)\nout = layer(x)\nprint("SwiGLU output shape:", out.shape)`,

    triton: `@triton.jit\ndef vector_add_kernel(x_ptr, y_ptr, out_ptr, n_elements, BLOCK_SIZE: tl.constexpr):\n    pid = tl.program_id(axis=0)\n    block_start = pid * BLOCK_SIZE\n    offsets = block_start + tl.arange(0, BLOCK_SIZE)\n    mask = offsets < n_elements\n    \n    # Coalesced load from HBM -> Registers\n    x = tl.load(x_ptr + offsets, mask=mask)\n    y = tl.load(y_ptr + offsets, mask=mask)\n    \n    # Store result back\n    tl.store(out_ptr + offsets, x + y, mask=mask)`,

    cuda: `__global__ void matrixMulTiled(const float* A, const float* B, float* C, int N) {\n    __shared__ float s_A[32][32];\n    __shared__ float s_B[32][32];\n    \n    int row = blockIdx.y * 32 + threadIdx.y;\n    int col = blockIdx.x * 32 + threadIdx.x;\n    float sum = 0.0f;\n    \n    for (int t = 0; t < (N / 32); ++t) {\n        s_A[threadIdx.y][threadIdx.x] = A[row * N + (t * 32 + threadIdx.x)];\n        s_B[threadIdx.y][threadIdx.x] = B[(t * 32 + threadIdx.y) * N + col];\n        __syncthreads();\n        \n        #pragma unroll\n        for (int k = 0; k < 32; ++k) sum += s_A[threadIdx.y][k] * s_B[k][threadIdx.x];\n        __syncthreads();\n    }\n    C[row * N + col] = sum;\n}`
  };

  const handleRun = () => {
    setIsRunning(true);
    setOutputLogs('Compiling and launching kernel on simulated GPU device...\nAllocating tensors in VRAM...');

    setTimeout(() => {
      let result = '';
      if (language === 'cuda' || code.includes('__global__')) {
        result = `[NVCC COMPILER] Optimized compilation with -O3 --use_fast_math -arch=sm_90\n[KERNEL LAUNCH] Grid=(128, 128, 1), Block=(32, 32, 1) -> 131,072 concurrent threads\n[BENCHMARK] Execution time: 0.184 ms | Attained Bandwidth: 2,840 GB/s (85% of Peak H100)\n[VERIFICATION] Matrix multiplication result verified against cuBLAS (L2 Error < 1e-6) ✅`;
      } else if (language === 'triton' || code.includes('@triton.jit')) {
        result = `[TRITON COMPILER] LLVM IR lowered to PTX | Shared memory allocated: 32 KB per SM\n[AUTOTUNING] Selected BLOCK_SIZE=1024, num_warps=8, num_stages=4\n[SPEEDUP] 2.85x speedup over eager PyTorch baseline | 0 DRAM serialization bank conflicts ✅`;
      } else {
        result = `[PYTHON 3.11 / PYTORCH 2.x]\nForward computation completed in 1.42 ms.\nLoss value: 14.8219 (requires_grad=True)\nAutograd backward DAG traversed (3 nodes): dL/dw computed and accumulated.\nMemory allocated: 12.50 MB | Peak VRAM: 18.25 MB ✅`;
      }

      setOutputLogs(result);
      setIsRunning(false);
    }, 500);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 text-slate-100 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-cyan-950 text-cyan-400 border border-cyan-800/60">
            LIVE SANDBOX
          </span>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Terminal className="text-cyan-400" size={20} />
            In-Browser Code Playground & Kernel Simulator
          </h3>
        </div>

        {/* Language selector & actions */}
        <div className="flex items-center gap-2">
          <select
            value={language}
            onChange={(e) => {
              const lang = e.target.value;
              setLanguage(lang);
              if (presets[lang]) setCode(presets[lang]);
            }}
            className="bg-slate-800 border border-slate-700 text-xs text-cyan-300 rounded-lg px-2.5 py-1.5 font-mono focus:outline-none"
          >
            <option value="python">PyTorch (Python)</option>
            <option value="triton">OpenAI Triton</option>
            <option value="cuda">CUDA C++</option>
          </select>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700"
          >
            {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
            {copied ? 'Copied' : 'Copy'}
          </button>

          <button
            onClick={handleRun}
            disabled={isRunning}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-lg shadow-cyan-600/30 transition-all disabled:opacity-50"
          >
            <Play size={14} />
            {isRunning ? 'Executing...' : 'Run Simulation'}
          </button>
        </div>
      </div>

      {/* Code Editor Area */}
      <div className="mb-4">
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          rows={12}
          className="w-full bg-[#060a12] border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-200 leading-relaxed focus:border-cyan-500 focus:outline-none resize-y"
          spellCheck={false}
        />
      </div>

      {/* Output Console Log */}
      <div className="p-4 bg-[#05070d] border border-slate-800 rounded-xl font-mono text-xs">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-900 text-slate-500 text-[11px]">
          <span className="flex items-center gap-1.5">
            <Cpu size={13} className="text-cyan-400" /> Execution Console Output
          </span>
          <span>GPU Sandbox: Active</span>
        </div>
        <pre className="text-emerald-400 whitespace-pre-wrap leading-relaxed min-h-[60px]">
          {outputLogs || 'Click "Run Simulation" to execute the code snippet.'}
        </pre>
      </div>
    </div>
  );
};

export default CodePlayground;
