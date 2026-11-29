# CivicMAPS Rebuild — Wireframe Annotation Document
## Sequence 35 — PlateWatch: Today Summary, Alerts and Scan History

**Document ID:** WF-S35-ANN
**Status:** Draft for owner review — **all screens proposed**
**Companion artefact:** `Wireframes S35 - PlateWatch Today Summary, Alerts and Scan History.dc.html`
**Fidelity:** Low-fi (structure only). Hi-fi follows owner sign-off.
**Date:** 29/11/2026
**Source repository:** `CivicMAPS/platewatch` @ `main` (`02be1ef`, 26/11/2026) — none of these screens exists in code.
**Owner direction (29/11/2026):** build new wireframe pages from the Vert ALPR screenshots (Google Drive folder
`1te1OflQzYNkrwELdKedL1dk5KjR-RXOH`, 35 files) under the CivicMAPS design system; sequence numbering S32–S34 as planned, then S35.

**Why this sequence exists.** The Vert screenshots show four field features PlateWatch lacks: a home
dashboard with counts, an alert list, scan history by day with a map, and a plate search returning
lists, citations and scans. Vert is treated as **discovery**, not as an upstream: each screen is
redrawn in CivicMAPS vocabulary, on PlateWatch's own data (scan records, observations, lists and
infringement store-backs held on the device), inside the EnforcementMAPS module shell.

| Vert screen (screenshot) | Drawn as | Main changes from Vert |
|---|---|---|
| Overview / digital-chalking entry (`overview-screen.jpg`, `digital-chalking-entry-screen.jpg`) | 35a today summary above the segment finder | Today only; no all-time totals; no *Scan with no list* (PlateWatch always scans against a list or segment) |
| Alerts (`alerts-screen.jpg`) | 35b | Alerts derived from scan outcomes (701, 702, hot list, look-alike); today only; no red |
| History / Search (`search-tab.jpg`) | 35c | Same pattern; plate search kept apart from the segment search |
| Selected date with map (`selected-date-results-view-*.jpg`, `scans-screen.jpg`) | 35d, 35d-tablet | Amber pins for alerts, never red |
| Search results: Lists / Citations / Scans (`active-search-results-screen.jpg`) | 35e | *Citations* → *Infringements* (CivicMAPS term); look-alikes offered, never merged |
| Scans tab / Lists tab for a plate | 35f, 35g | Lists show permit validity as in the permit pop-up |

Vert's *Violations* tab is not drawn: infringements are issued and managed in EnforcementMAPS (S31).

**Status mapping.** OVERSTAY · 701, 702, HOT LIST = amber ▲; VERIFY = amber ?; FIRST SIGHTING and
elapsed time = blue ◔; PERMIT VALID / VALID = green ✓; PIN ISSUED = purple ■. No red.

**Example data.** Saturday 21/11/2026 on `com-20055` Little Bourke St (Chinatown), the same sightings as
S27–S32: `DTS512` overstay → infringement issued, `2FF2NR` 702, `ZAF402` hot list, `1UP6YF` look-alike of
`1UR6YF`, `1XA5PL` permit valid, `DA8899` first sighting. **Representative:** every count, the other days
in 35c, map pins.

### How to read this document

Each numbered marker on the graphic maps to one row below, scoped to its screen (`35e.3` = marker 3
on screen 35e). The graphic carries markers only.

---

## Turn 1 — Handset

## Screen 35a — Digital chalking home with a today summary

**Status:** **PROPOSED — not in code.** From Vert discovery (screenshot `digital-chalking-entry-screen.jpg`, `overview-screen.jpg`). Vert's home is a dashboard (Scans / Alerts counts, Lists, *Scan with no list*, Scan). PlateWatch's home is the segment finder (26a), so the counts are proposed as a summary row above it rather than a second home screen.

Surface: EnforcementMAPS · handset · 272×560 · **Fold:** inside the first patrol-zone group; the segment finder continues as 26a.

| # | Element | Annotation |
|---|---|---|
| 35a.1 | Today summary | Counts for the officer's **service day on this device** (local midnight boundary, same as officer lists): scans recorded, and alerts as defined in 35b. *View →* opens 35d (today's scans) and 35b (alerts). No all-time totals: Vert shows *Total 819 / 123*, which mixes days and users and is a CommandMAPS reporting figure, not a field one (OQ35-2). **Representative** counts. |
| 35a.2 | Search field (unchanged) | 26a.3: searches **lists and segments**. Plate search is separate (35c) so a plate typed here is not mistaken for a segment search → OQ35-3. |
| 35a.3 | Scan history entry | Opens 35c. Placement **DECISION REQUIRED** (OQ35-1): here, or in the ⋯ menu beside Import and Settings. |

