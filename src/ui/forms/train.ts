import type { TrainInput, RoadType, CalcMode } from '../../core/types';
import { toAxles } from '../state';

export function renderTrainForm(container: HTMLElement): void {
  container.innerHTML = `
    <form id="form-train" onsubmit="return false">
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
              <input type="text" name="vehicle_save_name" placeholder="Например: КамАЗ-5490 + п/п">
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
        <legend>Тягач — геометрия</legend>
        <div class="form-grid">
          <div class="field">
            <label>Передний свес, м</label>
            <input type="number" name="tractor_front_overhang" step="0.01" min="0" value="1.4">
          </div>
          <div class="field">
            <label>База тягача, м</label>
            <input type="number" name="tractor_base" step="0.01" min="0" value="3.6">
          </div>
          <div class="field">
            <label>Задний свес, м</label>
            <input type="number" name="tractor_rear_overhang" step="0.01" min="0" value="1.5">
          </div>
          <div class="field">
            <label>Позиция седла (± от центра задних), м</label>
            <input type="number" name="fifth_wheel_offset" step="0.01" value="0.3">
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Тягач — оси</legend>
        <div id="tractor-axles" class="axle-list"></div>
        <button type="button" class="btn-add-axle" data-add-axle="tractor">+ Добавить ось</button>
      </fieldset>

      <fieldset>
        <legend>Тягач — снаряжённое состояние и лимиты</legend>
        <div class="form-grid">
          <div class="field">
            <label>Снаряжённая масса тягача, кг</label>
            <input type="number" name="tractor_kerb_mass" step="10" min="0" value="7500">
          </div>
          <div class="field">
            <label>Нагрузка на переднюю группу, кг</label>
            <input type="number" name="tractor_kerb_front" step="10" min="0" value="4500">
          </div>
          <div class="field">
            <label>Нагрузка на задние группы, кг</label>
            <input type="number" name="tractor_kerb_drive" step="10" min="0" value="3000">
          </div>
          <div class="field">
            <label>Тех. лимит полной массы, кг</label>
            <input type="number" name="tractor_gvw" step="10" min="0" value="18000">
          </div>
          <div class="field">
            <label>Тех. лимит передней группы, кг</label>
            <input type="number" name="tractor_front_limit" step="10" min="0" value="7500">
          </div>
          <div class="field">
            <label>Тех. лимит задних групп, кг</label>
            <input type="number" name="tractor_drive_limit" step="10" min="0" value="11500">
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Полуприцеп — геометрия</legend>
        <div class="form-grid">
          <div class="field">
            <label>База полуприцепа (седло → центр осей), м</label>
            <input type="number" name="trailer_base" step="0.01" min="0" value="8.5">
          </div>
          <div class="field">
            <label>Задний свес, м</label>
            <input type="number" name="trailer_rear_overhang" step="0.01" min="0" value="3.5">
          </div>
          <div class="field">
            <label>Длина полуприцепа, м</label>
            <input type="number" name="trailer_length" step="0.01" min="0" value="13.6">
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Полуприцеп — оси</legend>
        <div id="trailer-axles-list" class="axle-list"></div>
        <button type="button" class="btn-add-axle" data-add-axle="trailer">+ Добавить ось</button>
      </fieldset>

      <fieldset>
        <legend>Полуприцеп — снаряжённое состояние и лимиты</legend>
        <div class="form-grid">
          <div class="field">
            <label>Снаряжённая масса, кг</label>
            <input type="number" name="trailer_kerb_mass" step="10" min="0" value="7000">
          </div>
          <div class="field">
            <label>Нагрузка на седло, кг</label>
            <input type="number" name="trailer_kerb_kingpin" step="10" min="0" value="2500">
          </div>
          <div class="field">
            <label>Нагрузка на оси, кг</label>
            <input type="number" name="trailer_kerb_axles" step="10" min="0" value="4500">
          </div>
          <div class="field">
            <label>Тех. лимит полной массы, кг</label>
            <input type="number" name="trailer_gvw" step="10" min="0" value="40000">
          </div>
          <div class="field">
            <label>Тех. лимит осей, кг</label>
            <input type="number" name="trailer_axle_limit" step="10" min="0" value="24000">
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Груз (в полуприцепе)</legend>
        <div class="form-grid">
          <div class="field">
            <label>Масса груза, кг</label>
            <input type="number" name="cargo_mass" step="100" min="0" value="12000">
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Тип дороги</legend>
        <div class="form-grid">
          <div class="field">
            <label>Нормативная нагрузка на ось</label>
            <select name="tt_road_type">
              <option value="6">6 т на ось</option>
              <option value="10" selected>10 т на ось</option>
              <option value="11.5">11,5 т на ось</option>
            </select>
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

export function readTrainInput(): TrainInput {
  const fi = 'form-train';
  return {
    tractorBase: f(fi, 'tractor_base'),
    fifthWheelOffset: f(fi, 'fifth_wheel_offset'),
    trailerBase: f(fi, 'trailer_base'),
    tractorAxles: toAxles('tractor'),
    trailerAxles: toAxles('trailer'),
    tractorKerbMass: f(fi, 'tractor_kerb_mass'),
    tractorKerbFront: f(fi, 'tractor_kerb_front'),
    tractorKerbDrive: f(fi, 'tractor_kerb_drive'),
    tractorGvw: f(fi, 'tractor_gvw'),
    tractorFrontLimitTech: f(fi, 'tractor_front_limit'),
    tractorDriveLimitTech: f(fi, 'tractor_drive_limit'),
    trailerKerbMass: f(fi, 'trailer_kerb_mass'),
    trailerKerbKingpin: f(fi, 'trailer_kerb_kingpin'),
    trailerKerbAxles: f(fi, 'trailer_kerb_axles'),
    trailerGvw: f(fi, 'trailer_gvw'),
    trailerAxleLimitTech: f(fi, 'trailer_axle_limit'),
    cargoMass: f(fi, 'cargo_mass'),
    roadType: (sel(fi, 'tt_road_type') || '10') as RoadType,
    mode: getCalcMode(fi),
  };
}
