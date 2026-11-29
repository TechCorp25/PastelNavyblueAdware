import { plateKey } from './plate';
import type { Observation, RestrictionSnapshot, TimedList } from './types';

const token = (value: string | undefined) => (value ?? '').trim().toLocaleLowerCase().replace(/\s+/g, ' ');

export function parkingAreaId(list: TimedList): string {
  const explicit = token(list.payment?.parkingArea);
  if (explicit) return `area:${explicit}`;
  const providers = [
    ...(list.payment?.easyPark ?? []).map((value) => `easypark:${token(value)}`),
    ...(list.payment?.payStay ?? []).map(({ zone }) => `paystay:${token(zone)}`),
  ].filter((value) => !value.endsWith(':'));
  return providers.length ? providers.sort().join('|') : 'area:unspecified';
}

export function chalkingContextKey(list: TimedList): string {
  const segment = list.segment;
  const identity = list.roadSegmentId?.trim()
    ? `id:${token(list.roadSegmentId)}`
    : `street:${token(segment.street)}|from:${token(segment.fromStreet)}|to:${token(segment.toStreet)}|sub:${token(segment.subFrom)}:${token(segment.subTo)}`;
  return `${identity}|side:${token(segment.side)}|${parkingAreaId(list)}`;
}

export function restrictionSnapshotFor(
  list: TimedList,
  instance: { restriction: TimedList['restrictions'][number]; start: number; end: number },
): RestrictionSnapshot {
  return {
    id: instance.restriction.id,
    code: instance.restriction.code,
    limitMinutes: instance.restriction.limitMinutes,
    graceMinutes: instance.restriction.graceMinutes,
    days: [...instance.restriction.days],
    allDay: instance.restriction.allDay,
    startTime: instance.restriction.startTime,
    endTime: instance.restriction.endTime,
    description: instance.restriction.description,
    appliesFrom: instance.start,
    appliesUntil: instance.end,
    ...(list.roadSegmentId ? { roadSegmentId: list.roadSegmentId } : {}),
    side: list.segment.side,
    parkingAreaId: parkingAreaId(list),
  };
}

/** Close a running chalk when the same plate is scanned in another segment or parking area. */
export function restartElsewhere(
  observations: readonly Observation[],
  plate: string,
  list: TimedList,
  at: number,
): Observation[] {
  const key = plateKey(plate);
  const context = chalkingContextKey(list);
  return observations
    .filter((o) => o.key === key && (o.status === 'active' || o.status === 'dismissed'))
    .filter((o) => (o.chalkingContextKey ?? (o.listId === list.id ? context : 'legacy-other')) !== context)
    .map((o) => ({ ...o, status: 'reset', closedAt: at }));
}

export function isSameChalkingContext(observation: Observation, list: TimedList): boolean {
  return observation.chalkingContextKey
    ? observation.chalkingContextKey === chalkingContextKey(list)
    : observation.listId === list.id;
}
