# CivicMAPS Rebuild — Wireframe Annotation Document
## Sequence 26 — PlateWatch: Segment Finder and Capture (EnforcementMAPS digital-chalking module)

**Document ID:** WF-S26-ANN
**Status:** Draft for owner review
**Companion artefact:** `Wireframes S26 - PlateWatch Segment Finder and Capture.dc.html`
**Fidelity:** Low-fi (structure only). Hi-fi follows owner sign-off.
**Date:** 22/11/2026
**Source repository:** `CivicMAPS/platewatch` @ `ccr-6bf29962-xm7olc` (`fe2cad6`)
**Related:** `PlateWatch Design-System Assessment - 2026-11-22.md` (deviations D1–D16), `WF-S9` (Mark-Up / digital chalking), `WF-S2` 2d (EnforcementMAPS map chrome), `WF-FF` (tablet/laptop patterns)

This sequence redesigns the front half of the PlateWatch scan flow — finding a segment,
opening it, capturing a plate and confirming the reading — to the CivicMAPS design system.
**Owner decision (22/11/2026):** screens are drawn as the EnforcementMAPS digital-chalking
module, entered from Mark-Up → **Digital** (WF-S9 9a.6), not as a separate app. Source views:
`src/ui/views/home.ts`, `listDetail.ts`, `scan.ts` (camera, confirm, near-match and no-camera
phases), `src/ui/components.ts`, `src/ui/app.ts` (toast/confirm), `src/styles.css`; domain
logic in `src/lib/{listIndex,restriction,payment,geo,plate,time}.ts`.

**Example data** is the repo's City of Melbourne CBD kerbside release
(`datasets/examples/com-cbd-example.release.json`): segment `com-20055` Little Bourke Street,
Swanston Street → Elizabeth Street, south side bays 58–72, patrol zone Chinatown, parking area
645, EasyPark area 7514, rules `LZ 30` (Mon–Fri 07:00–16:00, commercial vehicles only) and
`2P` (Sat–Sun 07:00–22:00); segment `com-20567` Bourke Street, Russell → Swanston, south side,
RPA 7, restrictions `pending_field_capture`. Plates `1UR6YF`, `1UP6YF`, `DTS512` are real field
readings from `tests/fixtures/plate-readings.tsv` (21/11/2026 S26 Ultra field test). Screen
time is Saturday 21/11/2026 10:41 so the `2P` rule is in force. Elapsed times and the dismissed
count are representative.

### Visual system applied (all screens)

- Light civic surfaces (`#F7F8FA` page, `#FFFFFF` cards) replace PlateWatch's dark ink theme (D1). Camera screens stay dark: the feed needs it.
- Civic Navy `#1B2A4A` primary actions replace PlateWatch teal `btn-primary` (D2). Patrol Gold appears only as the plate guide frame and the SOS ring (accent, never a button).
- Every status is a pill with **icon + text + colour** (D5) using the proposed mapping in the assessment §3: in force = green ✓, timing / within allowance = blue ◔, overdue / overstay / action needed = amber ▲, unavailable / not in force = grey –. No red anywhere in this sequence (D3).
- Plates, IDs, times and coordinates in JetBrains Mono (D7). Sketch face for UI text per wireframe standard §1.
- Touch targets: handset controls ≥ 31 px in-frame (44 px real ÷ 0.697 scale = 30.7 px minimum); tablet ≥ 20.1 px; laptop ≥ 22.6 px. No control in this sequence is below its form factor's minimum.

### How to read this document

Each numbered marker maps to a row below, scoped to its screen (`26a.4` = marker 4 on screen 26a).

---

## Screen 26a — Digital chalking: segment finder (from PlateWatch Home)

Surface: EnforcementMAPS · Form factor: handset · Frame 272×560 (set handset convention, §4.1) · No fold: content fits.

