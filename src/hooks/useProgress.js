import { useState, useCallback, useMemo, useEffect } from 'react';

const STORAGE_KEY = 'poridhi_ai_completed';

export function useProgress(totalModules = 32) {
  const [completedModules, setCompletedModules] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [1];
    } catch {
      return [1];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completedModules));
    } catch (err) {
      console.error('Failed to save completed modules:', err);
    }
  }, [completedModules]);

  const toggleComplete = useCallback((moduleId) => {
    setCompletedModules((prev) => {
      const isCompleted = prev.includes(moduleId);
      const updated = isCompleted
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId];

      if (!isCompleted) {
        import('canvas-confetti')
          .then(({ default: confetti }) => {
            confetti({
              particleCount: 70,
              spread: 75,
              origin: { y: 0.6 },
              colors: ['#06b6d4', '#8b5cf6', '#10b981', '#f59e0b'],
            });
          })
          .catch(() => {});
      }

      return updated;
    });
  }, []);

  const isModuleCompleted = useCallback(
    (moduleId) => completedModules.includes(moduleId),
    [completedModules]
  );

  const stats = useMemo(() => {
    const count = completedModules.length;
    const percentage = Math.round((count / totalModules) * 100);
    return { count, total: totalModules, percentage };
  }, [completedModules, totalModules]);

  return {
    completedModules,
    toggleComplete,
    isModuleCompleted,
    stats,
  };
}

export default useProgress;
