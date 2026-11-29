# CivicMAPS Rebuild — Wireframe Annotation Document
## Sequence 33 — PlateWatch: Patrol Mode and Review Queue

**Document ID:** WF-S33-ANN
**Status:** Draft for owner review
**Companion artefact:** `Wireframes S33 - PlateWatch Patrol Mode and Review Queue.dc.html`
**Fidelity:** Low-fi (structure only). Hi-fi follows owner sign-off.
**Date:** 29/11/2026
**Source repository:** `CivicMAPS/platewatch` @ `main` (`02be1ef`, 26/11/2026)
**Scope (handoff WF-PW-HANDOFF-03 §6, formerly S28):** the native patrol overlay
(`android/app/src/main/java/au/techcorp/platewatch/PatrolCamera.java`, bridged by `src/lib/patrol.ts`),
walking / vehicle patrol, Multi / Single capture, the review queue, the Dismissed list and the SOS
question for the full-screen overlay (OQ26-4). Look-alike routing during review is already drawn in
28g and is not repeated.

**Discovery input.** The Vert ALPR screenshots supplied on 29/11/2026 (`Scan interface/`: single-scan
and continuous-mode cards, live camera with HIGHSPEED, torch, zoom and SINGLE / AUTO) were used as
discovery only (Vert is a reference system, not an upstream). Where Vert behaves differently the
PlateWatch rule is drawn and the difference noted: Vert's continuous mode **auto-confirms and saves**
every scan; PlateWatch Multi **captures only**, and every capture is confirmed or dismissed at review.
Vert's HIGHSPEED toggle has no PlateWatch equivalent (walking vs vehicle patrol sets the timing
windows instead).

**Platform.** Patrol mode exists in the Android APK only (`hasPatrol()`); the PWA has the single
capture camera (26c) only. Entry: 26c *Walking* / *Vehicle* buttons.

**Example data.** Segment `com-20055` Little Bourke St (Chinatown). Fixture plates and readings:
`1URX6YF` → `1UR6YF`, variant `1UP6YF`, `2FE70T`, `ZAF402` (on the representative hot list *Officer
safety*, `templates/platewatch-hot-list-template.csv`). **Representative:** capture counts, times,
coordinates and accuracies.

### How to read this document

Each numbered marker on the graphic maps to one row below, scoped to its screen (`33a.3` = marker 3
on screen 33a). The graphic carries markers only.

---

## Turn 1 — Handset (Android APK)

## Screen 33a — Patrol overlay: walking patrol, Multi

**Status:** EXISTING (APK only). Source: `android/…/PatrolCamera.java` `buildScreen()`, `showStatus()`; bridge `src/lib/patrol.ts`; started from 26c *Walking* / *Vehicle*.

Surface: EnforcementMAPS · handset (Android APK) · 272×560 · No fold (full-screen native camera).

| # | Element | Annotation |
|---|---|---|
| 33a.1 | Top bar — ✕ Exit + status | `✕  Exit` (content description 'Exit patrol and review captures') ends the patrol and opens the review queue (33d). Status: `{Walking|Vehicle} patrol · {Multi|Single}` then `Captured {n}` and `● DIAG` while field diagnostics are on. Exit is 31 px in frame (≥ 30.7 px). |
| 33a.2 | Plate guide | 3:1 box, same as the scan screen (26c). Focus and exposure are measured inside it. **Walking** patrol reads only plates inside the guide; **vehicle** patrol reads anything visible on screen. Stroke `#4FD1C5` is a camera-overlay literal (not a status colour). Each capture flashes the feed white and vibrates. |
| 33a.3 | Zoom button | Tap steps 1× → 1.75× → 3.5× → 5× → 1× (steps beyond the lens are skipped); long-press opens the slider up to 10× (33c). Last zoom remembered (`onZoom`). |
| 33a.4 | Shutter | Works in both modes. In Multi it adds a capture of what is in the guide; in Single it is the only way to capture and also takes all-letter personalised plates. |
| 33a.5 | Capture mode | Tap toggles Multi ↔ Single ('Capture mode. Tap to switch between Multi and Single.'). Multi captures a plate seen in two frames within 1.5 s (walking) / 0.9 s (vehicle), plate-like text only (letters and digits, 4–8 characters). A reading within one character of a plate captured in the last 8 s (walking) / 4 s (vehicle) is attached as an alternative reading, not captured again. |
| 33a.6 | SOS | **Proposed — not in the overlay today.** The native overlay covers the EnforcementMAPS chrome, so the SOS / duress control is unreachable during a patrol (OQ26-4). Drawn in the 26c position (Patrol Gold ring). **DECISION REQUIRED** (OQ33-2). |

## Screen 33b — Capture mode explainer on first use

**Status:** **PROPOSED — not in code.** From Vert discovery (Vert ALPR *Continuous Mode* / *Single-Scan Mode* first-access cards, screenshots `Scan interface/*-first-access.jpg`). Copy rewritten for PlateWatch behaviour: unlike Vert, PlateWatch never auto-confirms a capture.

Surface: EnforcementMAPS · handset (Android APK) · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 33b.1 | Mode title | One card per mode, shown the first time the mode is selected in a patrol. Single: 'Single capture — reads only when you press the shutter. Use it for personalised plates.' |
| 33b.2 | Behaviour sentence | States the PlateWatch rule the officer must know: Multi **captures**, it does not record or check; every capture is confirmed or dismissed at review (33d). Vert's card says scans are 'auto-confirmed and saved' — not adopted. |
| 33b.3 | Don’t show again / Close | *Don’t show again* stores the dismissal per mode on the device; *Close* shows it again next patrol. Buttons 32 px (≥ 30.7 px). Patrol Gold used as text accent only, never as a button fill. |