| # | Element | Annotation |
|---|---|---|
| 26a.1 | Module header — "← Mark-Up" / "Digital chalking" / overflow ⋯ | Replaces PlateWatch's `header({ title: 'PlateWatch', subtitle: 'Number plate scanning' })` with Text reader and Settings icon buttons (`home.ts`). Back returns to the Mark-Up screen it was entered from (WF-S9 9a.6 "Digital"). The overflow holds **My lists (today)**, Settings and Text reader (OQ26-12). Per OQ26-5 (resolved) officers may create and edit their own lists, which last for the current day only; system-applied lists are read-only. Officer-list creation and editing are drawn in Sequence 29. File import is not available to officers. Module name: OQ26-2. |
| 26a.2 | Authority Context strip | New. PlateWatch has no identity or council context (single-user device, assessment D13). Shows council · service · current patrol zone, matching the zone chip in WF-S2 2d.3. Council name exists in the release (`release.municipality_name` = "City of Melbourne"); service and zone would come from the EnforcementMAPS operating context. Content as drawn (resolved OQ26-1). When the module is **not deployed as part of a council package**, the council name is replaced by the system default **CivicMAPS** (e.g. "CivicMAPS · Parking Services"). |
| 26a.3 | Search field | Same behaviour as `home.ts` `list-search`: `searchTimedLists()` matches patrol zone number or name, RPA, road segment and cross streets (prefix, any word, one typo), parking area, EasyPark area, PayStay zone and meter ID; a leading `rpa`, `meter`, `zone`, `area`, `bay`, `easypark` or `paystay` narrows to that field. Placeholder copy is the source string. Matched-field hint line under a row (`matches.map(…)`) is retained in build, not drawn. |
| 26a.4 | Patrol zone chips | `patrolZones()` + `zoneLabel()`; counts are timed lists per zone; choice is remembered in `settings.listZoneFilter`. Active chip in Civic Navy fill. **Accessibility fix:** source chips are `min-h-10` (40 px) — below the 44 px minimum (assessment D9); drawn here at 31 px in-frame (44 px real). |
| 26a.5 | Zone group header + overdue roll-up | `groupByZone()` card: zone label, segment count, and the sum of `counts().overdue` for the zone. Overdue moves from red (`text-red-300`) to amber ▲ + text (D3). Label wording: OQ26-7. Above 150 timed lists with no zone or search, source collapses to one summary card per zone (`COLLAPSE_OVER`); same rule kept. |
| 26a.6 | Segment row | `timedRow()`: cross streets + side short form (`SIDE_SHORT`), sub-segment line (`segment.subFrom → subTo`, here "Bay 58 → Bay 72"), restriction status, tracked count, overdue count and the ID line (display ID, RPA, payment numbers via `paymentLines()` shortened). Restriction status: `restrictionInForce()` → green ✓ pill "2P UNTIL 22:00" (`formatUntil`); otherwise grey "Not in force · from …" via `nextRestrictionStart()`. Source chip was colour + text only; icon added (D5). Tapping the row text opens 26b. |
| 26a.7 | Scan button | Row-level shortcut straight to 26c (`/scan/:id`). 34 px in-frame (≥ 30.7). Navy fill replaces teal (D2). |
| 26a.8 | Placeholder segment — "RESTRICTIONS TO ENTER" | Segments imported with `restrictions_status: pending_field_capture` arrive with no restrictions (`importer.ts` placeholder). Source shows an amber chip and still allows scanning (the result then says "Restrictions not entered yet", 27e). **Proposed change:** scan button disabled (outline, greyed) because nothing can be timed; amber is correct here because someone must act. Officers cannot enter restrictions on system-applied segments (OQ26-5 resolved); the remaining question is the reporting path — OQ26-14. Group "No patrol zone" is `zoneLabel(NO_ZONE)`: `com-20567`'s extent is assigned only to RPA 7, not a patrol zone. |
| 26a.9 | Dismissed captures link | `home.ts` `dismissed-link`, shown only when `countDismissed() > 0`. Opens the Dismissed list (Sequence 28). Count chip is a neutral count, not a status. |

## Screen 26b — Segment detail (from List detail)

Surface: EnforcementMAPS · handset · 272×560 · **Fold:** falls inside "Recent scan records" (26b.7); the record rows and the "Delete list" action (`listDetail.ts`) sit below it.

