import type { ChassisInput, RoadType, CalcMode } from '../../core/types';
import { toAxles } from '../state';

export function renderChassisForm(container: HTMLElement): void {
  container.innerHTML = `
    <form id="form-chassis" onsubmit="return false">
      <fieldset>
        <legend>База автомобилей</legend>
        <div class="form-grid">
          <div class="field" style="grid-column: 1 / -1;">
            <label>Выбрать из базы</label>
            <div class="db-row">
              <select name="vehicle_list">
                <option value="__custom__">— Ввести свои параметры —</option>
              </select>
              <button type="button" class="btn-small btn-danger" data-db-action="delete">Удалить</button>
            </div>
          </div>
          <div class="field" style="grid-column: 1 / -1;">
            <label>Сохранить текущие параметры</label>
            <div class="db-row">
              <input type="text" name="vehicle_save_name" placeholder="Например: КамАЗ-65115">
              <button type="button" class="btn-small" data-db-action="save">Сохранить</button>
            </div>
          </div>
          <div class="field" style="grid-column: 1 / -1;">
            <label>CSV-обмен</label>
            <div class="db-row">
              <button type="button" class="btn-small" data-db-action="download">Скачать шаблон CSV</button>
              <button type="button" class="btn-small" data-db-action="upload">Загрузить CSV</button>
              <input type="file" accept=".csv,text/csv" data-db-file style="display:none">
            </div>
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Геометрия</legend>
        <div class="form-grid">
          <div class="field">
            <label>Передний свес, м</label>
            <input type="number" name="front_overhang" step="0.01" min="0" value="1.4">
          </div>
          <div class="field">
            <label>Задний свес, м</label>
            <input type="number" name="rear_overhang" step="0.01" min="0" value="2.5">
          </div>
          <div class="field">
            <label>База, м</label>
            <input type="number" name="base" step="0.01" min="0" value="4.5">
          </div>
          <div class="field">
            <label>Длина грузовой площадки, м</label>
            <input type="number" name="cargo_length" step="0.01" min="0" value="6.2">
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Оси</legend>
        <div id="chassis-axles" class="axle-list"></div>
        <button type="button" class="btn-add-axle" data-add-axle="chassis">+ Добавить ось</button>
      </fieldset>

      <fieldset>
        <legend>Тип дороги</legend>
        <div class="form-grid">
          <div class="field">
            <label>Нормативная нагрузка на ось</label>
            <select name="road_type">
              <option value="6">6 т на ось</option>
              <option value="10" selected>10 т на ось</option>
              <option value="11.5">11,5 т на ось</option>
            </select>
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Снаряжённое состояние (без груза)</legend>
        <div class="form-grid">
          <div class="field">
            <label>Снаряжённая масса, кг</label>
            <input type="number" name="kerb_mass" step="10" min="0" value="8000">
          </div>
          <div class="field">
            <label>Нагрузка на переднюю группу, кг</label>
            <input type="number" name="kerb_front" step="10" min="0" value="3500">
          </div>
          <div class="field">
            <label>Нагрузка на задние группы, кг</label>
            <input type="number" name="kerb_rear" step="10" min="0" value="4500">
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Технические лимиты</legend>
        <div class="form-grid">
          <div class="field">
            <label>Тех. лимит полной массы, кг</label>
            <input type="number" name="gvw" step="10" min="0" value="20500">
          </div>
          <div class="field">
            <label>Тех. лимит передней группы, кг</label>
            <input type="number" name="front_axle_limit" step="10" min="0" value="7100">
          </div>
          <div class="field">
            <label>Тех. лимит задних групп, кг</label>
            <input type="number" name="rear_tandem_limit" step="10" min="0" value="16000">
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Груз</legend>
        <div class="form-grid">
          <div class="field">
            <label>Масса груза, кг</label>
            <input type="number" name="cargo_mass" step="100" min="0" value="10000">
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Режим расчёта</legend>
        <div class="mode-toggle">
          <label><input type="radio" name="calc_mode" value="strict" checked> Строгий (тех. + закон. лимиты)</label>
          <label><input type="radio" name="calc_mode" value="legal"> Только закон. лимиты</label>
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

function sel(formId: string, name: string): string {
  const el = document.querySelector<HTMLSelectElement>(`#${formId} [name="${name}"]`);
  return el ? el.value : '';
}

function getCalcMode(formId: string): CalcMode {
  const el = document.querySelector<HTMLInputElement>(`#${formId} [name="calc_mode"]:checked`);
  return el ? (el.value as CalcMode) : 'strict';
}

export function readChassisInput(): ChassisInput {
  const fi = 'form-chassis';
  return {
    frontOverhang: f(fi, 'front_overhang'),
    rearOverhang: f(fi, 'rear_overhang'),
    base: f(fi, 'base'),
    cargoLength: f(fi, 'cargo_length'),
    axles: toAxles('chassis'),
    roadType: (sel(fi, 'road_type') || '10') as RoadType,
    kerbMass: f(fi, 'kerb_mass'),
    kerbFront: f(fi, 'kerb_front'),
    kerbRear: f(fi, 'kerb_rear'),
    gvw: f(fi, 'gvw'),
    frontLimitTech: f(fi, 'front_axle_limit'),
    rearLimitTech: f(fi, 'rear_tandem_limit'),
    cargoMass: f(fi, 'cargo_mass'),
    mode: getCalcMode(fi),
  };
}
