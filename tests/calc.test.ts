import { describe, it, expect } from 'vitest';
import { calculateAxialLoads } from '../src/core/calc';

describe('calculateAxialLoads', () => {
  it('сумма нагрузок равна полной массе', () => {
    const r = calculateAxialLoads({ tractorMass: 7000, trailerMass: 20000 });
    expect(r.tractorFront + r.tractorRear + r.trailerAxle).toBeCloseTo(27000, 0);
  });

  it('эталонный кейс: тягач 7 т + полуприцеп 20 т, ЦТ посередине', () => {
    const r = calculateAxialLoads({
      tractorMass: 7000,
      trailerMass: 20000,
      tractorWheelbase: 3.8,
      trailerLength: 7.5,
    });
    // Ожидаемые значения (примерные, зависят от принятых допущений):
    // kingpinLoad ≈ 10 000 кг, trailerAxle ≈ 10 000 кг
    // tractorFront ≈ (7000*1.9 + 10000*2.85)/3.8 ≈ 10 000 кг
    // tractorRear ≈ 7 000 + 10 000 - 10 000 = 7 000 кг
    expect(r.kingpinLoad).toBeCloseTo(10000, -1);
    expect(r.trailerAxle).toBeCloseTo(10000, -1);
  });
});
