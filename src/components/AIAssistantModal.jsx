import React, { useState } from 'react';
import { X, Bot, Send, Sparkles } from 'lucide-react';

export const AIAssistantModal = ({ isOpen, onClose, currentModule, language = 'bn' }) => {
  const isBn = language === 'bn';

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: isBn
        ? `আসসালামু আলাইকুম / স্বাগতম! আমি **Akram AI Mentor (TensorBot)**, StudyHub of Akram-এর এআই ইঞ্জিনিয়ারিং মেন্টর। PyTorch ফ্রেমওয়ার্ক ইন্টারনালস, CUDA কার্নেল, ট্রাইটন (Triton), FlashAttention-3, PagedAttention (vLLM), মাল্টি-এজেন্ট সিস্টেমস বা ৩২টি মডিউলের যেকোনো গভীর থিওরি ও কোড সহজ বাংলায় জানতে যেকোনো প্রশ্ন করুন!`
        : `Hello! I am **Akram AI Mentor (TensorBot)** on StudyHub of Akram. Ask me anything about CUDA kernels, PagedAttention, Triton block programming, FlashAttention-3, Multi-Agent LangGraph systems, or any of the 32 curriculum modules!`
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  if (!isOpen) return null;

  const quickPrompts = isBn
    ? [
        "ফ্ল্যাশঅ্যাটেনশন কীভাবে মেমোরি বাঁচায় ও স্পিড বাড়ায়?",
        "CUDA শেয়ার্ড মেমোরিতে ব্যাংক কনফ্লিক্ট কীভাবে সমাধান করা হয়?",
        "PagedAttention এবং vLLM কীভাবে কাজ করে?",
        "OpenAI Triton দিয়ে Fused Softmax লেখার নিয়ম কী?"
      ]
    : [
        "How does FlashAttention avoid O(N^2) memory in HBM?",
        "Explain CUDA Shared Memory bank conflicts and padding.",
        "How does PagedAttention map virtual blocks to physical VRAM in vLLM?",
        "Show me a Triton kernel template for fused Softmax."
      ];

  const handleSend = (textToSend = null) => {
    const query = textToSend || inputValue;
    if (!query.trim()) return;

    const newMessages = [...messages, { role: 'user', text: query }];
    setMessages(newMessages);
    if (!textToSend) setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      let reply = "";
      const lower = query.toLowerCase();

      if (lower.includes("flashattention") || lower.includes("o(n^2)") || lower.includes("ফ্ল্যাশঅ্যাটেনশন")) {
        reply = isBn
          ? `সহজ বাংলায় FlashAttention-এর কার্যপদ্ধতি:

1. মেমোরি জ্যামের মূল কারণ: সাধারণ অ্যাটেনশনে Q x K^T গুণ করলে N x N সাইজের একটি বিশাল ম্যাট্রিক্স তৈরি হয়। বড় কনটেক্সট হলে এটি জিপিইউর মেইন মেমোরি (HBM)-তে বারবার লিখতে ও পড়তে গিয়ে ৯০% সময় নষ্ট হয়।
2. SRAM টায়লিং (Tiling): FlashAttention পুরো ম্যাট্রিক্স একবারে তৈরি না করে ছোট ছোট ব্লকে ভাগ করে জিপিইউর অন-চিপ ফাস্ট মেমোরিতে (SRAM) নিয়ে আসে।
3. অনলাইন সফটম্যাক্স (Online Softmax): পুরো সিকোয়েন্স শেষ হওয়ার অপেক্ষা না করে, ধাপে ধাপে সফটম্যাক্স গণনা ও রিস্কেল করে একবারে ফাইনাল আউটপুট তৈরি করে।

ফলাফল: কোনো N x N ম্যাট্রিক্স HBM মেমোরিতে সেভই হয় না, ফলে মেমোরি O(N^2) থেকে কমে O(N) হয় এবং গতি ২ থেকে ৪ গুণ বৃদ্ধি পায়!`
          : `FlashAttention avoids writing the full N x N intermediate attention matrix to slow High-Bandwidth Memory (HBM) by:
1. SRAM Tiling: Partitioning Q, K, V into sub-blocks that fit within fast on-chip SRAM (~19 TB/s).
2. Online Softmax: Incrementally computing softmax without full materialization.
3. Speedup: Achieves 2x to 4x faster wall-clock speed while slashing peak memory from O(N^2) to O(N).`;
      } else if (lower.includes("bank conflict") || lower.includes("shared memory") || lower.includes("cuda") || lower.includes("ব্যাংক কনফ্লিক্ট")) {
        reply = isBn
          ? `CUDA শেয়ার্ড মেমোরি ও ব্যাংক কনফ্লিক্ট সহজ ব্যাখ্যা:

- হার্ডওয়্যার বিন্যাস: জিপিইউর শেয়ার্ড মেমোরি ৩২টি স্বতন্ত্র ব্যাংকে (Bank 0 থেকে 31) ভাগ করা থাকে।
- সমস্যা (কনফ্লিক্ট): একটি ওয়ার্পের ৩২ জন থ্রেড যদি একই সময়ে আলাদা ঠিকানায় কিন্তু একই ব্যাংকে ডাটা চায়, তখন মেমোরি কন্ট্রোলার প্যারালাল কাজ করতে পারে না; সিরিয়ালে একে একে ডাটা দিতে হয়। ফলে জিপিইউ থমকে যায়।
- প্যাডিং দিয়ে সমাধান:
__shared__ float tile[32][33];

এই সামান্য ১ ঘর প্যাডিং যোগ করলেই প্রতিটি সারি ১ ব্যাংক সরে যায় এবং ব্যাংক কনফ্লিক্ট সম্পূর্ণ দূর হয়ে সর্বোচ্চ ব্যান্ডউইথ পাওয়া যায়!`
          : `CUDA Shared Memory Bank Conflicts Explained:
Shared memory has 32 independent banks. Padding 2D tiles (e.g. tile[32][33]) eliminates conflicts and restores full 1-cycle peak bandwidth.`;
      } else if (lower.includes("pagedattention") || lower.includes("vllm") || lower.includes("virtual") || lower.includes("পেজডঅ্যাটেনশন")) {
        reply = isBn
          ? `PagedAttention (vLLM) কীভাবে কাজ করে:

আগের সার্ভিং সিস্টেমে প্রতিটি ইউজারের জন্য সর্বোচ্চ কনটেক্সট মেমোরি আগে থেকেই ফিক্সড করে রাখা হতো, যার ফলে মেমোরির ৬০% থেকে ৮০% অপচয় হতো।

PagedAttention-এর সমাধান:
1. ভার্চুয়াল পেজিং: অপারেটিং সিস্টেম যেভাবে মেমোরি পেজ ম্যানেজ করে, ঠিক তেমনি KV ক্যাশকে ছোট ছোট ব্লকে (যেমন ১৬ টোকেন/ব্লক) ভাগ করা হয়।
2. ব্লক টেবিল: কোন টোকেন কোন ফিজিক্যাল ব্লকে আছে তার ম্যাপিং রাখে।
3. জিরো ফ্র্যাগমেন্টেশন: মেমোরির অপচয় কমে ৪% এর নিচে নেমে আসে এবং একই জিপিইউতে ৩ গুণ বেশি ইউজার সার্ভ করা যায়!`
          : `PagedAttention & vLLM Virtual Memory Internals:
Partitions KV cache into fixed virtual pages (e.g. 16 tokens/block), eliminating internal fragmentation and reducing memory waste to less than 4%.`;
      } else if (lower.includes("triton") || lower.includes("ট্রাইটন")) {
        reply = isBn
          ? `OpenAI Triton কেন এত জনপ্রিয়:

CUDA-তে ম্যানুয়াল থ্রেড হ্যান্ডলিং ও সিনক্রোনাইজেশন অত্যন্ত জটিল। Triton-এ সরাসরি 2D ব্লকে পাইথন সিনট্যাক্সে কোড লেখা যায় এবং কম্পাইলার নিজে থেকেই মেমোরি কোলেসিং ও টেনসর কোর অপটিমাইজেশন নিশ্চিত করে।`
          : `OpenAI Triton Block-Level Programming:
Operates on 2D tensor blocks with automatic shared memory management, PTX lowering, and zero bank conflicts.`;
      } else {
        reply = isBn
          ? `খুব সুন্দর প্রশ্ন! ${query} বিষয়টি StudyHub of Akram এআই ক্যারিয়ার ট্র্যাকের গুরুত্বপূর্ণ অধ্যায়।

- এটি মডেলের কম্পিউটেশনাল দক্ষতা ও মেমোরি অপটিমাইজেশন-এর সাথে ওতপ্রোতভাবে জড়িত।
- আপনি কি এই বিষয়ের ওপর কোনো সুনির্দিষ্ট কোড উদাহরণ বা গাণিতিক বিশ্লেষণ দেখতে চান?`
          : `Great question on ${query}! This is directly tied to our StudyHub of Akram AI Engineering curriculum. Would you like a tailored code snippet or a step-by-step mathematical breakdown?`;
      }

      setMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
      setIsTyping(false);
    }, 500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tensorbot-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl rounded-3xl glass-surface-elevated shadow-2xl flex flex-col h-[650px] max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 px-6 border-b border-white/[0.08] bg-black/20">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl glass-button text-[#1EC1CB] shadow-md">
              <Bot size={22} className="stroke-[2.5]" />
            </div>
            <div>
              <h2 id="tensorbot-title" className="text-sm font-bold text-white flex items-center gap-2 font-display">
                TensorBot: AI Engineering Mentor
                <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-[#1CC28A]/20 text-[#1CC28A] border border-[#1CC28A]/40 font-mono">
                  {isBn ? 'বাংলা রেডি' : 'Online'}
                </span>
              </h2>
              <p className="text-[11px] text-slate-400 font-sans">
                {currentModule ? `${isBn ? 'বর্তমান মডিউল:' : 'Context:'} ${currentModule.title}` : 'Mastering 32 AI Engineering Modules'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close mentor chat"
            className="p-2 rounded-xl glass-button text-slate-400 hover:text-white transition-all focus-ring-accessible"
          >
            <X size={18} />
          </button>
        </div>

        {/* Chat message body */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 text-xs font-mono">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-xl glass-button flex items-center justify-center text-[#1EC1CB] shrink-0">
                  <Bot size={16} />
                </div>
              )}
              <div
                className={`p-4 rounded-3xl max-w-[85%] leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-[#1EC1CB] to-[#1CC28A] text-slate-950 font-bold rounded-br-sm shadow-lg shadow-[#1EC1CB]/20'
                    : 'glass-card text-slate-100 rounded-bl-sm font-sans'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-[#1EC1CB] text-xs font-mono">
              <Sparkles size={14} className="animate-spin" />
              <span>{isBn ? 'TensorBot সহজ বাংলায় উত্তর প্রস্তুত করছে...' : 'TensorBot is formulating technical explanation...'}</span>
            </div>
          )}
        </div>

        {/* Quick prompt suggestions */}
        <div className="px-5 py-2.5 bg-black/25 border-t border-white/[0.06] flex gap-2 overflow-x-auto text-[11px] font-mono no-scrollbar">
          {quickPrompts.map((qp, i) => (
            <button
              key={i}
              onClick={() => handleSend(qp)}
              className="px-3 py-1.5 rounded-full glass-button text-slate-300 hover:text-white whitespace-nowrap text-xs transition-all"
            >
              {qp}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-3.5 bg-black/40 border-t border-white/[0.08] flex items-center gap-2">
          <input
            type="text"
            placeholder={isBn ? "পাইটর্চ, কুডা, ট্রাইটন, ফ্ল্যাশঅ্যাটেনশন, vLLM নিয়ে যেকোনো প্রশ্ন বাংলায় লিখুন..." : "Ask about PyTorch autograd, CUDA warps, Triton kernels, vLLM, RAG..."}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            className="flex-1 glass-input rounded-2xl px-4 py-3 text-xs text-slate-100 placeholder-slate-400 font-mono focus:outline-none"
          />
          <button
            onClick={() => handleSend()}
            disabled={!inputValue.trim()}
            className="p-3 rounded-2xl bg-gradient-to-r from-[#1EC1CB] to-[#1CC28A] hover:brightness-110 disabled:opacity-50 text-slate-950 font-bold transition-all shadow-lg shadow-[#1EC1CB]/30"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIAssistantModal;
