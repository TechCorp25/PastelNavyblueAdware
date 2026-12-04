import { html, nothing, type TemplateResult } from 'lit-html';
import { getAllObservations, getAllScans, getLists } from '../../lib/db';
import { effectivePayment, offenceFor } from '../../lib/offence';
import { isAllowEntryValid } from '../../lib/engine';
import { normalisePlate, plateKey } from '../../lib/plate';
import {
  alertScansForDay,
  availableHistoryDays,
  plateHistory,
  scanLocalDay,
  scanListName,
  summaryForDay,
} from '../../lib/plateHistory';
import { formatClock, formatDate, formatDateTime, formatDuration, localDateString } from '../../lib/time';
import type { App, View } from '../app';
import { banner, header, icon, page, plateBadge, statusPill } from '../components';
import type { Observation, PlateList, ScanRecord } from '../../lib/types';

interface ActivityData {
  scans: ScanRecord[];
  observations: Observation[];
  lists: PlateList[];
}

async function loadActivity(): Promise<ActivityData> {
  const [scans, observations, lists] = await Promise.all([getAllScans(), getAllObservations(), getLists()]);
  return {
    scans: scans.sort((a, b) => b.meta.capturedAt - a.meta.capturedAt),
    observations,
    lists,
  };
}

function scanAlertCode(scan: ScanRecord, observations: readonly Observation[]): string | null {
  if (scan.outcome === 'hot_sighting') return 'HOT LIST';
  if (scan.lookalikes?.length) return 'LOOK-ALIKE REVIEW';
  const observation = scan.observationId ? observations.find((item) => item.id === scan.observationId) : undefined;
  const payment = scan.payment ? effectivePayment(scan.payment, scan.meta.capturedAt) : observation?.payment;
  const offer = observation ? offenceFor({ ...observation, ...(payment ? { payment } : {}) }, scan.meta.capturedAt) : null;
  if (offer) return offer.code;
  return scan.outcome === 'overstay' ? '701' : null;
}

function scanStatus(scan: ScanRecord, observations: readonly Observation[]): TemplateResult {
  if (scan.infringement?.status === 'issued') {
    return html`<span class="inline-flex items-center gap-1 rounded-full border border-issued-border bg-issued-bg px-2.5 py-0.5 text-xs font-semibold uppercase text-issued-strong">${icon('check', 'h-3.5 w-3.5')}PIN issued${scan.infringement.sync === 'pending' ? ' · delivery pending' : ''}</span>`;
  }
  if (scan.infringement?.sync === 'pending') return html`<span class="chip border-issued-border bg-issued-bg text-xs text-issued-strong">Infringement delivery pending</span>`;
  if (scan.alertDismissal) return statusPill('dismissed', 'Alert dismissed');
  const alert = scanAlertCode(scan, observations);
  if (alert === '701' || alert === '702') return statusPill('overstay', `${alert} · ${alert === '701' ? 'Overstay' : 'Payment offence'}`);
  if (alert === 'HOT LIST') return statusPill('hot_sighting', 'Hot list');
  if (alert === 'LOOK-ALIKE REVIEW') return statusPill('verify', 'Look-alike decision');
  if (scan.outcome === 'recorded') return statusPill('timing', 'First sighting');
  if (scan.outcome === 'within_allowance') return statusPill('within_allowance', 'Repeat · within allowance');
  if (scan.outcome === 'permit_valid' || scan.outcome === 'flag_confirmed') return statusPill('permit_valid', 'Exempt');
  if (scan.outcome === 'permit_unconfirmed') return statusPill('verify', 'Permit not confirmed');
  return statusPill('reviewed', 'Reviewed');
}

