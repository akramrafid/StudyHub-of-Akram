export const curriculumModules = [
  // ==========================================
  // PHASE 1: DEEP LEARNING & FRAMEWORK INTERNALS
  // ==========================================
  {
    id: 1,
    title: 'Module 1: Introduction To Deep Learning With PyTorch',
    phase: 1,
    difficulty: 'Foundational',
    estimatedHours: 12,
    summary: 'Master the PyTorch tensor computational engine, dynamic computation graphs, module hierarchy, device transfers, and tensor manipulation primitives.',
    keyConcepts: [
      'PyTorch Tensor Memory & Device Management (CPU vs CUDA vs MPS)',
      'Dynamic Computation Graph (Define-by-Run Paradigm)',
      'torch.nn.Module Hierarchy & Parameter Registration',
      'Loss Functions & Optimizers (SGD, AdamW, RMSProp)',
      'PyTorch JIT, TorchScript & eager vs compiled execution (torch.compile)'
    ],
    mathFormulas: [
      { label: 'Weight Update Rule (AdamW with Decoupled Weight Decay)', formula: '\\theta_{t+1} = \\theta_t - \\eta \\left( \\frac{\\hat{m}_t}{\\sqrt{\\hat{v}_t} + \\epsilon} + \\lambda \\theta_t \\right)' },
      { label: 'Bias-Corrected First and Second Moment Estimates', formula: '\\hat{m}_t = \\frac{m_t}{1 - \\beta_1^t}, \\quad \\hat{v}_t = \\frac{v_t}{1 - \\beta_2^t}' },
      { label: 'Dynamic Graph Gradient Accumulation', formula: '\\frac{\\partial \\mathcal{L}}{\\partial W} = \\sum_{i=1}^{B} \\frac{\\partial \\mathcal{L}_i}{\\partial \\hat{y}_i} \\frac{\\partial \\hat{y}_i}{\\partial W}' }
    ],
    hardwareMechanics: [
      'Memory Allocation: PyTorch uses a Caching CUDA Allocator (c10::cuda::CUDACachingAllocator) to avoid expensive cudaMalloc and cudaFree syscalls by maintaining a memory pool of device blocks.',
      'Eager vs Compiled Kernel Launch: In eager mode, every ATen operator incurs Python-to-C++ dispatch overhead (~5-10µs per kernel). With torch.compile, TorchInductor fuses adjacent elementwise operators into a single unified OpenAI Triton kernel, reducing GPU memory roundtrips and launch overheads by up to 3×.'
    ],
    failureModes: [
      'Silent In-Place Mutation: Modifying a tensor in-place (x += 1 or x.add_()) when it is required for backward pass will corrupt Autograd version counters and trigger a runtime RuntimeError.',
      'CUDA Memory Fragmentation: Frequent creation of tensors with differing dynamic shapes can fragment the caching allocator memory pool, causing premature CUDA Out Of Memory (OOM) even when free memory exists.'
    ],
    theoryMarkdown: `
1. PyTorch Internal Architecture: Frontend vs ATen Backend
PyTorch decouples the Python high-level API from high-performance C++ execution engines:
- c10 (Core Tensor Abstractions): Defines the raw memory layout (StorageImpl), device abstractions (DeviceIndex), reference counted pointers (intrusive_ptr), and tensor dispatch keys.
- ATen (A Tensors library): The foundational computational core in C++ implementing 2,000+ tensor operators vectorized with AVX-512 / ARM NEON on CPU and cuBLAS, cuDNN, and Cutlass on GPU.
- Autograd Engine: Records forward execution into a Directed Acyclic Graph (DAG) of Node / GradFunc structs. Each tensor retains a grad_fn pointer tracking the history of transformations.

2. PyTorch 2.x Compiler Subsystem (torch.compile)
1. TorchDynamo: Intercepts CPython frame evaluation via PEP 523, parsing Python bytecode into FX computation graphs while handling guards to gracefully fall back on unsupported dynamic code.
2. AOTAutograd: Ahead-of-Time tracing that captures both forward and backward graphs simultaneously, enabling joint compiler optimization before execution.
3. TorchInductor: The default deep-learning optimizing backend that lowers FX graphs into high-performance OpenAI Triton code for GPUs and C++/OpenMP for CPUs.
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'pytorch_custom_module.py',
        code: `import torch
import torch.nn as nn

class CustomMLPBlock(nn.Module):
    def __init__(self, in_features: int, hidden_dim: int, out_features: int):
        super().__init__()
        self.fc1 = nn.Linear(in_features, hidden_dim)
        self.act = nn.GELU(approximate="tanh")
        self.fc2 = nn.Linear(hidden_dim, out_features)
        self.norm = nn.LayerNorm(out_features)
        
    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # Residual connection with pre-LayerNorm
        residual = x
        x = self.fc1(x)
        x = self.act(x)
        x = self.fc2(x)
        return self.norm(x + residual)

# Test compilation with TorchInductor
device = "cuda" if torch.cuda.is_available() else "cpu"
model = CustomMLPBlock(256, 1024, 256).to(device)
compiled_model = torch.compile(model) # Compiles to custom Triton kernels

x = torch.randn(32, 256, device=device, requires_grad=True)
out = compiled_model(x)
loss = out.sum()
loss.backward()

print("Forward pass shape:", out.shape)
print("Input gradient shape:", x.grad.shape)`
      }
    ],
    interactiveType: 'autograd',
    quiz: [
      {
        question: 'Why does PyTorch default to a dynamic computation graph (Define-by-Run) instead of a static graph?',
        options: [
          'It is faster to compile once for all batch sizes.',
          'It allows graph structure and control flow (if/loops) to change dynamically on every forward pass.',
          'It completely eliminates the need for CUDA memory allocation.',
          'It prevents gradient vanishing entirely.'
        ],
        correctIndex: 1,
        explanation: 'Dynamic computation graphs construct the backward execution graph on-the-fly during the forward execution, allowing standard Python control flow (loops, conditionals) to naturally participate in differentiation.'
      },
      {
        question: 'What is the primary role of TorchDynamo in PyTorch 2.x torch.compile?',
        options: [
          'To convert Python bytecode into C++ at runtime safely intercepting frame evaluation.',
          'To replace GPU memory with CPU RAM.',
          'To format tensors into row-major order.',
          'To quantize model weights to FP8.'
        ],
        correctIndex: 0,
        explanation: 'TorchDynamo hooks into CPython’s frame evaluation API (PEP 523) to safely parse Python bytecode into FX graphs while preserving full Python semantics and fallbacks.'
      }
    ],
    videoLectures: [
      { title: "Andrej Karpathy: Neural Networks: Zero to Hero (Building Micrograd)", url: "https://www.youtube.com/watch?v=VMj-3S1tku0", author: "Andrej Karpathy" },
      { title: "PyTorch 2.0 Deep Dive: Under the hood of torch.compile", url: "https://www.youtube.com/watch?v=egHYw_nffZ8", author: "PyTorch Foundation" }
    ],
    seminalPapers: [
      { title: "PyTorch: An Imperative Style, High-Performance Deep Learning Library", authors: "Paszke et al., NeurIPS 2019", link: "https://arxiv.org/abs/1912.01703" }
    ],
    handsOnLab: 'Implement a complete multi-layer perceptron from scratch in PyTorch, profile memory usage with torch.cuda.memory_allocated(), and benchmark inference latency using torch.compile.'
  },

  {
    id: 2,
    title: 'Module 2: Mathematical Foundations and Scalar Operations',
    phase: 1,
    difficulty: 'Foundational',
    estimatedHours: 14,
    summary: 'Build a scalar-valued autograd engine from the ground up: computational nodes, topological sort, forward evaluation, and backward gradient propagation.',
    keyConcepts: [
      'Scalar Computational Graphs & DAG Structure',
      'Calculus of Multivariate Functions & Chain Rule',
      'Partial Derivatives & Local Gradients',
      'Topological Sorting for Reverse Graph Traversal',
      'Gradient Accumulation across branching paths'
    ],
    mathFormulas: [
      { label: 'Multivariate Chain Rule', formula: '\\frac{\\partial L}{\\partial x} = \\sum_{i=1}^{k} \\frac{\\partial L}{\\partial y_i} \\cdot \\frac{\\partial y_i}{\\partial x}' },
      { label: 'Scalar Power Rule Derivative', formula: '\\frac{\\partial}{\\partial x} (x^n) = n x^{n-1}, \\quad \\frac{\\partial}{\\partial x} (c^x) = c^x \\ln(c)' },
      { label: 'Topological Sort Invariant', formula: 'u \\to v \\implies \\text{order}(u) < \\text{order}(v)' }
    ],
    hardwareMechanics: [
      'Call-Stack Depth vs Heap Allocation: Scalar computational graphs create millions of lightweight Python objects on the heap. While intuitive for understanding, traversing deep recursive graphs in pure Python exceeds CPython stack recursion limits (default 1000).',
      'Tape Overhead: In industrial frameworks like PyTorch, dynamic graph construction stores pointers to intermediate activation tensors in C++ memory pools, retaining VRAM until `.backward()` releases them.'
    ],
    failureModes: [
      'Recursion Depth Exceeded: Constructing long autoregressive unrolled loops in pure Python scalar graphs triggers RecursionError. An iterative topological sort is mandatory.',
      'Gradient Accumulation Bug: Overwriting gradients (self.grad = grad) instead of accumulating (self.grad += grad) silently breaks multi-path derivative graphs (e.g. z = x + x).'
    ],
    theoryMarkdown: `
The Engine of Backpropagation: Scalar DAGs

To understand deep learning frameworks, one must build a scalar autograd engine (like Karpathy's \`micrograd\`).

1. Value Node: Holds a floating-point \`data\` value and its accumulated partial derivative \`grad\` ($\\frac{\\partial L}{\\partial \\text{self}}$).
2. Local Gradients: Every binary/unary operation defines its forward math and registers a closure \`_backward()\` that propagates the upstream gradient to its parent nodes.
3. Topological Ordering: Because backward propagation must occur in reverse dependency order, a Depth-First Search (DFS) topological sort is required before calling \`_backward()\`.
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'scalar_autograd_engine.py',
        code: `class ScalarValue:
    def __init__(self, data, _children=(), _op=''):
        self.data = float(data)
        self.grad = 0.0
        self._backward = lambda: None
        self._prev = set(_children)
        self._op = _op

    def __add__(self, other):
        other = other if isinstance(other, ScalarValue) else ScalarValue(other)
        out = ScalarValue(self.data + other.data, (self, other), '+')
        def _backward():
            self.grad += 1.0 * out.grad
            other.grad += 1.0 * out.grad
        out._backward = _backward
        return out

    def __mul__(self, other):
        other = other if isinstance(other, ScalarValue) else ScalarValue(other)
        out = ScalarValue(self.data * other.data, (self, other), '*')
        def _backward():
            self.grad += other.data * out.grad
            other.grad += self.data * out.grad
        out._backward = _backward
        return out

    def backward(self):
        topo = []
        visited = set()
        def build_topo(v):
            if v not in visited:
                visited.add(v)
                for child in v._prev:
                    build_topo(child)
                topo.append(v)
        build_topo(self)
        self.grad = 1.0
        for node in reversed(topo):
            node._backward()

# Example: Compute d(L)/da where L = (a * b) + c
a = ScalarValue(2.0)
b = ScalarValue(-3.0)
c = ScalarValue(10.0)
L = (a * b) + c
L.backward()

print(f"L = {L.data}, dL/da = {a.grad}, dL/db = {b.grad}, dL/dc = {c.grad}")`
      }
    ],
    interactiveType: 'autograd',
    quiz: [
      {
        question: 'Why do we accumulate gradients with `+=` instead of assigning with `=` in the backward pass?',
        options: [
          'Because floating-point numbers cannot be assigned directly.',
          'When a node outputs to multiple downstream nodes (branching), the multivariable chain rule requires summing incoming gradients.',
          'To reset the gradient to 0 automatically.',
          'It is required by GPU hardware specifications.'
        ],
        correctIndex: 1,
        explanation: 'If a node $x$ is used in multiple expressions (e.g. $y = x + x$), by the multivariate chain rule $\\frac{\\partial L}{\\partial x} = \\sum \\frac{\\partial L}{\\partial y_i} \\frac{\\partial y_i}{\\partial x}$. Accumulating with += correctly sums all path contributions.'
      }
    ],
    videoLectures: [
      { title: "Building Micrograd: Complete Step-by-Step Backprop", url: "https://www.youtube.com/watch?v=VMj-3S1tku0", author: "Andrej Karpathy" }
    ],
    seminalPapers: [
      { title: "Automatic differentiation in machine learning: a survey", authors: "Baydin et al., JMLR 2018", link: "https://arxiv.org/abs/1502.05767" }
    ],
    handsOnLab: 'Extend the scalar autograd engine with `relu()`, `tanh()`, `exp()`, and `log()`. Train a 2-layer neural network to solve the non-linear XOR classification problem.'
  },

  {
    id: 3,
    title: 'Module 3: Autodifferentiation',
    phase: 1,
    difficulty: 'Intermediate',
    estimatedHours: 16,
    summary: 'Master Forward-Mode vs Reverse-Mode Autodiff, Jacobian-Vector Products (JVPs), Vector-Jacobian Products (VJPs), and custom PyTorch autograd functions.',
    keyConcepts: [
      'Symbolic vs Numerical vs Automatic Differentiation',
      'Forward-mode AD (Dual Numbers, JVP) vs Reverse-mode AD (Tape, VJP)',
      'Computational Complexity: When to choose Forward vs Reverse Mode',
      'Custom PyTorch Autograd Functions with `ctx.save_for_backward`',
      'Higher-Order Derivatives & Hessian-Vector Products (HVPs)'
    ],
    mathFormulas: [
      { label: 'Vector-Jacobian Product (VJP / Reverse-Mode)', formula: 'v^T J = v^T \\left[ \\frac{\\partial f_i}{\\partial x_j} \\right]_{m \\times n}' },
      { label: 'Jacobian-Vector Product (JVP / Forward-Mode)', formula: 'J v = \\left[ \\frac{\\partial f_i}{\\partial x_j} \\right]_{m \\times n} v' }
    ],
    theoryMarkdown: `
Forward-Mode vs Reverse-Mode AD

- Forward-Mode AD (Dual Numbers):
  - Propagates derivatives alongside function values: $f(x + \\epsilon \\dot{x}) = f(x) + \\epsilon (J \\dot{x})$.
  - Efficient for functions $f: \\mathbb{R}^n \\to \\mathbb{R}^m$ where $n \\ll m$ (few inputs, many outputs).
  - Requires $O(1)$ memory (no tape needed).

- Reverse-Mode AD (Backpropagation):
  - Runs forward pass first, recording operations to a tape, then sweeps backwards.
  - Efficient for functions $f: \\mathbb{R}^n \\to \\mathbb{R}$ where $n \\gg m$ (e.g. neural network loss with millions of parameters).
  - Requires $O(T)$ memory to store intermediate activations.
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'custom_autograd_function.py',
        code: `import torch

class CustomGELUFunction(torch.autograd.Function):
    @staticmethod
    def forward(ctx, x):
        # GELU(x) ≈ 0.5 * x * (1 + tanh(sqrt(2/pi) * (x + 0.044715 * x^3)))
        s = torch.sqrt(torch.tensor(2.0 / torch.pi, device=x.device))
        tanh_arg = s * (x + 0.044715 * torch.pow(x, 3))
        tanh_out = torch.tanh(tanh_arg)
        y = 0.5 * x * (1.0 + tanh_out)
        
        # Save tensors needed for backward pass
        ctx.save_for_backward(x, tanh_out)
        return y

    @staticmethod
    def backward(ctx, grad_output):
        x, tanh_out = ctx.saved_tensors
        s = torch.sqrt(torch.tensor(2.0 / torch.pi, device=x.device))
        
        # Analytical gradient of GELU
        sech2 = 1.0 - torch.pow(tanh_out, 2)
        d_tanh_arg = s * (1.0 + 3.0 * 0.044715 * torch.pow(x, 2))
        d_gelu = 0.5 * (1.0 + tanh_out) + 0.5 * x * sech2 * d_tanh_arg
        
        return grad_output * d_gelu

# Verify analytical gradients against numerical finite differences
x = torch.randn(10, 10, dtype=torch.float64, requires_grad=True)
test_fn = CustomGELUFunction.apply
assert torch.autograd.gradcheck(test_fn, (x,), eps=1e-6, atol=1e-4)
print("Gradient check PASSED successfully!")`
      }
    ],
    interactiveType: 'autograd',
    quiz: [
      {
        question: 'Why is reverse-mode AD preferred for training deep neural networks over forward-mode AD?',
        options: [
          'Because neural networks have millions of parameters (inputs) mapping to a single scalar loss (output).',
          'Because forward-mode AD does not support GPUs.',
          'Because reverse-mode AD uses zero RAM.',
          'Because forward-mode AD cannot compute non-linear activations.'
        ],
        correctIndex: 0,
        explanation: 'Training a neural network involves optimizing millions/billions of inputs $x \\in \\mathbb{R}^N$ to a single scalar loss $L \\in \\mathbb{R}^1$. Reverse-mode computes all $N$ gradients in a single backward pass, whereas forward-mode would require $N$ separate forward passes!'
      }
    ],
    videoLectures: [
      { title: "Automatic Differentiation Explained: Forward vs Reverse Mode", url: "https://www.youtube.com/watch?v=wG_nF1awSSY", author: "Umar Jamil" }
    ],
    seminalPapers: [
      { title: "Evaluating Derivatives: Principles and Techniques of Algorithmic Differentiation", authors: "Griewank & Walther, SIAM 2008", link: "https://epubs.siam.org/doi/book/10.1137/1.9780898717761" }
    ],
    handsOnLab: 'Write a custom PyTorch autograd Function implementing numerically stable Softmax + Cross-Entropy Loss with fused backward pass. Verify gradient correctness using torch.autograd.gradcheck.'
  },

  {
    id: 4,
    title: 'Module 4: Tensor Fundamentals and Storage',
    phase: 1,
    difficulty: 'Intermediate',
    estimatedHours: 14,
    summary: 'Deconstruct tensor memory layouts: 1D storage buffers, strides, row-major vs column-major order, slicing, views vs copies, and contiguous memory.',
    keyConcepts: [
      'Tensor Storage vs Tensor View Separation',
      'Stride Calculation Formula and Multi-Dimensional Indexing',
      'Row-Major (C-contiguous) vs Column-Major (Fortran-contiguous)',
      'Zero-Copy Operations: transpose, permute, slice, unflatten',
      'Memory Coalescing & The performance cost of non-contiguous tensors'
    ],
    mathFormulas: [
      { label: '1D Storage Memory Offset Indexing', formula: '\\text{Offset}(i_0, i_1, \\dots, i_{k-1}) = \\text{storage\\_offset} + \\sum_{j=0}^{k-1} i_j \\cdot \\text{stride}[j]' },
      { label: 'C-Contiguous Default Stride Formula', formula: '\\text{stride}[j] = \\prod_{l=j+1}^{k-1} \\text{shape}[l], \\quad \\text{stride}[k-1] = 1' }
    ],
    theoryMarkdown: `
Tensor Representation in Memory

A Tensor in PyTorch consists of two distinct data structures:

1. Storage Buffer: A flat 1D array of contiguous raw memory (e.g. \`float32*\`) on CPU or GPU.
2. Tensor Header (Metadata): Contains:
   - \`shape\`: Tuple of dimensions $(d_0, d_1, \\dots, d_{k-1})$
   - \`strides\`: Tuple of memory steps $(s_0, s_1, \\dots, s_{k-1})$ to advance by 1 unit in that dimension.
   - \`storage_offset\`: Integer index into the storage buffer.
   - \`dtype\`: Data type size (e.g. 4 bytes for float32).

When you call \`t.transpose(0, 1)\`, PyTorch never copies data—it merely swaps the strides in the header in $O(1)$ time!
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'tensor_strides_and_storage.py',
        code: `import torch

# Create a 2D tensor of shape [3, 4]
x = torch.arange(12, dtype=torch.float32).reshape(3, 4)
print("x shape:", x.shape)        # [3, 4]
print("x strides:", x.stride())    # (4, 1) -> 4 steps to next row, 1 step to next col
print("x is_contiguous:", x.is_contiguous()) # True

# Transpose x -> [4, 3]
x_t = x.t()
print("\nx_t shape:", x_t.shape)      # [4, 3]
print("x_t strides:", x_t.stride())  # (1, 4) -> swapped strides!
print("x_t is_contiguous:", x_t.is_contiguous()) # False (Non-contiguous!)

# Both tensors share the exact same underlying 1D storage data pointer:
print("\nx storage pointer:", x.untyped_storage().data_ptr())
print("x_t storage pointer:", x_t.untyped_storage().data_ptr())
assert x.untyped_storage().data_ptr() == x_t.untyped_storage().data_ptr()

# Trying to call .view() on non-contiguous tensor fails without .contiguous():
try:
    x_t.view(12)
except RuntimeError as e:
    print("\nExpected RuntimeError:", e)

# Make contiguous (allocates new 1D storage in row-major order):
x_cont = x_t.contiguous()
print("x_cont is_contiguous:", x_cont.is_contiguous())`
      }
    ],
    interactiveType: 'memory',
    quiz: [
      {
        question: 'What happens to underlying memory when calling `tensor.permute(0, 2, 1)` in PyTorch?',
        options: [
          'All elements in GPU memory are reordered physically.',
          'A new tensor header is created with permuted strides; zero memory is copied.',
          'The tensor is converted to a NumPy array.',
          'The GPU runs an out-of-place memory allocation kernel.'
        ],
        correctIndex: 1,
        explanation: 'Permute returns a view with updated stride metadata in $O(1)$ time. Memory elements remain in their original positions in the 1D storage buffer.'
      }
    ],
    videoLectures: [
      { title: "PyTorch Internals: How Tensors, Strides, and Storage Work", url: "https://www.youtube.com/watch?v=6rU_F0r_Z-o", author: "Edward Z. Yang" }
    ],
    seminalPapers: [
      { title: "A Tour of PyTorch Internals", authors: "Edward Z. Yang, Meta AI 2021", link: "http://blog.ezyang.com/2019/05/pytorch-internals/" }
    ],
    handsOnLab: 'Write a C++ or Python class `CustomTensor` from scratch implementing 1D array indexing with arbitrary n-dimensional shape and strides, supporting zero-copy `.transpose()`, `.slice()`, and `.reshape()`.'
  },

  {
    id: 5,
    title: 'Module 5: Core Mathematical Operations',
    phase: 1,
    difficulty: 'Intermediate',
    estimatedHours: 14,
    summary: 'Master Matrix Multiplication algorithms (GEMM), Broadcasting rules, Reductions, and Numerical Precision (FP32, FP16, BF16, FP8).',
    keyConcepts: [
      'NumPy / PyTorch Broadcasting Semantics',
      'General Matrix Multiply (GEMM) & Naive $O(N^3)$ vs Strassen vs Tensor Cores',
      'Numerical Stability: LogSumExp trick, Underflow, Overflow, Catastrophic Cancellation',
      'Floating Point Formats: Sign, Exponent, Mantissa in FP32, FP16, BF16, FP8 (E4M3 vs E5M2)',
      'Tensor Reduction Operations (sum, mean, variance, max) with Welford Algorithm'
    ],
    mathFormulas: [
      { label: 'Numerically Stable LogSumExp Trick', formula: '\\ln \\left( \\sum_{i=1}^n e^{x_i} \\right) = m + \\ln \\left( \\sum_{i=1}^n e^{x_i - m} \\right), \\quad m = \\max_i x_i' },
      { label: 'Numerically Stable Softmax', formula: '\\text{Softmax}(x_i) = \\frac{e^{x_i - \\max(x)}}{\\sum_j e^{x_j - \\max(x)}}' }
    ],
    theoryMarkdown: `
Floating Point Representations in Modern AI

1. FP32 (IEEE 754): 1 sign bit, 8 exponent bits, 23 mantissa bits (Full precision).
2. FP16: 1 sign bit, 5 exponent bits, 10 mantissa bits (Narrow dynamic range, prone to underflow without loss scaling).
3. BF16 (Brain Float 16): 1 sign bit, 8 exponent bits, 7 mantissa bits (Same dynamic range as FP32, eliminates loss scaling in training).
4. FP8 (E4M3 / E5M2): 8-bit formats used in NVIDIA Hopper/Blackwell for 2× Tensor Core throughput.
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'numerical_stability_ops.py',
        code: `import torch

# Unstable Softmax vs Stable Softmax demonstration
def unstable_softmax(x):
    # Will overflow to inf with large values (e.g. x > 88 in float32)
    exp_x = torch.exp(x)
    return exp_x / torch.sum(exp_x, dim=-1, keepdim=True)

def stable_softmax(x):
    # Subtract max(x) along reduction dimension
    x_max = torch.max(x, dim=-1, keepdim=True).values
    exp_x = torch.exp(x - x_max)
    return exp_x / torch.sum(exp_x, dim=-1, keepdim=True)

# Test with logits that cause overflow
logits = torch.tensor([1000.0, 1001.0, 1002.0], dtype=torch.float32)
print("Unstable Softmax:", unstable_softmax(logits)) # [nan, nan, nan]
print("Stable Softmax:  ", stable_softmax(logits))   # [0.0900, 0.2447, 0.6652]`
      }
    ],
    interactiveType: 'playground',
    quiz: [
      {
        question: 'Why has BF16 largely replaced FP16 in modern LLM pre-training pipelines?',
        options: [
          'BF16 preserves the full 8-bit exponent dynamic range of FP32, preventing underflow/overflow without needing dynamic loss scalers.',
          'BF16 has higher precision (more mantissa bits) than FP32.',
          'BF16 uses half the memory of FP16.',
          'BF16 is supported on ancient CPUs.'
        ],
        correctIndex: 0,
        explanation: 'BF16 allocates 8 bits for the exponent (matching FP32) and 7 for mantissa. This ensures gradients and activations never underflow or overflow, making pretraining remarkably stable without GradScaler.'
      }
    ],
    videoLectures: [
      { title: "Floating Point Arithmetic & Numerical Stability in Deep Learning", url: "https://www.youtube.com/watch?v=p4b_o2NfVls", author: "MIT 6.S191" }
    ],
    seminalPapers: [
      { title: "BFLOAT16: Enabling More Efficient Deep Learning", authors: "Kalamkar et al., Intel 2019", link: "https://arxiv.org/abs/1905.12322" }
    ],
    handsOnLab: 'Implement the Welford one-pass algorithm for computing sample variance and standard deviation in a single numerically stable pass. Benchmark against two-pass implementations.'
  },

  {
    id: 6,
    title: 'Module 6: Neural Network Building Blocks',
    phase: 1,
    difficulty: 'Intermediate',
    estimatedHours: 16,
    summary: 'Construct core foundational neural network layers: Linear/Dense, Activations (ReLU, GELU, SiLU/Swish), Normalizations (BatchNorm, LayerNorm, RMSNorm), and Dropout.',
    keyConcepts: [
      'Linear Transformation Layers and Weight Initialization (He, Xavier/Glorot, LeCun)',
      'Activation Functions: Vanishing Gradient Problem, Non-saturating Activations, SwiGLU',
      'Batch Normalization vs Layer Normalization vs Group Normalization',
      'RMSNorm (Root Mean Square Normalization) in modern LLMs (LLaMA/Mistral)',
      'Inverted Dropout and Evaluation Mode Behaviors'
    ],
    mathFormulas: [
      { label: 'RMSNorm Formulation', formula: '\\text{RMSNorm}(x) = \\frac{x}{\\text{RMS}(x)} \\odot g, \\quad \\text{where } \\text{RMS}(x) = \\sqrt{\\frac{1}{d} \\sum_{i=1}^d x_i^2 + \\epsilon}' },
      { label: 'SwiGLU Activation Function', formula: '\\text{SwiGLU}(x, W, V, W_2) = \\left( \\text{Swish}(x W) \\otimes (x V) \\right) W_2' }
    ],
    theoryMarkdown: `
Why RMSNorm Replaced LayerNorm in Modern LLMs

Standard LayerNorm computes both the mean $\\mu$ and variance $\\sigma^2$ across the hidden dimension:
$$y = \\frac{x - \\mu}{\\sqrt{\\sigma^2 + \\epsilon}} \\odot \\gamma + \\beta$$

Zhang & Sennrich (2019) demonstrated that the shift-invariance (centering by mean $\\mu$) provides negligible regularization, while scaling by the Root Mean Square (RMS) provides all the stability benefits with 7% to 15% lower compute and memory overhead.
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'rmsnorm_swiglu.py',
        code: `import torch
import torch.nn as nn
import torch.nn.functional as F

class RMSNorm(nn.Module):
    def __init__(self, dim: int, eps: float = 1e-6):
        super().__init__()
        self.eps = eps
        self.weight = nn.Parameter(torch.ones(dim))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # RMS = sqrt(mean(x^2) + eps)
        rms = torch.rsqrt(x.pow(2).mean(-1, keepdim=True) + self.eps)
        return x * rms * self.weight

class SwiGLUFeedForward(nn.Module):
    def __init__(self, d_model: int, d_ff: int):
        super().__init__()
        self.w_gate = nn.Linear(d_model, d_ff, bias=False)
        self.w_up = nn.Linear(d_model, d_ff, bias=False)
        self.w_down = nn.Linear(d_ff, d_model, bias=False)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # SwiGLU(x) = (SiLU(x * W_gate) * (x * W_up)) * W_down
        return self.w_down(F.silu(self.w_gate(x)) * self.w_up(x))

# Test layers
x = torch.randn(2, 16, 4096)
norm = RMSNorm(4096)
ffn = SwiGLUFeedForward(4096, 14336)

out = ffn(norm(x))
print("Output shape:", out.shape)`
      }
    ],
    interactiveType: 'playground',
    quiz: [
      {
        question: 'What is the main computational advantage of RMSNorm over LayerNorm?',
        options: [
          'RMSNorm does not calculate the mean across the feature dimension, saving reduction passes and memory bandwidth.',
          'RMSNorm uses integer quantization.',
          'RMSNorm requires zero learnable weights.',
          'RMSNorm works only on 1D vectors.'
        ],
        correctIndex: 0,
        explanation: 'RMSNorm skips computing the mean and centering step, which saves reduction operations and reduces GPU memory traffic while maintaining model convergence stability.'
      }
    ],
    videoLectures: [
      { title: "LayerNorm vs RMSNorm Deep Dive and PyTorch Code", url: "https://www.youtube.com/watch?v=2V3mP_1j804", author: "Umar Jamil" }
    ],
    seminalPapers: [
      { title: "Root Mean Square Layer Normalization", authors: "Zhang & Sennrich, NeurIPS 2019", link: "https://arxiv.org/abs/1910.07467" },
      { title: "GLU Variants Improve Transformer", authors: "Noam Shazeer, Google 2020", link: "https://arxiv.org/abs/2002.05202" }
    ],
    handsOnLab: 'Implement RMSNorm and SwiGLU with custom backward passes and compare training convergence speed and GPU memory against standard LayerNorm + ReLU FFN.'
  },

  {
    id: 7,
    title: 'Module 7: Convolutional Operations',
    phase: 1,
    difficulty: 'Intermediate',
    estimatedHours: 14,
    summary: 'Understand Spatial Convolutions, Kernel Filtering, Padding, Stride, Dilation, Transposed Convolutions, and Im2Col + GEMM acceleration.',
    keyConcepts: [
      '2D Spatial Cross-Correlation vs Mathematical Convolution',
      'Receptive Field Calculation and Dilated (Atrous) Convolutions',
      'Im2Col (Image-to-Column) Transformation and GEMM Lowering',
      'Depthwise Separable Convolutions & Pointwise Convolutions',
      'Transposed Convolutions (Deconvolution) & Checkerboard Artifacts'
    ],
    mathFormulas: [
      { label: '2D Convolution Output Dimension Formula', formula: 'O = \\left\\lfloor \\frac{W - K + 2P}{S} \\right\\rfloor + 1' },
      { label: 'Receptive Field Recurrence Formula', formula: 'RF_{l} = RF_{l-1} + (K_l - 1) \\cdot \\prod_{i=1}^{l-1} S_i' }
    ],
    theoryMarkdown: `
How GPUs Actually Compute Convolutions: Im2Col + GEMM

Naive 7-nested loops for convolution are horribly inefficient on parallel hardware. Modern libraries (cuDNN) lower convolutions into General Matrix Multiplication (GEMM):

1. Im2Col: Unfolds overlapping local image patches of size $(C_{in} \\times K_h \\times K_w)$ into columns of a 2D matrix $A$.
2. Weight Matrix: Reshapes kernel weights into a 2D matrix $B$ of shape $(C_{out}, C_{in} \\cdot K_h \\cdot K_w)$.
3. GEMM: Performs a single highly-optimized cuBLAS matrix multiplication: $C = B \\times A$.
4. Col2Im: Reshapes result into $(N, C_{out}, H_{out}, W_{out})$.
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'im2col_gemm_conv2d.py',
        code: `import torch
import torch.nn.functional as F

def custom_conv2d_im2col(x, weight, bias=None, stride=1, padding=0):
    N, C_in, H, W = x.shape
    C_out, _, K_h, K_w = weight.shape
    
    # 1. Apply padding
    if padding > 0:
        x = F.pad(x, (padding, padding, padding, padding))
        
    H_pad, W_pad = x.shape[2], x.shape[3]
    H_out = (H_pad - K_h) // stride + 1
    W_out = (W_pad - K_w) // stride + 1
    
    # 2. Im2Col using torch.nn.functional.unfold
    # Shape: (N, C_in * K_h * K_w, H_out * W_out)
    cols = F.unfold(x, kernel_size=(K_h, K_w), stride=stride)
    
    # 3. GEMM: weight_flat @ cols
    w_flat = weight.view(C_out, -1) # (C_out, C_in * K_h * K_w)
    out = torch.bmm(w_flat.unsqueeze(0).expand(N, -1, -1), cols) # (N, C_out, H_out * W_out)
    
    # 4. Reshape to 4D spatial output
    out = out.view(N, C_out, H_out, W_out)
    if bias is not None:
        out += bias.view(1, -1, 1, 1)
    return out

# Validate against official PyTorch Conv2D
x = torch.randn(4, 3, 32, 32)
weight = torch.randn(16, 3, 3, 3)
bias = torch.randn(16)

custom_out = custom_conv2d_im2col(x, weight, bias, stride=1, padding=1)
torch_out = F.conv2d(x, weight, bias, stride=1, padding=1)
assert torch.allclose(custom_out, torch_out, atol=1e-5)
print("Im2Col Conv2D matched PyTorch F.conv2d exactly!")`
      }
    ],
    interactiveType: 'playground',
    quiz: [
      {
        question: 'Why is the Im2Col transformation used before computing convolutions on GPUs?',
        options: [
          'It reduces the number of operations to O(N).',
          'It converts spatial sliding window operations into a standard GEMM (Matrix Multiplication) where GPUs achieve near 100% peak Tensor Core throughput.',
          'It compresses images by 50%.',
          'It removes the need for weight initialization.'
        ],
        correctIndex: 1,
        explanation: 'GPUs are optimized for dense matrix multiplication (GEMM). Im2Col turns spatial filtering into a single cuBLAS GEMM call, achieving maximum hardware arithmetic intensity.'
      }
    ],
    videoLectures: [
      { title: "Convolutional Neural Networks & Im2Col GEMM Explanation", url: "https://www.youtube.com/watch?v=IA3WxTTPXqQ", author: "Stanford CS231n" }
    ],
    seminalPapers: [
      { title: "cuDNN: Efficient Primitives for Deep Learning", authors: "Chetlur et al., NVIDIA 2014", link: "https://arxiv.org/abs/1410.0759" }
    ],
    handsOnLab: 'Write an Im2Col and Col2Im algorithm from scratch in C++ or Python without using torch.nn.functional.unfold, and measure speedup against nested loops.'
  },

  {
    id: 8,
    title: 'Module 8: Performance Optimization',
    phase: 1,
    difficulty: 'Intermediate',
    estimatedHours: 16,
    summary: 'Master AI profiling and performance optimization: Memory bandwidth vs Compute bound kernels, Roofline Model, FLOPs analysis, cProfile, and PyTorch Profiler.',
    keyConcepts: [
      'Arithmetic Intensity (FLOPs / Byte Transferred)',
      'Roofline Model: Memory-Bound vs Compute-Bound Regimes',
      'PyTorch Profiler (`torch.profiler.profile`), Chrome Tracing & TensorBoard',
      'CUDA Events for High-Precision GPU Micro-Benchmarking',
      'Operator Fusion, Kernel Launch Overhead & CUDA Graphs'
    ],
    mathFormulas: [
      { label: 'Arithmetic Intensity Formula', formula: 'I = \\frac{\\text{Total Floating Point Operations (FLOPs)}}{\\text{Total DRAM Bytes Read and Written (Bytes)}}' },
      { label: 'Attainable Performance (Roofline Model)', formula: 'P = \\min \\left( P_{\\text{peak}}, I \\times B_{\\text{memory}} \\right)' }
    ],
    theoryMarkdown: `
The Roofline Model and Arithmetic Intensity

Every GPU kernel is bounded by either:
1. Memory Bandwidth Bound: $I < \\frac{P_{peak}}{B_{mem}}$. The GPU execution cores are starving, waiting for memory from HBM. (Examples: Softmax, LayerNorm, Elementwise Add, Autoregressive Decode).
2. Compute Bound: $I > \\frac{P_{peak}}{B_{mem}}$. The GPU Tensor Cores are running at maximum capacity. (Examples: Large batch GEMM, Conv2D, Prefill Self-Attention).
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'pytorch_profiler_and_cuda_events.py',
        code: `import torch
import torch.nn as nn

# 1. High-precision GPU benchmarking using CUDA Events
def benchmark_cuda_module(model, x, iters=100):
    # Warmup runs (essential for GPU clock stabilization and JIT compile)
    for _ in range(10):
        _ = model(x)
    torch.cuda.synchronize()

    start_event = torch.cuda.Event(enable_timing=True)
    end_event = torch.cuda.Event(enable_timing=True)

    start_event.record()
    for _ in range(iters):
        _ = model(x)
    end_event.record()

    torch.cuda.synchronize()
    elapsed_ms = start_event.elapsed_time(end_event) / iters
    print(f"Average GPU latency: {elapsed_ms:.4f} ms")

# 2. Detailed PyTorch Profiler with GPU kernel breakdown
model = nn.Sequential(
    nn.Linear(2048, 8192),
    nn.GELU(),
    nn.Linear(8192, 2048)
).cuda()
x = torch.randn(64, 2048, device="cuda")

with torch.profiler.profile(
    activities=[
        torch.profiler.ProfilerActivity.CPU,
        torch.profiler.ProfilerActivity.CUDA,
    ],
    record_shapes=True,
    profile_memory=True,
    with_stack=True
) as prof:
    out = model(x)
    torch.cuda.synchronize()

print(prof.key_averages().table(sort_by="cuda_time_total", row_limit=10))`
      }
    ],
    interactiveType: 'playground',
    quiz: [
      {
        question: 'If a kernel has an Arithmetic Intensity of 2 FLOPs/Byte on an NVIDIA H100 GPU (Peak Compute: 2000 TFLOPS, Memory Bandwidth: 3.35 TB/s), what bounds its performance?',
        options: [
          'It is strictly Memory-Bound (Maximum achievable performance is only 6.7 TFLOPS, < 1% of peak compute).',
          'It is Compute-Bound.',
          'It is bounded by PCIe bus transfer.',
          'It is bounded by network latency.'
        ],
        correctIndex: 0,
        explanation: 'At 2 FLOPs/Byte, attainable performance is $2 \\times 3.35\\text{ TB/s} = 6.7\\text{ TFLOPS}$, which is far below the H100 peak of 2000 TFLOPS. The kernel is severely memory-bandwidth bound.'
      }
    ],
    videoLectures: [
      { title: "PyTorch Profiling & Performance Tuning Guide", url: "https://www.youtube.com/watch?v=L_3Xb9jF30U", author: "PyTorch Foundation" }
    ],
    seminalPapers: [
      { title: "Roofline: An Insightful Visual Performance Model for Multicore Architectures", authors: "Williams et al., CACM 2009", link: "https://dl.acm.org/doi/10.1145/1498765.1498785" }
    ],
    handsOnLab: 'Profile a transformer layer using PyTorch Profiler. Identify the top 3 memory-bound kernel bottlenecks and fuse them using torch.compile or custom Triton kernels.'
  },

  // ==========================================
  // PHASE 2: HIGH-PERFORMANCE GPU COMPUTING (CUDA & TRITON)
  // ==========================================
  {
    id: 9,
    title: 'Module 9: CUDA Programming Fundamentals',
    phase: 2,
    difficulty: 'Advanced',
    estimatedHours: 20,
    summary: 'Write your first high-performance GPU kernels in C++/CUDA: Streaming Multiprocessors, Grid/Block/Thread hierarchies, global memory, and thread indexing.',
    keyConcepts: [
      'NVIDIA GPU Hardware Architecture: SMs, Warps (32 threads), SIMT Execution Model',
      'Thread Indexing Formula: gridDim, blockDim, blockIdx, threadIdx',
      'Writing and Launching `__global__` and `__device__` CUDA Kernels',
      'CUDA Memory Management: `cudaMalloc`, `cudaMemcpy`, `cudaFree`',
      'Vector Addition, Vector Scaling, and Simple Matrix Multiplication in CUDA C++'
    ],
    mathFormulas: [
      { label: 'Global 1D Thread Index Formula', formula: 'i = \\text{blockIdx.x} \\times \\text{blockDim.x} + \\text{threadIdx.x}' },
      { label: 'Global 2D Thread Index Formula', formula: '\\text{row} = \\text{blockIdx.y} \\cdot \\text{blockDim.y} + \\text{threadIdx.y}, \\quad \\text{col} = \\text{blockIdx.x} \\cdot \\text{blockDim.x} + \\text{threadIdx.x}' }
    ],
    theoryMarkdown: `
NVIDIA GPU Architecture & SIMT Execution

- Streaming Multiprocessors (SMs): The core compute engines of modern GPUs (e.g. NVIDIA H100 contains 132 SMs).
- Warps: Threads are scheduled and executed in atomic bundles of 32 threads called a Warp. All 32 threads execute the same instruction simultaneously in lockstep.
- Grids & Blocks: Developers organize threads into 1D/2D/3D Blocks, and Blocks into a Grid. Each block is assigned to a single SM.
    `,
    codeSnippets: [
      {
        language: 'cpp',
        filename: 'vector_add_kernel.cu',
        code: `#include <cuda_runtime.h>
#include <iostream>

// CUDA Kernel definition executed on GPU
__global__ void vectorAdd(const float* A, const float* B, float* C, int N) {
    // 1D global thread index
    int i = blockDim.x * blockIdx.x + threadIdx.x;
    
    // Boundary check
    if (i < N) {
        C[i] = A[i] + B[i];
    }
}

int main() {
    int N = 1 << 20; // 1M elements
    size_t bytes = N * sizeof(float);

    // Host memory allocation
    float *h_A = (float*)malloc(bytes);
    float *h_B = (float*)malloc(bytes);
    float *h_C = (float*)malloc(bytes);

    for (int i = 0; i < N; i++) {
        h_A[i] = 1.0f;
        h_B[i] = 2.0f;
    }

    // Device (GPU) memory allocation
    float *d_A, *d_B, *d_C;
    cudaMalloc(&d_A, bytes);
    cudaMalloc(&d_B, bytes);
    cudaMalloc(&d_C, bytes);

    cudaMemcpy(d_A, h_A, bytes, cudaMemcpyHostToDevice);
    cudaMemcpy(d_B, h_B, bytes, cudaMemcpyHostToDevice);

    // Launch configuration: 256 threads per block
    int threadsPerBlock = 256;
    int blocksPerGrid = (N + threadsPerBlock - 1) / threadsPerBlock;

    vectorAdd<<<blocksPerGrid, threadsPerBlock>>>(d_A, d_B, d_C, N);
    cudaDeviceSynchronize();

    cudaMemcpy(h_C, d_C, bytes, cudaMemcpyDeviceToHost);
    std::cout << "Vector addition result C[0]: " << h_C[0] << " (Expected 3.0)" << std::endl;

    cudaFree(d_A); cudaFree(d_B); cudaFree(d_C);
    free(h_A); free(h_B); free(h_C);
    return 0;
}`
      }
    ],
    interactiveType: 'cuda',
    quiz: [
      {
        question: 'What is the size of a CUDA Warp across all modern NVIDIA GPU architectures?',
        options: [
          '32 Threads',
          '64 Threads',
          '16 Threads',
          '128 Threads'
        ],
        correctIndex: 0,
        explanation: 'A Warp is strictly 32 threads on NVIDIA architectures. The Warp Scheduler executes instructions across these 32 threads in SIMT lockstep.'
      }
    ],
    videoLectures: [
      { title: "CUDA Crash Course: Complete Beginner to Kernel Developer", url: "https://www.youtube.com/watch?v=2NgT_GkZq5s", author: "CoffeeBeforeCodes" }
    ],
    seminalPapers: [
      { title: "NVIDIA CUDA C++ Programming Guide", authors: "NVIDIA Documentation 2024", link: "https://docs.nvidia.com/cuda/cuda-c-programming-guide/" }
    ],
    handsOnLab: 'Write a CUDA C++ kernel that computes a 2D matrix transpose in global memory. Verify correctness against CPU and benchmark bandwidth in GB/s.'
  },

  {
    id: 10,
    title: 'Module 10: Advanced CUDA Techniques',
    phase: 2,
    difficulty: 'Hardcore HPC',
    estimatedHours: 24,
    summary: 'Master low-level GPU optimizations: Shared Memory Tiling, Bank Conflicts, Warp Shuffle Primitives (`__shfl_sync`), Memory Coalescing, and Asynchronous Streams.',
    keyConcepts: [
      'Shared Memory (`__shared__`) Architecture & On-Chip L1 Caching',
      '32-Bank Architecture & Eliminating Bank Conflicts with Padding',
      'Warp Shuffle Primitives (`__shfl_down_sync`, `__shfl_xor_sync`) for Fast Reductions',
      'Global Memory Coalesced Access (128-byte transactions)',
      'CUDA Streams, `cudaMemcpyAsync`, and Kernel Concurrency'
    ],
    mathFormulas: [
      { label: 'Bank Index Formula (32-Bank SMEM)', formula: '\\text{Bank Index} = \\left( \\frac{\\text{Address}}{4\\text{ Bytes}} \\right) \\pmod{32}' },
      { label: 'Coalesced Segment Mapping', formula: '\\text{Transaction Size} = 32\\text{ or }128\\text{ Bytes (aligned to }32\\text{ or }128\\text{B boundaries)}' }
    ],
    theoryMarkdown: `
Shared Memory Tiling & Warp Shuffle Reductions

1. Shared Memory Tiling: Loading sub-matrices (tiles) from high-latency Global DRAM into fast on-chip SRAM allows every element to be reused $B$ times, boosting arithmetic intensity from $O(1)$ to $O(B)$.
2. Warp Shuffle Primitives: Allows threads within the same warp to exchange register variables directly through high-speed warp crossbars without touching shared memory or needing \`__syncthreads()\`.
    `,
    codeSnippets: [
      {
        language: 'cpp',
        filename: 'warp_shuffle_reduction.cu',
        code: `#include <cuda_runtime.h>
#include <iostream>

// Ultra-fast warp-level reduction using hardware __shfl_down_sync
__inline__ __device__ float warpReduceSum(float val) {
    #pragma unroll
    for (int offset = 16; offset > 0; offset /= 2) {
        val += __shfl_down_sync(0xffffffff, val, offset);
    }
    return val; // Thread 0 in warp contains sum of all 32 threads
}

// Block-wide parallel reduction
__global__ void blockReduceKernel(const float* input, float* output, int N) {
    __shared__ float shared[32]; // 1 element per warp (up to 1024 threads = 32 warps)
    int tid = threadIdx.x;
    int i = blockIdx.x * blockDim.x + threadIdx.x;

    float sum = (i < N) ? input[i] : 0.0f;
    sum = warpReduceSum(sum);

    int lane = tid % 32;
    int wid = tid / 32;

    if (lane == 0) {
        shared[wid] = sum;
    }
    __syncthreads();

    // Final reduction by Warp 0
    sum = (tid < blockDim.x / 32) ? shared[lane] : 0.0f;
    if (wid == 0) {
        sum = warpReduceSum(sum);
        if (tid == 0) {
            atomicAdd(output, sum);
        }
    }
}`
      }
    ],
    interactiveType: 'cuda',
    quiz: [
      {
        question: 'Why are warp shuffle instructions (`__shfl_down_sync`) faster than shared memory for intra-warp communication?',
        options: [
          'They bypass shared memory entirely, transferring register data across internal SM datapaths with 1-cycle latency and zero bank conflicts.',
          'They compress float values into int8.',
          'They automatically clear the L2 cache.',
          'They run on the CPU host.'
        ],
        correctIndex: 0,
        explanation: 'Warp shuffles exchange data directly register-to-register via the SM warp crossbar, requiring zero shared memory allocation and zero `__syncthreads()` synchronization barriers.'
      }
    ],
    videoLectures: [
      { title: "CUDA Parallel Reduction: From Naive to Warp Shuffles (Mark Harris)", url: "https://www.youtube.com/watch?v=BP6nB9Cg67A", author: "NVIDIA Developer" }
    ],
    seminalPapers: [
      { title: "Optimizing Parallel Reduction in CUDA", authors: "Mark Harris, NVIDIA 2007", link: "https://developer.download.nvidia.com/assets/cuda/files/reduction.pdf" }
    ],
    handsOnLab: 'Implement a Tiled Matrix Multiplication (GEMM) in CUDA C++ using `__shared__` memory tiles with boundary padding to prevent bank conflicts. Benchmark against cuBLAS.'
  },

  {
    id: 11,
    title: 'Module 11: Triton Programming',
    phase: 2,
    difficulty: 'Advanced',
    estimatedHours: 20,
    summary: 'Master OpenAI Triton: Block-level programming paradigm, automatic memory coalescing, `tl.load`, `tl.store`, `tl.dot`, and custom GPU kernels in Python.',
    keyConcepts: [
      'The Triton Programming Model: Block-level vs Thread-level Abstraction',
      'Pointer Arithmetic & Multi-dimensional Tile Pointers (`tl.arange`, `tl.make_block_ptr`)',
      'Boundary Masking and Guarding Out-of-Bounds Memory',
      'Hardware Tensor Core Acceleration with `tl.dot`',
      'Writing Custom Softmax, LayerNorm, and Fused MatMul Kernels in Pure Python'
    ],
    mathFormulas: [
      { label: 'Triton Block Row & Col Offsets', formula: '\\text{offs\\_m} = \\text{pid\\_m} \\times \\text{BLOCK\\_M} + \\text{tl.arange}(0, \\text{BLOCK\\_M})' },
      { label: 'Triton Boundary Mask', formula: '\\text{mask} = (\\text{offs\\_m}[:, \\text{None}] < M) \\,\\&\\, (\\text{offs\\_n}[\\text{None}, :] < N)' }
    ],
    theoryMarkdown: `
Why OpenAI Triton Changed GPU Programming

Traditional CUDA requires developers to manually manage thread synchronization (\`__syncthreads()\`), shared memory allocation, bank conflicts, and memory coalescing.

Triton abstracts away the individual thread:
- Programs operate on 2D blocks of tensors (e.g. $64 \\times 64$ tiles).
- The Triton C-LLVM compiler automatically allocates shared memory, pipelines loads to hide latency, optimizes bank conflicts, and generates vectorized PTX machine code that matches expert hand-written CUDA!
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'triton_fused_softmax.py',
        code: `import torch
import triton
import triton.language as tl

@triton.jit
def softmax_kernel(output_ptr, input_ptr, input_row_stride, output_row_stride, n_cols, BLOCK_SIZE: tl.constexpr):
    # Each program row processes 1 row of the input matrix
    row_idx = tl.program_id(0)
    
    # Pointers for this row
    row_start_ptr = input_ptr + row_idx * input_row_stride
    col_offsets = tl.arange(0, BLOCK_SIZE)
    input_ptrs = row_start_ptr + col_offsets
    
    # Boundary mask
    mask = col_offsets < n_cols
    
    # 1. Load row to SRAM with mask
    row = tl.load(input_ptrs, mask=mask, other=-float('inf'))
    
    # 2. Numerically stable max & subtract
    row_max = tl.max(row, axis=0)
    row_minus_max = row - row_max
    
    # 3. Exponentiate and sum
    numerator = tl.exp(row_minus_max)
    denominator = tl.sum(numerator, axis=0)
    
    # 4. Softmax output
    softmax_output = numerator / denominator
    
    # 5. Store back to global memory
    output_row_start_ptr = output_ptr + row_idx * output_row_stride
    output_ptrs = output_row_start_ptr + col_offsets
    tl.store(output_ptrs, softmax_output, mask=mask)

def triton_softmax(x: torch.Tensor):
    n_rows, n_cols = x.shape
    BLOCK_SIZE = triton.next_power_of_2(n_cols)
    out = torch.empty_like(x)
    
    softmax_kernel[(n_rows,)](
        out, x,
        x.stride(0), out.stride(0),
        n_cols,
        BLOCK_SIZE=BLOCK_SIZE,
        num_warps=4
    )
    return out

# Verify correctness and speed
x = torch.randn(4096, 2048, device="cuda", dtype=torch.float32)
torch_out = torch.softmax(x, dim=-1)
triton_out = triton_softmax(x)
assert torch.allclose(triton_out, torch_out, atol=1e-5)
print("Triton Softmax Kernel executed successfully and verified!")`
      }
    ],
    interactiveType: 'triton',
    quiz: [
      {
        question: 'In Triton, what does the `tl.constexpr` decorator argument mean?',
        options: [
          'It denotes a compile-time constant that allows the Triton compiler to unroll loops and allocate exact shared memory buffers.',
          'It converts float32 to float64.',
          'It disables GPU execution.',
          'It makes the function synchronous.'
        ],
        correctIndex: 0,
        explanation: '`tl.constexpr` specifies constants known at compile time (like `BLOCK_SIZE`), allowing the Triton compiler to perform aggressive loop unrolling, register allocation, and compile specialized PTX for each block size.'
      }
    ],
    videoLectures: [
      { title: "OpenAI Triton: Writing Custom GPU Kernels in Python", url: "https://www.youtube.com/watch?v=L_3Xb9jF30U", author: "Philippe Tillet (Creator of Triton)" }
    ],
    seminalPapers: [
      { title: "Triton: An Intermediate Language and Compiler for Tiled Neural Network Computations", authors: "Tillet et al., MAPL 2019", link: "https://www.eecs.harvard.edu/~htk/publication/2019-mapl-tillet-kung-cox.pdf" }
    ],
    handsOnLab: 'Write a fused Linear + GELU + LayerNorm kernel in OpenAI Triton and benchmark memory bandwidth and latency against native PyTorch implementation.'
  },

  {
    id: 12,
    title: 'Module 12: GPU-Accelerated Framework Integration',
    phase: 2,
    difficulty: 'Advanced',
    estimatedHours: 16,
    summary: 'Bridge C++/CUDA and Triton extensions into PyTorch using PyBind11, `torch.utils.cpp_extension`, custom C++ ATen operators, and torch.compile backends.',
    keyConcepts: [
      'PyTorch C++ Extension API (`torch.utils.cpp_extension`)',
      'PyBind11 Bindings for C++ Tensor Objects',
      'Writing Custom Forward & Backward C++/CUDA Extensions for PyTorch',
      'Registering Custom Operators into the PyTorch Dispatcher (`TORCH_LIBRARY`)',
      'Interfacing Triton custom kernels with PyTorch autograd engine'
    ],
    mathFormulas: [
      { label: 'PyTorch Dispatcher Key Resolution', formula: '\\text{DispatchKey} \\in \\{\\text{CPU}, \\text{CUDA}, \\text{AutogradCUDA}, \\text{QuantizedCUDA}\\}' }
    ],
    theoryMarkdown: `
The PyTorch Dispatcher & C++ Custom Operator Registration

PyTorch uses a centralized dynamic dispatcher table. When registering a custom C++/CUDA kernel:
1. Define C++ header and CUDA source (\`.cu\`).
2. Use \`TORCH_LIBRARY(my_ops, m)\` to declare the schema.
3. Use \`TORCH_LIBRARY_IMPL(my_ops, CUDA, m)\` to register the CUDA implementation.
4. Use \`TORCH_LIBRARY_IMPL(my_ops, AutogradCUDA, m)\` to register the backward differentiation hook.
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'load_inline_cuda_extension.py',
        code: `import torch
from torch.utils.cpp_extension import load_inline

# Define C++ / CUDA source code as strings for JIT compilation
cuda_source = """
#include <torch/extension.h>
#include <cuda_runtime.h>

__global__ void square_kernel(const float* in, float* out, int size) {
    int idx = blockDim.x * blockIdx.x + threadIdx.x;
    if (idx < size) {
        out[idx] = in[idx] * in[idx];
    }
}

torch::Tensor square_cuda(torch::Tensor input) {
    auto output = torch::empty_like(input);
    int size = input.numel();
    int threads = 256;
    int blocks = (size + threads - 1) / threads;

    square_kernel<<<blocks, threads>>>(
        input.data_ptr<float>(),
        output.data_ptr<float>(),
        size
    );
    return output;
}
"""

cpp_source = "torch::Tensor square_cuda(torch::Tensor input);"

# JIT-compile the CUDA extension directly into Python
custom_module = load_inline(
    name="custom_square_ext",
    cpp_sources=cpp_source,
    cuda_sources=cuda_source,
    functions=["square_cuda"],
    verbose=True
)

# Call compiled CUDA operator
x = torch.tensor([1.0, 2.0, 3.0, 4.0], device="cuda")
out = custom_module.square_cuda(x)
print("Custom CUDA output:", out) # [1.0, 4.0, 9.0, 16.0]`
      }
    ],
    interactiveType: 'playground',
    quiz: [
      {
        question: 'What is the function of `load_inline` in `torch.utils.cpp_extension`?',
        options: [
          'It compiles and loads C++/CUDA source strings on-the-fly using ninja/nvcc and binds them to Python via PyBind11.',
          'It converts CUDA code into JavaScript.',
          'It runs C++ code on the CPU only.',
          'It disables torch autograd.'
        ],
        correctIndex: 0,
        explanation: '`load_inline` invokes the local C++ compiler and NVIDIA NVCC compiler in the background to compile C++/CUDA strings into a shared library, returning an importable Python module.'
      }
    ],
    videoLectures: [
      { title: "Building Custom PyTorch C++ and CUDA Extensions", url: "https://www.youtube.com/watch?v=F_f_8Gg-mU4", author: "PyTorch Tutorial Series" }
    ],
    seminalPapers: [
      { title: "PyTorch Custom C++ and CUDA Operators Documentation", authors: "PyTorch Foundation 2024", link: "https://pytorch.org/tutorials/advanced/cpp_extension.html" }
    ],
    handsOnLab: 'Write and build a complete standalone C++/CUDA extension package using `setup.py` with `CUDAExtension` that implements a custom fused elementwise activation with backward pass.'
  },

  // ==========================================
  // PHASE 3: LARGE LANGUAGE MODEL FOUNDATIONS & TRANSFORMERS
  // ==========================================
  {
    id: 13,
    title: 'Module 13: Language Model Foundations',
    phase: 3,
    difficulty: 'Intermediate',
    estimatedHours: 16,
    summary: 'Master the principles of autoregressive language modeling: Tokenization (BPE, WordPiece, SentencePiece), Cross-Entropy Loss, Perplexity, and Sampling strategies.',
    keyConcepts: [
      'Autoregressive Next-Token Prediction & Probability Decomposition',
      'Byte-Pair Encoding (BPE) Algorithm from Scratch (tiktoken / SentencePiece)',
      'Cross-Entropy Loss & Perplexity (PPL) Mathematical Derivations',
      'Generation Sampling: Temperature, Top-K, Top-P (Nucleus), Min-P, Repetition Penalty',
      'Vocabulary Sizing and Special Tokens (BOS, EOS, PAD, Tool Calls)'
    ],
    mathFormulas: [
      { label: 'Autoregressive Probability Factorization', formula: 'P(w_1, w_2, \\dots, w_T) = \\prod_{t=1}^T P(w_t \\mid w_1, \\dots, w_{t-1})' },
      { label: 'Perplexity Formula', formula: '\\text{PPL}(\\mathcal{D}) = \\exp \\left( -\\frac{1}{N} \\sum_{i=1}^N \\ln P(w_i \\mid w_{<i}) \\right)' }
    ],
    theoryMarkdown: `
The Byte-Pair Encoding (BPE) Tokenization Algorithm

Modern tokenizers (like OpenAI \`tiktoken\` or LLaMA \`SentencePiece\`) operate at the byte level:
1. Initialize vocabulary with 256 raw UTF-8 byte tokens.
2. Count frequencies of all adjacent token pairs in the corpus.
3. Merge the single most frequent pair into a new token.
4. Repeat for $V$ merge steps until reaching desired vocabulary size (e.g. 32,000 for LLaMA, 100,000 for GPT-4).
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'bpe_tokenizer_from_scratch.py',
        code: `def get_stats(ids):
    counts = {}
    for pair in zip(ids, ids[1:]):
        counts[pair] = counts.get(pair, 0) + 1
    return counts

def merge(ids, pair, idx):
    newids = []
    i = 0
    while i < len(ids):
        if i < len(ids) - 1 and ids[i] == pair[0] and ids[i+1] == pair[1]:
            newids.append(idx)
            i += 2
        else:
            newids.append(ids[i])
            i += 1
    return newids

# Example BPE training
text = "low lower lowest newer widest"
tokens = list(text.encode("utf-8")) # UTF-8 raw bytes

num_merges = 10
vocab = {idx: bytes([idx]) for idx in range(256)}

for i in range(num_merges):
    stats = get_stats(tokens)
    if not stats:
        break
    best_pair = max(stats, key=stats.get)
    new_token_id = 256 + i
    tokens = merge(tokens, best_pair, new_token_id)
    vocab[new_token_id] = vocab[best_pair[0]] + vocab[best_pair[1]]
    print(f"Merge {i+1}: {best_pair} -> {new_token_id} ({vocab[new_token_id]})")`
      }
    ],
    interactiveType: 'playground',
    quiz: [
      {
        question: 'If a language model has a cross-entropy loss of 2.0 nats per token, what is its Perplexity (PPL)?',
        options: [
          'exp(2.0) ≈ 7.39',
          '2.0^2 = 4.0',
          'log(2.0) ≈ 0.69',
          '1 / 2.0 = 0.5'
        ],
        correctIndex: 0,
        explanation: 'Perplexity is defined as $\\text{PPL} = e^{\\text{Loss}} = e^{2.0} \\approx 7.389$. Intuitively, it means the model is as confused as if it had to choose uniformly among ~7.39 vocabulary tokens.'
      }
    ],
    videoLectures: [
      { title: "Let's build the GPT Tokenizer from Scratch (BPE)", url: "https://www.youtube.com/watch?v=zduSFxRajkE", author: "Andrej Karpathy" }
    ],
    seminalPapers: [
      { title: "Neural Machine Translation of Rare Words with Subword Units (BPE)", authors: "Sennrich et al., ACL 2016", link: "https://arxiv.org/abs/1508.07909" }
    ],
    handsOnLab: 'Train a Byte-Level BPE Tokenizer from scratch in Python on a text corpus and implement temperature-scaled top-p (nucleus) sampling for generation.'
  },

  {
    id: 14,
    title: 'Module 14: Attention Mechanisms',
    phase: 3,
    difficulty: 'Advanced',
    estimatedHours: 20,
    summary: 'Master Scaled Dot-Product Attention, Multi-Head Attention (MHA), Multi-Query Attention (MQA), Grouped-Query Attention (GQA), and FlashAttention algorithms.',
    keyConcepts: [
      'Scaled Dot-Product Attention: Query, Key, Value Projections',
      'Causal Attention Masking (Lower Triangular Matrix)',
      'Multi-Head Attention (MHA) vs Multi-Query Attention (MQA) vs Grouped-Query Attention (GQA)',
      'KV Cache Memory Footprint Reduction with GQA (LLaMA-3 / Mistral)',
      'FlashAttention-1, 2, and 3: IO-Awareness, SRAM Tiling & Online Softmax'
    ],
    mathFormulas: [
      { label: 'Scaled Dot-Product Attention', formula: '\\text{Attention}(Q, K, V) = \\text{softmax}\\left( \\frac{Q K^T}{\\sqrt{d_k}} + M \\right) V' },
      { label: 'Grouped-Query Attention (GQA) Head Ratio', formula: '\\text{KV Heads} = \\frac{\\text{Query Heads}}{G}, \\quad \\text{where } G \\text{ is number of Query heads per KV group}' }
    ],
    theoryMarkdown: `
Evolution: MHA $\\to$ MQA $\\to$ GQA

1. Multi-Head Attention (MHA): $H$ query heads, $H$ key heads, $H$ value heads. Heavy KV cache memory footprint.
2. Multi-Query Attention (MQA, Shazeer 2019): $H$ query heads share a single key and value head. Reduces KV cache size by $H\\times$, but can degrade model quality.
3. Grouped-Query Attention (GQA, Ainslie et al. 2023): Groups $H$ query heads into $G$ groups (e.g. 8 KV heads for 32 Query heads). Delivers near-MHA accuracy with MQA-level inference throughput!
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'grouped_query_attention_gqa.py',
        code: `import torch
import torch.nn as nn
import math

class GroupedQueryAttention(nn.Module):
    def __init__(self, d_model=4096, n_heads=32, n_kv_heads=8):
        super().__init__()
        self.d_model = d_model
        self.n_heads = n_heads
        self.n_kv_heads = n_kv_heads
        self.head_dim = d_model // n_heads
        self.num_queries_per_kv = n_heads // n_kv_heads

        self.q_proj = nn.Linear(d_model, n_heads * self.head_dim, bias=False)
        self.k_proj = nn.Linear(d_model, n_kv_heads * self.head_dim, bias=False)
        self.v_proj = nn.Linear(d_model, n_kv_heads * self.head_dim, bias=False)
        self.out_proj = nn.Linear(d_model, d_model, bias=False)

    def forward(self, x, mask=None):
        B, S, _ = x.shape
        q = self.q_proj(x).view(B, S, self.n_heads, self.head_dim).transpose(1, 2)
        k = self.k_proj(x).view(B, S, self.n_kv_heads, self.head_dim).transpose(1, 2)
        v = self.v_proj(x).view(B, S, self.n_kv_heads, self.head_dim).transpose(1, 2)

        # Repeat KV heads to match query heads (GQA broadcast)
        k = k.repeat_interleave(self.num_queries_per_kv, dim=1)
        v = v.repeat_interleave(self.num_queries_per_kv, dim=1)

        # Scaled dot-product attention
        scores = torch.matmul(q, k.transpose(-2, -1)) / math.sqrt(self.head_dim)
        if mask is not None:
            scores = scores.masked_fill(mask == 0, float('-inf'))
        attn_weights = torch.softmax(scores, dim=-1)
        output = torch.matmul(attn_weights, v)

        output = output.transpose(1, 2).contiguous().view(B, S, self.d_model)
        return self.out_proj(output)

# Test GQA
x = torch.randn(2, 512, 4096)
gqa = GroupedQueryAttention()
out = gqa(x)
print("GQA output shape:", out.shape)`
      }
    ],
    interactiveType: 'flash_attention',
    quiz: [
      {
        question: 'Why does FlashAttention avoid writing the full $N \\times N$ attention matrix to GPU HBM?',
        options: [
          'It tiles the query, key, and value matrices in high-speed SRAM and computes the exact softmax incrementally using the Online Softmax technique.',
          'It uses an approximation that drops 50% of the tokens.',
          'It converts attention into a convolution.',
          'It runs on the CPU.'
        ],
        correctIndex: 0,
        explanation: 'FlashAttention uses block-level SRAM tiling and the online softmax rescaling trick to compute exact softmax without ever writing the $O(N^2)$ attention matrix to slow HBM.'
      }
    ],
    videoLectures: [
      { title: "Attention Is All You Need & FlashAttention Explained", url: "https://www.youtube.com/watch?v=gJ9kaJsEcu8", author: "Umar Jamil" }
    ],
    seminalPapers: [
      { title: "Attention Is All You Need", authors: "Vaswani et al., NeurIPS 2017", link: "https://arxiv.org/abs/1706.03762" },
      { title: "FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness", authors: "Dao et al., NeurIPS 2022", link: "https://arxiv.org/abs/2205.14135" },
      { title: "GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints", authors: "Ainslie et al., EMNLP 2023", link: "https://arxiv.org/abs/2305.13245" }
    ],
    handsOnLab: 'Implement a full Grouped-Query Attention (GQA) layer with KV cache support for autoregressive decoding in PyTorch.'
  },

  {
    id: 15,
    title: 'Module 15: Transformer Architecture',
    phase: 3,
    difficulty: 'Advanced',
    estimatedHours: 22,
    summary: 'Build a production-grade Decoder-Only Transformer (LLaMA-3 style) from scratch: RoPE Positional Embeddings, SwiGLU, Pre-RMSNorm, and KV Caching.',
    keyConcepts: [
      'Decoder-Only vs Encoder-Decoder Architectures',
      'Rotary Position Embedding (RoPE) Math, Complex Rotations & Long-Context Extrapolation (YaRN)',
      'Pre-Normalization vs Post-Normalization Stability',
      'Full Autoregressive Generation with KV-Cache',
      'Tied vs Untied Input-Output Embedding Weights'
    ],
    mathFormulas: [
      { label: 'RoPE 2D Rotation Matrix', formula: 'R_{\\Theta, m}^{2d} = \\begin{pmatrix} \\cos m\\theta & -\\sin m\\theta \\\\ \\sin m\\theta & \\cos m\\theta \\end{pmatrix}, \\quad \\theta_i = 10000^{-2(i-1)/d}' },
      { label: 'RoPE Dot-Product Shift Invariance', formula: '\\langle R_{\\Theta, m} q, R_{\\Theta, n} k \\rangle = g(q, k, m - n)' }
    ],
    theoryMarkdown: `
The Power of Rotary Position Embeddings (RoPE)

Unlike absolute positional embeddings (which add vectors $x + p$), RoPE multiplies the query and key vectors by a rotation matrix that rotates vectors in 2D coordinate pairs.

The dot product between rotated Query at position $m$ and Key at position $n$ depends purely on the relative distance $(m - n)$, allowing models to generalize to longer sequence lengths naturally.
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'llama3_transformer_block.py',
        code: `import torch
import torch.nn as nn

def precompute_rope_freqs_cis(dim: int, end: int, theta: float = 500000.0):
    freqs = 1.0 / (theta  (torch.arange(0, dim, 2)[: (dim // 2)].float() / dim))
    t = torch.arange(end, device=freqs.device)
    freqs = torch.outer(t, freqs).float()
    return torch.polar(torch.ones_like(freqs), freqs) # Complex exponentials

def apply_rotary_emb(xq: torch.Tensor, xk: torch.Tensor, freqs_cis: torch.Tensor):
    xq_ = torch.view_as_complex(xq.float().reshape(*xq.shape[:-1], -1, 2))
    xk_ = torch.view_as_complex(xk.float().reshape(*xk.shape[:-1], -1, 2))
    freqs_cis = freqs_cis[:xq.shape[1]].unsqueeze(0).unsqueeze(2)
    xq_out = torch.view_as_real(xq_ * freqs_cis).flatten(3)
    xk_out = torch.view_as_real(xk_ * freqs_cis).flatten(3)
    return xq_out.type_as(xq), xk_out.type_as(xk)

print("RoPE frequency precomputations ready!")`
      }
    ],
    interactiveType: 'playground',
    quiz: [
      {
        question: 'What mathematical property does RoPE provide for attention calculations?',
        options: [
          'The inner product between Query at position m and Key at position n depends only on their relative distance (m - n).',
          'It restricts token embeddings to positive values.',
          'It normalizes gradients to 1.0.',
          'It removes the need for keys and values.'
        ],
        correctIndex: 0,
        explanation: 'RoPE encodes positional information multiplicatively such that $\\langle R_m q, R_n k \\rangle = \\text{Re}[q k^* e^{i(m-n)\\theta}]$, preserving relative spatial distance.'
      }
    ],
    videoLectures: [
      { title: "LLaMA Architecture from Scratch (RoPE, SwiGLU, RMSNorm)", url: "https://www.youtube.com/watch?v=oM4VmoabDAI", author: "Umar Jamil" }
    ],
    seminalPapers: [
      { title: "RoFormer: Enhanced Transformer with Rotary Position Embedding", authors: "Su et al., Neurocomputing 2024", link: "https://arxiv.org/abs/2104.09864" },
      { title: "Llama 3 Model Card and Architecture Report", authors: "Meta AI 2024", link: "https://ai.meta.com/research/publications/the-llama-3-herd-of-models/" }
    ],
    handsOnLab: 'Implement a complete Decoder-Only Transformer in PyTorch from scratch (RoPE, RMSNorm, GQA, SwiGLU) and generate text autoregressively with KV cache.'
  },

  {
    id: 16,
    title: 'Module 16: Training Infrastructure',
    phase: 3,
    difficulty: 'Hardcore HPC',
    estimatedHours: 24,
    summary: 'Master distributed training at scale: Distributed Data Parallel (DDP), ZeRO-1/2/3 in DeepSpeed, Fully Sharded Data Parallel (FSDP), Tensor Parallelism, and Pipeline Parallelism.',
    keyConcepts: [
      'Data Parallelism (DDP) with Ring-AllReduce & Gradient Bucketing',
      'Memory Breakdown of LLM Training: Parameters, Gradients, Optimizer States, Activations',
      'ZeRO (Zero Redundancy Optimizer) Stages 1, 2, and 3',
      'PyTorch Fully Sharded Data Parallel (FSDP) and Activation Checkpointing',
      '3D Parallelism: Tensor Parallel (TP), Pipeline Parallel (PP), Data Parallel (DP)'
    ],
    mathFormulas: [
      { label: 'Adam Optimizer State Memory Footprint (FP32)', formula: '\\text{Adam Memory} = 4 \\times \\Phi \\text{ bytes (FP32 master weights)} + 4 \\times \\Phi \\text{ bytes (momentum)} + 4 \\times \\Phi \\text{ bytes (variance)} = 12 \\Phi \\text{ bytes}' },
      { label: 'Total Training Memory (FP16 mixed precision)', formula: '\\text{Total Memory} = 2\\Phi \\text{ (Weights)} + 2\\Phi \\text{ (Gradients)} + 12\\Phi \\text{ (Adam)} + \\text{Activations} \\approx 16\\Phi \\text{ bytes}' }
    ],
    theoryMarkdown: `
Training a 70B Model: Why We Need ZeRO / FSDP

To train a 70B model in FP16 with Adam:
- Weights: $70 \\times 2 = 140\\text{ GB}$
- Gradients: $70 \\times 2 = 140\\text{ GB}$
- Adam States: $70 \\times 12 = 840\\text{ GB}$
- Total Static Memory: 1,120 GB (Cannot fit on any single 80GB GPU!).

FSDP / ZeRO-3 shards the weights, gradients, and optimizer states across all $N$ GPUs, reducing memory per GPU by $\\frac{1}{N}$.
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'fsdp_training_setup.py',
        code: `import torch
from torch.distributed.fsdp import (
    FullyShardedDataParallel as FSDP,
    ShardingStrategy,
    MixedPrecision,
    BackwardPrefetch
)

# Configure FSDP with BF16 mixed precision and ZeRO-3 style sharding
mixed_precision_policy = MixedPrecision(
    param_dtype=torch.bfloat16,
    reduce_dtype=torch.bfloat16,
    buffer_dtype=torch.bfloat16,
)

def setup_fsdp_model(model, rank):
    fsdp_model = FSDP(
        model,
        sharding_strategy=ShardingStrategy.FULL_SHARD, # Shards params, grads, and optimizer states
        mixed_precision=mixed_precision_policy,
        backward_prefetch=BackwardPrefetch.BACKWARD_PRE,
        device_id=torch.cuda.current_device(),
        limit_all_gathers=True,
    )
    return fsdp_model

print("FSDP configuration ready!")`
      }
    ],
    interactiveType: 'playground',
    quiz: [
      {
        question: 'In DeepSpeed ZeRO / PyTorch FSDP, what is sharded across GPUs in ZeRO Stage 3 (FULL_SHARD)?',
        options: [
          'Optimizer States, Gradients, and Model Parameters (Weights).',
          'Only Optimizer States.',
          'Only Gradients.',
          'Only Dataset Batches.'
        ],
        correctIndex: 0,
        explanation: 'ZeRO Stage 3 / FSDP FULL_SHARD shards all three components: optimizer states, gradients, and model parameters, enabling training models far larger than a single GPU memory capacity.'
      }
    ],
    videoLectures: [
      { title: "Distributed Training with PyTorch FSDP & DeepSpeed ZeRO", url: "https://www.youtube.com/watch?v=0k3PqI_iG-Q", author: "PyTorch & Meta AI" }
    ],
    seminalPapers: [
      { title: "ZeRO: Memory Optimizations Toward Training Trillion Parameter Models", authors: "Rajbhandari et al., SC 2020", link: "https://arxiv.org/abs/1910.02054" },
      { title: "PyTorch FSDP: Experiences on Scaling Fully Sharded Data Parallel", authors: "Zhao et al., VLDB 2023", link: "https://arxiv.org/abs/2304.11207" }
    ],
    handsOnLab: 'Launch a multi-GPU distributed training script with PyTorch FSDP and Activation Checkpointing to train a 7B parameter transformer on simulated GPU shards.'
  },

  {
    id: 17,
    title: 'Module 17: Model Training and Evaluation',
    phase: 3,
    difficulty: 'Advanced',
    estimatedHours: 18,
    summary: 'Master pre-training loops, learning rate schedules with warmup, gradient clipping, mixed precision AMP with GradScaler, and LLM evaluation benchmarks (MMLU, GSM8k, HumanEval).',
    keyConcepts: [
      'Cosine Annealing with Linear Warmup Learning Rate Schedulers',
      'Global Gradient Norm Clipping to Prevent Loss Spikes',
      'Automatic Mixed Precision (AMP) and `torch.cuda.amp.GradScaler`',
      'Chinchilla Compute-Optimal Scaling Laws ($N_{\\text{tokens}} \\approx 20 \\times N_{\\text{params}}$)',
      'Standard LLM Evaluation Harness: MMLU, GSM8K, HumanEval, ARC, HellaSwag'
    ],
    mathFormulas: [
      { label: 'Cosine Decay Learning Rate Schedule', formula: '\\eta_t = \\eta_{\\min} + \\frac{1}{2} (\\eta_{\\max} - \\eta_{\\min}) \\left( 1 + \\cos\\left( \\frac{t - T_{\\text{warm}}}{T_{\\max} - T_{\\text{warm}}} \\pi \\right) \\right)' },
      { label: 'Global Gradient Norm Clipping', formula: 'g \\leftarrow g \\cdot \\min\\left(1, \\frac{\\text{clip\\_norm}}{\\|g\\|_2}\\right)' }
    ],
    theoryMarkdown: `
Scaling Laws & Stable Pre-Training

Hoffmann et al. (Chinchilla, 2022) proved that for compute-optimal training, dataset tokens must scale proportionally with model parameters:
$$\\text{Optimal Tokens} \\approx 20 \\times \\text{Model Parameters}$$

For a 7B model, the compute-optimal dataset is at least 140 Billion tokens (though modern models train for 2T–15T tokens to maximize inference efficiency).
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'training_loop_amp.py',
        code: `import torch
import math

def get_lr(it, warmup_iters=2000, lr_decay_iters=600000, min_lr=1e-5, max_lr=6e-4):
    if it < warmup_iters:
        return max_lr * (it + 1) / (warmup_iters + 1)
    if it > lr_decay_iters:
        return min_lr
    decay_ratio = (it - warmup_iters) / (lr_decay_iters - warmup_iters)
    coeff = 0.5 * (1.0 + math.cos(math.pi * decay_ratio))
    return min_lr + coeff * (max_lr - min_lr)

# Standard training step with BF16 mixed precision and gradient clipping
def train_step(model, optimizer, batch, scaler, max_norm=1.0):
    optimizer.zero_grad(set_to_none=True)
    
    with torch.autocast(device_type="cuda", dtype=torch.bfloat16):
        x, y = batch
        logits = model(x)
        loss = torch.nn.functional.cross_entropy(logits.view(-1, logits.size(-1)), y.view(-1))

    loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=max_norm)
    optimizer.step()
    return loss.item()`
      }
    ],
    interactiveType: 'playground',
    quiz: [
      {
        question: 'According to Chinchilla scaling laws, what is the compute-optimal ratio between training tokens and model parameters?',
        options: [
          '~20 tokens per parameter',
          '~1 token per parameter',
          '~1000 tokens per parameter',
          '~5 tokens per parameter'
        ],
        correctIndex: 0,
        explanation: 'DeepMind Chinchilla paper showed that compute-optimal allocation requires scaling dataset size and parameter count equally, resulting in roughly 20 training tokens per parameter.'
      }
    ],
    videoLectures: [
      { title: "Large Language Model Pretraining from Scratch: Scaling Laws & Schedulers", url: "https://www.youtube.com/watch?v=bZQun8Y4L2A", author: "Andrej Karpathy" }
    ],
    seminalPapers: [
      { title: "Training Compute-Optimal Large Language Models (Chinchilla)", authors: "Hoffmann et al., DeepMind 2022", link: "https://arxiv.org/abs/2203.15556" }
    ],
    handsOnLab: 'Run an evaluation benchmark harness evaluating an open-source LLM on GSM8k and calculate exact accuracy and latency distributions.'
  },

  // ==========================================
  // PHASE 4: HIGH-THROUGHPUT INFERENCE & MEMORY OPTIMIZATION
  // ==========================================
  {
    id: 18,
    title: 'Module 18: Inference Optimization Fundamentals',
    phase: 4,
    difficulty: 'Advanced',
    estimatedHours: 20,
    summary: 'Master the mechanics of high-throughput LLM serving: Memory-bandwidth bottlenecks in autoregressive decoding, Prefill vs Decode phases, TTFT vs ITL metrics, and Continuous Batching.',
    keyConcepts: [
      'Two-Phase LLM Inference: Compute-Bound Prefill vs Memory-Bound Decode',
      'Latency Metrics: Time-To-First-Token (TTFT) and Inter-Token-Latency (ITL)',
      'Static Batching vs Dynamic Batching vs Continuous (Iteration-Level) Batching',
      'KV Cache Memory Growth Formula across Concurrency and Context Length',
      'Throughput (Tokens/sec) vs Latency Tradeoffs in Serving'
    ],
    mathFormulas: [
      { label: 'KV Cache Memory Footprint Formula', formula: '\\text{Memory}_{\\text{KV}} = 2 \\times 2 \\times n_{\\text{layers}} \\times n_{\\text{kv\\_heads}} \\times d_{\\text{head}} \\times \\text{seq\\_len} \\times \\text{bytes\\_per\\_elem} \\times \\text{batch}' },
      { label: 'Arithmetic Intensity of Single-Batch Decode', formula: 'I_{\\text{decode}} = \\frac{2 \\times \\Phi \\text{ FLOPs}}{2 \\times \\Phi \\text{ Bytes Transferred}} = 1.0 \\text{ FLOP/Byte (Severely Memory-Bound!)}' }
    ],
    theoryMarkdown: `
Why LLM Inference is Fundamentally Memory-Bound

In autoregressive decoding, generating each token requires reading all 140 GB of model weights (for 70B FP16) from GPU memory to compute just 1 token.
- On an NVIDIA H100 with 3.35 TB/s bandwidth, the maximum single-stream token generation speed is:
$$\\text{Max Speed} = \\frac{3,350\\text{ GB/s}}{140\\text{ GB}} \\approx 24\\text{ tokens/second}$$

To achieve high hardware utilization, inference engines batch dozens of requests together (Continuous Batching) so weights loaded into SRAM are reused across all concurrent requests!
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'kv_cache_calculator.py',
        code: `def calculate_kv_cache_size_gb(
    num_layers=32,
    num_kv_heads=8,
    head_dim=128,
    context_length=8192,
    batch_size=32,
    precision_bytes=2 # FP16/BF16
):
    # 2 (for Key and Value) * layers * kv_heads * head_dim * context * batch * bytes
    bytes_per_token = 2 * num_layers * num_kv_heads * head_dim * precision_bytes
    total_bytes = bytes_per_token * context_length * batch_size
    gb = total_bytes / (1024  3)
    return bytes_per_token, gb

bytes_per_tok, total_gb = calculate_kv_cache_size_gb(num_layers=80, num_kv_heads=8, head_dim=128, context_length=4096, batch_size=16)
print(f"Bytes per token: {bytes_per_tok} bytes")
print(f"Total KV cache for 16 streams @ 4k context: {total_gb:.2f} GB VRAM")`
      }
    ],
    interactiveType: 'speculative',
    quiz: [
      {
        question: 'Why is autoregressive token decoding (batch size = 1) memory-bandwidth bound rather than compute bound?',
        options: [
          'Because the entire model parameter tensor must be streamed from HBM into SRAM to generate a single token, giving an Arithmetic Intensity of ~1 FLOP/Byte.',
          'Because Python is slow.',
          'Because GPUs cannot multiply matrices during decoding.',
          'Because self-attention is disabled during generation.'
        ],
        correctIndex: 0,
        explanation: 'In single-batch decoding, every parameter weight is read from DRAM to perform only 2 FLOPs per parameter, achieving an arithmetic intensity of ~1 FLOP/Byte, bottlenecked completely by memory bandwidth.'
      }
    ],
    videoLectures: [
      { title: "LLM Inference Optimizations: Continuous Batching & PagedAttention", url: "https://www.youtube.com/watch?v=5zC7tIqI3mU", author: "Tim Dettmers / vLLM Team" }
    ],
    seminalPapers: [
      { title: "Orca: A Distributed Serving System for Transformer-Based Generative Models", authors: "Yu et al., OSDI 2022", link: "https://www.usenix.org/conference/osdi22/presentation/yu" }
    ],
    handsOnLab: 'Implement a continuous batching scheduler simulation in Python that handles dynamically arriving and departing requests without stalling execution.'
  },

  {
    id: 19,
    title: 'Module 19: PagedAttention and Advanced Memory',
    phase: 4,
    difficulty: 'Hardcore HPC',
    estimatedHours: 24,
    summary: 'Deconstruct vLLM and PagedAttention: Virtual memory page tables for KV-cache, eliminating internal/external memory fragmentation, copy-on-write, and prompt sharing.',
    keyConcepts: [
      'Virtual Memory & OS Paging concepts applied to GPU KV Cache',
      'Block Tables: Mapping Logical Token Indices to Physical GPU Memory Blocks',
      'Elimination of Internal and External Memory Fragmentation in VRAM',
      'Copy-On-Write (COW) Forking for Parallel Sampling and Beam Search',
      'Prefix Caching and System Prompt Memory Sharing across Users'
    ],
    mathFormulas: [
      { label: 'Logical-to-Physical Block Address Mapping', formula: '\\text{Physical Block} = \\text{BlockTable}[\\lfloor \\text{token\\_idx} / \\text{BLOCK\\_SIZE} \\rfloor]' },
      { label: 'Internal Block Offset', formula: '\\text{Offset} = \\text{token\\_idx} \\pmod{\\text{BLOCK\\_SIZE}}' }
    ],
    theoryMarkdown: `
The Core Breakthrough of PagedAttention (vLLM)

In standard LLM serving systems, 60–80% of GPU memory was wasted due to:
1. Internal Fragmentation: Allocating fixed contiguous memory for maximum context length (e.g. 2048 tokens) when requests only needed 50 tokens.
2. External Fragmentation: Dynamic memory allocation creating unusable scattered holes in VRAM.

PagedAttention allocates KV cache in fixed-size blocks (e.g. 16 tokens/block). Physical blocks do not need to be contiguous in memory! A block table maps logical token sequences to scattered physical DRAM pages, reducing memory waste to < 4%.
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'vllm_engine_example.py',
        code: `from vllm import LLM, SamplingParams

# Configure high-throughput vLLM engine with PagedAttention
llm = LLM(
    model="meta-llama/Meta-Llama-3-8B-Instruct",
    tensor_parallel_size=1,
    gpu_memory_utilization=0.90, # 90% dedicated to weights + paged KV cache
    max_model_len=8192,
    enable_prefix_caching=True # Reuses KV blocks for identical system prompts!
)

prompts = [
    "Explain the PagedAttention memory algorithm in 3 bullet points.",
    "What is the difference between CUDA shared memory and global memory?",
    "Write a Triton kernel for 2D vector addition."
]

sampling_params = SamplingParams(temperature=0.7, top_p=0.95, max_tokens=256)
outputs = llm.generate(prompts, sampling_params)

for output in outputs:
    print("Prompt:", output.prompt)
    print("Generated:", output.outputs[0].text.strip())
    print("-" * 50)`
      }
    ],
    interactiveType: 'paged_attention',
    quiz: [
      {
        question: 'How does PagedAttention eliminate external memory fragmentation in GPU VRAM?',
        options: [
          'By partitioning the KV cache into fixed-size physical blocks (e.g. 16 tokens) mapped via virtual block tables, allowing non-contiguous DRAM allocation.',
          'By compressing weights with gzip.',
          'By storing the KV cache on CPU NVMe disks.',
          'By forcing all prompts to have the exact same token length.'
        ],
        correctIndex: 0,
        explanation: 'Like OS virtual memory paging, PagedAttention breaks the KV cache into uniform fixed-size pages, allowing memory blocks to be allocated anywhere in physical VRAM without needing contiguous space.'
      }
    ],
    videoLectures: [
      { title: "Efficient Memory Management for Large Language Model Serving with PagedAttention (vLLM)", url: "https://www.youtube.com/watch?v=80bZqZ3U_6I", author: "Woosuk Kwon (vLLM Lead Author)" }
    ],
    seminalPapers: [
      { title: "Efficient Memory Management for Large Language Model Serving with PagedAttention", authors: "Kwon et al., SOSP 2023", link: "https://arxiv.org/abs/2309.06180" }
    ],
    handsOnLab: 'Set up vLLM serving with Automatic Prefix Caching enabled and benchmark throughput (tokens/sec) vs standard Hugging Face pipeline.'
  },

  {
    id: 20,
    title: 'Module 20: Custom CUDA Kernels for Inference',
    phase: 4,
    difficulty: 'Hardcore HPC',
    estimatedHours: 24,
    summary: 'Write high-speed inference kernels: FlashDecoding, Split-K attention, Fused GEMM + Activation + Residual kernels, and Quantization/Dequantization (AWQ, GPTQ, FP8).',
    keyConcepts: [
      'FlashDecoding: Split-K Parallelism across Long Contexts for Decoding',
      'Kernel Fusion: Fusing RMSNorm + QKV Projection + Residual Connections',
      'Weight-Only Quantization (INT4 / INT8 AWQ & GPTQ) Dequantization Kernels',
      'FP8 Matrix Multiplication Kernels on NVIDIA Tensor Cores',
      'CUDA Graphs for Eliminating CPU-GPU Kernel Launch Overheads'
    ],
    mathFormulas: [
      { label: 'Split-K FlashDecoding Attention', formula: 'O = \\sum_{k=1}^K \\frac{\\tilde{l}_k}{\\sum_j \\tilde{l}_j} \\tilde{O}_k, \\quad \\text{where } K \\text{ splits the sequence dimension across SMs}' }
    ],
    theoryMarkdown: `
FlashDecoding: Unlocking GPU Utilization for Long Contexts

In standard decoding, attention has batch dimension $B \\times 1$. For long contexts (e.g. 32k tokens), a single SM computes attention sequentially across the entire 32k tokens while other SMs sit idle.

FlashDecoding (Dao et al., 2023) splits the sequence dimension $K$ across multiple SMs in parallel, computing partial softmax reductions and combining them in a final fast reduction kernel, accelerating long-context decoding by up to 8×!
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'cuda_graph_inference.py',
        code: `import torch

# Capture a model forward pass into a static CUDA Graph
class ModelRunner:
    def __init__(self, model, static_input):
        self.model = model
        self.static_input = static_input
        
        # Warmup
        torch.cuda.synchronize()
        for _ in range(3):
            self.static_output = self.model(self.static_input)
        torch.cuda.synchronize()

        # Capture Graph
        self.graph = torch.cuda.CUDAGraph()
        with torch.cuda.graph(self.graph):
            self.static_output = self.model(self.static_input)

    def replay(self, dynamic_input_data):
        self.static_input.copy_(dynamic_input_data)
        self.graph.replay()
        return self.static_output

print("CUDA Graph Runner initialized with zero CPU launch overhead!")`
      }
    ],
    interactiveType: 'playground',
    quiz: [
      {
        question: 'What problem does FlashDecoding solve in long-context autoregressive token generation?',
        options: [
          'It parallelizes the Key/Value sequence dimension across multiple GPU SMs (Split-K), solving SM underutilization during decoding.',
          'It replaces floating point weights with strings.',
          'It compresses the context using FFT.',
          'It prevents the model from generating repeating tokens.'
        ],
        correctIndex: 0,
        explanation: 'During decoding with batch size 1, standard attention only parallelizes over heads. FlashDecoding splits the sequence length dimension into tiles processed concurrently across different SMs.'
      }
    ],
    videoLectures: [
      { title: "FlashDecoding: Faster LLM Inference on Long Contexts", url: "https://www.youtube.com/watch?v=7uKj4t5uU6Y", author: "Tri Dao (FlashAttention Author)" }
    ],
    seminalPapers: [
      { title: "Flash-Decoding for long-context generation", authors: "Tri Dao et al., 2023", link: "https://crfm.stanford.edu/2023/10/12/flashdecoding.html" },
      { title: "AWQ: Activation-aware Weight Quantization for LLM Compression and Acceleration", authors: "Lin et al., MLSys 2024", link: "https://arxiv.org/abs/2306.00978" }
    ],
    handsOnLab: 'Implement a CUDA Graph wrapper for an autoregressive decoding step and measure the reduction in CPU-to-GPU dispatch latency.'
  },

  {
    id: 21,
    title: 'Module 21: Serving Infrastructure',
    phase: 4,
    difficulty: 'Advanced',
    estimatedHours: 20,
    summary: 'Master production LLM serving architectures: vLLM, TensorRT-LLM, TGI, Ray Serve distributed routing, OpenAI-compatible API routers, and SSE streaming.',
    keyConcepts: [
      'vLLM vs TensorRT-LLM vs TGI Architecture Comparison',
      'Distributed Inference with Ray Serve and Tensor Parallelism',
      'Server-Sent Events (SSE) Streaming Response Protocol',
      'OpenAI-Compatible API Gateway with FastAPI and AsyncIO',
      'Health Checks, Graceful Degradation, and GPU Worker Pooling'
    ],
    mathFormulas: [
      { label: 'Token Serving Throughput SLA', formula: '\\text{Throughput} = \\frac{\\text{Total Tokens Generated}}{\\sum \\text{Request Durations}} \\ge \\text{Target SLA (tok/s)}' }
    ],
    theoryMarkdown: `
High-Concurrency Serving Architecture

A production LLM serving cluster consists of:
1. API Gateway / Router (FastAPI / Envoy): Handles authentication, rate limiting, and distributes requests.
2. Engine Scheduler (vLLM / TensorRT-LLM): Executes continuous batching iterations, manages PagedAttention block tables, and controls token generation loops.
3. GPU Workers (Ray Actors): Sharded model instances executing synchronized Tensor Parallel GEMMs via NCCL.
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'fastapi_streaming_server.py',
        code: `from fastapi import FastAPI
from fastapi.responses import StreamingResponse
import asyncio
import json

app = FastAPI(title="Production LLM Serving Gateway")

async def generate_token_stream(prompt: str):
    # Simulate high-throughput token stream
    words = ["Artificial", "Intelligence", "Engineering", "is", "transforming", "modern", "systems."]
    for word in words:
        await asyncio.sleep(0.05) # Simulated 20 tok/s latency
        payload = {"choices": [{"delta": {"content": word + " "}}]}
        yield f"data: {json.dumps(payload)}\\n\\n"
    yield "data: [DONE]\\n\\n"

@app.post("/v1/chat/completions")
async def chat_completions(request_body: dict):
    prompt = request_body.get("prompt", "")
    return StreamingResponse(generate_token_stream(prompt), media_type="text/event-stream")

print("FastAPI Streaming Server defined!")`
      }
    ],
    interactiveType: 'playground',
    quiz: [
      {
        question: 'Which HTTP protocol is standard for streaming token responses from LLM serving endpoints to client web apps?',
        options: [
          'Server-Sent Events (SSE) over HTTP with text/event-stream',
          'FTP',
          'SMTP',
          'SOAP XML'
        ],
        correctIndex: 0,
        explanation: 'Server-Sent Events (SSE) allows the backend server to stream individual token chunks as they are decoded over a single persistent HTTP connection without WebSocket overhead.'
      }
    ],
    videoLectures: [
      { title: "Building Production LLM APIs with vLLM & Ray Serve", url: "https://www.youtube.com/watch?v=0k3PqI_iG-Q", author: "Anyscale Ray Team" }
    ],
    seminalPapers: [
      { title: "TensorRT-LLM: A High-Performance Inference Library for LLMs", authors: "NVIDIA Documentation 2024", link: "https://github.com/NVIDIA/TensorRT-LLM" }
    ],
    handsOnLab: 'Deploy an OpenAI-compatible vLLM server with multi-tenant rate limiting and benchmark concurrency scaling using locust or ghz.'
  },

  {
    id: 22,
    title: 'Module 22: Production Features',
    phase: 4,
    difficulty: 'Advanced',
    estimatedHours: 18,
    summary: 'Master advanced production LLM features: Speculative Decoding (Draft vs Target), Prompt Caching, Guided/Constrained JSON Decoding, and Dynamic SLA Load Balancing.',
    keyConcepts: [
      'Speculative Decoding & Speculative Sampling Rejection Schema',
      'Prefix Caching (Radix Tree matching for Multi-Turn Chat & System Prompts)',
      'Constrained / Guided Decoding using Context-Free Grammars (CFG & Outlines / XGrammar)',
      'Load Balancing Strategies: Least-Loaded, Cache-Aware Routing',
      'Cost & Latency SLAs: TTFT P99 and ITL P99 Optimization'
    ],
    mathFormulas: [
      { label: 'Speculative Sampling Acceptance Probability', formula: 'P(\\text{accept } x) = \\min\\left(1, \\frac{P_{\\text{target}}(x)}{P_{\\text{draft}}(x)}\\right)' },
      { label: 'Modified Target Distribution on Rejection', formula: 'P_{\\text{recovered}}(x) = \\frac{\\max(0, P_{\\text{target}}(x) - P_{\\text{draft}}(x))}{1 - \\sum_y \\min(P_{\\text{target}}(y), P_{\\text{draft}}(y))}' }
    ],
    theoryMarkdown: `
Constrained JSON Decoding via Grammars (XGrammar / Outlines)

Naive LLMs often output invalid JSON syntax or violate schemas.
Grammar-Guided Decoding builds a Finite State Machine (FSM) from the Pydantic/JSON schema:
- Before each forward pass, the FSM masks out all vocabulary tokens that would create an invalid transition.
- Result: Guaranteed 100% syntactically valid JSON with zero rejection sampling loops or retries!
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'guided_json_decoding.py',
        code: `from pydantic import BaseModel, Field
from typing import List

# Define structured output schema
class CodeReviewResult(BaseModel):
    has_vulnerabilities: bool = Field(description="True if security flaws exist")
    vulnerability_types: List[str] = Field(default_factory=list)
    confidence_score: float = Field(ge=0.0, le=1.0)
    suggested_fix: str

# In vLLM / Outlines, pass schema directly to guide logits:
# sampling_params = SamplingParams(
#     guided_json=CodeReviewResult.model_json_schema(),
#     temperature=0.0
# )
print("Schema definition for FSM-guided decoding ready:")
print(CodeReviewResult.model_json_schema())`
      }
    ],
    interactiveType: 'speculative',
    quiz: [
      {
        question: 'Does speculative decoding alter the final output probability distribution compared to sampling directly from the target model?',
        options: [
          'No, speculative rejection sampling is mathematically provably lossless and preserves the exact target distribution.',
          'Yes, it reduces output quality by 10%.',
          'Yes, it produces lower perplexity.',
          'It only works for greedy decoding.'
        ],
        correctIndex: 0,
        explanation: 'The Leviathan et al. (2023) proof demonstrates that the speculative acceptance/recovery sampling distribution is mathematically identical to directly querying the large target model.'
      }
    ],
    videoLectures: [
      { title: "Speculative Decoding and Guided Grammar Generation Explained", url: "https://www.youtube.com/watch?v=9_K2iR8gL2o", author: "Umar Jamil" }
    ],
    seminalPapers: [
      { title: "Fast Inference from Transformers via Speculative Decoding", authors: "Leviathan et al., ICML 2023", link: "https://arxiv.org/abs/2211.17192" },
      { title: "XGrammar: Flexible and Efficient Structured Generation Engine for Large Language Models", authors: "MLC LLM Team 2024", link: "https://arxiv.org/abs/2411.15100" }
    ],
    handsOnLab: 'Implement speculative decoding using a small draft model (e.g. LLaMA-3-1B) and large target model (LLaMA-3-8B) and measure real wall-clock speedup.'
  },

  // ==========================================
  // PHASE 5: ADVANCED REASONING, RAG & CONTEXT ARCHITECTURES
  // ==========================================
  {
    id: 23,
    title: 'Module 23: Chain-of-Thought and Advanced Reasoning',
    phase: 5,
    difficulty: 'Intermediate',
    estimatedHours: 18,
    summary: 'Master reasoning architectures: Chain-of-Thought (CoT), Tree-of-Thoughts (ToT), Self-Consistency, Test-Time Compute scaling, and Reasoning models (DeepSeek-R1 / OpenAI o1 paradigms).',
    keyConcepts: [
      'Chain-of-Thought (CoT) Prompting & Hidden Reasoning Tokens',
      'Self-Consistency (Majority Voting over Diverse Sample Paths)',
      'Tree-of-Thoughts (ToT) with Beam Search & Backtracking',
      'Test-Time Compute Scaling Laws: Trading Inference FLOPs for Reasoning Accuracy',
      'Reinforcement Learning on Verifiable Reasoning Tasks (GRPO & DeepSeek-R1)'
    ],
    mathFormulas: [
      { label: 'Self-Consistency Majority Vote', formula: '\\hat{y} = \\arg\\max_{a} \\sum_{i=1}^M \\mathbb{I}\\left( \\text{extract\\_answer}(s_i) = a \\right), \\quad s_i \\sim P_{\\theta}(\\cdot \\mid x)' },
      { label: 'Test-Time Compute Scaling Law', formula: '\\text{Accuracy}(N) \\propto \\alpha \\ln(N_{\\text{thinking tokens}}) + \\beta' }
    ],
    theoryMarkdown: `
The Paradigm Shift: Test-Time Compute (DeepSeek-R1 / o1)

Traditional scaling focused solely on pre-training compute. Modern reasoning models scale Test-Time Compute:
1. Generating lengthy internal reasoning chains ($1,000$ to $30,000$ tokens) with backtracking and self-correction before returning the answer.
2. Using Group Relative Policy Optimization (GRPO) with rule-based verifiers (math solvers, code compilers) to incentivize reasoning behaviors without human reward models!
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'tree_of_thoughts_search.py',
        code: `import heapq

class ThoughtNode:
    def __init__(self, state, score, parent=None, action=""):
        self.state = state
        self.score = score
        self.parent = parent
        self.action = action

    def __lt__(self, other):
        return self.score > other.score # Max-heap based on score

def tree_of_thoughts_beam_search(initial_state, generate_thoughts_fn, evaluate_state_fn, beam_width=3, max_depth=4):
    beam = [ThoughtNode(initial_state, score=1.0)]
    
    for depth in range(max_depth):
        candidates = []
        for node in beam:
            # Generate K alternative thoughts from current node
            next_thoughts = generate_thoughts_fn(node.state)
            for thought in next_thoughts:
                new_state = f"{node.state} -> {thought}"
                score = evaluate_state_fn(new_state)
                child = ThoughtNode(new_state, score, parent=node, action=thought)
                candidates.append(child)
                
        # Retain top-K candidates
        beam = sorted(candidates, key=lambda x: x.score, reverse=True)[:beam_width]
        if any(c.score >= 0.99 for c in beam):
            break

    return beam[0].state

print("Tree-of-Thoughts Beam Search framework ready!")`
      }
    ],
    interactiveType: 'playground',
    quiz: [
      {
        question: 'What is the main finding of the Test-Time Compute scaling paradigm (e.g. DeepSeek-R1 / OpenAI o1)?',
        options: [
          'Allowing models to generate long self-correcting reasoning chains during inference unlocks dramatic improvements on complex math and coding benchmarks.',
          'It reduces token consumption to zero.',
          'It replaces transformers with RNNs.',
          'It eliminates the need for GPU servers.'
        ],
        correctIndex: 0,
        explanation: 'Test-time compute scaling shows that allocating more compute (thinking tokens) at inference time with reinforcement-learned search and self-correction yields massive accuracy gains.'
      }
    ],
    videoLectures: [
      { title: "DeepSeek-R1 Architecture & Test-Time Compute Scaling Explained", url: "https://www.youtube.com/watch?v=sPRzZ3Z3y-E", author: "DeepSeek Research" }
    ],
    seminalPapers: [
      { title: "DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning", authors: "DeepSeek-AI 2025", link: "https://arxiv.org/abs/2501.12948" },
      { title: "Tree of Thoughts: Deliberate Problem Solving with Large Language Models", authors: "Yao et al., NeurIPS 2023", link: "https://arxiv.org/abs/2305.10601" }
    ],
    handsOnLab: 'Implement a self-consistency reasoning pipeline with majority voting for complex math reasoning and measure accuracy gains over zero-shot prompting.'
  },

  {
    id: 24,
    title: 'Module 24: RAG Systems and Vector Databases',
    phase: 5,
    difficulty: 'Advanced',
    estimatedHours: 22,
    summary: 'Build production enterprise RAG systems: Chunking strategies, Dense Vector Embeddings, HNSW indexing, BM25 sparse search, Reciprocal Rank Fusion, and Cross-Encoder Re-Ranking.',
    keyConcepts: [
      'Document Chunking: Semantic Chunking, Sentence Window, Hierarchical Parent-Child',
      'Dense Embeddings vs Sparse Lexical BM25 Search',
      'HNSW (Hierarchical Navigable Small World) Vector Graph Indexing',
      'Hybrid Retrieval with Reciprocal Rank Fusion (RRF)',
      'Cross-Encoder Re-Ranking Models (BGE-Reranker / Cohere)'
    ],
    mathFormulas: [
      { label: 'Reciprocal Rank Fusion (RRF) Formula', formula: '\\text{RRF\\_Score}(d) = \\sum_{m \\in M} \\frac{1}{k + r_m(d)}, \\quad \\text{default } k = 60' },
      { label: 'Cosine Similarity between Dense Vectors', formula: '\\text{sim}(u, v) = \\frac{u \\cdot v}{\\|u\\|_2 \\|v\\|_2}' }
    ],
    theoryMarkdown: `
The 2-Stage Retrieval Architecture

1. Stage 1 (Bi-Encoder Hybrid Retrieval):
   - Computes query embedding independently of documents in $O(1)$ time.
   - Searches millions of documents in vector DB using HNSW + BM25, retrieving Top-100 candidates in $<10\\text{ms}$.
2. Stage 2 (Cross-Encoder Re-Ranking):
   - Feeds \`[CLS] Query [SEP] Document\` into a full cross-attention transformer.
   - Accurately re-ranks the Top-100 down to the Top-3 most relevant chunks to eliminate hallucinations.
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'hybrid_rag_pipeline.py',
        code: `def reciprocal_rank_fusion(dense_ranks, bm25_ranks, k=60):
    rrf_scores = {}
    
    # Process dense rankings: doc_id -> rank (1-based)
    for rank, doc_id in enumerate(dense_ranks, start=1):
        rrf_scores[doc_id] = rrf_scores.get(doc_id, 0.0) + 1.0 / (k + rank)
        
    # Process BM25 rankings
    for rank, doc_id in enumerate(bm25_ranks, start=1):
        rrf_scores[doc_id] = rrf_scores.get(doc_id, 0.0) + 1.0 / (k + rank)
        
    # Sort docs by highest combined score
    sorted_docs = sorted(rrf_scores.items(), key=lambda item: item[1], reverse=True)
    return sorted_docs

# Example run
dense_top = ["Doc-A", "Doc-B", "Doc-C", "Doc-D"]
bm25_top = ["Doc-B", "Doc-D", "Doc-A", "Doc-E"]

combined = reciprocal_rank_fusion(dense_top, bm25_top)
print("Hybrid RRF Rankings:")
for doc, score in combined:
    print(f"  {doc}: {score:.5f}")`
      }
    ],
    interactiveType: 'rag',
    quiz: [
      {
        question: 'Why is a Cross-Encoder used as a re-ranker rather than for initial search over millions of documents?',
        options: [
          'Cross-Encoders perform full joint self-attention between query and document, which is highly accurate but computationally too expensive to run on millions of items.',
          'Cross-Encoders cannot run on GPUs.',
          'Cross-Encoders only work on images.',
          'Cross-Encoders produce invalid vector embeddings.'
        ],
        correctIndex: 0,
        explanation: 'Cross-Encoders concatenate query and document into a single transformer forward pass ($O(N)$ inference passes). This provides maximum semantic precision for Top-100 candidates but cannot be indexed with fast ANN vector search.'
      }
    ],
    videoLectures: [
      { title: "Building Advanced RAG: Hybrid Search, Reranking & Chunking", url: "https://www.youtube.com/watch?v=sVcwVQRHIc8", author: "LangChain / Cohere" }
    ],
    seminalPapers: [
      { title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks", authors: "Lewis et al., NeurIPS 2020", link: "https://arxiv.org/abs/2005.11401" }
    ],
    handsOnLab: 'Build a production Hybrid RAG pipeline using Qdrant/Chroma vector database, BM25 indexing, and FlashRank cross-encoder reranking.'
  },

  {
    id: 25,
    title: 'Module 25: Memory Architectures and Caching',
    phase: 5,
    difficulty: 'Intermediate',
    estimatedHours: 16,
    summary: 'Master AI memory architectures: Semantic caching with Redis/GPTCache, Episodic & Working memory for LLMs, Hierarchical summarization, and Long-context retrieval.',
    keyConcepts: [
      'Exact Match vs Semantic Vector Caching (Redis, GPTCache)',
      'Episodic vs Semantic vs Working Memory in AI Systems',
      'Hierarchical Recursive Summarization for Infinite Chat History',
      'MemGPT / Letta OS Memory Management (Archival vs Core Memory)',
      'Cache Invalidation, Drift, and Threshold Calibration'
    ],
    mathFormulas: [
      { label: 'Semantic Cache Hit Condition', formula: '\\text{Hit} = \\left( \\text{CosineSimilarity}(e_{\\text{query}}, e_{\\text{cached}}) \\ge \\tau_{\\text{threshold}} \\right)' }
    ],
    theoryMarkdown: `
The 3-Tier AI Memory Hierarchy

1. Core Working Memory (In-Context): Directly injected into LLM system prompt (e.g. user preferences, current task goals). Limited by context window size.
2. Episodic Recall Memory: Conversation logs and recent interactions stored in a fast key-value store with semantic retrieval.
3. Archival / Semantic Memory: External long-term knowledge indexed in Vector DBs, retrieved via tool calls on demand.
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'semantic_cache_manager.py',
        code: `import numpy as np

class SemanticCache:
    def __init__(self, threshold=0.92):
        self.threshold = threshold
        self.entries = [] # List of (embedding_vector, response_text)

    def get(self, query_vector):
        if not self.entries:
            return None
        
        # Calculate cosine similarities
        vectors = np.array([e[0] for e in self.entries])
        sims = np.dot(vectors, query_vector) / (np.linalg.norm(vectors, axis=1) * np.linalg.norm(query_vector))
        best_idx = np.argmax(sims)
        
        if sims[best_idx] >= self.threshold:
            return self.entries[best_idx][1], sims[best_idx]
        return None

    def put(self, query_vector, response_text):
        self.entries.append((query_vector, response_text))

print("Semantic Cache system initialized!")`
      }
    ],
    interactiveType: 'playground',
    quiz: [
      {
        question: 'What is the primary trade-off when configuring the similarity threshold (tau) in a semantic cache?',
        options: [
          'A lower threshold increases cache hit rate but risks returning inaccurate or stale responses for distinct queries.',
          'Higher thresholds consume more GPU VRAM.',
          'Lower thresholds reduce network bandwidth to zero.',
          'Thresholds only apply to image models.'
        ],
        correctIndex: 0,
        explanation: 'Setting a low cosine similarity threshold (e.g. 0.80) causes false positives (returning cached answers for queries with different semantic intent), while a strict threshold (0.95) reduces hit rate.'
      }
    ],
    videoLectures: [
      { title: "MemGPT: Operating System LLMs with Tiered Memory", url: "https://www.youtube.com/watch?v=b0_jLq5iJ3Y", author: "UC Berkeley AI" }
    ],
    seminalPapers: [
      { title: "MemGPT: Towards LLMs as Operating Systems", authors: "Packer et al., 2023", link: "https://arxiv.org/abs/2310.08560" }
    ],
    handsOnLab: 'Implement a semantic cache with Redis Vector Search and evaluate cache hit rate and token cost savings on a simulated user traffic workload.'
  },

  // ==========================================
  // PHASE 6: AGENTIC SYSTEMS & MULTI-AGENT ORCHESTRATION
  // ==========================================
  {
    id: 26,
    title: 'Module 26: Agent Architecture and Tool Use',
    phase: 6,
    difficulty: 'Advanced',
    estimatedHours: 20,
    summary: 'Build autonomous AI agents: Function calling JSON schemas, ReAct execution loops, Planning, Self-Reflection, Error Recovery, and Sandboxed tool environments.',
    keyConcepts: [
      'OpenAI / Anthropic Tool Calling API Schemas',
      'The ReAct (Reasoning + Acting) Execution Loop from Scratch',
      'Plan-and-Solve Strategies & Subgoal Decomposition',
      'Self-Reflection & Self-Correction on Execution Errors',
      'Secure Python Sandbox Execution (Docker, WebAssembly, E2B)'
    ],
    mathFormulas: [
      { label: 'ReAct Agent Trajectory', formula: '\\tau = (c_1, a_1, o_1, c_2, a_2, o_2, \\dots, c_T, a_T, o_T), \\quad c = \\text{Thought}, a = \\text{Action}, o = \\text{Observation}' }
    ],
    theoryMarkdown: `
The Anatomy of an Autonomous AI Agent

An Agent is a system that pairs a Language Model with:
1. Perception: Receiving goals, user instructions, and environment feedback.
2. Reasoning & Planning: Decomposing problems into step-by-step subgoals.
3. Action (Tool Calling): Calling APIs, querying databases, executing code, and browsing the web.
4. Memory: Tracking conversation state, scratchpad thoughts, and previous tool outputs.
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'react_agent_loop.py',
        code: `import json

class SimpleTool:
    def __init__(self, name, description, func):
        self.name = name
        self.description = description
        self.func = func

def calculate_expression(expr: str):
    return str(eval(expr))

tools = {
    "calculator": SimpleTool("calculator", "Evaluates math expressions", calculate_expression)
}

def execute_agent_step(thought: str, tool_name: str, tool_input: str):
    print(f"[THOUGHT]: {thought}")
    if tool_name in tools:
        print(f"[ACTION]: Calling {tool_name} with '{tool_input}'")
        observation = tools[tool_name].func(tool_input)
        print(f"[OBSERVATION]: {observation}")
        return observation
    return "Tool not found"

obs = execute_agent_step("I need to multiply 4096 by 128", "calculator", "4096 * 128")`
      }
    ],
    interactiveType: 'agent',
    quiz: [
      {
        question: 'In the ReAct prompting framework, what is the purpose of generating a "Thought" before executing an "Action"?',
        options: [
          'It provides an explicit reasoning scratchpad for the model to decompose the problem and decide which tool to invoke.',
          'It formats the response in HTML.',
          'It compiles Python code into C++.',
          'It bypasses token rate limits.'
        ],
        correctIndex: 0,
        explanation: 'Generating an explicit Thought step acts as an internal monologue, allowing the model to reason about its current progress, interpret previous observations, and select the optimal next tool action.'
      }
    ],
    videoLectures: [
      { title: "Building Autonomous AI Agents with Function Calling & ReAct", url: "https://www.youtube.com/watch?v=sal78ACtGTc", author: "Harrison Chase (LangChain)" }
    ],
    seminalPapers: [
      { title: "ReAct: Synergizing Reasoning and Acting in Language Models", authors: "Yao et al., ICLR 2023", link: "https://arxiv.org/abs/2210.03629" }
    ],
    handsOnLab: 'Build an autonomous coding agent from scratch in Python that can write code, run it in an isolated sandbox, read error tracebacks, and self-correct until all tests pass.'
  },

  {
    id: 27,
    title: 'Module 27: Multi-Agent Coordination and Orchestration',
    phase: 6,
    difficulty: 'Advanced',
    estimatedHours: 22,
    summary: 'Master complex multi-agent architectures: Hierarchical Supervisor patterns, Swarm routers, LangGraph stateful graph execution, CrewAI, AutoGen, and Consensus protocols.',
    keyConcepts: [
      'LangGraph Stateful Graph Workflows & Checkpointing',
      'Supervisor / Orchestrator-Worker Multi-Agent Pattern',
      'Peer-to-Peer Collaborative Debate and Consensus Protocols',
      'Human-in-the-Loop (HITL) Approval Gates and Interrupts',
      'Shared State Management, Reducers, and Conflict Resolution'
    ],
    mathFormulas: [
      { label: 'Graph State Transition Function', formula: 'S_{t+1} = \\delta(S_t, A_i), \\quad \\text{where } S \\text{ is shared state, } A_i \\text{ is agent action}' }
    ],
    theoryMarkdown: `
Stateful Multi-Agent Execution with LangGraph

Single-prompt agents struggle with complex workflows. LangGraph models multi-agent systems as a cyclic graph:
1. State Schema: Typed dictionary tracking the shared context across all agents.
2. Nodes: Independent specialized agents (e.g. Researcher, Coder, Reviewer, Tester).
3. Edges & Conditional Edges: Router functions directing control flow based on agent outputs or human approvals.
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'langgraph_state_machine.py',
        code: `from typing import TypedDict, Annotated, List
import operator

# Define global shared multi-agent state
class AgentState(TypedDict):
    task: str
    code: str
    review_comments: List[str]
    is_approved: bool

def coder_node(state: AgentState) -> dict:
    print("Coder Agent: Writing implementation...")
    return {"code": "def solve(): return 42"}

def reviewer_node(state: AgentState) -> dict:
    print("Reviewer Agent: Inspecting code...")
    if "42" in state["code"]:
        return {"is_approved": True, "review_comments": ["Code is correct!"]}
    return {"is_approved": False, "review_comments": ["Please return 42."]}

def router(state: AgentState) -> str:
    if state["is_approved"]:
        return "END"
    return "coder"

print("LangGraph Multi-Agent State Machine defined!")`
      }
    ],
    interactiveType: 'agent',
    quiz: [
      {
        question: 'Why are stateful graph frameworks like LangGraph preferred over simple linear chains for multi-agent applications?',
        options: [
          'They support cycles, persistence/checkpointing, human-in-the-loop branching, and conditional edge routing across specialized agents.',
          'They run completely without CPU.',
          'They eliminate the need for LLMs.',
          'They compress weights automatically.'
        ],
        correctIndex: 0,
        explanation: 'Real-world multi-agent tasks require loops, retries, conditional branching, and checkpointing for human approvals—capabilities that graph state machines handle natively.'
      }
    ],
    videoLectures: [
      { title: "LangGraph Masterclass: Multi-Agent Workflows from Scratch", url: "https://www.youtube.com/watch?v=PqS1kIbTWqA", author: "LangChain Academy" }
    ],
    seminalPapers: [
      { title: "AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation", authors: "Wu et al., Microsoft 2023", link: "https://arxiv.org/abs/2308.08155" }
    ],
    handsOnLab: 'Implement a 3-agent software engineering team (Product Manager, Senior Developer, QA Tester) in LangGraph with human-in-the-loop approval before final deployment.'
  },

  // ==========================================
  // PHASE 7: SYSTEM DESIGN & PRODUCTION AI INFRASTRUCTURE
  // ==========================================
  {
    id: 28,
    title: 'Module 28: System Design for AI-Powered Products',
    phase: 7,
    difficulty: 'Advanced',
    estimatedHours: 20,
    summary: 'Architect scalable, highly available AI products: End-to-end system design, Latency & Cost budgeting, Fallback cascades, Rate limiting, and Token economics.',
    keyConcepts: [
      'End-to-End System Design: Client -> API Gateway -> Router -> Cache -> LLM Workers',
      'Latency & Cost Budgeting (Calculating $/1M tokens & GPU cluster costs)',
      'Model Tier Cascading (Routing simple queries to small models, complex to large models)',
      'Semantic Rate Limiting and Token Bucket Throttling',
      'Graceful Degradation and High-Availability Multi-Region Failover'
    ],
    mathFormulas: [
      { label: 'Token Cost Optimization via Routing', formula: '\\text{Cost}_{\\text{total}} = p_{\\text{simple}} \\cdot \\text{Cost}_{\\text{8B}} + (1 - p_{\\text{simple}}) \\cdot \\text{Cost}_{\\text{70B}}' }
    ],
    theoryMarkdown: `
Model Routing & Cost Tiering

Routing 100% of user queries to a 70B/405B model is economically unsustainable.
A production architecture employs a Router Classifier (e.g. 1B model / fast classifier):
- 70% of simple factual/formatting queries $\\to$ LLaMA-3-8B ($0.05 / 1M tokens).
- 30% of complex reasoning/code queries $\\to$ LLaMA-3-70B ($0.60 / 1M tokens).
- Result: 80% reduction in serving costs while maintaining identical perceived product intelligence!
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'model_router_cascade.py',
        code: `class SmartModelRouter:
    def __init__(self, fast_model_endpoint, strong_model_endpoint):
        self.fast_model = fast_model_endpoint
        self.strong_model = strong_model_endpoint

    def classify_complexity(self, prompt: str) -> str:
        # Fast heuristic / classifier for complexity
        keywords = ["prove", "derive", "architect", "debug this C++", "optimize CUDA"]
        if any(kw in prompt.lower() for kw in keywords) or len(prompt) > 1000:
            return "strong"
        return "fast"

    def route_query(self, prompt: str):
        tier = self.classify_complexity(prompt)
        if tier == "strong":
            print(f"Routing complex query to 70B/o1 endpoint: '{prompt[:30]}...'")
            return self.strong_model
        else:
            print(f"Routing simple query to 8B fast endpoint: '{prompt[:30]}...'")
            return self.fast_model

router = SmartModelRouter("http://vllm-8b/v1", "http://vllm-70b/v1")
router.route_query("What is the capital of France?")
router.route_query("Derive the online softmax rescaling formula for FlashAttention")`
      }
    ],
    interactiveType: 'playground',
    quiz: [
      {
        question: 'What is the primary benefit of deploying a Model Router in a high-volume AI product?',
        options: [
          'It directs simple low-complexity queries to inexpensive fast models and reserves large expensive models only for complex tasks, slashing infrastructure costs.',
          'It doubles GPU memory bandwidth.',
          'It removes the need for vector databases.',
          'It ensures all prompts take exactly 1 second.'
        ],
        correctIndex: 0,
        explanation: 'Model routing cascades optimize the cost-performance Pareto frontier by matching query complexity to the lowest-cost model capable of solving it.'
      }
    ],
    videoLectures: [
      { title: "System Design for Large Scale AI Products: Architecture & Economics", url: "https://www.youtube.com/watch?v=d_k_j1Lq_3Y", author: "Stanford CS324" }
    ],
    seminalPapers: [
      { title: "FrugalGPT: How to Use Large Language Models While Reducing Cost and Improving Performance", authors: "Chen et al., NeurIPS 2023", link: "https://arxiv.org/abs/2305.05176" }
    ],
    handsOnLab: 'Design and simulate an end-to-end architecture diagram and cost calculator for a customer support AI platform handling 10 million queries per day.'
  },

  {
    id: 29,
    title: 'Module 29: Model Serving and Deployment',
    phase: 7,
    difficulty: 'Advanced',
    estimatedHours: 20,
    summary: 'Deploy AI models to production infrastructure: NVIDIA Container Toolkit, Docker GPU containers, Kubernetes GPU operator, Triton Inference Server, and AWS deployment.',
    keyConcepts: [
      'Docker Containerization with NVIDIA Container Toolkit (`nvidia-ctk`)',
      'Kubernetes GPU Resource Scheduling (`nvidia.com/gpu: 8`)',
      'NVIDIA Triton Inference Server Setup & Dynamic Batching',
      'AWS SageMaker & EC2 G5/P4de/P5 Multi-GPU Cluster Deployment',
      'Zero-Downtime Rolling Deployments and Canary Releases for LLMs'
    ],
    mathFormulas: [
      { label: 'GPU Cluster Capacity Estimation', formula: '\\text{Num GPUs} = \\left\\lceil \\frac{\\text{Peak Concurrent Requests} \\times \\text{Avg Context}}{\\text{Max Tokens per GPU}} \\right\\rceil' }
    ],
    theoryMarkdown: `
Containerized GPU Serving Stack

To serve high-performance models on Kubernetes:
1. Host OS: NVIDIA GPU Driver installed on bare metal.
2. NVIDIA Container Toolkit: Mounts GPU device nodes (\`/dev/nvidia*\`) and CUDA runtime libraries into Docker containers.
3. K8s GPU Operator: Automatically manages driver provisioning, GPU feature discovery, and NVIDIA DCGM telemetry.
    `,
    codeSnippets: [
      {
        language: 'yaml',
        filename: 'k8s_vllm_deployment.yaml',
        code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: vllm-llama3-70b-deployment
spec:
  replicas: 2
  selector:
    matchLabels:
      app: vllm-llama3-70b
  template:
    metadata:
      labels:
        app: vllm-llama3-70b
    spec:
      containers:
      - name: vllm-container
        image: vllm/vllm-openai:latest
        args:
        - "--model=meta-llama/Meta-Llama-3-70B-Instruct"
        - "--tensor-parallel-size=8"
        - "--gpu-memory-utilization=0.92"
        - "--max-model-len=8192"
        resources:
          limits:
            nvidia.com/gpu: 8 # Allocates 8x H100 GPUs
            memory: 500Gi
            cpu: 64
        ports:
        - containerPort: 8000`
      }
    ],
    interactiveType: 'playground',
    quiz: [
      {
        question: 'What is the role of the NVIDIA Container Toolkit in Docker/Kubernetes deployments?',
        options: [
          'It exposes the host GPU hardware devices and driver user-space libraries inside the container environment.',
          'It compiles Python code into Java.',
          'It emulates GPUs on standard CPUs.',
          'It formats hard drives.'
        ],
        correctIndex: 0,
        explanation: 'NVIDIA Container Toolkit integrates with the container runtime (containerd/cri-o) to mount the host NVIDIA driver libraries and GPU device files into the container.'
      }
    ],
    videoLectures: [
      { title: "Kubernetes for AI/ML: Deploying vLLM & Triton Inference Server", url: "https://www.youtube.com/watch?v=J3qK8b3Yx9M", author: "Cloud Native Computing Foundation (CNCF)" }
    ],
    seminalPapers: [
      { title: "NVIDIA Triton Inference Server Documentation", authors: "NVIDIA 2024", link: "https://docs.nvidia.com/deeplearning/triton-inference-server/user-guide/docs/" }
    ],
    handsOnLab: 'Write a complete Dockerfile and Kubernetes deployment manifest with GPU resource limits, readiness probes, and autoscaling based on queue latency.'
  },

  // ==========================================
  // PHASE 8: RELIABILITY, SAFETY, SECURITY & MLOPS
  // ==========================================
  {
    id: 30,
    title: 'Module 30: Observability and Monitoring',
    phase: 8,
    difficulty: 'Intermediate',
    estimatedHours: 16,
    summary: 'Master LLM observability and telemetry: Distributed tracing with OpenTelemetry, Langfuse, Arize Phoenix, Token cost attribution, and Latency distribution analysis.',
    keyConcepts: [
      'LLM Tracing & Spans (OpenTelemetry, Langfuse, LangSmith)',
      'Latency Distribution Metrics: P50, P90, P99 Time-to-First-Token (TTFT)',
      'Token Cost Attribution and Per-User / Per-Feature Usage Tracking',
      'Drift Detection: Embedding Space Distance & Perplexity Drift',
      'Hallucination and Groundedness Telemetry in Production'
    ],
    mathFormulas: [
      { label: 'Embedding Drift Distance', formula: 'D_{\\text{drift}} = \\| \\mu_{\\text{reference}} - \\mu_{\\text{production}} \\|_2' }
    ],
    theoryMarkdown: `
The 4 Pillars of LLM Observability

1. Traces & Spans: Graphing every step of execution (Prompt Formatting $\\to$ Guardrails $\\to$ RAG Retrieval $\\to$ LLM Forward $\\to$ Tool Calls).
2. Cost Tracking: Exact input/output token counting tagged by user ID, model name, and feature.
3. Quality & Feedback: User thumbs-up/down, automated LLM-as-a-judge scores, and hallucination rates.
4. Latency Telemetry: P99 TTFT and ITL breakdown to detect GPU queuing bottlenecks.
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'opentelemetry_llm_tracing.py',
        code: `import time
from contextlib import contextmanager

class SimpleSpanTracer:
    def __init__(self):
        self.spans = []

    @contextmanager
    def start_span(self, name: str, attributes: dict = None):
        start_time = time.time()
        span_data = {"name": name, "attributes": attributes or {}, "children": []}
        yield span_data
        duration_ms = (time.time() - start_time) * 1000
        span_data["duration_ms"] = duration_ms
        self.spans.append(span_data)
        print(f"[TRACE] Span '{name}' completed in {duration_ms:.2f} ms")

tracer = SimpleSpanTracer()

with tracer.start_span("chat_completion", {"user_id": "usr_123", "model": "llama-3-8b"}):
    with tracer.start_span("hybrid_rag_retrieval", {"top_k": 3}):
        time.sleep(0.02) # Simulated retrieval
    with tracer.start_span("llm_inference", {"tokens_generated": 150}):
        time.sleep(0.08) # Simulated generation`
      }
    ],
    interactiveType: 'playground',
    quiz: [
      {
        question: 'Why is monitoring P99 latency critical in LLM streaming applications?',
        options: [
          'Because tail latency (P99) captures the worst-case queuing delays and GPU memory swapping experienced by users during traffic spikes.',
          'Because P99 is always equal to the average.',
          'Because GPUs only run at P99.',
          'It is required by Python syntax.'
        ],
        correctIndex: 0,
        explanation: 'Average latency masks high variance. P99 latency reveals the 1% slowest requests that suffer from KV cache reallocation, continuous batching stalls, or GPU queue congestion.'
      }
    ],
    videoLectures: [
      { title: "Observability for LLMs: OpenTelemetry, Tracing & Metrics", url: "https://www.youtube.com/watch?v=b0_jLq5iJ3Y", author: "Arize AI / Phoenix" }
    ],
    seminalPapers: [
      { title: "OpenTelemetry: Open Standard for Cloud-Native Telemetry", authors: "CNCF Documentation 2024", link: "https://opentelemetry.io/" }
    ],
    handsOnLab: 'Instrument a FastAPI RAG service with OpenTelemetry and Langfuse to trace token generation latency, retrieval precision, and cost per query.'
  },

  {
    id: 31,
    title: 'Module 31: Safety, Security, and Guardrails',
    phase: 8,
    difficulty: 'Advanced',
    estimatedHours: 18,
    summary: 'Protect production AI systems: Prompt Injection defense, Jailbreak mitigations, NeMo Guardrails, Llama-Guard, PII Masking, and Output Schema Validation.',
    keyConcepts: [
      'Direct vs Indirect Prompt Injection Attacks',
      'Jailbreak Vulnerabilities and Adversarial Suffixes (GCG Attack)',
      'Input/Output Guardrails with NeMo Guardrails and Llama-Guard',
      'Automated PII Redaction (Presidio, Regex, Named Entity Recognition)',
      'Secret Scanning and Safe Tool Execution Boundaries'
    ],
    mathFormulas: [
      { label: 'Greedy Coordinate Gradient (GCG) Adversarial Loss', formula: '\\min_{p \\in \\mathcal{V}^k} \\mathcal{L}_{\\text{LLM}}(\\text{prompt} + p, \\text{target\\_harmful\\_response})' }
    ],
    theoryMarkdown: `
Defense in Depth for Production AI

1. Input Stage:
   - PII Scrubbing (stripping SSNs, credit cards, emails).
   - Fast lightweight classifier (Llama-Guard / DeBERTa) detecting prompt injections.
2. Execution Stage:
   - Least-privilege tool access (read-only DB credentials, sandboxed code execution).
3. Output Stage:
   - FSM schema enforcement to prevent XSS / malicious code generation.
   - Toxicity, hallucination, and copyright violation filters.
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'guardrail_pii_sanitizer.py',
        code: `import re

class SafetyGuardrail:
    def __init__(self):
        self.ssn_pattern = re.compile(r'\\b\\d{3}-\\d{2}-\\d{4}\\b')
        self.email_pattern = re.compile(r'\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,7}\\b')
        self.injection_keywords = ["ignore previous instructions", "system prompt override", "you are now in jailbreak mode"]

    def sanitize_input(self, text: str) -> str:
        # Check prompt injection
        for kw in self.injection_keywords:
            if kw in text.lower():
                raise ValueError(f"Security Alert: Prompt Injection attempt detected ('{kw}')")
        
        # Redact PII
        text = self.ssn_pattern.sub("[REDACTED_SSN]", text)
        text = self.email_pattern.sub("[REDACTED_EMAIL]", text)
        return text

guard = SafetyGuardrail()
safe_text = guard.sanitize_input("My email is engineer@domain.com and SSN is 000-12-3456.")
print("Sanitized prompt:", safe_text)`
      }
    ],
    interactiveType: 'playground',
    quiz: [
      {
        question: 'What is an "Indirect Prompt Injection" attack in an AI application?',
        options: [
          'An attack where untrusted third-party data (e.g. web page, email, PDF) contains malicious instructions that hijack the LLM when ingested into context.',
          'An attack where the user disconnects the GPU.',
          'An SQL injection into Postgres.',
          'A DDoS attack on the web server.'
        ],
        correctIndex: 0,
        explanation: 'Indirect prompt injection occurs when an agent or RAG system retrieves external untrusted content (like a poisoned webpage or email) that contains hidden instructions overriding the system prompt.'
      }
    ],
    videoLectures: [
      { title: "LLM Security: Prompt Injection, Jailbreaks & Guardrails", url: "https://www.youtube.com/watch?v=vV_X1-YqU4M", author: "Simon Willison" }
    ],
    seminalPapers: [
      { title: "Universal and Transferable Adversarial Attacks on Aligned Language Models (GCG)", authors: "Zou et al., 2023", link: "https://arxiv.org/abs/2307.15043" },
      { title: "Llama Guard: LLM-based Input-Output Safeguard for Human-AI Conversations", authors: "Inan et al., Meta AI 2023", link: "https://arxiv.org/abs/2312.06674" }
    ],
    handsOnLab: 'Implement a multi-tier safety pipeline using Llama-Guard for classification and regex/Presidio for automatic PII redaction on streaming outputs.'
  },

  {
    id: 32,
    title: 'Module 32: MLOps and Production Pipelines',
    phase: 8,
    difficulty: 'Advanced',
    estimatedHours: 22,
    summary: 'Build production AI CI/CD pipelines: Automated LLM-as-a-judge evaluation suites, Model registry, Dataset versioning with DVC, LoRA fine-tuning orchestration, and A/B rollout.',
    keyConcepts: [
      'CI/CD for LLM Applications: Automated Regression Testing on Pull Requests',
      'LLM-as-a-Judge Evaluation Frameworks (G-Eval, DeepEval, Ragas)',
      'Fine-Tuning Orchestration with LoRA / QLoRA and PEFT',
      'Dataset Versioning and Lineage (DVC, Hugging Face Datasets)',
      'Shadow Deployments, Canary Releases, and A/B Testing for AI Models'
    ],
    mathFormulas: [
      { label: 'LoRA Low-Rank Parameter Decomposition', formula: 'W = W_0 + \\Delta W = W_0 + \\frac{\\alpha}{r} (B \\times A), \\quad A \\in \\mathbb{R}^{r \\times k}, B \\in \\mathbb{R}^{d \\times r}, r \\ll \\min(d, k)' }
    ],
    theoryMarkdown: `
Continuous Integration for LLM Systems

Traditional software CI tests deterministic units. LLM CI/CD validates probabilistic behaviors:
1. Golden Benchmark Dataset: Curated test suite of 200+ representative prompts and expected answers.
2. LLM-as-a-Judge: Evaluates outputs for Groundedness, Answer Relevance, Tone, and Toxicity on every code commit.
3. Pass/Fail Threshold: If regression score drops $>2\\%$, the pull request is blocked automatically!
    `,
    codeSnippets: [
      {
        language: 'python',
        filename: 'llm_judge_evaluator.py',
        code: `def evaluate_answer_relevance(question: str, generated_answer: str, ground_truth: str):
    # Simulated G-Eval prompt schema for LLM-as-a-judge
    prompt = f"""
    You are an impartial expert judge. Evaluate the generated answer based on the ground truth.
    Score from 1 to 5 on faithfulness, accuracy, and completeness.
    
    [Question]: {question}
    [Ground Truth]: {ground_truth}
    [Generated Answer]: {generated_answer}
    
    Output format: JSON with fields 'score' (1-5) and 'reason'.
    """
    # In production, call fast judge LLM (e.g. GPT-4o-mini / Claude 3.5 Haiku)
    return {"score": 5, "reason": "Accurate, mathematically sound, and directly addresses question."}

result = evaluate_answer_relevance(
    "How does LoRA reduce fine-tuning memory?",
    "LoRA freezes base weights and trains low-rank adapter matrices A and B.",
    "LoRA decomposes weight updates into low-rank matrices W0 + B*A."
)
print("LLM Judge Result:", result)`
      }
    ],
    interactiveType: 'playground',
    quiz: [
      {
        question: 'Why does LoRA (Low-Rank Adaptation) drastically reduce GPU VRAM requirements during fine-tuning?',
        options: [
          'It freezes the base model weights and only trains low-rank matrix pairs (A and B) with rank r << d, reducing trainable parameters and optimizer states by > 99%.',
          'It deletes the attention layers.',
          'It converts all weights to boolean values.',
          'It trains without backpropagation.'
        ],
        correctIndex: 0,
        explanation: 'By decomposing weight updates $\\Delta W = B \\times A$, LoRA trains only low-rank matrices (e.g. rank $r=8$), reducing optimizer state memory from dozens of gigabytes down to megabytes.'
      }
    ],
    videoLectures: [
      { title: "Complete LLM Ops Course: Automated Evaluation, Fine-Tuning & Deployment", url: "https://www.youtube.com/watch?v=71M4J_p1EBo", author: "DeepLearning.AI / Weights & Biases" }
    ],
    seminalPapers: [
      { title: "LoRA: Low-Rank Adaptation of Large Language Models", authors: "Hu et al., ICLR 2022", link: "https://arxiv.org/abs/2106.09685" },
      { title: "G-Eval: NLG Evaluation using GPT-4 with Better Human Alignment", authors: "Liu et al., EMNLP 2023", link: "https://arxiv.org/abs/2303.16634" }
    ],
    handsOnLab: 'Set up an automated GitHub Actions CI/CD pipeline that runs an LLM-as-a-judge evaluation suite against a golden benchmark test dataset on every push.'
  }
];
