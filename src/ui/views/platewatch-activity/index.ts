import { html, nothing, type TemplateResult } from 'lit-html';
import { getAllObservations, getAllScans, getLists } from '../../../lib/db';
import {
  alertScansForDay,
  availableHistoryDays,
  plateHistory,
  scanListName,
  scanLocalDay,
  summaryForDay,
} from '../../../lib/plateHistory';
import { formatDate, formatDateTime, formatDuration, formatStamp, localDateString } from '../../../lib/time';
import type { Observation, PlateList, ScanRecord } from '../../../lib/types';
import type { App, View } from '../../app';
import { banner, emptyState, header, icon, page, plateBadge, statusPill, UrlBag } from '../../components';

/**
 * Route suggestions for the host app. Register these factories wherever the app shell places
 * activity screens; they intentionally do not modify the existing router or home view.
 */
export const PLATEWATCH_ACTIVITY_ROUTES = {
  summary: '/activity',
  alerts: '/activity/alerts',
  history: '/activity/history',
  day: '/activity/history/:day',
  plate: '/activity/plate/:plate',
} as const;

type DataState = {
  scans: ScanRecord[];
  observations: Observation[];
  lists: PlateList[];
};

const freshData = (): DataState => ({ scans: [], observations: [], lists: [] });

async function readActivityData(): Promise<DataState> {
  const [scans, observations, lists] = await Promise.all([getAllScans(), getAllObservations(), getLists()]);
  return { scans, observations, lists };
}

function localDate(day: string): Date {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year ?? 1970, (month ?? 1) - 1, date ?? 1);
}