function scanRow(scan: ScanRecord, data: ActivityData, app: App, options: { selected?: boolean; compact?: boolean } = {}): TemplateResult {
  const location = scan.meta.location;
  const time = formatClock(scan.meta.capturedAt);
  const title = scan.plate || 'Plate not entered';
  return html`<button type="button" class="card flex w-full items-center gap-3 text-left transition hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${options.selected ? 'border-2 border-primary bg-pending-bg' : ''}"
    data-testid="history-scan-row" data-scan-id=${scan.id} @click=${() => app.navigate(`/record/${scan.id}`)}>
    <span class="flex min-w-0 flex-1 flex-col gap-1">
      <span class="flex flex-wrap items-center gap-2">${plateBadge(title, 'md')}${scanStatus(scan, data.observations)}</span>
      <span class="truncate text-sm font-semibold text-neutral-900">${scanListName(scan, data.lists)}</span>
      <span class="text-xs text-neutral-600">${options.compact ? `${scanLocalDay(scan)} · ` : ''}${time}${location ? ` · GPS ±${Math.round(location.accuracy)} m` : ' · GPS missing'}</span>
      ${scan.infringement?.sync === 'pending' && scan.infringement.status !== 'issued'
        ? html`<span class="text-xs font-semibold text-issued-strong" data-testid="pending-delivery">Pending delivery · will retry when connected</span>`
        : nothing}
    </span>
    <span class="text-neutral-500">${icon('chevron')}</span>
  </button>`;
}

function dateLabel(day: string): string {
  const date = new Date(`${day}T12:00:00`);
  return Number.isNaN(date.getTime()) ? day : formatDate(date.getTime());
}

export function todayActivityView(_params: Record<string, string>, app: App): View {
  let data: ActivityData = { scans: [], observations: [], lists: [] };
  let busy = true;
  let error = '';
  const day = localDateString(Date.now());
  const refresh = async () => {
    busy = true;
    error = '';
    app.update();
    try {
      data = await loadActivity();
    } catch (e) {
      error = (e as Error).message;
    } finally {
      busy = false;
      app.update();
    }
  };
  return {
    render: () => {
      const summary = summaryForDay(data.scans, day, data.observations);
      return html`${header({ title: 'Today', subtitle: day, back: () => app.back('/') })}
        ${page(html`
          ${busy ? html`<p class="text-sm text-neutral-600" role="status">Loading device history…</p>` : nothing}
          ${error ? banner('alert', 'History could not be loaded', error) : nothing}
          <section class="card border-primary bg-primary-light" data-testid="today-summary">
            <div class="flex items-start justify-between gap-3">
              <div><p class="text-xs font-semibold tracking-wide text-neutral-700 uppercase">Service day</p><h2 class="mt-1 text-xl font-bold text-neutral-900">${dateLabel(day)}</h2></div>
              <span class="rounded-md bg-primary px-3 py-2 text-center text-white"><strong class="block font-plate text-xl">${summary.scans}</strong><span class="text-xs">scans</span></span>
            </div>
            <div class="mt-4 grid grid-cols-2 gap-2">
              <button type="button" class="chip-button justify-center" @click=${() => app.navigate('/alerts')}>${icon('alert')} ${summary.alerts} alerts today</button>
              <button type="button" class="chip-button justify-center" @click=${() => app.navigate(`/history/${day}`)}>${icon('activity')} View scan history</button>
            </div>
            <div class="mt-3 flex flex-wrap gap-2 text-xs text-neutral-700">
              <span>${summary.firstObservations} first observations</span><span aria-hidden="true">·</span>
              <span>${summary.repeatObservations} repeat observations</span><span aria-hidden="true">·</span>
              <span>${summary.pendingDelivery} pending deliveries</span>
            </div>
          </section>
          <section class="mt-5">
            <div class="mb-2 flex items-center justify-between gap-2"><h2 class="section-title">Latest scans</h2><button type="button" class="link" @click=${() => app.navigate('/history')}>All history</button></div>
            ${data.scans.filter((scan) => scanLocalDay(scan) === day).slice(0, 5).length
              ? html`<ul class="grid gap-2">${data.scans.filter((scan) => scanLocalDay(scan) === day).slice(0, 5).map((scan) => html`<li>${scanRow(scan, data, app)}</li>`)}</ul>`
              : html`<p class="card text-sm text-neutral-600">No scans saved for this service day on this device.</p>`}
          </section>
          <section class="mt-6">
            <h2 class="section-title">Find a plate</h2>
            <form class="mt-2 flex gap-2" @submit=${(e: SubmitEvent) => {
              e.preventDefault();
              const form = e.currentTarget as HTMLFormElement;
              const value = normalisePlate(new FormData(form).get('plate')?.toString() ?? '');
              if (value) app.navigate(`/plate/${encodeURIComponent(value)}`);
            }}>
              <label class="sr-only" for="today-plate-search">Search scan history by plate</label>
              <input id="today-plate-search" class="field min-w-0 flex-1 font-plate uppercase" name="plate" placeholder="Enter plate" autocomplete="off" />
              <button class="btn-secondary" type="submit">${icon('search')} Search</button>
            </form>
            <p class="mt-1 text-xs text-neutral-600">Plate search is separate from the segment finder.</p>
          </section>
        `)}`;
    },
    mount: refresh,
  };
}

