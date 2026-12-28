import { describe, it, expect } from 'vitest';
import { buildAxleGroups } from '../src/core/grouping';
import { calcChassis } from '../src/core/calc-chassis';
import { calcTrain } from '../src/core/calc-train';
import { calcLength } from '../src/core/calc-length';
import type { Axle, ChassisInput, TrainInput } from '../src/core/types';

const chassisDefaults: ChassisInput = {
  frontOverhang: 1.4,
  rearOverhang: 2.5,
  base: 4.5,
  cargoLength: 6.2,
  axles: [
    { tires: 'single', distance: 0 },
    { tires: 'dual', distance: 1.35 },
    { tires: 'dual', distance: 0 },
  ],
  roadType: '10',
  kerbMass: 8000,
  kerbFront: 3500,
  kerbRear: 4500,
  gvw: 20500,
  frontLimitTech: 7100,
  rearLimitTech: 16000,
  cargoMass: 10000,
  mode: 'strict',
};

const trainDefaults: TrainInput = {
  tractorBase: 3.6,
  fifthWheelOffset: 0.3,
  trailerBase: 8.5,
  tractorAxles: [
    { tires: 'single', distance: 0 },
    { tires: 'dual', distance: 1.3 },
    { tires: 'dual', distance: 0 },
  ],
  trailerAxles: [
    { tires: 'single', distance: 1.35 },
    { tires: 'single', distance: 1.35 },
    { tires: 'single', distance: 0 },
  ],
  tractorKerbMass: 7500,
  tractorKerbFront: 4500,
  tractorKerbDrive: 3000,
  tractorGvw: 18000,
  tractorFrontLimitTech: 7500,
  tractorDriveLimitTech: 11500,
  trailerKerbMass: 7000,
  trailerKerbKingpin: 2500,
  trailerKerbAxles: 4500,
  trailerGvw: 40000,
  trailerAxleLimitTech: 24000,
  cargoMass: 12000,
  roadType: '10',
  mode: 'strict',
};

describe('buildAxleGroups', () => {
  it('группирует оси по расстоянию ≤ 2,5 м', () => {
    const groups = buildAxleGroups([
      { tires: 'single', distance: 4.5 },
      { tires: 'dual', distance: 1.35 },
      { tires: 'dual', distance: 0 },
    ]);
    expect(groups.length).toBe(2);
    expect(groups[0].size).toBe(1);
    expect(groups[1].size).toBe(2);
    expect(groups[1].avgSpacing).toBeCloseTo(1.35, 2);
    expect(groups[1].effectiveTires).toBe('dual');
  });

  it('смешанная ошиновка → single', () => {
    const groups = buildAxleGroups([
      { tires: 'dual', distance: 1.35 },
      { tires: 'single', distance: 0 },
    ]);
    expect(groups[0].effectiveTires).toBe('single');
    expect(groups[0].mixed).toBe(true);
  });

  it('расстояние > 2,5 м разделяет группы', () => {
    const groups = buildAxleGroups([
      { tires: 'single', distance: 3.0 },
      { tires: 'single', distance: 0 },
    ]);
    expect(groups.length).toBe(2);
  });
});

describe('calcChassis', () => {
  it('дефолтная конфигурация: все лимиты соблюдены', () => {
    const r = calcChassis(chassisDefaults);
    expect(r.allOk).toBe(true);
    expect(r.validMin).not.toBeNull();
    expect(r.validMax).not.toBeNull();
  });

  it('эталонный ЦМ, нагрузки и группы', () => {
    const r = calcChassis(chassisDefaults);
    // Ожидаем validMin ≈ 2.90 (первое допустимое x с шагом 0.05),
    // validMax = 4.50, recommendedX ≈ 3.70.
    expect(r.validMin).toBeCloseTo(2.9, 1);
    expect(r.validMax).toBeCloseTo(4.5, 1);
    expect(r.recommendedX).toBeCloseTo(3.7, 1);

    // При x = 3.70:
    // front = 3500 + 10000 * (4.5 - 3.7) / 4.5 = 5277.78
    // rear  = 4500 + 10000 * 3.7 / 4.5 = 12722.22, per axle = 6361.11
    expect(r.frontGroup.groupTotalKg).toBeCloseTo(5277.78, 0);
    expect(r.frontGroup.perAxleKg).toBeCloseTo(5277.78, 0);
    expect(r.rearGroups[0].groupTotalKg).toBeCloseTo(12722.22, 0);
    expect(r.rearGroups[0].perAxleKg).toBeCloseTo(6361.11, 0);
    expect(r.totalMass).toBe(18000);
  });

  it('перегрузка: допустимого ЦМ нет', () => {
    const r = calcChassis({ ...chassisDefaults, cargoMass: 20000 });
    expect(r.validMin).toBeNull();
    expect(r.validMax).toBeNull();
    expect(r.allOk).toBe(false);
    expect(r.totalOk).toBe(false);
  });

  it('legal-режим игнорирует тех. лимиты полной массы', () => {
    const r = calcChassis({
      ...chassisDefaults,
      cargoMass: 20000,
      mode: 'legal',
    });
    // В legal-режиме тех. gvw не ограничивает, но осевые лимиты остаются.
    expect(r.frontGroup.groupLimitKg).toBe(r.frontGroup.legalGroupKg);
  });
});

