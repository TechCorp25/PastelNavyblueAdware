# CivicMAPS Rebuild — Wireframe Annotation Document
## Sequence 32 — PlateWatch: Permits, Exemptions and Known Vehicles

**Document ID:** WF-S32-ANN
**Status:** Draft for owner review
**Companion artefact:** `Wireframes S32 - PlateWatch Permits, Exemptions and Known Vehicles.dc.html`
**Fidelity:** Low-fi (structure only). Hi-fi follows owner sign-off.
**Date:** 29/11/2026
**Source repository:** `CivicMAPS/platewatch` @ `main` (`02be1ef`, 26/11/2026)
**Scope (handoff WF-PW-HANDOFF-03 §6):** features already in code from `ca8cecb` and `2184809`, never
wireframed: the permit pop-up, Dismiss offence alert and its reasons, the disability 2 × allowance,
statutory-restriction behaviour, the known-vehicle check, Tagged vehicles (development build) and
CommandMAPS tag removal (supervisor and above). Cross-referenced from 28d.4 and 30d.4.

**Owner decisions applied (do not reopen):** permit status is only **valid** or **expired**
(23/11/2026); expired permits use a red blinking border as an owner-approved exception to the
Code 1-only red rule; disability permit = 2 × the allowance in timed and paid + timed spaces, the
prescribed time in disability-only spaces, no exemption in statutory spaces (23/11/2026); tag
removal = officer *Dismiss* at a vehicle check, otherwise CommandMAPS supervisors and above with
parking services branch authority (23/11/2026). Reference: `docs/PERMITS-AND-EXEMPTIONS.md`.

**Order of checks on a timed list** (`decideTimed`): not in force → alert dismissed earlier this
period (exempt) → tagged plate (check vehicle, 32g) → permit held (pop-up, 32a/32b) → timing. Hot
lists are always checked first (S27 27g / S29).

**Status mapping.** Decision needed = amber `?` (PERMIT ON RECORD, DISABILITY PERMIT VEHICLE).
Overstay = amber ▲. Permit valid / alert dismissed = green ✓. Timing = blue ◔. Tag kinds = neutral
grey (provenance, not a status). Expired permit = red ✕ (owner exception, 32b.1). Every status is
colour + icon + text.

**Example data.** `com-20055` Little Bourke St, Swanston St – Elizabeth St, S side, Chinatown, 2P
Sat–Sun 07:00–22:00 and LZ 30 Mon–Fri 07:00–16:00 (commercial vehicles only). Fixture plates
`1XA5PL`, `2FE70T`, `DTS512`, `ZAF402`, `1UR6YF`. **Representative:** every permit row (based on
`templates/platewatch-allow-list-template.csv`), RPA 7 on `com-20055`, officer numbers 4471 / 3108,
tag dates, the CommandMAPS user in 32i, and the weekday time in 32f.

### How to read this document

Each numbered marker on the graphic maps to one row below, scoped to its screen (`32d.2` = marker 2
on screen 32d). The graphic carries markers only.

---

## Turn 1 — Handset

## Screen 32a — Permit pop-up: valid, applies here

**Status:** EXISTING. Source: `src/ui/views/scan.ts` `permitSheet()` (decision `timed_permit`), `src/lib/engine.ts` `findPermits()`, `src/lib/dismissal.ts` `PERMIT_SCOPE_TEXT`.

Surface: EnforcementMAPS · handset · 272×560 · **Fold:** the "Not exempt here — continue" button sits at the bottom of the sheet; with two or more permits the list scrolls inside the sheet.