export function alertsView(_params: Record<string, string>, app: App): View {
  let data: ActivityData = { scans: [], observations: [], lists: [] };
  let busy = true;
  let error = '';
  const day = localDateString(Date.now());
  const refresh = async () => {
    busy = true;
    error = '';
    try {
      data = await loadActivity();
    } catch (e) {
      error = (e as Error).message;
    } finally {
      busy = false;
      app.update();
    }
  };
  return {
    mount: refresh,
    render: () => {
      const alerts = alertScansForDay(data.scans, day, data.observations);
      return html`${header({ title: 'Alerts today', subtitle: dateLabel(day), back: () => app.back('/today') })}
        ${page(html`
          ${busy ? html`<p class="text-sm text-neutral-600" role="status">Loading alerts…</p>` : nothing}
          ${error ? banner('alert', 'Alerts could not be loaded', error) : nothing}
          <p class="mb-3 text-sm text-neutral-700">Alerts come from today's saved scans on this device. Earlier days are in scan history.</p>
          ${alerts.length
            ? html`<ul class="grid gap-2">${alerts.map((scan) => html`<li>${scanRow(scan, data, app)}</li>`)}</ul>`
            : html`<div class="card text-center"><div class="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-active-bg text-active-strong">${icon('checkCircle')}</div><h2 class="font-semibold">No alerts today</h2><p class="mt-1 text-sm text-neutral-600">No overstay, payment, hot-list or look-alike alerts are recorded for this service day.</p></div>`}
        `)}`;
    },
  };
}

export function historyView(_params: Record<string, string>, app: App): View {
  let data: ActivityData = { scans: [], observations: [], lists: [] };
  let busy = true;
  let error = '';
  const refresh = async () => {
    busy = true;
    try {
      data = await loadActivity();
    } catch (e) {
      error = (e as Error).message;
    } finally {
      busy = false;
      app.update();
    }
  };
  return {
    mount: refresh,
    render: () => {
      const days = availableHistoryDays(data.scans);
      return html`${header({ title: 'Scan history', subtitle: 'This device only', back: () => app.back('/') })}
        ${page(html`
          <section class="card" data-testid="plate-search">
            <h2 class="font-semibold">Search by plate</h2>
            <form class="mt-2 flex gap-2" @submit=${(e: SubmitEvent) => {
              e.preventDefault();
              const form = e.currentTarget as HTMLFormElement;
              const value = normalisePlate(new FormData(form).get('plate')?.toString() ?? '');
              if (value) app.navigate(`/plate/${encodeURIComponent(value)}`);
            }}>
              <label class="sr-only" for="history-plate-search">Search exact plate</label>
              <input id="history-plate-search" class="field min-w-0 flex-1 font-plate uppercase" name="plate" placeholder="Enter plate" autocomplete="off" />
              <button class="btn-secondary" type="submit">${icon('search')} Search</button>
            </form>
            <p class="mt-1 text-xs text-neutral-600">Exact matches and OCR look-alikes are kept separate.</p>
          </section>
          <div class="mt-5 flex items-center justify-between gap-2"><h2 class="section-title">Days with scans</h2><span class="text-xs text-neutral-600">Local dates</span></div>
          ${busy ? html`<p class="text-sm text-neutral-600" role="status">Loading history…</p>` : nothing}
          ${error ? banner('alert', 'History could not be loaded', error) : nothing}
          ${days.length
            ? html`<ul class="mt-2 grid gap-2">${days.map((day) => {
              const summary = summaryForDay(data.scans, day, data.observations);
              return html`<li><button type="button" class="card flex w-full items-center gap-3 text-left" @click=${() => app.navigate(`/history/${day}`)}>
                <span class="flex h-10 w-10 items-center justify-center rounded-md bg-pending-bg text-primary">${icon('clock')}</span>
                <span class="min-w-0 flex-1"><strong class="block">${dateLabel(day)}</strong><span class="text-sm text-neutral-600">${summary.scans} scans · ${summary.alerts} alerts</span></span>
                <span class="text-neutral-500">${icon('chevron')}</span>
              </button></li>`;
            })}</ul>`
            : !busy ? html`<p class="card mt-2 text-sm text-neutral-600">No scan history is saved on this device. Records from other handsets are not included.</p>` : nothing}
        `)}`;
    },
  };
}