## Screen 35b — Alerts today

**Status:** **PROPOSED — not in code.** From Vert discovery (screenshot `alerts/alerts-screen.jpg`). Vert lists *Not on List* and *Time Limit* alerts across days. PlateWatch has no alert log today: each alert lives on its scan record.

Surface: EnforcementMAPS · handset · 272×560 · **Fold:** after the fourth row; older alerts of the day follow.

| # | Element | Annotation |
|---|---|---|
| 35b.1 | Header — today | Today only, newest first (the officer's service day). Earlier days are reached through scan history (35c). Vert discovery: Vert's alert list runs back months (4 Nov … 27 Aug). |
| 35b.2 | Overstay row | A scan whose result offered **701** (allowance exceeded, 27c / 30d). Pill = outcome + code. Tap → the scan record (34a). Alerts are **derived from scan records**, not a separate store, so a dismissed alert (S32) shows as dismissed and an issued one as issued (purple). |
| 35b.3 | 702 row | A scan that offered **702** (no payment found, or paid to + grace passed, S30). The internal 702 / 702e split is never shown to the officer. |
| 35b.4 | Hot-list row | A hot-list sighting and how it was answered (owner direction 25/11/2026: CODE 1 or SAFE and CLEAR). Amber, never red: red stays for Code 1 itself. |
| 35b.5 | Look-alike row | A look-alike decision taken at the scan (S28). Included so the officer can review what was linked. **DECISION REQUIRED** (OQ35-4): which outcomes count as alerts. |

## Screen 35c — Scan history and plate search

**Status:** **PROPOSED — not in code.** From Vert discovery (screenshot `Bottom-page-menu/Search/search-tab.jpg`). Vert: *History* with *Search plate* and one row per day.

Surface: EnforcementMAPS · handset · 272×560 · **Fold:** after the fourth day; days back to the retention limit follow.

| # | Element | Annotation |
|---|---|---|
| 35c.1 | Search plate | Exact plate search across every scan record on the device, with look-alikes offered as *Did you mean …* (same classes as S28, never merged automatically). Opens 35e. Plates only; segments are searched on Home. |
| 35c.2 | Day row | One row per day with scans, newest first: scan count and alert count (35b definition). Days go back as far as the retention setting keeps records (S34 34g.4). Tap → 35d. |

## Screen 35d — One day's scans with map

**Status:** **PROPOSED — not in code.** From Vert discovery (screenshots `selected-date-results-view-no-alrert.jpg`, `…-with-alrert.jpg`, `scans/scans-screen.jpg`). Vert: date header with count, map of every scan, list with outcome and elapsed time.

Surface: EnforcementMAPS · handset · 272×560 · **Fold:** after the third row; the day's remaining scans follow.

| # | Element | Annotation |
|---|---|---|
| 35d.1 | Day header | Date (DD/MM/YYYY) and scan count. |
| 35d.2 | Map | One pin per scan at its recorded fix; amber pins for alerts. Tapping a pin highlights its row. Map source and offline tiles: OQ26-11. Vert draws every pin the same red; red is not used here (Code 1 only). |
| 35d.3 | Scan row | Plate image, plate, outcome pill, list, time; elapsed since scan 1 for re-sightings (blue chip, as Vert's *2 hr 16 min*). Tap → record (34a). |

## Screen 35e — Plate search results

**Status:** **PROPOSED — not in code.** From Vert discovery (screenshots `Serach-history/active-search-results-screen.jpg`). Vert: *Search results for XRV801* with Lists / Citations / Scans cards.

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 35e.1 | Searched plate | Exact match. A look-alike with records on the device is offered underneath as *Did you mean 1UR6YF?* (S28 classes), never folded into these counts. |
| 35e.2 | Lists | Allow, hot and timed lists on the device that hold this plate (permit entries, hot-list entries) → 35g. A hot-list entry is shown here as a fact; the officer-safety interrupt only fires on a scan. |
| 35e.3 | Infringements | Infringements issued from PlateWatch sightings of this plate and stored back (S31 31f). Vert calls these *Citations*; CivicMAPS uses *infringement*. Only in a build with EnforcementMAPS or the backend; hidden otherwise. Tap → the record's infringement block (31h). |
| 35e.4 | Scans | Every scan record of the plate on this device → 35f. |

## Screen 35f — Scans for a plate

**Status:** **PROPOSED — not in code.** From Vert discovery (screenshot `Serach-history/scans-tab-screen-from-active-search-result.jpg`). 

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 35f.1 | Scan rows | Newest first across all lists and days kept on the device; date and time when the rows span days. Outcome pill as the record now stands (here the overstay was issued, purple — S31). Tap → record (34a). |

## Screen 35g — Lists for a plate

**Status:** **PROPOSED — not in code.** From Vert discovery (screenshot `Serach-history/List-tab-screen-from-active-search-result.jpg`). Vert: list name and expiry.

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 35g.1 | Allow-list entry | One card per list holding the plate, with the same permit facts as the permit pop-up (S32 32a) and its validity (valid / expired) — no *applies here*, because no segment is in context. Vert shows list name and expiry only. Drawn for plate 1XA5PL (from 32a) so that an allow-list entry appears; for DTS512 (35e) the only list is the timed list. |
| 35g.2 | Timed list | Timed lists where the plate has a timing today, with its state (being timed / not now). Tap → list detail (26b). |

Laptop/desktop: not drawn (OQ35-2).

## Turn 2 — Tablet

## Screen 35d-tablet — One day's scans (tablet, 380×544)

**Status:** **PROPOSED — not in code.** From Vert discovery (screenshots as 35d). Tablet layout: map beside the list.

Surface: EnforcementMAPS · tablet · 380×544 (scale 0.456 both axes) · **Fold:** list column scrolls.

| # | Element | Annotation |
|---|---|---|
| 35d-tablet.1 | Map column | 35d.2 at full height; selecting a row centres its pin. |
| 35d-tablet.2 | List column | 35d.3 rows in compact form; rows 24 px (≥ 20.1 px). |

---

## Data (proposed)

No new store is needed for 35b–35g: every screen is a query over existing IndexedDB records.

```ts
/** Alerts (35b): scan records of the service day whose result needed action. */
type AlertKind = 'overstay_701' | 'payment_702' | 'hot_list' | 'lookalike';
interface AlertRow { scanId: string; plate: string; kind: AlertKind; listName: string; capturedAt: number;
  /** current state of the record: open, dismissed (S32), issued (S31) */ state: 'open' | 'dismissed' | 'issued' }
/** Scan history (35c): one row per local day with records. */
interface DayRow { day: string /* YYYY-MM-DD */; scans: number; alerts: number }
/** Plate search (35e): exact plate key, look-alikes listed separately. */
interface PlateSearch { plate: string; lists: ListHit[]; infringements: InfringementRef[]; scans: string[]; lookalikes: string[] }
```

## Open questions

- **OQ35-1** — Adopt this sequence at all, and where does scan history live: a button on the
  digital-chalking home (drawn) or the ⋯ menu? **DECISION REQUIRED.**
- **OQ35-2** — Totals across days and officers (Vert *Total 819 / 123*) are drawn as out of scope for
  the handset; they belong to CommandMAPS reporting. **OWNER VALIDATION REQUIRED.**
- **OQ35-3** — Plate search apart from the segment search (35a.2 vs 35c.1), or one search field that
  recognises a plate? **DECISION REQUIRED.**
- **OQ35-4** — Which outcomes are "alerts" (35b): drawn as 701, 702, hot-list sightings and look-alike
  decisions. Should expired-permit sightings or non-timed permit zone *permit unconfirmed* records
  (Vert's *Not on List*) be included? **DECISION REQUIRED.**
- **OQ35-5** — History reaches only as far back as the device's retention setting and only covers this
  device; scans made on other handsets are not visible until a synced history exists. Acceptable for
  field testing? **OWNER VALIDATION REQUIRED.**

## Verification

- Markers ↔ rows: per screen, both directions, by number (`parity.py`: ALL OK).
- Frames: handset 272×560, tablet 380×544 (scale 0.456 both axes); same as S26–S34.
- Touch targets: handset rows and buttons ≥ 31 px; tablet rows 24 px (≥ 20.1 px).
- Statuses: colour + glyph + text on every pill; no red anywhere in the sequence.
