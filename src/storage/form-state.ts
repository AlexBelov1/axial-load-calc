import { axleState } from '../ui/state';
import type { Axle } from '../core/types';

const KEY_PREFIX = 'axialcalc.state.v1.';

export type FormStateKey = 'chassis' | 'train' | 'length';

interface SavedAxles {
  chassis?: Axle[];
  tractor?: Axle[];
  trailer?: Axle[];
}

interface SavedState {
  fields: Record<string, string>;
  axles?: SavedAxles;
}

const SKIP_FIELDS = new Set([
  'vehicle_list', 'vehicle_save_name',
  'lt_trailer_list', 'lt_trailer_save_name',
]);

const defaultsCache: Partial<Record<FormStateKey, SavedState>> = {};

function collectFields(form: HTMLFormElement): Record<string, string> {
  const fields: Record<string, string> = {};
  form.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[name]').forEach(el => {
    if (SKIP_FIELDS.has(el.name)) return;
    if (el instanceof HTMLInputElement && el.type === 'file') return;
    if (el instanceof HTMLInputElement && el.type === 'radio') {
      if (el.checked) fields[el.name] = el.value;
    } else {
      fields[el.name] = el.value;
    }
  });
  return fields;
}

function snapshotAxles(key: FormStateKey): SavedAxles | undefined {
  if (key === 'chassis') {
    return { chassis: JSON.parse(JSON.stringify(axleState.chassis)) };
  }
  if (key === 'train') {
    return {
      tractor: JSON.parse(JSON.stringify(axleState.tractor)),
      trailer: JSON.parse(JSON.stringify(axleState.trailer)),
    };
  }
  return undefined;
}

export function captureDefaults(key: FormStateKey, formId: string): void {
  if (defaultsCache[key]) return;
  const form = document.getElementById(formId) as HTMLFormElement | null;
  if (!form) return;
  defaultsCache[key] = {
    fields: collectFields(form),
    axles: snapshotAxles(key),
  };
}

export function saveFormState(key: FormStateKey, formId: string): void {
  const form = document.getElementById(formId) as HTMLFormElement | null;
  if (!form) return;
  const state: SavedState = {
    fields: collectFields(form),
    axles: snapshotAxles(key),
  };
  try {
    localStorage.setItem(KEY_PREFIX + key, JSON.stringify(state));
  } catch {
    // localStorage недоступен (private mode) — игнорируем
  }
}

const saveTimers: Partial<Record<FormStateKey, number>> = {};

export function saveFormStateDebounced(key: FormStateKey, formId: string, delay = 300): void {
  if (saveTimers[key]) clearTimeout(saveTimers[key]);
  saveTimers[key] = window.setTimeout(() => saveFormState(key, formId), delay);
}

export function restoreFormState(key: FormStateKey, formId: string): boolean {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY_PREFIX + key);
  } catch {
    return false;
  }
  if (!raw) return false;
  try {
    const state: SavedState = JSON.parse(raw);
    applyState(formId, state);
    return true;
  } catch {
    return false;
  }
}

function applyState(formId: string, state: SavedState): void {
  const form = document.getElementById(formId) as HTMLFormElement | null;
  if (!form) return;
  for (const [name, val] of Object.entries(state.fields)) {
    const els = form.querySelectorAll<HTMLInputElement | HTMLSelectElement>(`[name="${name}"]`);
    if (!els.length) continue;
    const first = els[0];
    if (first instanceof HTMLInputElement && first.type === 'radio') {
      els.forEach(el => {
        if (el instanceof HTMLInputElement) el.checked = el.value === val;
      });
    } else {
      first.value = val;
    }
  }
  if (state.axles) {
    if (state.axles.chassis) axleState.chassis = state.axles.chassis;
    if (state.axles.tractor) axleState.tractor = state.axles.tractor;
    if (state.axles.trailer) axleState.trailer = state.axles.trailer;
  }
}

export function resetFormState(key: FormStateKey, formId: string): void {
  try {
    localStorage.removeItem(KEY_PREFIX + key);
  } catch {}
  const def = defaultsCache[key];
  if (def) {
    applyState(formId, def);
  }
  const vehicleSelect = document.querySelector<HTMLSelectElement>(`#${formId} [name="vehicle_list"]`);
  if (vehicleSelect) vehicleSelect.value = '__custom__';
  const trailerSelect = document.querySelector<HTMLSelectElement>(`#${formId} [name="lt_trailer_list"]`);
  if (trailerSelect) trailerSelect.value = '__custom__';
}

export function hasSavedState(key: FormStateKey): boolean {
  try {
    return !!localStorage.getItem(KEY_PREFIX + key);
  } catch {
    return false;
  }
}