export function dayHistoryView(params: Record<string, string>, app: App): View {
  const day = /^\d{4}-\d{2}-\d{2}$/.test(params.day ?? '') ? params.day! : localDateString(Date.now());
  let data: ActivityData = { scans: [], observations: [], lists: [] };
  let busy = true;
  let error = '';
  let selectedId = '';
  const refresh = async () => {
    busy = true;
    try {
      data = await loadActivity();
    } catch (e) {
      error = (e as Error).message;
    } finally {
      busy = false;
      app.update();
    }
  };
  return {
    mount: refresh,
    render: () => {
      const rows = data.scans.filter((scan) => scanLocalDay(scan) === day);
      const alerts = alertScansForDay(data.scans, day, data.observations);
      const alertIds = new Set(alerts.map((scan) => scan.id));
      const points = rows.filter((scan) => scan.meta.location);
      const bounds = points.length ? {
        minLat: Math.min(...points.map((scan) => scan.meta.location!.latitude)),
        maxLat: Math.max(...points.map((scan) => scan.meta.location!.latitude)),
        minLng: Math.min(...points.map((scan) => scan.meta.location!.longitude)),
        maxLng: Math.max(...points.map((scan) => scan.meta.location!.longitude)),
      } : null;
      return html`${header({ title: 'Scans for the day', subtitle: dateLabel(day), back: () => app.back('/history') })}
        ${page(html`
          ${busy ? html`<p class="text-sm text-neutral-600" role="status">Loading scans…</p>` : nothing}
          ${error ? banner('alert', 'Scans could not be loaded', error) : nothing}
          <p class="mb-3 text-sm text-neutral-700">${rows.length} scan${rows.length === 1 ? '' : 's'} · ${alerts.length} alert${alerts.length === 1 ? '' : 's'}</p>
          <section class="card mb-4" aria-label="Scan locations">
            <div class="flex items-center justify-between gap-2"><h2 class="font-semibold">Location pins</h2><span class="text-xs text-neutral-600">Saved GPS only</span></div>
            ${bounds && points.length
              ? html`<div class="relative mt-3 h-52 overflow-hidden rounded-md border border-neutral-200 bg-surface-raised" data-testid="history-map">
                  <div class="absolute inset-0 opacity-50" aria-hidden="true" style="background-image:linear-gradient(var(--civic-border) 1px,transparent 1px),linear-gradient(90deg,var(--civic-border) 1px,transparent 1px);background-size:28px 28px"></div>
                  ${points.map((scan) => {
                    const location = scan.meta.location!;
                    const x = bounds!.maxLng === bounds!.minLng ? 50 : 8 + ((location.longitude - bounds!.minLng) / (bounds!.maxLng - bounds!.minLng)) * 84;
                    const y = bounds!.maxLat === bounds!.minLat ? 50 : 8 + ((bounds!.maxLat - location.latitude) / (bounds!.maxLat - bounds!.minLat)) * 84;
                    return html`<button type="button" class="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 ${alertIds.has(scan.id) ? 'border-alert-strong bg-alert text-alert-strong' : 'border-primary bg-surface text-primary'} p-1 shadow" style=${`left:${x}%;top:${y}%`} aria-label=${`${alertIds.has(scan.id) ? 'Alert' : 'Scan'} at ${formatClock(scan.meta.capturedAt)} for ${scan.plate}`} data-testid="map-pin" @click=${() => { selectedId = scan.id; app.update(); }}>
                      ${icon('pin', 'h-5 w-5')}
                    </button>`;
                  })}
                </div>
                <p class="mt-2 text-xs text-neutral-600">Relative pin positions are plotted from stored coordinates. No online map tiles are loaded; amber pins mark alerts.</p>`
              : html`<p class="mt-3 rounded-md bg-surface-raised p-4 text-sm text-neutral-600">No saved GPS fixes for this day. Records remain available without a map pin.</p>`}
          </section>
          <h2 class="section-title">Scans</h2>
          ${rows.length
            ? html`<ul class="mt-2 grid gap-2">${rows.map((scan) => html`<li>${scanRow(scan, data, app, { selected: selectedId === scan.id })}</li>`)}</ul>`
            : !busy ? html`<p class="card text-sm text-neutral-600">No scans were saved for this day.</p>` : nothing}
        `)}`;
    },
  };
}

