import { useState, useCallback, useEffect, useRef } from 'react';

const STORAGE_KEY = 'poridhi_ai_notes';

export function useNotes(activeModuleId) {
  const [allNotes, setAllNotes] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [currentNote, setCurrentNote] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const debounceTimerRef = useRef(null);

  // Sync active module note when module changes
  useEffect(() => {
    setCurrentNote(allNotes[activeModuleId] || '');
  }, [activeModuleId, allNotes]);

  // Persist allNotes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(allNotes));
    } catch (err) {
      console.error('Failed to persist notes:', err);
    }
  }, [allNotes]);

  const saveNote = useCallback((moduleId, text) => {
    setAllNotes((prev) => ({
      ...prev,
      [moduleId]: text,
    }));
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  }, []);

  const handleNoteChange = useCallback((text) => {
    setCurrentNote(text);
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      saveNote(activeModuleId, text);
    }, 600);
  }, [activeModuleId, saveNote]);

  const exportAllNotes = useCallback(() => {
    const lines = ['# Poridhi AI Engineering Track — Personal Study Notes\n'];
    Object.entries(allNotes).forEach(([modId, text]) => {
      if (text && text.trim()) {
        lines.push(`## Module ${modId}\n\n${text.trim()}\n\n---\n`);
      }
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `poridhi-ai-notes-${new Date().toISOString().split('T')[0]}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }, [allNotes]);

  return {
    allNotes,
    noteText: currentNote,
    setNoteText: handleNoteChange,
    saveNoteManually: (text) => saveNote(activeModuleId, text !== undefined ? text : currentNote),
    isSaved,
    exportAllNotes,
  };
}

export default useNotes;