| # | Element | Annotation |
|---|---|---|
| 26b.1 | "Scan number plate" primary action | `listDetail.ts` full-width primary, opens 26c. Moved above the segment card (unchanged order) and recoloured navy. The source header "Edit list" ✎ is **removed** for system-applied lists (OQ26-5 resolved) and replaced by a neutral `SYSTEM` tag. An officer-created list (today only) keeps ✎ — Sequence 29. "Delete list" below the fold is likewise hidden on system lists. |
| 26b.2 | Segment card — payment, zone, IDs, bays | `timedSection()`: `paymentLines(l.payment)` chips (source strings "Parking area 645", "EasyPark AreaNumber 7514"), then zone · suburb · side · segment display ID, then `formatBays()` ("Bays 58–72"). Source prints the payment chips inline after the segment label; separated here so long PayStay numbers (`3388…`) wrap cleanly. |
| 26b.3 | Restriction lines | `describeRestriction()` per restriction, rule description after it ("Commercial vehicles only" from the release's `exceptions`), grace suffix when set, and `restrictionPaymentLabel()` ("Paid with …") when a restriction is tied to specific numbers. The restriction in force is marked with a green ✓ IN FORCE pill; source marks it by green text only (D5). |
| 26b.4 | In-force summary | Source: `In force now: 2P until 22:00` in green text, or `Not in force — next …` in slate. Drawn as a pill + text so it reads without colour. |
| 26b.5 | Linked allow lists | Source string "No linked allow lists." when `allowListIds` is empty (true for the example release); otherwise "Exempt:" with links to each allow list. Permit data source inside EnforcementMAPS: assessment §4, OQ27-5. |
| 26b.6 | Tracked vehicles | `observationRow()`: scan-1 thumbnail, plate badge, restriction code, "First seen HH:MM:SS · n scans", live elapsed (`formatDuration`, ticks every second) and either "ends HH:MM" or **OVERDUE** once elapsed ≥ (limit + grace). OVERDUE moves from red text to an amber ▲ pill (D3). Expired observations are closed on load (`expireObservations`). Row opens the latest scan record (Sequence 29). |
| 26b.7 | Recent scan records | Last 50 records (`getScansForList(id, 50)`), plate + outcome chip + time · accuracy. Outcome chips use the S27 status mapping (here `within_allowance` → blue ◔ WITHIN ALLOWANCE, was amber — D4). Date shown `DD/MM/YYYY` (D10, OQ26-9). |

## Screen 26c — Live camera: manual capture

Surface: EnforcementMAPS · handset · 272×560 · No fold (full-screen camera).

| # | Element | Annotation |
|---|---|---|
| 26c.1 | Top bar — back, segment, live clock | `scan.ts` `topBar()`: back to segment detail, list name, `segmentLabel()` subtitle, device clock (`formatClock`, 1 s tick). Kept; type changes only. |
| 26c.2 | GPS accuracy pill + DIAG indicator | `geoBadge()`: accuracy tone from `accuracyTone(fix.accuracy, settings.accuracyWarnMetres)`. Source colours good/fair/poor as green/amber/**red** fills with the number only. Redesign: green ✓ for good, amber ▲ for fair and poor, always with "GPS ±n m" text; non-fix states read "GPS…", "GPS denied", "No GPS", "GPS error" in a grey pill. Red removed (D3) — see OQ26-8. "● DIAG" shows while Settings → Field diagnostics is on (on by default during field testing). |
| 26c.3 | SOS control (proposed) | **New, proposed.** PlateWatch's camera and the native patrol overlay cover the whole screen with no duress control, so an officer scanning cannot reach Code 1 without leaving the camera (D14). Mirrors the persistent SOS on the eMAPS map (WF-S2 2d.5) at 34 px. Whether the eMAPS Code 1 modal can open over the camera, and the native overlay in Sequence 28: OQ26-4. |
| 26c.4 | Plate guide | `cameraLayer()`: 3:1 box, 82 % of width, max 576 px, everything outside darkened (`.scan-guide`). Autofocus and exposure are metered inside it (`camera.ts`). Frame recoloured from teal to Patrol Gold (accent only). The crop sent to OCR is the guide + 6 % margin; on Android, ML Kit reads guide + 35 % (`runOcr`). |
| 26c.5 | Walking / Vehicle patrol | Rendered only when `hasPatrol()` (Android APK with the native `PatrolCamera` plugin); never in the PWA. Starts the native overlay (Sequence 28). 31 px. |
| 26c.6 | Zoom button | One button: tap steps 1× → 1.75× → 3.5× → 5× → 1× (`nextPreset`, steps beyond the lens range skipped); long-press (`LONG_PRESS_MS`) opens a slider up to 10×. Last zoom persisted in `settings.cameraZoom`. Hidden when the camera reports no zoom. |
| 26c.7 | Manual · shutter · Torch | Shutter captures and runs OCR (`capture(false)`); Manual captures without OCR so the officer types the plate (`capture(true)`); right slot is Torch when supported, otherwise **Photo** (file input with `capture="environment"`). While reading, the hint becomes "Reading plate…" or the Tesseract status with %. Every capture plays the shutter feedback (`feedback('shutter')`). Hint copy is the source string. |

## Screen 26d — Confirm plate

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 26d.1 | "← Retake" | `confirmPanel()`: back arrow is Retake for a manual capture and **Dismiss** for a patrol capture (`fromPatrol`; patrol variant in Sequence 28, which also shows "n more to review"). |
| 26d.2 | Editable plate field | Pre-filled with the cleaned reading (`canonicalPlate` rules: letters at digit positions become digits, VIC triangle / frame edge dropped). Input upper-cases and strips anything outside A–Z0–9, `maxlength 12`. Focused on arrival. The officer's correction is recorded (`corrected: true`) and logged to diagnostics. |
| 26d.3 | Reading line + candidate chips | Source line: "OCR confidence n% · n ms" for Tesseract, "Patrol reading" for patrol captures, plus raw text. ML Kit readings carry no confidence, so the line drawn is the ML Kit case with the raw reading (`IUR6YF` → `1UR6YF`, a real fixture row). Candidate chips set the field on tap (`ocr.candidates`). **Accessibility fix:** source chips are `min-h-10` (40 px, D9); drawn at 31 px in-frame (44 px real). |
| 26d.4 | Capture metadata | `metaSummary()`: shutter time, time zone, location ± accuracy (green ✓ pill when within `accuracyWarnMetres`, amber ▲ otherwise, "Unavailable — no GPS fix" when none — see 26g.3). Adds **Paid parking** from `meta.payment` (snapshotted at capture for timed lists) so the officer sees the numbers before checking; source shows these only on the result. Time shown `DD/MM/YYYY … AEDT`; source shows the ISO local string (D10, OQ26-9). Location is the best fix at or before the shutter (C1/C1b fixes in `geo.ts`). |
| 26d.5 | Retake / Check | Check runs `check()`: validates the plate, enforces Require GPS fix, evaluates against the **shutter time** (`pending.meta.capturedAt`), not the moment Check is pressed. If a near match exists it opens 26e first; otherwise the result opens (Sequence 27). Label becomes "Save and recheck" after Edit from 26e (`editing`). |

## Screen 26e — Near match (bottom sheet)

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 26e.1 | Sheet title — ? VERIFY "Near match" | Raised by `check()` when `comparePlates(plate, entry) === 'possible'` against any hot list, the linked allow lists, or (for a `timed_possible` decision) tracked plates on this segment. OCR look-alike pairs: O/Q/D↔0, I/L↔1, B↔8, S↔5, Z↔2, G↔6, T↔7, U↔V. Source renders this as an unstyled full-screen overlay (`<h2>Near match</h2>` + bare buttons, D11); redesigned as a bottom sheet. Amber VERIFY: the officer must decide. Body copy is new (source has none). |
| 26e.2 | This capture vs possible match | Source shows the current crop, "Current scan · {plate}" and one text line per candidate ("{plate} · {list name}"). Redesign puts the two evidence crops side by side with plate, list/segment and time, so the comparison is visual. Candidate thumbnail would come from the observation's first scan (`firstScanId`) or, for list entries, show the list name only (allow/hot entries have no image). Multiple candidates stack as further rows (not drawn). A hot-list candidate is never silently ignored: see 26e.3. |
| 26e.3 | "Edit plate" / "Not a match — check as read" | Edit returns to the field with `editing = true`. The second action is source "**Dismiss**", which sets `dismissed = plate` and re-runs the check ignoring possible matches (possible hot hits dropped, `timed_possible` becomes `timed_new`). Renamed because "Dismiss" also means "send a patrol capture to the Dismissed list" (D12) — OQ26-6. Exact hot-list matches are always kept. |

## Screen 26f — Live camera unavailable

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 26f.1 | CAMERA UNAVAILABLE state + message | `noCameraPanel()`, shown when `camera.start()` fails. Message is the source string for a permission denial (`CameraError.reason === 'denied'`); other failures show the error message. Grey pill: nothing to enforce, no action required by colour. |
| 26f.2 | Device camera / Retry | "Take photo with device camera" opens the OS camera via the file input; the photo then goes through `captureFromFile()` (sparse OCR over the whole frame, no crop). "Retry live camera" re-runs `startCamera()`. Source strings. |
| 26f.3 | GPS pill (fair accuracy example) | Same `geoBadge()` as 26c.2, shown under the card. Drawn at ±38 m (worse than the default 25 m warning, `accuracyWarnMetres`) to show the amber ▲ variant. Footnote "Time and location are recorded when the photo is submitted." is the source string. |

## Screen 26g — Confirm plate: blocking validation as persistent banners

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 26g.1 | GPS fix required banner | Source raises this as a 3.5 s toast (`app.toast(…, 'error')`) when Settings → Require GPS fix is on and the capture has no location. A toast the officer can miss is the wrong pattern for a blocking error (Sequence 16b swept these to banners; D6). Persistent amber banner with the source wording; stays until Retake. |
| 26g.2 | Invalid plate field state | Source: toast "Enter a valid number plate." and refocus when `isValidPlate()` fails. Redesign: amber field border + inline ▲ message under the field, same wording. |
| 26g.3 | Location unavailable | `metaSummary()` "Unavailable — no GPS fix", source in red text; drawn amber ▲ + text (D3). The evidence image would carry `LOCATION UNAVAILABLE` in its data bar (`capture.ts`). |
| 26g.4 | Check disabled | **Proposed:** Check is disabled while a blocking condition stands, rather than accepting the tap and showing a toast. Retake stays active. Other failures ("Check failed: …", "Could not read image: …") stay as toasts because they are not officer-correctable on this screen — listed for the owner in OQ26-3's toast review. |

---

## Turn 2 — Tablet and laptop/desktop

`26a` and `26b` merge into one master/detail screen at both wider form factors (the finder
list and the segment detail fit side by side). The bottom of 26b (recent records) is not shown
at tablet; at laptop it falls below the fold. `26c` has a tablet layout; no laptop camera is
drawn — OQ26-10. 26d–26g are layout-identical (single centred column, `max-w-xl`).

## Screen 26a-tablet — Finder + segment detail (tablet, 380×544)

Surface: EnforcementMAPS · tablet · 380×544 (scale 0.456 both axes) · No fold in either pane at this data size.

| # | Element | Annotation |
|---|---|---|
| 26a-tablet.1 | Finder pane (150 px) with icon rail | Left icon rail replaces the handset header, same pattern as WF-FF 9a-tablet (MARK-UP active). Finder keeps search, zone chips (23 px ≥ 20.1 px) and rows; the selected row is tinted and drives the detail pane. Row scan buttons remain (31 px). |
| 26a-tablet.2 | Detail pane | Authority Context strip, segment title, Scan number plate (26 px), restrictions with the in-force pill, and tracked vehicles (plate + elapsed / OVERDUE). Payment chips and "No linked allow lists" sit below the visible area at this size. |

## Screen 26a-laptop — Finder + segment detail (EnforcementMAPS Web, 740×463)

Surface: EnforcementMAPS Web (laptop/desktop only surface, standard §4) · 740×463 (scale 0.514 both axes) · **Fold:** none for this data; with more tracked vehicles the tracked card scrolls inside itself.

| # | Element | Annotation |
|---|---|---|
| 26a-laptop.1 | Finder pane (230 px) | Same content as 26a; chips 24 px (≥ 22.6 px). URL shown under `enforcementmaps.civicmaps.gov.au/markup/digital/{segment}` — path is illustrative. |
| 26a-laptop.2 | Detail pane — two-column cards | Authority Context full width; segment and tracked vehicles side by side (tracked rows carry first-seen detail on a second line). Scan number plate top-right. A browser companion would capture through `getUserMedia` (PlateWatch PWA path, Tesseract only): OQ26-10. |
| 26a-laptop.3 | Segment map placeholder | Bay positions exist in the release (`bays[].lat/lng`, `verification: inferred`); segment `geometry` is null in both example releases. **DECISION REQUIRED** whether EnforcementMAPS Web shows a segment map here and from which source — OQ26-11. |

## Screen 26c-tablet — Live camera with docked last-result panel (tablet, 380×544)

Surface: EnforcementMAPS · tablet · 380×544 · No fold.

| # | Element | Annotation |
|---|---|---|
| 26c-tablet.1 | Plate guide (72 % of camera width) | Guide keeps the 3:1 ratio and the 576 dp cap (`fitGuide` in `PatrolCamera.java` uses the same rule). Top bar condenses to segment name, clock, GPS pill and SOS (26c.3). |
| 26c-tablet.2 | Bottom control row | Manual, shutter (44 px), zoom and Torch in one row — the handset's stacked layout is not carried over (standard §4, field constraints are handset-specific). |
| 26c-tablet.3 | Docked last-result panel | **Proposed.** Tablet width allows the last check's plate, status pill and elapsed time to stay visible beside the feed, plus a session tally. No session tally exists in PlateWatch today (diagnostics only) — representative. Laptop camera not drawn: OQ26-10. |
| 26c-tablet.4 | Walking / Vehicle patrol | Same `hasPatrol()` rule as 26c.5; moved into the docked panel (26 px ≥ 20.1 px). Patrol on tablet hardware is untested — the field plan covers the Galaxy S26 Ultra handset only (`docs/plans/WS2-field-qualification.md`). |

---

## Open questions

- **OQ26-1** — **RESOLVED 23/11/2026 (owner):** Authority Context as drawn (council · service · patrol zone). Outside a council package the council name falls back to the system default **CivicMAPS**.
- **OQ26-2** — Module naming. Drawn as "Digital chalking" (the WF-S9 term) with PlateWatch kept as the engine name. Confirm the officer-facing name.
- **OQ26-3** — Red outside Code 1. PlateWatch uses red for overstay, overdue, hot list, poor GPS and destructive actions. This sequence removes all of it; the destructive-action treatment (delete list / record, Sequence 29) needs a rule — proposed red *outline* inside confirm dialogs only. Also: review the remaining toasts ("Check failed", "Could not read image", "Capture failed") for promotion to banners.
- **OQ26-4** — SOS / Code 1 access from full-screen capture (26c.3, 26c-tablet.1). Requires the eMAPS Code 1 modal to open over the camera, and a native equivalent on the patrol overlay (Sequence 28). Proposed, not in either codebase.
- **OQ26-5** — **RESOLVED 23/11/2026 (owner):** Officers may **not** edit system-applied lists. An officer may create a list and edit it, but it exists for that day only (expires at end of day). Consequences: ✎ and Delete hidden on system lists (26b.1); "New list" lives in the overflow as "My lists (today)"; officer import removed. Open detail for S29: exact expiry boundary (local midnight vs end of shift) and what happens to sightings/evidence recorded on an expired officer list (retained per retention settings, list hidden?).
- **OQ26-6** — Near-match "Dismiss" renamed "Not a match — check as read" (26e.3) so "Dismiss" keeps one meaning (patrol capture → Dismissed list). Same rename applies to the record-correction near-match dialog in `record.ts`.
- **OQ26-7** — "Overdue" on the finder and segment detail (26a.5, 26b.6) means elapsed ≥ allowance + grace on an active observation with no re-sighting yet — the vehicle may already have left. The label reads like an offence. Consider "RECHECK DUE" for these lists and keep "OVERSTAY" for a confirmed re-sighting (27c).
- **OQ26-8** — GPS accuracy presentation (26c.2). Three source tones collapse to two colours once red is removed; fair vs poor then differ by the ±m text only. Confirm, or set a separate poor-accuracy behaviour (e.g. block Check above a threshold, as Require GPS fix does for no fix).
- **OQ26-9** — On-screen date/time format: `21/11/2026 10:41:07 AEDT` (design system `DD/MM/YYYY`) vs PlateWatch's ISO local string. Evidence EXIF and exports keep ISO 8601 with offset unchanged.
- **OQ26-10** — Laptop capture. EnforcementMAPS Web already has a live digital-capture screen (WF-S9 9h, `getUserMedia`, recognition simulated). PlateWatch's PWA path (Tesseract, manual shutter) could replace it. **DECISION REQUIRED** which is canonical before a laptop camera screen is drawn.
- **OQ26-11** — Segment map on laptop (26a-laptop.3): no segment geometry in the releases; bay positions are inferred.
- **OQ26-12** — Text reader (`/text`, photo → editable text) has no counterpart in EnforcementMAPS. Keep, move to a general tool, or drop.
- **OQ26-13** — Recorded for the build: source chips at 40 px (26a.4, 26d.3) are an accessibility defect in the current PlateWatch UI; the redesign uses 44 px.
- **OQ26-14** — Placeholder segments (26a.8): the redesign disables scanning where no restrictions exist. If officers cannot edit restrictions in EnforcementMAPS (OQ26-5), they need a "report missing restrictions" path instead. Narrowed by OQ26-5: officers cannot add restrictions to system segments, so a "Report missing restrictions" action (to the data owner / CommandMAPS) is the proposed path.

---

## Reconciliation with `2184809`

Added 23/11/2026. The field-testing branch `claude/platewatch-import-lists-restore-fovwsv` @
`2184809` moved on from the basis this sequence was drawn from (`fe2cad6`). The screens are **not
redrawn**; differences and where they are covered:

| Screen | Code at `2184809` | Covered by |
|---|---|---|
| 26a, 26b | System lists carry a `SYSTEM` tag (`listDetail.ts` line 273, `systemTag()`) and are read-only in the EnforcementMAPS build (`listPolicy.ts`); officer lists are timed-only and expire at local midnight. 26b already shows the `SYSTEM` tag (owner decision 23/11/2026) | S34 (lists) |
| 26c | Camera shows a `DIAG` indicator while field diagnostics are on (`scan.ts` line 818; native overlay `● DIAG`) | S33 (patrol), S34 (Settings) |
| All | Design system adopted in code (`159ee54`): light surfaces, Civic Navy primary, Lucide icons, 44 px chips, `DD/MM/YYYY` (D1–D12, D15 done); optional low-light theme (Settings → Display, `data-theme="dark"`). D13 (Authority Context), D14 (SOS on camera), D16 (naming) still open | `docs/DESIGN-SYSTEM.md` in the repo; S34 (Settings) |
| 26e | Near-match sheet is styled (D11 done) but still collects look-alikes from timed, hot and allow sources into one list; "Not a match" drops hot-list look-alikes and rewrites `timed_possible` to `timed_new` | **S28** (routing by source) |
| 26e example | The drawn pair `1UP6YF` / `1UR6YF` is a real field misread (`tests/fixtures/plate-readings.tsv`) but **not** a look-alike at `2184809`: `LOOSE_MAP` has no R↔P, so `comparePlates()` returns `none`. Owner decision 23/11/2026 adds the R · P class (code change pending) | **OQ28-1** (resolved) |