function plateListHits(plate: string, data: ActivityData): { list: PlateList; detail: string }[] {
  const key = plateKey(plate);
  const exactScans = data.scans.filter((scan) => scan.key === key);
  const now = Date.now();
  return data.lists.flatMap((list) => {
    if (list.type === 'allow') {
      const entry = list.entries.find((item) => item.key === key);
      if (!entry) return [];
      const valid = isAllowEntryValid(entry, now);
      return [{ list, detail: `${valid ? 'Valid' : 'Expired'} permit${entry.permitNo ? ` · ${entry.permitNo}` : ''}${entry.validTo ? ` · to ${entry.validTo}` : ''}` }];
    }
    if (list.type === 'hot') {
      const entry = list.entries.find((item) => item.key === key);
      return entry ? [{ list, detail: `Hot-list entry · ${entry.riskLevel}` }] : [];
    }
    if (list.type === 'timed' && exactScans.some((scan) => scan.listId === list.id && scan.observationId)) {
      const observation = data.observations.find((item) => item.key === key && item.listId === list.id && item.status === 'active');
      return [{ list, detail: observation ? `Being timed · ${observation.restrictionCode}` : 'Timing no longer active' }];
    }
    return [];
  });
}

export function plateHistoryView(params: Record<string, string>, app: App): View {
  const plate = normalisePlate(params.plate ?? '');
  const tab = params.tab === 'scans' || params.tab === 'lists' ? params.tab : 'overview';
  let data: ActivityData = { scans: [], observations: [], lists: [] };
  let busy = true;
  let error = '';
  const refresh = async () => {
    busy = true;
    try {
      data = await loadActivity();
    } catch (e) {
      error = (e as Error).message;
    } finally {
      busy = false;
      app.update();
    }
  };
  return {
    mount: refresh,
    render: () => {
      const history = plateHistory(plate, data.scans, data.observations);
      const listHits = plateListHits(plate, data);
      const infringements = history.exact.flatMap((scan) => [
        ...(scan.infringement ? [{ scan, record: scan.infringement }] : []),
        ...(scan.infringementHistory ?? []).map((record) => ({ scan, record })),
      ]).filter(({ record }) => record.status === 'issued' || record.status === 'void_requested' || record.status === 'voided');
      const related = [...new Set(history.lookalikes.map((scan) => scan.plate))];
      return html`${header({ title: 'Plate history', subtitle: 'This device only', back: () => app.back('/history') })}
        ${page(html`
          <div class="flex flex-wrap items-center gap-3">${plateBadge(plate, 'lg')}<span class="text-sm text-neutral-600">${history.exact.length} exact scan${history.exact.length === 1 ? '' : 's'}</span></div>
          ${busy ? html`<p class="mt-3 text-sm text-neutral-600" role="status">Searching local records…</p>` : nothing}
          ${error ? html`<div class="mt-3">${banner('alert', 'Plate history could not be loaded', error)}</div>` : nothing}
          ${related.length ? html`<section class="mt-4 rounded-md border-2 border-alert bg-alert-bg p-3" data-testid="plate-lookalikes">
            <p class="text-sm font-semibold">Possible look-alike records — not included in exact results</p>
            <div class="mt-2 flex flex-wrap gap-2">${related.map((item) => html`<button type="button" class="chip-button font-plate" @click=${() => app.navigate(`/plate/${encodeURIComponent(item)}`)}>${item} · view separately</button>`)}</div>
          </section>` : nothing}
          <nav class="mt-4 grid grid-cols-3 gap-2" aria-label="Plate results">
            <button type="button" class="chip-button justify-center" aria-current=${tab === 'overview' ? 'page' : nothing} @click=${() => app.navigate(`/plate/${encodeURIComponent(plate)}`)}>Overview</button>
            <button type="button" class="chip-button justify-center" aria-current=${tab === 'lists' ? 'page' : nothing} @click=${() => app.navigate(`/plate/${encodeURIComponent(plate)}/lists`)}>Lists</button>
            <button type="button" class="chip-button justify-center" aria-current=${tab === 'scans' ? 'page' : nothing} @click=${() => app.navigate(`/plate/${encodeURIComponent(plate)}/scans`)}>Scans</button>
          </nav>
          ${tab === 'overview' ? html`
            <section class="mt-5">
              <div class="mb-2 flex items-center justify-between"><h2 class="section-title">Lists</h2><span class="text-xs text-neutral-600">${listHits.length}</span></div>
              ${listHits.length ? html`<ul class="grid gap-2">${listHits.map(({ list, detail }) => html`<li><button type="button" class="card w-full text-left" @click=${() => app.navigate(`/list/${list.id}`)}><strong>${list.name}</strong><span class="mt-1 block text-sm text-neutral-600">${detail}</span></button></li>`)}</ul>` : html`<p class="card text-sm text-neutral-600">No current list entry or timed observation for this exact plate.</p>`}
            </section>
            <section class="mt-5">
              <div class="mb-2 flex items-center justify-between"><h2 class="section-title">Infringements</h2><span class="text-xs text-neutral-600">${infringements.length}</span></div>
              ${infringements.length
                ? html`<ul class="grid gap-2">${infringements.map(({ scan, record }) => html`<li><button type="button" class="card w-full text-left" @click=${() => app.navigate(`/record/${scan.id}`)}><span class="flex items-center justify-between gap-2"><strong>${record.offenceCode} · ${record.number}</strong>${statusPill(record.sync === 'pending' ? 'verify' : 'permit_valid', record.sync === 'pending' ? 'Delivery pending' : record.status)}</span><span class="mt-1 block text-sm text-neutral-600">${formatDateTime(scan.meta.capturedAt)} · open scan record</span></button></li>`)}</ul>`
                : html`<p class="card text-sm text-neutral-600">No issued infringement is stored on this device for this plate.</p>`}
            </section>
            <section class="mt-5"><div class="mb-2 flex items-center justify-between"><h2 class="section-title">Recent scans</h2><button type="button" class="link" @click=${() => app.navigate(`/plate/${encodeURIComponent(plate)}/scans`)}>All scans</button></div>
              ${history.exact.slice(0, 4).map((scan) => html`<div class="mb-2">${scanRow(scan, data, app, { compact: true })}</div>`)}
              ${history.exact.length ? nothing : html`<p class="card text-sm text-neutral-600">No exact scan record found. List entries are shown separately above.</p>`}
            </section>
          ` : nothing}
          ${tab === 'lists' ? html`<section class="mt-5"><h2 class="section-title">Lists for this plate</h2>
            ${listHits.length ? html`<ul class="mt-2 grid gap-2">${listHits.map(({ list, detail }) => html`<li><button type="button" class="card w-full text-left" @click=${() => app.navigate(`/list/${list.id}`)}><strong>${list.name}</strong><span class="mt-1 block text-sm text-neutral-600">${detail}</span></button></li>`)}</ul>` : html`<p class="card mt-2 text-sm text-neutral-600">No exact entry in the current local lists.</p>`}
          </section>` : nothing}
          ${tab === 'scans' ? html`<section class="mt-5"><h2 class="section-title">Exact scans</h2>
            ${history.exact.length ? html`<ul class="mt-2 grid gap-2">${history.exact.map((scan) => html`<li>${scanRow(scan, data, app, { compact: true })}</li>`)}</ul>` : html`<p class="card mt-2 text-sm text-neutral-600">No exact scan record found for this plate.</p>`}
          </section>` : nothing}
          <p class="mt-5 text-xs text-neutral-600">Look-alikes are shown separately and are never merged into this plate's counts or history.</p>
        `)}`;
    },
  };
}
