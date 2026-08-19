import React, { useState } from 'react';
import { Play, RotateCcw, ArrowRight, Activity, Zap } from 'lucide-react';
import MathFormula from '../MathFormula';

export const AutogradVisualizer = () => {
  const [xVal, setXVal] = useState(2.0);
  const [wVal, setWVal] = useState(3.0);
  const [bVal, setBVal] = useState(1.5);
  const [targetY, setTargetY] = useState(10.0);
  const [step, setStep] = useState(0); // 0: initial, 1: mul, 2: add, 3: loss, 4: backward-loss, 5: backward-add, 6: backward-mul

  // Forward computation
  const u = xVal * wVal; // node u = x * w
  const yHat = u + bVal; // node yHat = u + b
  const diff = yHat - targetY;
  const loss = 0.5 * (diff * diff); // L = 0.5 * (yHat - y)^2

  // Gradients (Backward computation)
  const dLoss_dLoss = 1.0;
  const dLoss_dyHat = diff; // dL/dyHat = (yHat - y)
  const dLoss_du = dLoss_dyHat * 1.0; // dL/du = dL/dyHat * dyHat/du = dL/dyHat * 1
  const dLoss_db = dLoss_dyHat * 1.0; // dL/db = dL/dyHat * dyHat/db = dL/dyHat * 1
  const dLoss_dw = dLoss_du * xVal; // dL/dw = dL/du * du/dw = dL/du * x
  const dLoss_dx = dLoss_du * wVal; // dL/dx = dL/du * du/dx = dL/du * w

  const nextStep = () => {
    setStep((s) => (s < 6 ? s + 1 : 0));
  };

  const reset = () => {
    setStep(0);
  };

  return (
    <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 text-slate-100 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-cyan-950 text-cyan-400 border border-cyan-800/60">
              INTERACTIVE LAB
            </span>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Activity className="text-cyan-400" size={20} />
              Dynamic Autodifferentiation Computational Graph
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Simulate PyTorch reverse-mode automatic differentiation (tape-based gradient accumulation)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={nextStep}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-medium text-xs shadow-lg shadow-cyan-600/30 transition-all"
          >
            <Play size={14} />
            {step === 0 ? 'Start Forward Pass' : step < 3 ? 'Next Forward Step' : step === 3 ? 'Start Backward Pass (loss.backward())' : step < 6 ? 'Next Gradient Step' : 'Reset Flow'}
          </button>
          <button
            onClick={reset}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-all"
            title="Reset"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* Input parameters controls */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
        <div>
          <label className="text-xs text-slate-400 font-mono block mb-1">Input x:</label>
          <input
            type="number"
            step="0.5"
            value={xVal}
            onChange={(e) => setXVal(parseFloat(e.target.value) || 0)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-sm text-cyan-300 font-mono focus:border-cyan-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-xs text-slate-400 font-mono block mb-1">Weight w (requires_grad):</label>
          <input
            type="number"
            step="0.5"
            value={wVal}
            onChange={(e) => setWVal(parseFloat(e.target.value) || 0)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-sm text-amber-300 font-mono focus:border-amber-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-xs text-slate-400 font-mono block mb-1">Bias b (requires_grad):</label>
          <input
            type="number"
            step="0.5"
            value={bVal}
            onChange={(e) => setBVal(parseFloat(e.target.value) || 0)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-sm text-amber-300 font-mono focus:border-amber-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-xs text-slate-400 font-mono block mb-1">Target y_true:</label>
          <input
            type="number"
            step="0.5"
            value={targetY}
            onChange={(e) => setTargetY(parseFloat(e.target.value) || 0)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-sm text-emerald-300 font-mono focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Graph Visualizer Diagram */}
      <div className="relative overflow-x-auto p-4 bg-[#080d1a] rounded-xl border border-slate-800 min-h-[300px] flex items-center justify-center">
        <div className="flex items-center gap-6 min-w-[650px]">
          {/* Leaf Nodes x & w */}
          <div className="flex flex-col gap-6">
            {/* Node x */}
            <div className={`p-3 rounded-xl border transition-all ${step >= 1 ? 'border-cyan-500/70 bg-cyan-950/30 glow-cyan' : 'border-slate-800 bg-slate-900/80'} min-w-[130px]`}>
              <div className="text-xs text-slate-400 font-mono">Tensor: x</div>
              <div className="text-sm font-bold text-cyan-400 font-mono">val: {xVal.toFixed(2)}</div>
              {step >= 6 && (
                <div className="mt-1 text-xs text-rose-400 font-mono font-semibold">
                  grad: {dLoss_dx.toFixed(2)}
                </div>
              )}
            </div>

            {/* Node w */}
            <div className={`p-3 rounded-xl border transition-all ${step >= 1 ? 'border-amber-500/70 bg-amber-950/30 glow-amber' : 'border-slate-800 bg-slate-900/80'} min-w-[130px]`}>
              <div className="text-xs text-slate-400 font-mono">Param: w (leaf)</div>
              <div className="text-sm font-bold text-amber-300 font-mono">val: {wVal.toFixed(2)}</div>
              {step >= 6 && (
                <div className="mt-1 text-xs text-emerald-400 font-mono font-bold bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800/60">
                  dL/dw = {dLoss_dw.toFixed(2)}
                </div>
              )}
            </div>
          </div>

          {/* Forward Operation 1: MulBackward0 */}
          <div className="flex flex-col items-center">
            <ArrowRight size={18} className={step >= 1 ? 'text-cyan-400' : 'text-slate-600'} />
            <div className={`p-2.5 rounded-lg border my-2 transition-all ${step >= 1 ? 'border-cyan-500 bg-cyan-900/40 text-cyan-200' : 'border-slate-800 bg-slate-900 text-slate-500'} text-xs font-mono text-center`}>
              <div className="font-bold">Mul (×)</div>
              <div className="text-[10px] text-slate-400">MulBackward0</div>
              {step >= 1 && <div className="text-xs text-white font-bold mt-1">u = {u.toFixed(2)}</div>}
              {step >= 6 && <div className="text-[10px] text-rose-300 mt-1">dL/du = {dLoss_du.toFixed(2)}</div>}
            </div>
            <ArrowRight size={18} className={step >= 2 ? 'text-cyan-400' : 'text-slate-600'} />
          </div>

          {/* Node b (Bias) */}
          <div className="flex flex-col gap-6">
            <div className={`p-3 rounded-xl border transition-all ${step >= 2 ? 'border-amber-500/70 bg-amber-950/30 glow-amber' : 'border-slate-800 bg-slate-900/80'} min-w-[130px]`}>
              <div className="text-xs text-slate-400 font-mono">Param: b (leaf)</div>
              <div className="text-sm font-bold text-amber-300 font-mono">val: {bVal.toFixed(2)}</div>
              {step >= 5 && (
                <div className="mt-1 text-xs text-emerald-400 font-mono font-bold bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800/60">
                  dL/db = {dLoss_db.toFixed(2)}
                </div>
              )}
            </div>
          </div>

          {/* Forward Operation 2: AddBackward0 */}
          <div className="flex flex-col items-center">
            <ArrowRight size={18} className={step >= 2 ? 'text-cyan-400' : 'text-slate-600'} />
            <div className={`p-2.5 rounded-lg border my-2 transition-all ${step >= 2 ? 'border-cyan-500 bg-cyan-900/40 text-cyan-200' : 'border-slate-800 bg-slate-900 text-slate-500'} text-xs font-mono text-center`}>
              <div className="font-bold">Add (+)</div>
              <div className="text-[10px] text-slate-400">AddBackward0</div>
              {step >= 2 && <div className="text-xs text-white font-bold mt-1">ŷ = {yHat.toFixed(2)}</div>}
              {step >= 5 && <div className="text-[10px] text-rose-300 mt-1">dL/dŷ = {dLoss_dyHat.toFixed(2)}</div>}
            </div>
            <ArrowRight size={18} className={step >= 3 ? 'text-cyan-400' : 'text-slate-600'} />
          </div>

          {/* Loss Node: MSELossBackward0 */}
          <div className={`p-3.5 rounded-xl border transition-all ${step >= 3 ? 'border-rose-500/80 bg-rose-950/40 glow-rose' : 'border-slate-800 bg-slate-900/80'} min-w-[150px]`}>
            <div className="text-xs text-slate-400 font-mono">Loss: L = ½(ŷ - y)²</div>
            <div className="text-sm font-bold text-rose-300 font-mono mt-1">
              Loss: {step >= 3 ? loss.toFixed(3) : 'Pending'}
            </div>
            {step >= 4 && (
              <div className="mt-1 text-xs text-amber-300 font-mono font-semibold bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-800/60">
                dL/dL = 1.00 (Seed)
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Step Explanation Card */}
      <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs">
        <div className="flex items-center gap-2 text-cyan-400 font-bold mb-1">
          <Zap size={14} />
          {step === 0 && 'Ready: Click "Start Forward Pass"'}
          {step === 1 && 'Forward Pass Step 1: u = x * w'}
          {step === 2 && 'Forward Pass Step 2: ŷ = u + b'}
          {step === 3 && 'Forward Pass Step 3: Loss L = ½(ŷ - y_true)² computed'}
          {step === 4 && 'Backward Step 1: Loss gradient seeded: dL/dL = 1.0'}
          {step === 5 && 'Backward Step 2: Chain Rule at Add node (dL/dŷ = ŷ - y_true; dL/db = dL/dŷ)'}
          {step === 6 && 'Backward Step 3: Chain Rule at Mul node (dL/dw = dL/du * x = dL/dŷ * x)'}
        </div>
        <p className="text-slate-300 leading-relaxed font-mono">
          {step === 0 && 'In PyTorch, tensors with requires_grad=True construct a directed acyclic graph (DAG) of Node/Function objects.'}
          {step === 1 && `Computed intermediate activation u = ${xVal} * ${wVal} = ${u.toFixed(2)}. Saved x and w in ctx.save_for_backward.`}
          {step === 2 && `Computed prediction ŷ = ${u.toFixed(2)} + ${bVal} = ${yHat.toFixed(2)}.`}
          {step === 3 && `Computed squared error Loss = 0.5 * (${yHat.toFixed(2)} - ${targetY})^2 = ${loss.toFixed(3)}.`}
          {step === 4 && `Initiating loss.backward(): PyTorch places dL/dL = 1.0 into the backward execution engine queue.`}
          {step === 5 && `Passing gradient through AddBackward0: dL/dŷ = ${dLoss_dyHat.toFixed(2)}. Accumulating into b.grad += ${dLoss_db.toFixed(2)}.`}
          {step === 6 && `Passing gradient through MulBackward0: dL/dw = ${dLoss_du.toFixed(2)} * ${xVal} = ${dLoss_dw.toFixed(2)}. Accumulating into w.grad += ${dLoss_dw.toFixed(2)}!`}
        </p>
      </div>
    </div>
  );
};

export default AutogradVisualizer;