## Screen 33c — Patrol overlay: vehicle patrol, Single, zoom slider

**Status:** EXISTING (APK only). Source: `PatrolCamera.java` (slider row, `SLIDER_STEPS`, `setZoom`).

Surface: EnforcementMAPS · handset (Android APK) · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 33c.1 | Vehicle patrol · Single | Vehicle patrol (from 26c *Vehicle*) reads plates anywhere on screen, two frames within 0.9 s in Multi. In **Single** nothing is read until the shutter is pressed. |
| 33c.2 | Zoom slider | Long-press on the zoom button shows the slider (1× … 10×); a tap on the button hides it and steps to the next preset. The setting is persisted when the officer lets go. |

## Screen 33d — Review queue: confirm a patrol capture

**Status:** EXISTING. Source: `src/ui/views/scan.ts` `confirmPanel()` with `fromPatrol`, review queue (`queue`), `PlateVariant`.

Surface: EnforcementMAPS · handset (Android APK) · 272×560 · **Fold:** below *Check*; the metadata summary continues under it.

| # | Element | Annotation |
|---|---|---|
| 33d.1 | Header — remaining count | Patrol review walks every sighting in capture order. Right side: `{n} more to review`, then `Last capture`. No *Back*: leaving a capture means **Dismiss** (a patrol capture has no retake — the vehicle has usually gone). |
| 33d.2 | Patrol frame | The frame saved by the native overlay (app cache). Deleted from the cache once reviewed; kept as evidence only when checked or dismissed. |
| 33d.3 | Plate field + raw reading | Editable; cleaned by `canonicalPlate` (VIC triangle read as X dropped: `1URX6YF` → `1UR6YF`, fixture row 1). Raw reading always shown for the officer to confirm. |
| 33d.4 | Other readings | A second reading of the same plate within one character (`PlateVariant`, e.g. `1UP6YF` after `1UR6YF`) is offered here instead of being captured twice. Tapping a chip sets the plate. Chips 31 px. |
| 33d.5 | Dismiss / Check | **Check** runs the normal check (hot lists first, then the list rules) using the frame time and the best GPS fix at or before it. **Dismiss** saves the capture with its evidence and metadata to the global *Dismissed* list (33f); it starts no timing and matches nothing. Look-alike routing in review: 28g. |

## Screen 33e — Review: dismissing a hot-list plate

**Status:** EXISTING. Source: `scan.ts` `dismiss()` → `app.confirm({ title: 'Hot list plate', … })`.

Surface: EnforcementMAPS · handset (Android APK) · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 33e.1 | Confirm dialog | A plate on a hot list asks for confirmation before it can be dismissed, so an officer-safety plate is not silently filed away. Copy from code. Amber pill added in the wireframe for colour + icon + text (the code dialog has none) → OQ33-3. |
| 33e.2 | Keep reviewing / Dismiss | *Keep reviewing* returns to 33d where *Check* raises the hot-list interrupt (27g / S29). *Dismiss* files it in Dismissed. The code passes no `danger` flag here, so Dismiss is not red. |

## Screen 33f — Dismissed captures

**Status:** EXISTING. Source: `src/ui/views/dismissed.ts` (Home → *Dismissed captures*, 26a.9).

Surface: EnforcementMAPS · handset (Android APK) · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 33f.1 | Header + Clear all | Global list, apart from every plate list ('Patrol captures dismissed at review'). *Clear all* → 'Delete all {n} dismissed captures and their evidence images? This cannot be undone.' (danger confirm). Follows the retention setting (S34 34g). |
| 33f.2 | Dismissed row | Evidence thumbnail (opens the image), plate, grey DISMISSED pill (a recorded fact, not an alert), the list it was intended for, capture time, location and accuracy, OCR engine and reading. Rows newest first. |
| 33f.3 | Capture with no plate | A shutter capture where no plate-shaped text was read has an empty plate; it can still be dismissed and kept as evidence. Delete per row → 'Delete dismissed capture'. |

Tablet: layout-identical (the native overlay is full screen at any size; review is a single column).
Laptop/desktop: no patrol mode (APK only); laptop capture path is OQ26-10.

---

## Touch targets

Overlay *Exit*, zoom and mode buttons 31–34 px in frame (≥ 30.7 px); shutter 54 px; review buttons
and chips 31–34 px; row delete buttons 31 px. The native code sizes the shutter at 76 dp and the
slider row at 48 dp.

## Open questions

- **OQ33-1** — Adopt a first-use explainer per capture mode (33b, from Vert discovery)? PlateWatch has
  none today; the officer learns Multi vs Single from the button label only. Copy drawn states the
  PlateWatch rule (capture, then review). **DECISION REQUIRED.**
- **OQ33-2** — SOS / duress during a patrol (carries OQ26-4): the native overlay covers the
  EnforcementMAPS chrome. Options: an SOS control drawn by the overlay itself that calls the host's
  duress path, or a hardware-button shortcut. Drawn as the first option (33a.6). **DECISION REQUIRED.**
- **OQ33-3** — The hot-list dismiss confirm (33e) has no status pill in code; the wireframe adds an
  amber *HOT LIST* pill so the status is colour + icon + text. **OWNER VALIDATION REQUIRED.**

## Verification

- Markers ↔ rows: per screen, both directions, by number (`parity.py`: ALL OK).
- Frames: handset 272×560, same as S26–S32.
- Statuses: DISMISSED (grey –), HOT LIST (amber ▲): colour + glyph + text.