| # | Element | Annotation |
|---|---|---|
| 32a.1 | Pill and title | `statusPill('verify', 'Permit on record')` (amber ?): the officer must decide. With several hits the pill reads `{n} permits on record` and every permit is listed, valid first, then by scope (`findPermits` sort: applies → payment only → unknown → other area). |
| 32a.2 | ✓ VALID + solid green border | Status is only **valid** or **expired** (owner 23/11/2026): valid from 00:00 on valid-from until midnight at the end of valid-to (`permitValidity`). Valid = solid green border (`permit-valid`). Colour + icon + text. |
| 32a.3 | Scope line + details | `PERMIT_SCOPE_TEXT[scope]` with the basis in brackets. The details are the **same whatever the status** so the officer can check them against the vehicle: plate, permit number, type, area (`com-rpa7` on screen; `919379201-com-rpa7` in data), address, validity, vehicle (`describeVehicle`), council, list. **Representative:** permit row from `templates/platewatch-allow-list-template.csv` (1AB2CD) with fixture plate 1XA5PL; RPA 7 on `com-20055` is representative (the release does not carry an RPA for that segment). |
| 32a.4 | Exempt here — {permit no.} | Shown only for a **valid** permit whose scope applies here. Primary when the scope is `applies`. Records the scan as `timed_permit` with the permit's validity, scope and type; **no timer starts** (32c). |
| 32a.5 | Not exempt here — continue | Always offered (`declinePermit`). Secondary when any permit applies, primary otherwise. Continues to normal timing (`timed_new` / re-sighting). |

## Screen 32b — Permit pop-up: expired permit

**Status:** EXISTING. Source: `permitSheet()`; border classes `permit-expired` / `permit-status-expired` in `src/styles.css`.

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 32b.1 | ✕ EXPIRED + red border | Expired (or not yet started: the valid line adds `(not started)`). **Red border, blinking**; steady when the device asks for reduced motion. This is the **owner-approved exception** to the Code 1-only red rule (23/11/2026, `docs/DESIGN-SYSTEM.md`). Drawn dashed because the sketch cannot animate. Colour + icon + text. |
| 32b.2 | No Exempt button | No exempt action is drawn for an expired permit (`valid &&` guard in `permitSheet`). The details stay identical to 32a so the officer can see what expired. |
| 32b.3 | Not exempt here — continue (primary) | Primary here because no permit applies and is valid (`anyApplies` false). The vehicle is timed as usual. |

## Screen 32c — Result after "Exempt here"

**Status:** EXISTING. Source: `scan.ts` `acceptPermit()`, `decisionPanel` case `timed_permit`.

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 32c.1 | ✓ PERMIT VALID — Exempt here | Green = permit valid / in force (DESIGN-SYSTEM status mapping). The scan is recorded with `exemption` (validity, scope, permit type) and **no observation is opened**, so a later scan of the plate on this list re-runs the permit check rather than timing. |
| 32c.2 | Recorded exemption block | What was saved with the scan. Officer number from Settings (development) or EnforcementMAPS sign-in. **Representative:** officer 4471, time. |
| 32c.3 | Saved line | As 27a.3: SHA-256 prefix and a link to the record (S34 34a). |

## Screen 32d — Dismiss offence alert: reasons sheet

**Status:** EXISTING. Source: `scan.ts` `dismissSheet()`, `src/lib/dismissal.ts` `DISMISS_REASONS`, `disabilityBlocked()`.

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 32d.1 | Sheet header | Opened from **✕ Dismiss offence alert** on an overstay result (27c, 30d). Amber OVERSTAY pill carried from the result. |
| 32d.2 | Disability permit displayed | Re-times the vehicle against **2 × the allowance** (`withDisabilityConcession`) instead of closing the timing → 32e. Disabled, with the reason as its hint, when `disabilityBlocked()` returns `over_double` (over even 2 ×), `disability_only` (prescribed time applies) or `not_eligible`. Tags the plate `disability`. |
| 32d.3 | Emergency services vehicle | Closes the timing as `dismissed`; tags the plate `emergency`. The only reason offered in a statutory restriction (32f). |
| 32d.4 | Permit displayed | Closes the timing as `dismissed`; **no tag**. For a physical resident permit not yet held digitally. |
| 32d.5 | Cancel | Closes the sheet; the overstay stands. |

## Screen 32e — After "Disability permit displayed": allowance doubled

**Status:** EXISTING. Source: `scan.ts` `dismissAlert()`, `dismissedBanner()`, timing line `disability-doubled`.

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 32e.1 | Dismissed banner | `dismissedBanner()` (`banner('active', …)`). Copy is the code's, drawn shortened (the full text adds that the scan is kept with the reason and that the plate is tagged from tomorrow). Ends time = first sighting 08:20:05 + 4h. |
| 32e.2 | Re-timed — within the doubled allowance | The overstay becomes a re-sighting within the doubled allowance (blue). The timing line reads `2P allowance 4h (2 × 2h, disability permit)` (`data-testid=disability-doubled`). A later scan past 4h is an overstay again and the disability reason is then disabled (`over_double`). |
| 32e.3 | Scan 1 / scan 2 evidence | As 27c.3. The scan record keeps `alertDismissal: {reason, at}` (S34 34a shows it as a grey Dismissed pill). No payment section follows: `paymentSection()` returns nothing when `decision.concession === 'disability'` — no payment is required while the permit is displayed; 701 still applies past 2 ×. |