describe('calcTrain', () => {
  it('дефолтная конфигурация: всё в лимитах', () => {
    const r = calcTrain(trainDefaults);
    expect(r.allOk).toBe(true);
    expect(r.validMin).not.toBeNull();
  });

  it('эталонный ЦМ, нагрузки и полуприцеп', () => {
    const r = calcTrain(trainDefaults);
    // validMin = 3.75 (первое допустимое a), validMax = 8.50
    // recommendedA = (3.75 + 8.50) / 2 = 6.125
    expect(r.validMin).toBeCloseTo(3.75, 1);
    expect(r.validMax).toBeCloseTo(8.5, 1);
    expect(r.recommendedA).toBeCloseTo(6.125, 2);

    // При a = 6.125:
    // cargoOnKingpin = 12000 * (8.5 - 6.125) / 8.5 = 3352.94
    // kingpinLoad = 2500 + 3352.94 = 5852.94
    // trailerAxlesTotal = 4500 + 8647.06 = 13147.06, per axle = 4382.35
    expect(r.kingpinLoad).toBeCloseTo(5852.94, 0);
    expect(r.trailerGroups[0].groupTotalKg).toBeCloseTo(13147.06, 0);
    expect(r.trailerGroups[0].perAxleKg).toBeCloseTo(4382.35, 0);
    expect(r.totalMass).toBe(26500);
  });

  it('тягач 4×2: задняя группа — тандем', () => {
    const r = calcTrain(trainDefaults);
    expect(r.tractorRearGroups.length).toBe(1);
    expect(r.tractorRearGroups[0].group.size).toBe(2);
  });
});

describe('calcLength', () => {
  it('эталонная длина автопоезда', () => {
    const r = calcLength({
      frontOverhang: 1.4,
      tractorBase: 3.6,
      tractorRearOverhang: 1.5,
      fifthWheelOffset: 0.3,
      trailerLength: 13.6,
      trailerSetback: 1.6,
      trailerBase: 8.5,
    });
    // x_kingpin = 3.6 - 0.3 = 3.3
    // x_trailer_front = 3.3 - 1.6 = 1.7 (не выходит за перед тягача)
    // x_trailer_rear = 1.7 + 13.6 = 15.3
    // x_tractor_rear = 3.6 + 1.5 = 5.1
    // min = min(0, 1.7) = 0, max = max(5.1, 15.3) = 15.3
    // total = 15.3
    expect(r.totalLength).toBeCloseTo(15.3, 2);
    expect(r.withinLimit).toBe(true);
    expect(r.trailerRearOverhang).toBeCloseTo(3.5, 2);
    expect(r.errors.length).toBe(0);
  });

  it('несошедшиеся размеры → ошибка', () => {
    const r = calcLength({
      frontOverhang: 1.4,
      tractorBase: 3.6,
      tractorRearOverhang: 1.5,
      fifthWheelOffset: 0.3,
      trailerLength: 8.0,
      trailerSetback: 1.6,
      trailerBase: 8.5,
    });
    // tr_rear = 8.0 - 1.6 - 8.5 = -2.1 → ошибка
    expect(r.errors.length).toBeGreaterThan(0);
  });

  it('полная длина > 20 м — предупреждение', () => {
    const r = calcLength({
      frontOverhang: 1.4,
      tractorBase: 3.6,
      tractorRearOverhang: 1.5,
      fifthWheelOffset: 0.3,
      trailerLength: 17.0,
      trailerSetback: 1.6,
      trailerBase: 8.5,
    });
    // x_trailer_rear = 1.7 + 17 = 18.7, tractor_rear = 5.1, total = 18.7
    // Hmm this is < 20. Let me make it bigger.
    // Change trailerLength to 19:
    const r2 = calcLength({
      frontOverhang: 1.4,
      tractorBase: 3.6,
      tractorRearOverhang: 1.5,
      fifthWheelOffset: 0.3,
      trailerLength: 20.0,
      trailerSetback: 1.6,
      trailerBase: 8.5,
    });
    // x_trailer_rear = 1.7 + 20 = 21.7, total = 21.7 > 20
    expect(r2.withinLimit).toBe(false);
    // Проверим что было что-то валидное:
    expect(r.totalLength).toBeGreaterThan(0);
  });
});
