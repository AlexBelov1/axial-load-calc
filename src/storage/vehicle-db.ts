import { parseCSV, readCsvFile, downloadCSV } from './csv';
import { axleState } from '../ui/state';

export type VehicleFormId = 'form-chassis' | 'form-train';

const CHASSIS_FIELDS = [
  'front_overhang', 'rear_overhang', 'base', 'cargo_length',
  'road_type', 'kerb_mass', 'kerb_front', 'kerb_rear',
  'gvw', 'front_axle_limit', 'rear_tandem_limit', 'cargo_mass',
];

const TRAIN_FIELDS = [
  'tractor_front_overhang', 'tractor_base', 'tractor_rear_overhang', 'fifth_wheel_offset',
  'trailer_base', 'trailer_rear_overhang', 'trailer_length', 'tt_road_type',
  'tractor_kerb_mass', 'tractor_kerb_front', 'tractor_kerb_drive',
  'tractor_gvw', 'tractor_front_limit', 'tractor_drive_limit',
  'trailer_kerb_mass', 'trailer_kerb_kingpin', 'trailer_kerb_axles',
  'trailer_gvw', 'trailer_axle_limit', 'cargo_mass',
];

export function getFields(formId: VehicleFormId): string[] {
  return formId === 'form-chassis' ? CHASSIS_FIELDS : TRAIN_FIELDS;
}

const KEY_PREFIX = 'axialcalc.db.v2.';

export function getDb(formId: VehicleFormId): Record<string, Record<string, string>> {
  try {
    return JSON.parse(localStorage.getItem(KEY_PREFIX + formId) || '{}');
  } catch {
    return {};
  }
}

export function saveDb(formId: VehicleFormId, db: Record<string, Record<string, string>>): void {
  localStorage.setItem(KEY_PREFIX + formId, JSON.stringify(db));
}

export function refreshVehicleList(formId: VehicleFormId): void {
  const select = document.querySelector<HTMLSelectElement>(`#${formId} [name="vehicle_list"]`);
  if (!select) return;
  const db = getDb(formId);
  const names = Object.keys(db).sort();
  const current = select.value;
  select.innerHTML = '<option value="__custom__">— Ввести свои параметры —</option>';
  names.forEach(name => {
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = name;
    select.appendChild(opt);
  });
  select.value = (current && names.includes(current)) ? current : '__custom__';
}

function collectVehicleFields(formId: VehicleFormId): Record<string, string> {
  const form = document.getElementById(formId) as HTMLFormElement | null;
  if (!form) return {};
  const fields: Record<string, string> = {};
  for (const name of getFields(formId)) {
    const el = form.querySelector<HTMLInputElement | HTMLSelectElement>(`[name="${name}"]`);
    if (el) fields[name] = el.value;
  }
  if (formId === 'form-chassis') {
    fields['_chassis_axles'] = JSON.stringify(axleState.chassis);
  } else {
    fields['_tractor_axles'] = JSON.stringify(axleState.tractor);
    fields['_trailer_axles'] = JSON.stringify(axleState.trailer);
  }
  return fields;
}

function applyVehicleFields(formId: VehicleFormId, fields: Record<string, string>): void {
  const form = document.getElementById(formId) as HTMLFormElement | null;
  if (!form) return;
  for (const [name, val] of Object.entries(fields)) {
    if (name.startsWith('_')) continue;
    const el = form.querySelector<HTMLInputElement | HTMLSelectElement>(`[name="${name}"]`);
    if (el && val !== undefined && val !== '') el.value = val;
  }
  if (formId === 'form-chassis' && fields['_chassis_axles']) {
    try { axleState.chassis = JSON.parse(fields['_chassis_axles']); } catch {}
  }
  if (formId === 'form-train') {
    if (fields['_tractor_axles']) {
      try { axleState.tractor = JSON.parse(fields['_tractor_axles']); } catch {}
    }
    if (fields['_trailer_axles']) {
      try { axleState.trailer = JSON.parse(fields['_trailer_axles']); } catch {}
    }
  }
}

export function handleDbAction(
  formId: VehicleFormId,
  action: string,
  fileInputEl: HTMLInputElement | null,
  _onApplied: () => void
): void {
  const nameInput = document.querySelector<HTMLInputElement>(`#${formId} [name="vehicle_save_name"]`);
  const select = document.querySelector<HTMLSelectElement>(`#${formId} [name="vehicle_list"]`);
  const db = getDb(formId);

  if (action === 'download') { downloadTemplate(formId); return; }
  if (action === 'upload') { fileInputEl?.click(); return; }

  if (action === 'save') {
    const name = (nameInput?.value || '').trim();
    if (!name) { alert('Введите название'); nameInput?.focus(); return; }
    db[name] = collectVehicleFields(formId);
    saveDb(formId, db);
    refreshVehicleList(formId);
    if (select) select.value = name;
    if (nameInput) nameInput.value = '';
    return;
  }

  if (action === 'delete') {
    const name = select?.value || '';
    if (!name || name === '__custom__' || !db[name]) {
      alert('Выберите запись из базы');
      return;
    }
    if (!confirm(`Удалить «${name}» из базы?`)) return;
    delete db[name];
    saveDb(formId, db);
    refreshVehicleList(formId);
    return;
  }
}

export function applySelectedVehicle(
  formId: VehicleFormId,
  onApplied: () => void
): void {
  const select = document.querySelector<HTMLSelectElement>(`#${formId} [name="vehicle_list"]`);
  const name = select?.value || '';
  if (!name || name === '__custom__') return;
  const db = getDb(formId);
  if (db[name]) {
    applyVehicleFields(formId, db[name]);
    onApplied();
  }
}

function downloadTemplate(formId: VehicleFormId): void {
  if (formId === 'form-chassis') {
    const header = 'name,' + CHASSIS_FIELDS.join(',');
    const example = 'КамАЗ-65115 (пример),1.4,2.5,4.5,6.2,10,8000,3500,4500,20500,7100,16000,10000';
    downloadCSV('chassis-template.csv', header + '\n' + example + '\n');
  } else {
    const header = 'name,' + TRAIN_FIELDS.join(',');
    const example = 'КамАЗ-5490+пп (пример),1.4,3.6,1.5,0.3,8.5,3.5,13.6,10,7500,4500,3000,18000,7500,11500,7000,2500,4500,40000,24000,12000';
    downloadCSV('train-template.csv', header + '\n' + example + '\n');
  }
}

export async function handleCsvUpload(formId: VehicleFormId, file: File): Promise<void> {
  try {
    const text = await readCsvFile(file);
    const rows = parseCSV(text);
    if (!rows.length) { alert('CSV не содержит данных'); return; }
    const db = getDb(formId);
    const validFields = getFields(formId);
    let added = 0;
    for (const row of rows) {
      const name = (row.name || '').trim();
      if (!name) continue;
      const fields: Record<string, string> = {};
      for (const [k, v] of Object.entries(row)) {
        if (k === 'name' || k === '') continue;
        if (validFields.includes(k) && v !== '') fields[k] = v;
      }
      if (Object.keys(fields).length === 0) continue;
      db[name] = fields;
      added++;
    }
    saveDb(formId, db);
    refreshVehicleList(formId);
    alert(`Загружено автомобилей: ${added}`);
  } catch (err) {
    alert('Ошибка чтения CSV: ' + (err as Error).message);
  }
}