## Screen 32f — Dismiss sheet in a statutory restriction

**Status:** EXISTING. Source: `dismissSheet()` (`isStatutoryRestriction`), `src/lib/engine.ts`.

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 32f.1 | Statutory notice | Shown when the restriction code or description is statutory (red sign): loading, bus and taxi zones, no stopping / parking, clearways, works zones, police vehicles only, except authorised vehicles, NSEGCV. Real data: `com-20055` LZ 30 Mon–Fri 07:00–16:00, commercial vehicles only. Plate and times **representative** (a weekday scan). |
| 32f.2 | Only reason offered | `DISMISS_REASONS.filter(x => !statutory || x.reason === 'emergency_vehicle')`. Tags and permits are also not applied in statutory restrictions (order of checks, steps 3–4). |

## Screen 32g — Known vehicle check (next day)

**Status:** EXISTING. Source: `scan.ts` `flagSheet()` (decision `timed_flag_check`), `confirmKnownVehicle()`, `dismissKnownVehicle()`, `src/lib/dismissal.ts` `FLAG_MESSAGE`.

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 32g.1 | Check-vehicle prompt | From the day after a disability or emergency dismissal, every scan of the plate on a timed list asks for a look at the vehicle (tag in IndexedDB `flags`, keyed by plate). Emergency wording: 'Known emergency services vehicle — check vehicle'. Not raised in statutory restrictions or when already confirmed today. |
| 32g.2 | Confirmed | Tag kept, `confirmedDay` set to today. **Code note:** the button sub-line says 'no timer' for both kinds, but `confirmKnownVehicle()` times a **disability** vehicle against 2 × the allowance (`docs/PERMITS-AND-EXEMPTIONS.md`); only an emergency vehicle gets no timer → OQ32-2. |
| 32g.3 | Dismiss | Tag removed (the officer-side removal path), scan recorded, normal timer applied; a permit pop-up follows if the plate holds one. |

## Screen 32h — Tagged vehicles (development build)

**Status:** EXISTING (development build only). Source: `src/ui/views/tags.ts`, `listPolicy.ts` `canRemoveTagsOnDevice()`.

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 32h.1 | Development build banner | `banner('pending', …)`. In an EnforcementMAPS build the list is not shown at all: only the banner 'Tags are managed in CommandMAPS' (`canRemoveTagsOnDevice` false). |
| 32h.2 | Tag row | Plate, kind as a neutral grey pill (provenance, not a status: `statusPill('reviewed', …)`), tagged date and last confirmed day. Newest first. **Representative** plates and dates. |
| 32h.3 | Remove tag | Bin button (≥ 44 px real, 31 px in frame) → confirm 'Remove tag: {plate} will no longer raise the known-vehicle check and will be timed as usual.' → toast 'Tag removed from {plate}.' |

Tablet: layout-identical (each screen is a single column or a bottom sheet; the sheet widens to the
tablet content width). Laptop/desktop capture path: OQ26-10.

## Turn 2 — CommandMAPS

## Screen 32i — CommandMAPS · Tagged vehicles (supervisor and above)

**Status:** **PROPOSED — not built.** The rule exists in PlateWatch (`listPolicy.ts` `canRemoveTagsInCommandMaps()`); the CommandMAPS screen is in another codebase. Layout follows S29 29e–29h (CommandMAPS shell).

Surface: CommandMAPS · laptop/desktop · 740×463 (scale 0.514 both axes) · No fold.

| # | Element | Annotation |
|---|---|---|
| 32i.1 | Authority context + role | Visible only to supervisors, team leaders and the parking services manager **who hold parking services branch authority** (`canRemoveTagsInCommandMaps(role, hasParkingServicesAuthority)`). **Representative** user. |
| 32i.2 | Tag table | One row per tag synced from handsets (proposed: tags travel with the backend sync of scans and timings, `docs/BACKEND.md`). Columns from `PlateFlag`: plate, kind, source scan officer, `createdAt`, `confirmedDay`. **Representative.** |
| 32i.3 | Remove tag | **Proposed.** Opens a confirm with a reason; removal propagates to every handset on next sync, so the plate is timed as usual from its next scan. Audit event with remover, role and reason. Reason list **DECISION REQUIRED** (OQ32-3). |

