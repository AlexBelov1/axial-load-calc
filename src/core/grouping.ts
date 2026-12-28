import type { Axle, AxleGroup, TireType } from './types';

const GROUP_THRESHOLD = 2.5;

export function buildAxleGroups(axles: Axle[]): AxleGroup[] {
  if (axles.length === 0) return [];
  const groups: { axles: Axle[]; distances: number[] }[] = [];
  let current: { axles: Axle[]; distances: number[] } | null = null;

  for (let i = 0; i < axles.length; i++) {
    const axle = axles[i];
    if (!current) {
      current = { axles: [axle], distances: [] };
    } else {
      const prev = axles[i - 1];
      const d = prev.distance || 0;
      if (d <= GROUP_THRESHOLD + 1e-6) {
        current.axles.push(axle);
        current.distances.push(d);
      } else {
        groups.push(current);
        current = { axles: [axle], distances: [] };
      }
    }
  }
  if (current) groups.push(current);

  return groups.map(g => {
    const size = g.axles.length;
    const avgSpacing = g.distances.length > 0
      ? g.distances.reduce((a, b) => a + b, 0) / g.distances.length
      : null;
    const hasSingle = g.axles.some(a => a.tires === 'single');
    const hasDual = g.axles.some(a => a.tires === 'dual');
    const mixed = hasSingle && hasDual;
    const effectiveTires: TireType = mixed
      ? 'single'
      : (g.axles.every(a => a.tires === 'dual') ? 'dual' : 'single');
    return { axles: g.axles, size, avgSpacing, effectiveTires, mixed };
  });
}
