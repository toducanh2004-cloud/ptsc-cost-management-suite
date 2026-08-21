import type { AppState } from '../types';

const STORAGE_KEY = 'ptsc-cost-suite:v1';

export const loadState = (): AppState | null => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AppState;
    return parsed.schemaVersion === 1 ? parsed : null;
  } catch {
    return null;
  }
};

export const saveState = (state: AppState) => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

export const clearState = () => window.localStorage.removeItem(STORAGE_KEY);
