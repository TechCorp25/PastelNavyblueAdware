import { comparePlates, plateKey } from './plate';
import type { Observation, PlateList, ScanRecord } from './types';

export function scanLocalDay(scan: ScanRecord): string {
  return scan.meta.capturedAtLocal.slice(0, 10);
}

export interface DaySummary {
  day: string;
  scans: number;
  firstObservations: number;
  repeatObservations: number;
  potentialOverstays: number;
  hotListHits: number;
  pendingDelivery: number;
}

export function summaryForDay(scans: readonly ScanRecord[], day: string): DaySummary {
  const rows = scans.filter((scan) => scanLocalDay(scan) === day);
  return {
    day,
    scans: rows.length,
    firstObservations: rows.filter((scan) => scan.outcome === 'recorded').length,
    repeatObservations: rows.filter((scan) => scan.outcome === 'within_allowance').length,
    potentialOverstays: rows.filter((scan) => scan.outcome === 'overstay').length,
    hotListHits: rows.filter((scan) => scan.outcome === 'hot_sighting').length,
    pendingDelivery: rows.filter((scan) => scan.infringement?.sync === 'pending').length,
  };
}

export function alertScansForDay(scans: readonly ScanRecord[], day: string): ScanRecord[] {
  return scans
    .filter((scan) => scanLocalDay(scan) === day)
    .filter((scan) => scan.outcome === 'overstay'
      || scan.outcome === 'hot_sighting'
      || scan.lookalikes?.some((item) => item.choice === 'same' || item.choice === 'hot_confirmed'))
    .sort((a, b) => b.meta.capturedAt - a.meta.capturedAt);
}

export function availableHistoryDays(scans: readonly ScanRecord[]): string[] {
  return [...new Set(scans.map(scanLocalDay))].filter(Boolean).sort((a, b) => b.localeCompare(a));
}

export interface PlateHistoryResult {
  exact: ScanRecord[];
  lookalikes: ScanRecord[];
  observations: Observation[];
}

export function plateHistory(
  plate: string,
  scans: readonly ScanRecord[],
  observations: readonly Observation[],
): PlateHistoryResult {
  const key = plateKey(plate);
  const exact = scans.filter((scan) => scan.key === key).sort((a, b) => b.meta.capturedAt - a.meta.capturedAt);
  const lookalikes = scans
    .filter((scan) => scan.key !== key && comparePlates(plate, scan.plate) === 'possible')
    .sort((a, b) => b.meta.capturedAt - a.meta.capturedAt);
  const ids = new Set(exact.map((scan) => scan.observationId).filter((id): id is string => !!id));
  return {
    exact,
    lookalikes,
    observations: observations.filter((item) => item.key === key || ids.has(item.id)).sort((a, b) => b.startedAt - a.startedAt),
  };
}

export function scanListName(scan: ScanRecord, lists: readonly PlateList[]): string {
  return lists.find((list) => list.id === scan.listId)?.name ?? scan.where?.listName ?? 'Removed list';
}
