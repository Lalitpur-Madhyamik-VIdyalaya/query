import type { MissionDataset } from '@query/shared-types';
import { DATASETS_CH1_TO_CH4 } from './chapters1to4';
import { DATASETS_CH5_TO_CH8 } from './chapters5to8';
import { DAILY_DATASETS } from './daily';

export const MISSION_DATASETS: Record<string, MissionDataset> = {
  ...DATASETS_CH1_TO_CH4,
  ...DATASETS_CH5_TO_CH8,
  ...DAILY_DATASETS,
};

export function getMissionDataset(missionId: string): MissionDataset | undefined {
  return MISSION_DATASETS[missionId];
}
