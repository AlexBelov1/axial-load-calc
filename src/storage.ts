import type { AxialInput, AxialResult } from './core/types';

const KEY = 'axial-history';

export interface HistoryItem {
  at: number;
  input: AxialInput;
  result: AxialResult;
}

export function loadHistory(): HistoryItem[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return [];
  }
}

export function saveResult(input: AxialInput, result: AxialResult): void {
  const list = loadHistory();
  list.unshift({ at: Date.now(), input, result });
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 20)));
}
