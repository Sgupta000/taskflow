import { useCallback, useState } from 'react';
import { appConfig } from '@/shared/config/env';
import { createId } from '@/shared/lib';
import type { SavedFilterPreset, TaskFilterState } from '../lib/filterEngine';

const STORAGE_KEY = `${appConfig.storagePrefix}_saved_filters`;

function loadPresets(): SavedFilterPreset[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedFilterPreset[]) : [];
  } catch {
    return [];
  }
}

function savePresets(presets: readonly SavedFilterPreset[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(presets));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function useSavedFilters() {
  const [presets, setPresets] = useState<readonly SavedFilterPreset[]>(loadPresets);

  const savePreset = useCallback((name: string, filters: TaskFilterState) => {
    const trimmed = name.trim();
    if (!trimmed) return;

    const nextPreset: SavedFilterPreset = {
      id: createId('preset'),
      name: trimmed,
      filters: {
        ...filters,
        statuses: [...filters.statuses],
        priorities: [...filters.priorities],
        sortRules: filters.sortRules.map((rule) => ({ ...rule })),
      },
    };

    setPresets((current) => {
      const updated = [nextPreset, ...current];
      savePresets(updated);
      return updated;
    });
  }, []);

  const deletePreset = useCallback((id: string) => {
    setPresets((current) => {
      const updated = current.filter((preset) => preset.id !== id);
      savePresets(updated);
      return updated;
    });
  }, []);

  return { presets, savePreset, deletePreset };
}
