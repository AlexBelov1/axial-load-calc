import type { Axle, TireType } from '../core/types';

export interface AxleState {
  tires: TireType;
  distance: number;
}

export type AxlePart = 'chassis' | 'tractor' | 'trailer';

export const axleState: Record<AxlePart, AxleState[]> = {
  chassis: [
    { tires: 'single', distance: 0 },
    { tires: 'dual', distance: 1.35 },
    { tires: 'dual', distance: 0 },
  ],
  tractor: [
    { tires: 'single', distance: 0 },
    { tires: 'dual', distance: 1.3 },
    { tires: 'dual', distance: 0 },
  ],
  trailer: [
    { tires: 'single', distance: 1.35 },
    { tires: 'single', distance: 1.35 },
    { tires: 'single', distance: 0 },
  ],
};

export function getAxleContainerId(part: AxlePart): string {
  return part === 'chassis'
    ? 'chassis-axles'
    : part === 'tractor'
      ? 'tractor-axles'
      : 'trailer-axles-list';
}

export function toAxles(part: AxlePart): Axle[] {
  return axleState[part].map(a => ({ tires: a.tires, distance: a.distance }));
}
