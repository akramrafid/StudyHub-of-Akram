import React, { useState } from 'react';
import { Grid, Play, RotateCcw, Cpu, Code2, ArrowRight } from 'lucide-react';

export const TritonBlockVisualizer = () => {
  const [blockSize, setBlockSize] = useState(64); // BLOCK_SIZE_M, BLOCK_SIZE_N
  const [currentStep, setCurrentStep] = useState(0); // 0: compute offsets, 1: boundary mask, 2: tl.load, 3: tl.dot, 4: tl.store
  const matrixM = 100;
  const matrixN = 100;
  const matrixK = 100;

  // Program ID in 2D grid: pid_m, pid_n
  const [pidM, setPidM] = useState(0);
  const [pidN, setPidN] = useState(1);

  // Offset calculations
  const offsM_start = pidM * blockSize;
  const offsM_end = offsM_start + blockSize;
  const offsN_start = pidN * blockSize;
  const offsN_end = offsN_start + blockSize;

  // Mask status
  const mOutOfBounds = offsM_end > matrixM;
  const nOutOfBounds = offsN_end > matrixN;

  const stepDescriptions = [
    {
      title: '1. Program ID & 2D Block Offsets',
      code: `pid_m = tl.program_id(0)\npid_n = tl.program_id(1)\noffs_m = pid_m * BLOCK_M + tl.arange(0, BLOCK_M)\noffs_n = pid_n * BLOCK_N + tl.arange(0, BLOCK_N)`,
      expl: `Triton operates at the Block level rather than thread level. Grid program (${pidM}, ${pidN}) computes row range [${offsM_start}..${offsM_end - 1}] and column range [${offsN_start}..${offsN_end - 1}].`
    },
    {
      title: '2. Boundary Masking Guard',
      code: `mask = (offs_m[:, None] < M) & (offs_n[None, :] < N)`,
      expl: `Because tensor dimensions (${matrixM}×${matrixN}) are not a perfect multiple of BLOCK_SIZE (${blockSize}), Triton automatically generates boundary masks to guard against illegal out-of-bounds DRAM reads/writes.`
    },
    {
      title: '3. tl.load to SRAM Tile',
      code: `a = tl.load(a_ptrs, mask=a_mask, other=0.0)\nb = tl.load(b_ptrs, mask=b_mask, other=0.0)`,
      expl: `Triton compiler automatically maps tl.load to coalesced 128-bit vectorized vector instructions (L2 cache -> SRAM / Register file) with zero manual shared memory bank conflict bookkeeping.`
    },
    {
      title: '4. tl.dot (Tensor Core GEMM)',
      code: `accumulator += tl.dot(a, b)`,
      expl: `Executes hardware Tensor Core MMA (Matrix Multiply-Accumulate) instructions (e.g. wgmma / HMMA) with FP16/BF16 tensor arithmetic with peak TFLOPS throughput.`
    },
    {
      title: '5. tl.store Output Tile',
      code: `tl.store(c_ptrs, accumulator, mask=mask)`,
      expl: `Accumulated result in registers is coalesced and written back directly into Global Memory pointer C with boundary guard mask.`
    }
  ];

  return (
    <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 text-slate-100 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-cyan-950 text-cyan-400 border border-cyan-800/60">
              TRITON KERNEL LAB
            </span>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Code2 className="text-cyan-400" size={20} />
              OpenAI Triton Block-Level Programming Model
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Visualizing block pointer arithmetic, boundary masking, and Tensor Core tile accumulation in Triton
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentStep((s) => (s < 4 ? s + 1 : 0))}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-medium text-xs shadow-lg shadow-cyan-600/30 transition-all"
          >
            <Play size={14} />
            {currentStep === 4 ? 'Loop Again' : 'Next Triton Stage'}
          </button>
          <button
            onClick={() => setCurrentStep(0)}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
            title="Reset"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* Program Grid Selection */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 bg-slate-950/60 p-4 rounded-xl border border-slate-800 font-mono text-xs">
        <div>
          <label className="text-slate-400 block mb-1">Grid Program pid_m:</label>
          <select
            value={pidM}
            onChange={(e) => setPidM(Number(e.target.value))}
            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-cyan-300 font-mono focus:outline-none"
          >
            <option value={0}>0 (Rows 0..63)</option>
            <option value={1}>1 (Rows 64..99 masked)</option>
          </select>
        </div>
        <div>
          <label className="text-slate-400 block mb-1">Grid Program pid_n:</label>
          <select
            value={pidN}
            onChange={(e) => setPidN(Number(e.target.value))}
            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-cyan-300 font-mono focus:outline-none"
          >
            <option value={0}>0 (Cols 0..63)</option>
            <option value={1}>1 (Cols 64..99 masked)</option>
          </select>
        </div>
        <div>
          <label className="text-slate-400 block mb-1">Tile Dimensions (M×N):</label>
          <span className="text-white font-bold block pt-1">{blockSize} × {blockSize} (SRAM Tile)</span>
        </div>
        <div>
          <label className="text-slate-400 block mb-1">Active Stage:</label>
          <span className="text-amber-400 font-bold block pt-1">Stage {currentStep + 1} / 5</span>
        </div>
      </div>

      {/* Interactive Tile Visualizer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: 2D Tensor Grid & Active Block */}
        <div className="p-4 bg-[#080d1a] rounded-xl border border-slate-800">
          <div className="flex items-center justify-between mb-3 text-xs">
            <span className="font-semibold text-slate-300 flex items-center gap-1.5">
              <Grid size={15} className="text-cyan-400" />
              Global Output Matrix C (100 × 100 Elements)
            </span>
            <span className="font-mono text-cyan-400 font-bold">pid: ({pidM}, {pidN})</span>
          </div>

          <div className="relative aspect-square max-w-[280px] mx-auto bg-slate-950 rounded-lg border-2 border-dashed border-slate-700 p-2 flex flex-col justify-between">
            {/* 2x2 grid representing pid tiles */}
            <div className="grid grid-cols-2 grid-rows-2 h-full w-full gap-1">
              {[
                { m: 0, n: 0, label: 'pid(0,0): Fully In-bounds' },
                { m: 0, n: 1, label: 'pid(0,1): Col Edge (Masked)' },
                { m: 1, n: 0, label: 'pid(1,0): Row Edge (Masked)' },
                { m: 1, n: 1, label: 'pid(1,1): Corner (Masked)' },
              ].map((tile) => {
                const isActive = tile.m === pidM && tile.n === pidN;
                return (
                  <div
                    key={`${tile.m}-${tile.n}`}
                    onClick={() => {
                      setPidM(tile.m);
                      setPidN(tile.n);
                    }}
                    className={`cursor-pointer rounded border p-2 flex flex-col justify-between transition-all ${
                      isActive
                        ? 'bg-cyan-500/30 border-cyan-400 text-cyan-200 glow-cyan scale-[1.02]'
                        : 'bg-slate-900/80 border-slate-800 text-slate-500 hover:border-slate-600'
                    }`}
                  >
                    <span className="text-[10px] font-mono font-bold">PID [{tile.m},{tile.n}]</span>
                    <span className="text-[9px] font-mono opacity-80">{tile.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-3 text-center text-xs font-mono text-slate-400">
            Selected Program Block: Rows [{offsM_start}..{Math.min(offsM_end, matrixM)}] × Cols [{offsN_start}..{Math.min(offsN_end, matrixN)}]
          </div>
        </div>

        {/* Right: Step Code & Hardware Action */}
        <div className="p-4 bg-[#080d1a] rounded-xl border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold text-amber-400 font-mono mb-2 flex items-center gap-2">
              <Cpu size={15} />
              {stepDescriptions[currentStep].title}
            </div>

            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 font-mono text-xs text-cyan-300 whitespace-pre leading-relaxed mb-3">
              {stepDescriptions[currentStep].code}
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
              {stepDescriptions[currentStep].expl}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
            <span>Compiler: LLVM PTX Codegen</span>
            <span className="text-emerald-400 font-bold">Auto-Pipelined SRAM</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TritonBlockVisualizer;