function dayLabel(day: string, includeWeekday = true): string {
  const date = localDate(day);
  return includeWeekday
    ? new Intl.DateTimeFormat('en-AU', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' }).format(date)
    : formatDate(date.getTime());
}

function isAlert(scan: ScanRecord): boolean {
  return alertScansForDay([scan], scanLocalDay(scan)).length > 0;
}

function scanPill(scan: ScanRecord): TemplateResult {
  if (scan.infringement?.status === 'issued') return statusPill('issued', `Infringement issued · ${scan.infringement.offenceCode}`);
  if (scan.alertDismissal) return statusPill('dismissed', 'Alert dismissed');
  switch (scan.outcome) {
    case 'overstay': return statusPill('overstay', 'Overstay');
    case 'hot_sighting': return statusPill('hot_sighting', 'Hot-list sighting');
    case 'permit_valid': return statusPill('permit_valid', 'Permit valid');
    case 'permit_unconfirmed': return statusPill('verify', 'Verify permit');
    case 'within_allowance': return statusPill('within_allowance', 'Within allowance');
    case 'recorded': return statusPill('timing', 'First sighting');
    case 'flag_confirmed': return statusPill('permit_valid', 'Vehicle check confirmed');
    default: return statusPill('reviewed', 'Reviewed');
  }
}

function overstayLabel(scan: ScanRecord): string {
  const code = scan.infringement?.offenceCode;
  if (code === '701' || code === '702') return `Overstay · ${code}`;
  if (scan.payment?.status === 'not_found' || scan.paymentLookup?.status === 'not_found') return 'Overstay · 702';
  return 'Overstay';
}

function scanAlertLabel(scan: ScanRecord): { kind: string; detail?: string } {
  if (scan.outcome === 'overstay') return { kind: overstayLabel(scan) };
  if (scan.outcome === 'hot_sighting') return { kind: 'Hot-list sighting' };
  const link = scan.lookalikes?.find((item) => item.choice === 'same' || item.choice === 'hot_confirmed');
  const seen = scan.lookalikes?.[0];
  return {
    kind: 'Look-alike decision',
    detail: link
      ? `Linked to ${link.candidatePlate}`
      : seen
        ? `${seen.readAs} read · ${seen.choice.replaceAll('_', ' ')} ${seen.candidatePlate}`
        : undefined,
  };
}

function pendingDelivery(scans: readonly ScanRecord[]): number {
  return scans.filter((scan) => scan.infringement?.sync === 'pending').length;
}

function skeleton(title: string): TemplateResult {
  return html`<section aria-label=${title} aria-busy="true" class="grid gap-3" data-testid="activity-loading">
    <div class="h-8 w-2/3 animate-pulse rounded-md bg-neutral-200"></div>
    <div class="h-24 animate-pulse rounded-md bg-neutral-200"></div>
    <div class="h-20 animate-pulse rounded-md bg-neutral-200"></div>
    <div class="h-20 animate-pulse rounded-md bg-neutral-200"></div>
  </section>`;
}

function errorState(title: string, message: string, retry: () => void): TemplateResult {
  return html`<section class="card border-2 border-alert" role="alert" data-testid="activity-error">
    <div class="flex items-start gap-3"><span class="text-alert-strong">${icon('alert')}</span>
      <div class="min-w-0 flex-1"><h2 class="font-bold">${title}</h2><p class="mt-1 text-sm">${message}</p>
        <button type="button" class="btn-secondary mt-4 w-full" @click=${retry}>${icon('refresh')} Try again</button>
      </div>
    </div>
  </section>`;
}

function pendingBanner(count: number): TemplateResult | typeof nothing {
  return count
    ? banner(
        'pending',
        `${count} infringement${count === 1 ? '' : 's'} waiting to send`,
        'Delivery is queued on this device. It will retry when a connection is available.',
        'pending-infringement-delivery',
      )
    : nothing;
}

function evidenceThumb(scan: ScanRecord, urls: UrlBag): TemplateResult {
  const url = urls.get(scan.thumb);
  return url
    ? html`<img src=${url} alt="" class="h-12 w-16 flex-none rounded-sm border border-neutral-200 bg-neutral-100 object-cover" />`
    : html`<span class="grid h-12 w-16 flex-none place-items-center rounded-sm border border-neutral-200 bg-neutral-100 text-neutral-500">${icon('camera', 'h-5 w-5')}</span>`;
}

function scanCard(
  scan: ScanRecord,
  data: DataState,
  app: App,
  urls: UrlBag,
  opts: { elapsed?: number; showDate?: boolean; alertDetail?: string; selected?: boolean; onSelect?: () => void } = {},
): TemplateResult {
  const rowContent = html`<div class="flex min-w-0 items-start gap-3">
    ${evidenceThumb(scan, urls)}
    <span class="min-w-0 flex-1">
      <span class="flex flex-wrap items-center justify-between gap-2">${plateBadge(scan.plate, 'md')} ${scanPill(scan)}</span>
      <span class="mt-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-sm">
        <span class="truncate font-semibold text-primary">${scanListName(scan, data.lists)}</span>
        <span class="font-plate text-xs text-neutral-600">${formatStamp(scan.meta.capturedAt)}</span>
      </span>
      ${opts.showDate ? html`<span class="mt-0.5 block text-xs text-neutral-600">${dayLabel(scanLocalDay(scan))}</span>` : nothing}
      ${opts.alertDetail ? html`<span class="mt-1 block text-sm font-medium text-alert-strong">${opts.alertDetail}</span>` : nothing}
      ${opts.elapsed !== undefined && opts.elapsed > 0
        ? html`<span class="mt-2 inline-flex items-center gap-1 rounded-full border border-pending-border bg-pending-bg px-2.5 py-1 text-xs font-semibold text-pending-strong">${icon('clock', 'h-3.5 w-3.5')} ${formatDuration(opts.elapsed)} since first sighting</span>`
        : nothing}
      ${scan.infringement?.sync === 'pending'
        ? html`<span class="mt-2 block text-xs font-semibold text-pending-strong">Infringement delivery pending · queued on this device</span>`
        : nothing}
    </span>
  </div>`;
  const cardClass = `card block w-full text-left transition-colors hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--civic-accent)] ${opts.selected ? 'border-2 border-primary bg-surface-sunken' : ''}`;
  return html`<li class="min-w-0">
    <button type="button" class=${cardClass} aria-label=${`Open scan record for ${scan.plate}, ${formatDateTime(scan.meta.capturedAt)}`} aria-current=${opts.selected ? 'true' : nothing}
      @click=${opts.onSelect ?? (() => app.navigate(`/record/${scan.id}`))}>${rowContent}</button>
    <div class="mt-1 flex justify-end">
      <button type="button" class="btn-ghost min-h-10 px-3 text-sm" aria-label=${`Open list ${scanListName(scan, data.lists)}`} @click=${() => app.navigate(`/list/${scan.listId}`)}>
        ${icon('list', 'h-4 w-4')} Open list
      </button>
    </div>
  </li>`;
}

export function activitySummaryView(_params: Record<string, string>, app: App): View {
  let data = freshData();
  let loaded = false;
  let error = '';
  let busy = false;
  const load = async () => {
    busy = true;
    error = '';
    if (loaded) app.update();
    try {
      data = await readActivityData();
      loaded = true;
    } catch (e) {
      error = (e as Error).message || 'Saved activity could not be read from this device.';
    } finally {
      busy = false;
      app.update();
    }
  };
  return {
    mount: load,
    render() {
      const today = localDateString(Date.now());
      const summary = summaryForDay(data.scans, today);
      const alerts = alertScansForDay(data.scans, today);
      const queued = pendingDelivery(data.scans.filter((scan) => scanLocalDay(scan) === today));
      const quickLists = data.lists.filter((list) => list.type === 'timed' || list.type === 'permit_zone').slice(0, 5);
      return html`${header({ title: 'Today summary', subtitle: `Local service day · ${dayLabel(today)}`, back: () => app.back() })}
        ${page(html`
          ${busy && !loaded ? skeleton('Today activity') : nothing}
          ${error ? errorState('Activity is unavailable', error, () => void load()) : nothing}
          ${loaded ? html`
            <section class="grid grid-cols-2 gap-3" aria-label="Today at a glance">
              <button type="button" class="card min-h-32 text-left transition-colors hover:border-primary" data-testid="today-scans" @click=${() => app.navigate(`${PLATEWATCH_ACTIVITY_ROUTES.day.replace(':day', today)}`)}>
                <span class="flex items-start justify-between gap-2"><span class="text-sm font-semibold text-neutral-700">Scans today</span><span class="text-primary">${icon('camera')}</span></span>
                <span class="mt-2 block font-plate text-3xl font-bold text-neutral-900">${summary.scans}</span>
                <span class="mt-1 block text-sm text-neutral-600">${summary.firstObservations} first · ${summary.repeatObservations} repeat</span>
                <span class="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary underline underline-offset-2">View scans ${icon('chevron', 'h-4 w-4')}</span>
              </button>
              <button type="button" class="card min-h-32 text-left transition-colors hover:border-primary" data-testid="today-alerts" @click=${() => app.navigate(PLATEWATCH_ACTIVITY_ROUTES.alerts)}>
                <span class="flex items-start justify-between gap-2"><span class="text-sm font-semibold text-neutral-700">Alerts today</span><span class="text-alert-strong">${icon('alert')}</span></span>
                <span class="mt-2 block font-plate text-3xl font-bold text-neutral-900">${alerts.length}</span>
                <span class="mt-1 block text-sm text-neutral-600">${summary.potentialOverstays} overstay · ${summary.hotListHits} hot-list</span>
                <span class="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary underline underline-offset-2">Review alerts ${icon('chevron', 'h-4 w-4')}</span>
              </button>
            </section>
            ${queued ? html`<div class="mt-3">${pendingBanner(queued)}</div>` : nothing}
            <button type="button" class="btn-secondary mt-3 w-full" data-testid="scan-history-entry" @click=${() => app.navigate(PLATEWATCH_ACTIVITY_ROUTES.history)}>
              ${icon('clock')} Scan history and plate search
            </button>
            <section class="mt-6" aria-labelledby="today-detail-title">
              <h2 id="today-detail-title" class="section-title">Today’s activity</h2>
              <div class="card">
                <dl class="grid grid-cols-2 gap-x-4 gap-y-4">
                  <div><dt class="text-sm text-neutral-600">First sightings</dt><dd class="mt-1 font-plate text-xl font-semibold">${summary.firstObservations}</dd></div>
                  <div><dt class="text-sm text-neutral-600">Repeat sightings</dt><dd class="mt-1 font-plate text-xl font-semibold">${summary.repeatObservations}</dd></div>
                  <div><dt class="text-sm text-neutral-600">Potential overstays</dt><dd class="mt-1 font-plate text-xl font-semibold">${summary.potentialOverstays}</dd></div>
                  <div><dt class="text-sm text-neutral-600">Hot-list sightings</dt><dd class="mt-1 font-plate text-xl font-semibold">${summary.hotListHits}</dd></div>
                </dl>
              </div>
            </section>
            <section class="mt-6" aria-labelledby="continue-patrol-title">
              <h2 id="continue-patrol-title" class="section-title">Continue patrol</h2>
              ${quickLists.length
                ? html`<ul class="card divide-y divide-neutral-200 py-1">${quickLists.map((list) => html`<li class="flex min-h-14 items-center gap-2 py-2">
                    <button type="button" class="min-w-0 flex-1 text-left" @click=${() => app.navigate(`/list/${list.id}`)}>
                      <span class="block truncate font-semibold">${list.name}</span>
                      <span class="block text-xs text-neutral-600">${list.type === 'timed' ? `${list.segment.street} · ${list.segment.suburb}` : `${list.segment.street} · ${list.segment.suburb}`}</span>
                    </button>
                    <button type="button" class="btn-primary min-h-11 px-3" aria-label=${`Scan ${list.name}`} @click=${() => app.navigate(`/scan/${list.id}`)}>${icon('camera')}</button>
                  </li>`)}</ul>`
                : emptyState('No patrol lists on this device', 'Saved scan activity is still available in history. Open a list after it has been imported or created.')}
              ${data.lists.length > quickLists.length ? html`<p class="mt-2 text-xs text-neutral-600">Showing up to five timed and permit-zone lists.</p>` : nothing}
            </section>
            <button type="button" class="btn-ghost mt-4 w-full" @click=${() => void load()} ?disabled=${busy}>${icon('refresh')} Refresh saved activity</button>
          ` : nothing}
        `)}`;
    },
  };
}

export function activityAlertsView(_params: Record<string, string>, app: App): View {
  let data = freshData();
  let loaded = false;
  let error = '';
  const urls = new UrlBag();
  const load = async () => {
    loaded = false;
    error = '';
    app.update();
    try {
      data = await readActivityData();
      loaded = true;
    } catch (e) {
      error = (e as Error).message || 'Today’s saved alerts could not be read.';
    }
    app.update();
  };
  return {
    mount: load,
    unmount: () => urls.revokeAll(),
    render() {
      const today = localDateString(Date.now());
      const alerts = alertScansForDay(data.scans, today);
      return html`${header({ title: 'Alerts', subtitle: `Today · ${dayLabel(today)}`, back: () => app.back(PLATEWATCH_ACTIVITY_ROUTES.summary) })}
        ${page(html`
          ${!loaded && !error ? skeleton('Today’s alerts') : nothing}
          ${error ? errorState('Alerts are unavailable', error, () => void load()) : nothing}
          ${loaded ? html`
            <p class="mb-3 text-sm text-neutral-600">Today’s alerts are derived from saved scan outcomes. Dismissed and issued states reflect each record as it stands.</p>
            ${pendingBanner(pendingDelivery(alerts))}
            ${alerts.length
              ? html`<ul class="mt-3 grid gap-3" data-testid="today-alert-list">
                  ${alerts.map((scan) => {
                    const alert = scanAlertLabel(scan);
                    return scanCard(scan, data, app, urls, { alertDetail: alert.detail ? `${alert.kind} · ${alert.detail}` : alert.kind });
                  })}
                </ul>`
              : emptyState('No alerts today', 'No overstay, hot-list or linked look-alike alerts are saved for this local service day.')}
            <button type="button" class="btn-secondary mt-4 w-full" @click=${() => app.navigate(PLATEWATCH_ACTIVITY_ROUTES.history)}>${icon('clock')} Open scan history</button>
          ` : nothing}
        `)}`;
    },
  };
}

export function dayHistoryView(params: Record<string, string>, app: App): View {
  const day = params.day ?? '';
  let data = freshData();
  let loaded = false;
  let error = '';
  let selectedId = '';
  const urls = new UrlBag();
  const load = async () => {
    loaded = false;
    error = '';
    app.update();
    try {
      data = await readActivityData();
      loaded = true;
    } catch (e) {
      error = (e as Error).message || 'Saved scan history could not be read.';
    }
    app.update();
  };
  const choose = (id: string) => {
    selectedId = id;
    app.update();
  };
  return {
    mount: load,
    unmount: () => urls.revokeAll(),
    render() {
      const scans = data.scans.filter((scan) => scanLocalDay(scan) === day).sort((a, b) => b.meta.capturedAt - a.meta.capturedAt);
      const alerts = alertScansForDay(data.scans, day);
      const summary = summaryForDay(data.scans, day);
      const plotted = scans.filter((scan) => scan.meta.location !== null);
      const positions = new Map<string, { x: number; y: number }>();
      if (plotted.length) {
        const lats = plotted.map((scan) => scan.meta.location!.latitude);
        const lngs = plotted.map((scan) => scan.meta.location!.longitude);
        const minLat = Math.min(...lats), maxLat = Math.max(...lats);
        const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
        for (const scan of plotted) {
          const point = scan.meta.location!;
          positions.set(scan.id, {
            x: maxLng === minLng ? 50 : 10 + ((point.longitude - minLng) / (maxLng - minLng)) * 80,
            y: maxLat === minLat ? 50 : 10 + ((maxLat - point.latitude) / (maxLat - minLat)) * 80,
          });
        }
      }
      return html`${header({ title: day ? dayLabel(day) : 'Scan history', subtitle: loaded ? `${scans.length} saved scan${scans.length === 1 ? '' : 's'}` : 'Saved scans', back: () => app.back(PLATEWATCH_ACTIVITY_ROUTES.history) })}
        ${page(html`
          ${!loaded && !error ? skeleton('Day scan history') : nothing}
          ${error ? errorState('History is unavailable', error, () => void load()) : nothing}
          ${loaded ? html`
            ${!/^\\d{4}-\\d{2}-\\d{2}$/.test(day) ? banner('alert', 'Invalid service day', 'Return to scan history and choose a saved day.') : nothing}
            <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p class="text-sm text-neutral-600">${dayLabel(day)} · ${scans.length} scan${scans.length === 1 ? '' : 's'} · ${alerts.length} alert${alerts.length === 1 ? '' : 's'}</p>
              <button type="button" class="btn-ghost min-h-10 px-2 text-sm" @click=${() => app.navigate(PLATEWATCH_ACTIVITY_ROUTES.history)}>${icon('back', 'h-4 w-4')} All days</button>
            </div>
            ${pendingBanner(pendingDelivery(scans))}
            ${plotted.length ? html`
              <section class="mt-3 overflow-hidden rounded-md border border-neutral-200 bg-surface" aria-labelledby="saved-fixes-title" data-testid="saved-gps-map">
                <div class="flex items-start justify-between gap-3 border-b border-neutral-200 px-3 py-2">
                  <div><h2 id="saved-fixes-title" class="text-sm font-semibold">Saved GPS fixes</h2><p class="text-xs text-neutral-600">Local position plot · no basemap or network tiles</p></div>
                  <span class="flex items-center gap-1 text-xs text-neutral-600">${icon('pin', 'h-4 w-4')} ${plotted.length} pin${plotted.length === 1 ? '' : 's'}</span>
                </div>
                <div class="relative h-52 overflow-hidden bg-surface-sunken" role="group" aria-label="Map plot of saved scan GPS positions">
                  <svg class="absolute inset-0 h-full w-full text-neutral-300" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M0 25H100M0 50H100M0 75H100M25 0V100M50 0V100M75 0V100" stroke="currentColor" stroke-width=".35" stroke-dasharray="1.5 2"></path>
                  </svg>
                  ${plotted.map((scan, index) => {
                    const pos = positions.get(scan.id)!;
                    const alert = isAlert(scan);
                    const active = selectedId === scan.id;
                    return html`<button type="button" class="absolute grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 ${alert ? 'border-alert-strong bg-alert-bg text-alert-strong' : 'border-primary bg-surface text-primary'} ${active ? 'z-10 scale-110 ring-2 ring-accent' : ''}"
                      style=${`left:${pos.x}%;top:${pos.y}%`} aria-label=${`Select saved location for scan ${scan.plate} at ${formatStamp(scan.meta.capturedAt)}${alert ? ', alert scan' : ''}`}
                      aria-pressed=${active} @click=${() => choose(scan.id)}>${icon('pin', 'h-4 w-4')}<span class="sr-only">${index + 1}</span></button>`;
                  })}
                </div>
                <p class="px-3 py-2 text-xs text-neutral-600">Pins use only coordinates saved with each scan. Their spacing is relative, not a street map. Select a pin to highlight its scan.</p>
              </section>
            ` : html`<section class="mt-3 rounded-md border border-dashed border-neutral-300 bg-surface p-4 text-sm text-neutral-700" data-testid="no-saved-gps">
                <span class="flex items-center gap-2 font-semibold">${icon('pin', 'h-4 w-4')} No saved GPS fixes for this day</span>
                <p class="mt-1 text-xs text-neutral-600">Scans remain in the history; no location has been inferred.</p>
              </section>`}
            ${scans.length
              ? html`<section class="mt-4" aria-labelledby="day-scans-heading">
                  <h2 id="day-scans-heading" class="section-title">Scans in capture-time order</h2>
                  <ul class="grid gap-3">${scans.map((scan) => {
                    const observation = data.observations.find((item) => item.id === scan.observationId);
                    const elapsed = observation ? scan.meta.capturedAt - observation.startedAt : undefined;
                    const loc = scan.meta.location;
                    return html`<li id=${`scan-row-${scan.id}`} class="scroll-mt-24">
                      ${scanCard(scan, data, app, urls, {
                        elapsed,
                        selected: scan.id === selectedId,
                        onSelect: () => app.navigate(`/record/${scan.id}`),
                      })}
                      ${loc ? html`<p class="ml-1 mt-1 text-xs text-neutral-600"><span class="font-plate">${loc.latitude.toFixed(6)}, ${loc.longitude.toFixed(6)}</span> · ±${loc.accuracy.toFixed(1)} m accuracy</p>` : nothing}
                    </li>`;
                  })}</ul>
                </section>`
              : emptyState('No scans saved for this day', 'Choose another local day from scan history.')}
            <p class="mt-4 text-xs text-neutral-600">${summary.scans} saved record${summary.scans === 1 ? '' : 's'} on this device. ${summary.pendingDelivery ? `${summary.pendingDelivery} infringement delivery pending.` : ''}</p>
          ` : nothing}
        `)}`;
    },
  };
}

export function plateHistoryView(params: Record<string, string>, app: App): View {
  let data = freshData();
  let loaded = false;
  let error = '';
  let query = params.plate ?? '';
  let draft = query;
  const urls = new UrlBag();
  const load = async () => {
    loaded = false;
    error = '';
    app.update();
    try {
      data = await readActivityData();
      loaded = true;
    } catch (e) {
      error = (e as Error).message || 'Plate history could not be read from this device.';
    }
    app.update();
  };
  const search = (event: Event) => {
    event.preventDefault();
    const plate = draft.trim().toUpperCase();
    if (!plate) {
      app.toast('Enter a plate to search.', 'info');
      return;
    }
    app.navigate(`${PLATEWATCH_ACTIVITY_ROUTES.plate.split('/:')[0]}/${encodeURIComponent(plate)}`);
  };
  return {
    mount: load,
    unmount: () => urls.revokeAll(),
    render() {
      const result = query.trim() ? plateHistory(query, data.scans, data.observations) : null;
      const candidates = result?.lookalikes ?? [];
      const similarPlates = [...new Set(candidates.map((scan) => scan.plate))];
      return html`${header({ title: query ? `Plate history · ${query.toUpperCase()}` : 'Scan history', subtitle: 'Search exact plates on this device', back: () => app.back(PLATEWATCH_ACTIVITY_ROUTES.history) })}
        ${page(html`
          <form class="card" role="search" @submit=${search}>
            <label for="plate-history-search" class="field-label">Search plate</label>
            <div class="flex gap-2">
              <input id="plate-history-search" class="field min-w-0 flex-1 font-plate uppercase" name="plate" autocomplete="off" autocapitalize="characters" spellcheck="false"
                maxlength="10" placeholder="Enter plate" .value=${draft}
                @input=${(event: Event) => { draft = (event.target as HTMLInputElement).value; }} />
              <button type="submit" class="btn-primary px-3" aria-label="Search plate">${icon('search')}<span class="sr-only">Search</span></button>
            </div>
            <p class="mt-2 text-xs text-neutral-600">Exact matches are listed separately from possible OCR look-alikes.</p>
          </form>
          ${!loaded && !error ? html`<div class="mt-4">${skeleton('Plate history')}</div>` : nothing}
          ${error ? html`<div class="mt-4">${errorState('Plate history is unavailable', error, () => void load())}</div>` : nothing}
          ${loaded && result ? html`
            <section class="mt-4" aria-labelledby="exact-history-title">
              <div class="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="exact-history-title" class="section-title">Exact plate · ${query.toUpperCase()}</h2>
                <span class="text-sm text-neutral-600">${result.exact.length} scan${result.exact.length === 1 ? '' : 's'}</span>
              </div>
              ${result.exact.length
                ? html`<ul class="grid gap-3">${result.exact.map((scan) => scanCard(scan, data, app, urls, { showDate: true }))}</ul>`
                : emptyState(`No exact scans for ${query.toUpperCase()}`, 'No record on this device has this exact plate. Similar readings, if any, are shown separately below.')}
            </section>
            ${result.observations.length ? html`
              <section class="mt-5" aria-labelledby="timings-title">
                <h2 id="timings-title" class="section-title">Saved timing records</h2>
                <ul class="card divide-y divide-neutral-200">
                  ${result.observations.map((observation) => html`<li class="py-3">
                    <div class="flex flex-wrap items-center justify-between gap-2">${plateBadge(observation.plate, 'sm')}
                      ${observation.status === 'active' ? statusPill('timing', 'Being timed') : statusPill('not_in_force', observation.status.replaceAll('_', ' '))}
                    </div>
                    <p class="mt-2 text-sm">${scanListName(data.scans.find((scan) => scan.observationId === observation.id) ?? ({ listId: observation.listId } as ScanRecord), data.lists)}</p>
                    <p class="mt-1 text-xs text-neutral-600">Started ${formatDateTime(observation.startedAt)} · ${observation.scanCount} linked scan${observation.scanCount === 1 ? '' : 's'}</p>
                  </li>`)}
                </ul>
              </section>
            ` : nothing}
            ${similarPlates.length ? html`
              <section class="mt-5 rounded-md border-2 border-dashed border-neutral-300 bg-surface p-4" aria-labelledby="lookalike-history-title" data-testid="lookalike-history">
                <div class="flex items-start gap-2"><span class="mt-0.5 text-neutral-700">${icon('link')}</span><div>
                  <h2 id="lookalike-history-title" class="font-semibold">Possible look-alike scans</h2>
                  <p class="mt-1 text-sm text-neutral-700">Separate OCR candidates. These scans are not included in the exact plate count.</p>
                </div></div>
                <ul class="mt-3 grid gap-3">${candidates.map((scan) => scanCard(scan, data, app, urls, { showDate: true, alertDetail: `Possible look-alike of ${query.toUpperCase()}` }))}</ul>
                <div class="mt-3 flex flex-wrap gap-2">
                  ${similarPlates.map((plate) => html`<button type="button" class="chip-button" aria-label=${`Search exact history for ${plate}`} @click=${() => app.navigate(`${PLATEWATCH_ACTIVITY_ROUTES.plate.split('/:')[0]}/${encodeURIComponent(plate)}`)}>${plateBadge(plate, 'sm')}<span>Search exact</span></button>`)}
                </div>
              </section>
            ` : nothing}
            ${!result.exact.length && !candidates.length ? nothing : nothing}
          ` : nothing}
          ${loaded && !query ? emptyState('Search this device’s scan records', 'Enter a plate above. Search is separate from street and patrol-list search.') : nothing}
          <button type="button" class="btn-secondary mt-5 w-full" @click=${() => app.navigate(PLATEWATCH_ACTIVITY_ROUTES.history)}>${icon('clock')} Browse history by day</button>
        `)}`;
    },
  };
}

/** Scan history grouped by each record’s captured local service day, newest first. */
export function scanHistoryView(_params: Record<string, string>, app: App): View {
  let data = freshData();
  let loaded = false;
  let error = '';
  let draft = '';
  const load = async () => {
    loaded = false;
    error = '';
    app.update();
    try {
      data = await readActivityData();
      loaded = true;
    } catch (e) {
      error = (e as Error).message || 'Scan history could not be read from this device.';
    }
    app.update();
  };
  const search = (event: Event) => {
    event.preventDefault();
    const plate = draft.trim().toUpperCase();
    if (!plate) {
      app.toast('Enter a plate to search.', 'info');
      return;
    }
    app.navigate(`${PLATEWATCH_ACTIVITY_ROUTES.plate.split('/:')[0]}/${encodeURIComponent(plate)}`);
  };
  return {
    mount: load,
    render() {
      const days = availableHistoryDays(data.scans);
      return html`${header({ title: 'Scan history', subtitle: 'This device · grouped by local day', back: () => app.back(PLATEWATCH_ACTIVITY_ROUTES.summary) })}
        ${page(html`
          <form class="card" role="search" @submit=${search}>
            <label for="history-plate-search" class="field-label">Search plate</label>
            <div class="flex gap-2">
              <input id="history-plate-search" class="field min-w-0 flex-1 font-plate uppercase" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="10"
                placeholder="Enter plate" .value=${draft} @input=${(event: Event) => { draft = (event.target as HTMLInputElement).value; }} />
              <button type="submit" class="btn-primary px-3" aria-label="Search plate">${icon('search')}<span class="sr-only">Search</span></button>
            </div>
            <p class="mt-2 text-xs text-neutral-600">Searches saved scan records only; street and segment search remains on the patrol list screen.</p>
          </form>
          ${!loaded && !error ? html`<div class="mt-4">${skeleton('Scan history')}</div>` : nothing}
          ${error ? html`<div class="mt-4">${errorState('Scan history is unavailable', error, () => void load())}</div>` : nothing}
          ${loaded ? days.length
            ? html`<section class="mt-4" aria-labelledby="history-days-title">
                <h2 id="history-days-title" class="section-title">Saved days</h2>
                <ul class="grid gap-2">${days.map((day) => {
                  const scans = data.scans.filter((scan) => scanLocalDay(scan) === day);
                  const alerts = alertScansForDay(data.scans, day);
                  return html`<li>
                    <button type="button" class="card flex min-h-16 w-full items-center justify-between gap-3 text-left transition-colors hover:border-primary" @click=${() => app.navigate(PLATEWATCH_ACTIVITY_ROUTES.day.replace(':day', day))}>
                      <span class="min-w-0"><span class="block font-semibold text-neutral-900">${dayLabel(day)}</span>
                        <span class="mt-0.5 block text-sm text-neutral-600">${scans.length} scan${scans.length === 1 ? '' : 's'} · ${alerts.length} alert${alerts.length === 1 ? '' : 's'}</span></span>
                      <span class="flex flex-none items-center gap-2">${alerts.length ? statusPill('overstay', `${alerts.length} alert${alerts.length === 1 ? '' : 's'}`) : nothing}${icon('chevron', 'h-5 w-5 text-neutral-500')}</span>
                    </button>
                  </li>`;
                })}</ul>
              </section>`
            : emptyState('No scan history yet', 'Scan records saved on this device will be grouped here by their captured local day.')
          : nothing}
        `)}`;
    },
  };
}

export { activitySummaryView as todaySummaryView, activityAlertsView as todayAlertsView };