---

## Not drawn in this sequence

- **Foreshore (FS) permit** — `No payment (foreshore) — time limits apply` replaces *Exempt here* for
  a valid FS permit in a foreshore space (`acceptForeshore`): timing runs, the payment check and 702
  are skipped, 701 still applies. Same sheet as 32a with a different primary button; no foreshore
  segment exists in either release (OQ32-4).
- **Non-timed permit zone** (`zone_permits`) — same sheet with *Record permit unconfirmed* as the
  continue action and a body asking the officer to verify a street permit's address on the segment.
  Belongs with the list types in S34 (OQ32-4).
- **Validity unverified** — a permit with no dates on file shows *Validity unverified* with a grey
  border and no exempt action.

## Reconciliation with the handoff (WF-PW-HANDOFF-03 §6)

| Handoff wording | Code @ `02be1ef` | Drawn |
|---|---|---|
| Permit pop-up with five statuses (`ACTIVE_IN_AREA`, `ACTIVE_NOT_IN_AREA`, `ACTIVE_SCOPE_UNKNOWN`, `NOT_ACTIVE_EXPIRED`, `NOT_YET_ACTIVE`) | Replaced by the owner decision of 23/11/2026: validity `valid` / `expired` (plus `unverified`) and a separate scope (`applies`, `payment_only`, `other_area`, `unknown`) | As code (32a, 32b) |
| Disability 2 × display "2 × 2h, disability permit" | `2P allowance 4h (2 × 2h, disability permit)` | 32e.2 |
| CommandMAPS tag removal (supervisor+) | Rule only (`canRemoveTagsInCommandMaps`); no screen, and tags are not synced to the backend | Proposed (32i) |

## Data (as in code)

```ts
/** Plate tag left by a disability / emergency dismissal (IndexedDB `flags`, keyed by plate). */
interface PlateFlag { key: string; plate: string; kind: 'disability' | 'emergency'; createdAt: number; sourceScanId: string; confirmedDay?: string /* YYYY-MM-DD */ }
/** On ScanRecord */
alertDismissal?: { reason: 'disability_permit' | 'emergency_vehicle' | 'permit_displayed'; at: number };
flagCheck?: { kind: 'disability' | 'emergency'; result: 'confirmed' | 'removed' };
exemption?: { validity; scope; permitType; permitNo };  // set by Exempt here
```

## Open questions

- **OQ32-1** — *Closed by owner decision 23/11/2026* (recorded for traceability): the five permit
  statuses in the handoff are superseded by valid / expired + scope. No action.
- **OQ32-2** — Copy defect in the known-vehicle sheet (32g.2): the *Confirmed* sub-line says "tag kept ·
  no timer" for both kinds, but a disability vehicle is timed against 2 × the allowance. Proposed:
  "Permit displayed · tag kept · timed at 2 ×" for disability. **OWNER VALIDATION REQUIRED.**
- **OQ32-3** — CommandMAPS tag removal (32i): tags live only on the device today and are not part of
  the backend sync, so a supervisor cannot see or remove them. Needs: tag sync, a removal reason list,
  and propagation to every handset. **DECISION REQUIRED.**
- **OQ32-4** — Draw the foreshore (FS) and non-timed permit zone variants? No release segment carries
  a foreshore restriction or a permit zone today, so both would be representative. **DECISION
  REQUIRED.**
- **OQ32-5** — The red expired-permit border is the owner's exception; the set's automated colour
  check (`checks.py`) reports it. Recorded here so the check result is read as expected.

## Verification

- Markers ↔ rows: checked per screen, both directions, by number (`parity.py`: ALL OK).
- Frames: handset 272×560 (set convention, wireframe standard §4.1), laptop 740×463 (scale 0.514
  both axes). Same dimensions as S26–S31.
- Touch targets: handset buttons 31–34 px (≥ 30.7 px); laptop *Remove tag* 24 px (≥ 22.6 px).
- Statuses: every pill carries colour + glyph + text.
