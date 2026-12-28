import type { RoadType, TireType } from './types';

type Pair = [number, number];
type Bucket = '<1' | '1-1.3' | '1.3-1.8' | '1.8-2.5';

const AXLE_LEGAL: Record<RoadType, {
  single: Pair;
  tandem: Record<Bucket, Pair>;
  triple: Record<Bucket, Pair>;
  quad: Record<Bucket, Pair>;
}> = {
  '6': {
    single: [5.5, 6],
    tandem: { '<1': [8, 9], '1-1.3': [9, 10], '1.3-1.8': [10, 11], '1.8-2.5': [11, 12] },
    triple: { '<1': [11, 12], '1-1.3': [12, 13], '1.3-1.8': [13.5, 15], '1.8-2.5': [15, 16] },
    quad: { '<1': [12, 13], '1-1.3': [14.5, 15.5], '1.3-1.8': [17, 18], '1.8-2.5': [18, 19] }
  },
  '10': {
    single: [9, 10],
    tandem: { '<1': [10, 11], '1-1.3': [13, 14], '1.3-1.8': [15, 16], '1.8-2.5': [17, 18] },
    triple: { '<1': [15, 16.5], '1-1.3': [18, 19.5], '1.3-1.8': [21, 22.5], '1.8-2.5': [22, 23] },
    quad: { '<1': [18, 20], '1-1.3': [22, 23.5], '1.3-1.8': [25, 26.5], '1.8-2.5': [27, 28.5] }
  },
  '11.5': {
    single: [10.5, 11.5],
    tandem: { '<1': [11.5, 12.5], '1-1.3': [14, 16], '1.3-1.8': [17, 18], '1.8-2.5': [18, 20] },
    triple: { '<1': [17, 18], '1-1.3': [20, 21], '1.3-1.8': [23.5, 24], '1.8-2.5': [25, 26] },
    quad: { '<1': [20, 21.5], '1-1.3': [24, 25.5], '1.3-1.8': [27.5, 29], '1.8-2.5': [30, 31.5] }
  }
};

export function getSpacingBucket(s: number): Bucket | null {
  if (s < 1.0) return '<1';
  if (s < 1.3) return '1-1.3';
  if (s < 1.8) return '1.3-1.8';
  if (s < 2.5) return '1.8-2.5';
  return null;
}

export function getSingleAxleLegalLimit(roadType: RoadType, tires: TireType): number {
  const road = AXLE_LEGAL[roadType];
  return road.single[tires === 'dual' ? 1 : 0];
}

export function getGroupLegalLimit(
  roadType: RoadType,
  groupSize: number,
  avgSpacing: number | null,
  effectiveTires: TireType
): number {
  const road = AXLE_LEGAL[roadType];
  const idx = effectiveTires === 'dual' ? 1 : 0;
  if (groupSize === 1) return road.single[idx];
  const bucket = getSpacingBucket(avgSpacing ?? 0);
  if (!bucket) return road.single[idx] * groupSize;
  if (groupSize === 2) return road.tandem[bucket][idx];
  if (groupSize === 3) return road.triple[bucket][idx];
  return road.quad[bucket][idx];
}
