import type { LengthInput } from '../../core/types';

export function renderLengthForm(container: HTMLElement): void {
  container.innerHTML = `
    <form id="form-length" onsubmit="return false">
      <fieldset>
        <legend>Тягач</legend>
        <div class="form-grid">
          <div class="field">
            <label>Передний свес тягача, м</label>
            <input type="number" name="lt_front_overhang" step="0.01" min="0" value="1.4">
          </div>
          <div class="field">
            <label>База тягача (передняя ось → центр задних), м</label>
            <input type="number" name="lt_tractor_base" step="0.01" min="0" value="3.6">
          </div>
          <div class="field">
            <label>Задний свес тягача, м</label>
            <input type="number" name="lt_tractor_rear_overhang" step="0.01" min="0" value="1.5">
          </div>
          <div class="field">
            <label>Позиция седла (смещение от центра задних осей), м</label>
            <input type="number" name="lt_fifth_wheel_offset" step="0.01" value="0.3">
            <span class="unit">«+» — вперёд, «−» — назад</span>
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Полуприцеп</legend>
        <div class="form-grid">
          <div class="field">
            <label>Длина полуприцепа (габаритная), м</label>
            <input type="number" name="lt_trailer_length" step="0.01" min="0" value="13.6">
          </div>
          <div class="field">
            <label>Свес полуприцепа вперёд от седла, м</label>
            <input type="number" name="lt_trailer_setback" step="0.01" min="0" value="1.6">
            <span class="unit">От передней кромки полуприцепа до оси седла</span>
          </div>
          <div class="field">
            <label>База полуприцепа (седло → центр осей), м</label>
            <input type="number" name="lt_trailer_base" step="0.01" min="0" value="8.5">
          </div>
          <div class="field">
            <label>Задний свес полуприцепа (расчётный), м</label>
            <input type="number" name="lt_trailer_rear_overhang" readonly disabled>
            <span class="unit">Длина − свес вперёд − база</span>
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend>База полуприцепов</legend>
        <div class="form-grid">
          <div class="field" style="grid-column: 1 / -1;">
            <label>Выбрать из базы</label>
            <div class="db-row">
              <select name="lt_trailer_list">
                <option value="__custom__">— Ввести свои параметры —</option>
              </select>
              <button type="button" class="btn-small btn-danger" data-lt-db-action="delete">Удалить</button>
            </div>
          </div>
          <div class="field" style="grid-column: 1 / -1;">
            <label>Сохранить текущий полуприцеп</label>
            <div class="db-row">
              <input type="text" name="lt_trailer_save_name" placeholder="Например: Полуприцеп 13.6м">
              <button type="button" class="btn-small" data-lt-db-action="save">Сохранить</button>
            </div>
          </div>
          <div class="field" style="grid-column: 1 / -1;">
            <label>CSV-обмен</label>
            <div class="db-row">
              <button type="button" class="btn-small" data-lt-db-action="download">Скачать шаблон CSV</button>
              <button type="button" class="btn-small" data-lt-db-action="upload">Загрузить CSV</button>
              <input type="file" accept=".csv,text/csv" data-lt-db-file style="display:none">
            </div>
          </div>
        </div>
      </fieldset>
    </form>
  `;
}

function f(formId: string, name: string): number {
  const el = document.querySelector<HTMLInputElement>(`#${formId} [name="${name}"]`);
  const v = el ? parseFloat(el.value) : 0;
  return isFinite(v) ? v : 0;
}

export function readLengthInput(): LengthInput {
  const fi = 'form-length';
  return {
    frontOverhang: f(fi, 'lt_front_overhang'),
    tractorBase: f(fi, 'lt_tractor_base'),
    tractorRearOverhang: f(fi, 'lt_tractor_rear_overhang'),
    fifthWheelOffset: f(fi, 'lt_fifth_wheel_offset'),
    trailerLength: f(fi, 'lt_trailer_length'),
    trailerSetback: f(fi, 'lt_trailer_setback'),
    trailerBase: f(fi, 'lt_trailer_base'),
  };
}

export function updateLengthDerived(): void {
  const input = readLengthInput();
  const rearOverhang = input.trailerLength - input.trailerSetback - input.trailerBase;
  const field = document.querySelector<HTMLInputElement>(
    '#form-length [name="lt_trailer_rear_overhang"]'
  );
  if (field) {
    field.value = isFinite(rearOverhang)
      ? (Math.round(rearOverhang * 100) / 100).toFixed(2)
      : '';
  }
}
