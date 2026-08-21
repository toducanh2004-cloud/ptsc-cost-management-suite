import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { initialState, makeEstimation } from '../data/seed';
import { loadState, saveState } from '../lib/storage';
import type { Account, AppState, DatasetDefinition, DimensionDefinition, EstimationCase, ProjectOperations, TabId } from '../types';

interface AppContextValue {
  state: AppState;
  account: Account | null;
  saveStatus: 'saved' | 'saving';
  login: (username: string, password: string) => boolean;
  logout: () => void;
  setTab: (tab: TabId) => void;
  patchState: (patch: Partial<AppState>) => void;
  updateDimension: (definition: DimensionDefinition) => void;
  updateDataset: (definition: DatasetDefinition) => void;
  updateEstimation: (estimate: EstimationCase) => void;
  createEstimation: () => EstimationCase;
  deleteEstimation: (id: string) => void;
  updateProjectOperations: (projectId: string, operations: ProjectOperations) => void;
  factoryReset: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, setState] = useState<AppState>(() => loadState() ?? initialState());
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setSaveStatus('saving');
    const timer = window.setTimeout(() => {
      saveState(state);
      setSaveStatus('saved');
    }, 250);
    return () => window.clearTimeout(timer);
  }, [state]);

  const account = useMemo(() => state.accounts.find((x) => x.id === state.currentAccountId) ?? null, [state.accounts, state.currentAccountId]);
  const patchState = useCallback((patch: Partial<AppState>) => setState((current) => ({ ...current, ...patch })), []);
  const login = useCallback((username: string, password: string) => {
    const match = state.accounts.find((x) => x.username.toLowerCase() === username.trim().toLowerCase() && x.password === password);
    if (!match) return false;
    const firstAllowed: TabId = match.role === 'Project Planner' ? 'projects' : 'home';
    setState((current) => ({ ...current, currentAccountId: match.id, activeTab: firstAllowed }));
    return true;
  }, [state.accounts]);
  const logout = useCallback(() => setState((current) => ({ ...current, currentAccountId: null, activeTab: 'home', activeEstimationId: null })), []);
  const setTab = useCallback((tab: TabId) => setState((current) => ({ ...current, activeTab: tab })), []);
  const updateDimension = useCallback((definition: DimensionDefinition) => setState((current) => ({ ...current, dimensions: current.dimensions.map((x) => x.id === definition.id ? definition : x) })), []);
  const updateDataset = useCallback((definition: DatasetDefinition) => setState((current) => ({ ...current, datasets: current.datasets.map((x) => x.id === definition.id ? definition : x) })), []);
  const updateEstimation = useCallback((estimate: EstimationCase) => setState((current) => ({ ...current, estimations: current.estimations.map((x) => x.id === estimate.id ? { ...estimate, updatedAt: new Date().toISOString() } : x) })), []);
  const createEstimation = useCallback(() => {
    const estimate = makeEstimation(state.estimations.length + 1);
    estimate.id = `EST-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    estimate.name = 'Untitled Estimation';
    estimate.projectName = 'New Bid Package';
    estimate.status = 'Draft';
    estimate.step = 1;
    setState((current) => ({ ...current, estimations: [estimate, ...current.estimations], activeEstimationId: estimate.id }));
    return estimate;
  }, [state.estimations.length]);
  const deleteEstimation = useCallback((id: string) => setState((current) => ({ ...current, estimations: current.estimations.filter((x) => x.id !== id), activeEstimationId: current.activeEstimationId === id ? null : current.activeEstimationId })), []);
  const updateProjectOperations = useCallback((projectId: string, operations: ProjectOperations) => setState((current) => ({ ...current, projectOperations: { ...current.projectOperations, [projectId]: operations } })), []);
  const factoryReset = useCallback(() => setState(initialState()), []);

  const value = useMemo<AppContextValue>(() => ({ state, account, saveStatus, login, logout, setTab, patchState, updateDimension, updateDataset, updateEstimation, createEstimation, deleteEstimation, updateProjectOperations, factoryReset }), [state, account, saveStatus, login, logout, setTab, patchState, updateDimension, updateDataset, updateEstimation, createEstimation, deleteEstimation, updateProjectOperations, factoryReset]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used inside AppProvider');
  return value;
};
