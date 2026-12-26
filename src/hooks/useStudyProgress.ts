import { useCallback, useEffect, useState } from 'react';
import { StudyProgressState } from '../types/curriculum';

const STORAGE_KEY = 'eng-math-notebook-tree-v2';

const DEFAULT_STATE: StudyProgressState = {
  completedNodeIds: [],
  masteredFormulaIds: [],
  reviewFormulaIds: [],
};

function loadInitialState(): StudyProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<StudyProgressState>;
    return {
      completedNodeIds: Array.isArray(parsed.completedNodeIds) ? parsed.completedNodeIds : [],
      masteredFormulaIds: Array.isArray(parsed.masteredFormulaIds)
        ? parsed.masteredFormulaIds
        : [],
      reviewFormulaIds: Array.isArray(parsed.reviewFormulaIds) ? parsed.reviewFormulaIds : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useStudyProgress() {
  const [progress, setProgress] = useState<StudyProgressState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const toggleNodeCompleted = useCallback((nodeId: string) => {
    setProgress((prev) => {
      const exists = prev.completedNodeIds.includes(nodeId);
      return {
        ...prev,
        completedNodeIds: exists
          ? prev.completedNodeIds.filter((id) => id !== nodeId)
          : [...prev.completedNodeIds, nodeId],
      };
    });
  }, []);

  const markFormulaStatus = useCallback(
    (formulaId: string, status: 'mastered' | 'review' | 'none') => {
      setProgress((prev) => {
        const mastered = prev.masteredFormulaIds.filter((id) => id !== formulaId);
        const review = prev.reviewFormulaIds.filter((id) => id !== formulaId);
        if (status === 'mastered') mastered.push(formulaId);
        if (status === 'review') review.push(formulaId);
        return {
          ...prev,
          masteredFormulaIds: mastered,
          reviewFormulaIds: review,
        };
      });
    },
    []
  );

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_STATE);
  }, []);

  return {
    progress,
    toggleNodeCompleted,
    markFormulaStatus,
    resetProgress,
  };
}
