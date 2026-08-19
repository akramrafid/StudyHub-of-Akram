import React from 'react';
import { Sparkles, Layers, BookOpen, ChevronRight, Zap, Info, AlertTriangle, Lightbulb } from 'lucide-react';
import MathFormula from './MathFormula';
import CodeBlock from './CodeBlock';

// Clean emojis and raw symbol artifacts from text
export const cleanEmojis = (str) => {
  if (!str) return '';
  return str
    .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E0}-\u{1F1FF}\u{1F900}-\u{1F9FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2B50}\u{2728}\u{2713}\u{2714}\u{26A0}\u{26A1}\u{1F4A1}\u{2318}]/gu, '')
    .replace(/[💡⚡⚠️✓✦★⌘✅🚀🤖🧠🔍📊⚙⏱]/g, '');
};

// Inline parser for bold, inline code, and KaTeX math formulas
export const renderInlineMarkdown = (text) => {
  if (!text) return null;
  const sanitized = cleanEmojis(text);

  // Split by math $...$, bold **...**, and inline code `...`
  const regex = /(\$[^$]+\$|\*\*[^*]+\*\*|`[^`]+`)/g;
  const parts = sanitized.split(regex);

  return parts.map((part, index) => {
    if (!part) return null;

    // Inline math $formula$
    if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
      const math = part.slice(1, -1);
      return (
        <MathFormula
          key={index}
          math={math}
          className="inline-math text-cyan-300 font-mono text-xs px-1 py-0.5 rounded bg-cyan-950/40 border border-cyan-800/40"
        />
      );
    }

    // Bold text **bold**
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      const inner = part.slice(2, -2);
      return (
        <strong key={index} className="text-white font-semibold">
          {renderInlineMarkdown(inner)}
        </strong>
      );
    }

    // Inline code `code`
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      const inner = part.slice(1, -1);
      return (
        <code
          key={index}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-800/90 text-cyan-300 font-mono text-[11px] border border-slate-700/60"
        >
          {inner}
        </code>
      );
    }

    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
};

export const MarkdownRenderer = ({ content, className = '' }) => {
  if (!content) return null;

  const lines = content.split('\n');
  const elements = [];
  let inCodeBlock = false;
  let codeBlockLanguage = 'python';
  let codeBlockLines = [];

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // Code Block Fence Start/End
    if (trimmed.startsWith('```')) {
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeBlockLanguage = trimmed.replace(/^```/, '').trim() || 'python';
        codeBlockLines = [];
      } else {
        inCodeBlock = false;
        elements.push(
          <div key={`code-${i}`} className="my-4">
            <CodeBlock
              code={codeBlockLines.join('\n')}
              language={codeBlockLanguage}
              filename={`${codeBlockLanguage.toUpperCase()} IMPLEMENTATION`}
            />
          </div>
        );
        codeBlockLines = [];
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockLines.push(rawLine);
      continue;
    }

    // Horizontal Rule *** or --- or ___
    if (/^(\*{3,}|-{3,}|_{3,})$/.test(trimmed)) {
      elements.push(
        <div key={`hr-${i}`} className="h-px w-full bg-slate-800/80 my-5" />
      );
      continue;
    }

    // Skip empty lines
    if (!trimmed) {
      continue;
    }

    // Block Math $$ ... $$
    if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length > 4) {
      const math = trimmed.slice(2, -2).trim();
      elements.push(
        <div key={`block-math-${i}`} className="my-4 p-4 rounded-xl bg-slate-950/90 border border-slate-800 shadow-lg flex justify-center overflow-x-auto">
          <MathFormula math={math} block={true} />
        </div>
      );
      continue;
    }

    // Blockquote / Callout (> Note: ...)
    if (trimmed.startsWith('>')) {
      const calloutText = trimmed.replace(/^>\s*/, '');
      elements.push(
        <div key={`callout-${i}`} className="my-3 p-4 rounded-xl bg-cyan-950/20 border-l-4 border-cyan-500 border-t border-r border-b border-cyan-900/30 text-xs sm:text-sm text-cyan-200 leading-relaxed font-sans">
          <div className="flex items-start gap-2.5">
            <Info size={16} className="text-cyan-400 shrink-0 mt-0.5" />
            <div className="flex-1">{renderInlineMarkdown(calloutText)}</div>
          </div>
        </div>
      );
      continue;
    }

    // Headings
    if (trimmed.startsWith('#### ')) {
      const title = trimmed.replace(/^####\s+/, '');
      elements.push(
        <div key={`h4-${i}`} className="flex items-center gap-2 pt-3 pb-1 mb-1">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
          <h5 className="text-xs sm:text-sm font-bold text-cyan-300 font-mono tracking-wide">
            {renderInlineMarkdown(title)}
          </h5>
        </div>
      );
      continue;
    }

    if (trimmed.startsWith('### ')) {
      const title = trimmed.replace(/^###\s+/, '');
      elements.push(
        <div key={`h3-${i}`} className="flex items-center gap-2 pt-4 pb-1.5 border-b border-slate-800/80 mb-2.5">
          <Sparkles size={15} className="text-cyan-400 shrink-0" />
          <h4 className="text-sm sm:text-base font-bold text-white tracking-tight font-display">
            {renderInlineMarkdown(title)}
          </h4>
        </div>
      );
      continue;
    }

    if (trimmed.startsWith('## ')) {
      const title = trimmed.replace(/^##\s+/, '');
      elements.push(
        <div key={`h2-${i}`} className="flex items-center gap-2 pt-5 pb-2 border-b border-slate-800 mb-3">
          <Layers size={17} className="text-cyan-400 shrink-0" />
          <h3 className="text-base sm:text-lg font-extrabold text-white tracking-tight font-display">
            {renderInlineMarkdown(title)}
          </h3>
        </div>
      );
      continue;
    }

    if (trimmed.startsWith('# ')) {
      const title = trimmed.replace(/^#\s+/, '');
      elements.push(
        <div key={`h1-${i}`} className="flex items-center gap-2.5 pt-6 pb-2.5 border-b border-slate-800 mb-4">
          <BookOpen size={19} className="text-cyan-400 shrink-0" />
          <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight font-display">
            {renderInlineMarkdown(title)}
          </h2>
        </div>
      );
      continue;
    }

    // Numbered List Items (1. Item)
    const numberedMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (numberedMatch) {
      const num = numberedMatch[1];
      const itemText = numberedMatch[2];
      elements.push(
        <div key={`num-${i}`} className="flex items-start gap-3 my-2 text-xs sm:text-sm">
          <span className="w-5 h-5 rounded-md bg-cyan-950 text-cyan-400 border border-cyan-800/80 font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
            {num}
          </span>
          <div className="flex-1 text-slate-300 leading-relaxed font-sans">
            {renderInlineMarkdown(itemText)}
          </div>
        </div>
      );
      continue;
    }

    // Bullet List Items (- Item or * Item)
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const itemText = trimmed.replace(/^[-*]\s+/, '');
      elements.push(
        <div key={`bullet-${i}`} className="flex items-start gap-2.5 my-1.5 text-xs sm:text-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-2 shrink-0" />
          <div className="flex-1 text-slate-300 leading-relaxed font-sans">
            {renderInlineMarkdown(itemText)}
          </div>
        </div>
      );
      continue;
    }

    // Standard Paragraph
    elements.push(
      <p key={`p-${i}`} className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans my-2.5">
        {renderInlineMarkdown(trimmed)}
      </p>
    );
  }

  return (
    <div className={`space-y-1.5 ${className}`}>
      {elements}
    </div>
  );
};

export default React.memo(MarkdownRenderer);
