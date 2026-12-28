import { describe, it, expect } from 'vitest';
import { calculateAxialLoads } from '../src/core/calc';

describe('calculateAxialLoads', () => {
  it('сумма нагрузок равна полной массе', () => {
    const r = calculateAxialLoads({ tractorMass: 7000, trailerMass: 20000 });
    expect(r.tractorFront + r.tractorRear + r.trailerAxle).toBeCloseTo(27000, 0);
  });

  it('масса полуприцепа делится между седлом и тележкой', () => {
    const r = calculateAxialLoads({
      tractorMass: 7000,
      trailerMass: 20000,
      trailerLength: 7.5,
      trailerCgOffset: 3.75,
    });
    // ЦТ посередине → половина на седло, половина на тележку
    expect(r.kingpinLoad).toBeCloseTo(10000, 0);
    expect(r.trailerAxle).toBeCloseTo(10000, 0);
  });

  it('ЦТ смещён к тележке → больше нагрузки на оси полуприцепа', () => {
    const r = calculateAxialLoads({
      tractorMass: 7000,
      trailerMass: 20000,
      trailerLength: 7.5,
      trailerCgOffset: 6.0, // ближе к тележке
    });
    expect(r.trailerAxle).toBeGreaterThan(10000);
    expect(r.kingpinLoad).toBeLessThan(10000);
  });

  it('перегрузка полной массы даёт предупреждение', () => {
    const r = calculateAxialLoads({ tractorMass: 10000, trailerMass: 40000 });
    expect(r.ok).toBe(false);
    expect(r.warnings.some(w => w.includes('Полная масса'))).toBe(true);
  });
});
