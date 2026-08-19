import { useState, useMemo, useCallback, useEffect } from 'react';
import { curriculumModules } from '../data/curriculumData';
import { phases } from '../data/phaseData';
import { bengaliExplanations } from '../data/bengaliExplanations';

const LANG_STORAGE_KEY = 'poridhi_ai_lang';

export function useCurriculum(initialModuleId = 1) {
  const [activeModuleId, setActiveModuleId] = useState(initialModuleId);
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem(LANG_STORAGE_KEY) || 'bn';
    } catch {
      return 'bn';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch (err) {
      console.error('Failed to save language preference:', err);
    }
  }, [language]);

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => (prev === 'bn' ? 'en' : 'bn'));
  }, []);

  const currentModule = useMemo(() => {
    const raw = curriculumModules.find((m) => m.id === activeModuleId) || curriculumModules[0];
    const bn = bengaliExplanations[raw.id] || {};
    return {
      ...raw,
      bnData: bn,
    };
  }, [activeModuleId]);

  const selectModule = useCallback((id) => {
    const boundedId = Math.max(1, Math.min(32, id));
    setActiveModuleId(boundedId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const nextModule = useCallback(() => {
    selectModule(activeModuleId + 1);
  }, [activeModuleId, selectModule]);

  const prevModule = useCallback(() => {
    selectModule(activeModuleId - 1);
  }, [activeModuleId, selectModule]);

  return {
    activeModuleId,
    currentModule,
    curriculumModules,
    phases,
    language,
    setLanguage,
    toggleLanguage,
    selectModule,
    nextModule,
    prevModule,
    hasNext: activeModuleId < 32,
    hasPrev: activeModuleId > 1,
  };
}

export default useCurriculum;
