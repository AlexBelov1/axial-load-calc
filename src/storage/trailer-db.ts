import { parseCSV, readCsvFile, downloadCSV } from './csv';

const KEY = 'axialcalc.trailer-db.v1';
const FIELDS = ['lt_trailer_length', 'lt_trailer_setback', 'lt_trailer_base'];

export function getTrailerDb(): Record<string, Record<string, string>> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}

export function saveTrailerDb(db: Record<string, Record<string, string>>): void {
  localStorage.setItem(KEY, JSON.stringify(db));
}

export function refreshTrailerList(): void {
  const select = document.querySelector<HTMLSelectElement>('#form-length [name="lt_trailer_list"]');
  if (!select) return;
  const db = getTrailerDb();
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

function collectTrailerFields(): Record<string, string> {
  const form = document.getElementById('form-length') as HTMLFormElement | null;
  if (!form) return {};
  const fields: Record<string, string> = {};
  for (const name of FIELDS) {
    const el = form.querySelector<HTMLInputElement>(`[name="${name}"]`);
    if (el) fields[name] = el.value;
  }
  return fields;
}

function applyTrailerFields(fields: Record<string, string>): void {
  const form = document.getElementById('form-length') as HTMLFormElement | null;
  if (!form) return;
  for (const [name, val] of Object.entries(fields)) {
    const el = form.querySelector<HTMLInputElement>(`[name="${name}"]`);
    if (el && val !== undefined && val !== '') el.value = val;
  }
}

export function handleTrailerDbAction(
  action: string,
  fileInputEl: HTMLInputElement | null,
  _onApplied: () => void
): void {
  const nameInput = document.querySelector<HTMLInputElement>('#form-length [name="lt_trailer_save_name"]');
  const select = document.querySelector<HTMLSelectElement>('#form-length [name="lt_trailer_list"]');
  const db = getTrailerDb();

  if (action === 'download') { downloadTemplate(); return; }
  if (action === 'upload') { fileInputEl?.click(); return; }

  if (action === 'save') {
    const name = (nameInput?.value || '').trim();
    if (!name) { alert('Введите название'); nameInput?.focus(); return; }
    db[name] = collectTrailerFields();
    saveTrailerDb(db);
    refreshTrailerList();
    if (select) select.value = name;
    if (nameInput) nameInput.value = '';
    return;
  }

  if (action === 'delete') {
    const name = select?.value || '';
    if (!name || name === '__custom__' || !db[name]) {
      alert('Выберите полуприцеп из базы');
      return;
    }
    if (!confirm(`Удалить «${name}» из базы?`)) return;
    delete db[name];
    saveTrailerDb(db);
    refreshTrailerList();
    return;
  }
}

export function applySelectedTrailer(onApplied: () => void): void {
  const select = document.querySelector<HTMLSelectElement>('#form-length [name="lt_trailer_list"]');
  const name = select?.value || '';
  if (!name || name === '__custom__') return;
  const db = getTrailerDb();
  if (db[name]) {
    applyTrailerFields(db[name]);
    onApplied();
  }
}

function downloadTemplate(): void {
  const header = 'name,trailer_length,trailer_setback,trailer_base';
  const example = 'Полуприцеп 13.6м,13.6,1.6,8.5';
  downloadCSV('trailer-template.csv', header + '\n' + example + '\n');
}

export async function handleTrailerCsvUpload(file: File): Promise<void> {
  try {
    const text = await readCsvFile(file);
    const rows = parseCSV(text);
    if (!rows.length) { alert('CSV не содержит данных'); return; }
    const db = getTrailerDb();
    let added = 0;
    for (const row of rows) {
      const name = (row.name || '').trim();
      if (!name) continue;
      const fields: Record<string, string> = {};
      if (row.trailer_length) fields.lt_trailer_length = row.trailer_length;
      if (row.trailer_setback) fields.lt_trailer_setback = row.trailer_setback;
      if (row.trailer_base) fields.lt_trailer_base = row.trailer_base;
      if (Object.keys(fields).length === 0) continue;
      db[name] = fields;
      added++;
    }
    saveTrailerDb(db);
    refreshTrailerList();
    alert(`Загружено полуприцепов: ${added}`);
  } catch (err) {
    alert('Ошибка чтения CSV: ' + (err as Error).message);
  }
}
