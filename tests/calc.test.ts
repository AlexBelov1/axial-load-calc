import { describe, it, expect } from 'vitest';
import { calculateAxialLoads } from '../src/core/calc';

describe('calculateAxialLoads', () => {
  it('возвращает сумму, равную входным массам', () => {
    const r = calculateAxialLoads({ tractorMass: 7000, trailerMass: 20000 });
    expect(r.total).toBe(27000);
  });

  // TODO: добавь эталонные тесты с реальными формулами.
  // Например: 2-осный тягач + 3-осный п/п, полная масса 40 т,
  // ожидаемые нагрузки на оси: X, Y, Z.
});
