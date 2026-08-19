import React, { useState, useEffect, useCallback, useRef } from 'react';

export const IntroMemorialScreen = ({ onComplete }) => {
  const fullText = "In loving Memory of Jihad Hossain";
  const [displayText, setDisplayText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTypingDone, setIsTypingDone] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const hasFinishedRef = useRef(false);

  const handleFinish = useCallback(() => {
    if (hasFinishedRef.current) return;
    hasFinishedRef.current = true;
    setIsFadingOut(true);

    setTimeout(() => {
      onComplete?.();
    }, 700); // 700ms silky fade-out
  }, [onComplete]);

  // Typewriter effect character by character
  useEffect(() => {
    if (currentIndex < fullText.length) {
      const timeout = setTimeout(() => {
        setDisplayText((prev) => prev + fullText[currentIndex]);
        setCurrentIndex((prev) => prev + 1);
      }, 50); // 50ms per character
      return () => clearTimeout(timeout);
    } else {
      setIsTypingDone(true);
      // Quiet contemplation pause after typing completes, then silky fade-out
      const contemplationTimer = setTimeout(() => {
        handleFinish();
      }, 2200);
      return () => clearTimeout(contemplationTimer);
    }
  }, [currentIndex, fullText, handleFinish]);

  // Keyboard controls: Space, Enter, Escape or click to proceed immediately
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space' || e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        handleFinish();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleFinish]);

  return (
    <div
      role="dialog"
      aria-label="Memorial Tribute Screen to Jihad Hossain"
      aria-modal="true"
      onClick={handleFinish}
      className={`fixed inset-0 z-50 flex flex-col justify-between items-center p-8 sm:p-12 md:p-16 bg-[#04070d]/95 backdrop-blur-2xl text-slate-100 transition-all duration-700 ease-out cursor-pointer select-none overflow-hidden ${
        isFadingOut ? 'opacity-0 scale-[0.99] blur-[4px] pointer-events-none' : 'opacity-100 scale-100 blur-0'
      }`}
    >
      {/* Subtle minimalist ambient illumination */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] rounded-full bg-gradient-radial from-amber-500/[0.08] via-transparent to-transparent blur-[130px] pointer-events-none" />
      <div className="absolute top-1/3 left-1/3 w-[450px] h-[450px] rounded-full bg-gradient-radial from-[#1EC1CB]/[0.06] via-transparent to-transparent blur-[140px] pointer-events-none" />

      {/* Top Header Label */}
      <div className="relative z-10 w-full max-w-4xl flex items-center justify-between text-[11px] font-mono text-slate-400 tracking-[0.25em] uppercase">
        <span className="font-medium glass-pill px-3 py-1 text-slate-300">IN PERPETUAL REMEMBRANCE</span>
        <span className="hidden sm:inline glass-pill px-3 py-1 text-slate-400">STUDYHUB OF AKRAM</span>
      </div>

      {/* Center Text Typography Canvas */}
      <div className="relative z-10 max-w-3xl w-full text-center space-y-6 my-auto py-8">
        {/* Animated Typewriter Headline */}
        <div className="min-h-[72px] sm:min-h-[96px] md:min-h-[112px] flex items-center justify-center px-2">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-display font-medium tracking-tight leading-tight text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-100 to-slate-400">
            {displayText}
            <span
              className={`inline-block w-[2px] sm:w-[3px] h-[0.9em] ml-2.5 bg-amber-400 rounded-full align-middle shadow-[0_0_12px_#f59e0b] ${
                isTypingDone ? 'opacity-40 animate-pulse' : 'opacity-100 animate-pulse'
              }`}
            />
          </h1>
        </div>

        {/* Minimal Hairline Divider */}
        <div
          className={`flex items-center justify-center gap-4 transition-all duration-1000 delay-100 ${
            isTypingDone ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
          }`}
        >
          <div className="h-px w-20 sm:w-32 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        </div>

        {/* Minimal Dedication Subtitle */}
        <div
          className={`space-y-3 transition-all duration-1000 delay-200 ${
            isTypingDone ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
          }`}
        >
          <div className="text-xs sm:text-sm font-mono tracking-[0.18em] uppercase text-[#1EC1CB] font-medium">
            StudyHub of Akram — Dedicated to Knowledge and Engineering Excellence
          </div>

          <p className="text-xs sm:text-sm text-slate-400 font-sans font-light max-w-md mx-auto leading-relaxed">
            "Knowledge is an eternal light. In every architecture mastered and algorithm engineered, his legacy endures."
          </p>
        </div>
      </div>

      {/* Bottom Footer Skip Action */}
      <div
        className={`relative z-10 w-full flex items-center justify-center transition-all duration-700 delay-300 ${
          isTypingDone ? 'opacity-100 translate-y-0' : 'opacity-30 translate-y-1'
        }`}
      >
        <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass-pill text-[11px] font-mono text-slate-300">
          <span>Press</span>
          <kbd className="px-2 py-0.5 rounded-md glass-button text-[10px] text-white font-mono font-bold">
            Space
          </kbd>
          <span>or click to enter</span>
        </div>
      </div>
    </div>
  );
};

export default React.memo(IntroMemorialScreen);
