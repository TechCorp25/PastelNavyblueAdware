# CivicMAPS Rebuild — Wireframe Annotation Document
## Sequence 31 — PlateWatch: Issue Infringement Workflow

**Document ID:** WF-S31-ANN
**Status:** Draft for owner review
**Companion artefact:** `Wireframes S31 - PlateWatch Issue Infringement Workflow.dc.html`
**Requirements:** `PlateWatch - Issue Infringement Requirements - 2026-11-23.md` (same directory)
**Fidelity:** Low-fi (structure only). Hi-fi follows owner sign-off.
**Date:** 23/11/2026
**Source repository:** `CivicMAPS/platewatch` @ `claude/platewatch-import-lists-restore-fovwsv` (`2184809`) — no infringement concept exists in the repo. Wizard model: `enforcementmaps/components/dispatch/IssueInfringementWorkflow.tsx` as redesigned in `WF-S8` 8d-i–8d-iv (proposed).
**Owner direction (23/11/2026, work item 4):** build the screens for the issue-infringement workflow and document the requirements.
**Owner decisions (23/11/2026, follow-up):**
- **OQ31-1 resolved:** offline at Issue → **queue to infringement, never block** (31g.1).
- **OQ31-8 resolved:** the infringement still issues offline. The **infringement number is produced on the device**, so the notice **may be printed** once all required fields are populated. When the connection is restored the queued infringement leaves the device queue and goes into the system (31g.1).
- **OQ31-3 resolved (revised 23/11/2026):** a **void followed by a reissue needs no approval** — the void is a required part of the reissue. A **void with no reissue needs supervisor approval**. Reasons are limited to the council's list (owner examples: officer error, permit displayed, incorrect offence, incorrect vehicle details, non-conforming signage); incorrect details go through reissue (31i–31m).
- **Infringement number (I-N):** generated and signed only on the officer's handset, verified by the server, per the approved decision record `docs/architecture/decisions/infringement-number-generation.md` in `TechCorp25/CivicMaps-rebuild` (approved by merge, PR #79, 17/11/2026; implemented PR #82, 18/11/2026). Format `OOOOO YYMMDD SSS TTTT CC`: officer, date, daily sequence 001–999, signature tag, ISO 7064 MOD 97-10 check digits. The number is **allocated when the infringement starts** and consumed by cancel, void and reissue. This resolves OQ31-7 and OQ31-11.

**Related:** `WF-S8` 8d-i–8d-iv (wizard), 8d-ii.4 (immutability), 8g (print replica), `WF-S7` 7c.4 (PIN lock), `WF-S30` (701 / 702 and time-from), `WF-S28` (look-alike link, OQ28-6), OQ9-6 (no issue from an OCR read), OQ27-6 (enable rule)

PlateWatch is the **entry point**; the wizard is the EnforcementMAPS wizard from S8, **pre-filled**
from the sighting. The officer confirms every step and presses Issue. Nothing is issued from an
OCR read alone. In the standalone development build there is no wizard and no PIN: "Issue
infringement" is hidden (no server, `docs/LIST-RULES.md`).

**Differences from S8 8d, recorded as design decisions:** the Next / Issue buttons are Civic Navy
(D2: primary actions are navy) while purple stays for the step bar and the issued state; the
penalty field shows "council data" instead of a hard-coded `$117` (OQ30-8); a pre-fill badge
`↧ From sighting` marks every field PlateWatch filled; step 1 adds "Plate checked on the vehicle".

**Status mapping.** Offence chip amber outline (from S30). Missing evidence / plate changed = amber
`?` (officer must act). Issued offline = purple ■ `PIN ISSUED` with blue ◔ `SYNC QUEUED` (the infringement is issued; only the send is pending). Issued = purple ■ `PIN ISSUED` (S7/S8 vocabulary). Void requested = blue ◔. Voided = grey –.
Timing closed = grey. No red.

**Example data.** The overstay from S27 27c / S30 30d: `DTS512`, `com-20055` Little Bourke St,
Swanston St – Elizabeth St, S side, parking area 645, EasyPark 7514, 2P, first sighting 08:20:05,
re-sighting 10:41:07, exceeded by 21m 02s, paid to 10:45. **Representative:** "White Holden
Barina" (entered by the officer in step 1, blank when pre-filled), officer 4471, SHA-256 prefixes,
the infringement numbers `04471 261121 001 8363 93`, `04471 261121 002 8995 13` and `03920 261121 004 8127 04` (officer, date and sequence follow the scenario; the 4-digit tags are representative because a real tag comes from the handset signature; the check digits are computed and each number passes mod 97 = 1), issue time. "PIN ISSUED" stays the S7/S8 status label (Parking Infringement Notice); the number on it is the I-N.

### How to read this document

Each numbered marker maps to a row below, scoped to its screen (`31d.3` = marker 3 on screen 31d).

---

## Screen 31a — Hand-off from the overstay / 702 result

Surface: EnforcementMAPS · handset · 272×560 · No fold. Bottom sheet over the result (frame as 26e).

| # | Element | Annotation |
|---|---|---|
| 31a.1 | Offence chip | The code offered on the result (S30): 701 here. 702 from 30c/30e/30f. **Proposed / New.** |
| 31a.2 | Filled in from this sighting | **New.** What the wizard will receive: location, evidence images, offence, locked time from, payment check — and that the number is allocated on this handset when the officer starts. Start signs an allocation statement (decision record step 2), so the number exists from step 1 and is shown in the wizard header. |
| 31a.3 | Nothing is issued until Issue | **New** copy stating the rule (OQ9-6). |
| 31a.4 | Start infringement / Cancel | Start opens step 1 (31b) with the pre-fill payload (requirements §6). Cancel returns to the result with nothing changed. 38 / 34 px. Reached from "Issue infringement →" on 27c, 28d, 30c, 30d, 30e, 30f. |

## Screen 31b — Step 1: Location & vehicle

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 31b.1 | Street segment | 8d-i.1, pre-filled from the timed list (`segment.street`) instead of GPS lookup, badge `↧ From sighting`. Editable. |
| 31b.2 | Between / And | 8d-i.2, from `segment.fromStreet` / `toStreet`. Editable. |
| 31b.3 | Side · Area · EasyPark | 8d-i.3 / 8d-i.4: side from `segment.side` (S), parking area from `payment.parkingArea` (645), EasyPark / PayStay from the **captured** `meta.payment` snapshot (7514), not re-looked-up. Side chips 31 px. |
| 31b.4 | Registration + plate checked | 8d-i.5 registration = the confirmed plate (`ScanRecord.plate`). **New:** "Plate checked on the vehicle" checkbox. Required (Next disabled until ticked) when the sighting has a look-alike link (S28, OQ28-6); optional otherwise (**Proposed**; OQ31-2). Editing the registration triggers 31g.3. |
| 31b.5 | Make / Body / Colour | 8d-i.5. Blank, or the description held on a hot-list or allow-list entry for an **exact** match — the officer confirms. PlateWatch holds no make/body/colour for ordinary sightings. |
| 31b.6 | Cancel / Next | Cancel asks for confirmation and a reason, signs a **cancellation statement** and returns to the result; the number stays consumed (never returned to the pool). Next validates required fields. The wizard header shows the allocated I-N on every step. |

## Screen 31c — Step 2: Evidence & notes

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 31c.1 | Photos · 2 of 3 + Add photo | 8d-ii.1: minimum 3 photos. PlateWatch pre-attaches scan 1 and the current scan (`↧ Sighting`), so one more is needed; the empty tile opens the camera. `? 1 MORE` pill amber. |
| 31c.2 | SHA-256 kept | The hashes computed at capture (`ScanRecord.sha256`) travel with the images so integrity can be checked after hand-off. Prefixes representative. |
| 31c.3 | Can't take a third photo — override | 8d-ii.2: switch reveals a required reason field (not drawn on). Audited. |
| 31c.4 | Officer notes — template | 8d-ii.3 with a **PlateWatch template per offence**: 701 "First sighted {t1}, re-sighted {t2}, {code} allowance exceeded by {d}." plus the payment line; 702 templates in requirements §5. Editable until issue. |
| 31c.5 | Next — disabled | Disabled until 3 photos or the override with a reason. |

## Screen 31d — Step 3: Offence & time

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 31d.1 | Offence chip — 701, Change | 8d-iii.1, **preselected** from S30 (701 or 702), changeable through the department offence list (manual choice also covers other codes, e.g. 793). Changing it away from the suggested code is logged (`offenceOverridden`). |
| 31d.2 | Road rule · Penalty · Offence date · Suggested by | 8d-iii.2. Road rule from the council offence table (701 → r 205). Penalty from council data for the financial year, never hard-coded (OQ30-8). "Suggested by: Digital chalking" records the source of the preselection. |
| 31d.3 | Time from — locked | 8d-iii.3. Set from PlateWatch: **701** first sighting time; **702 no payment** first scan time; **702 paid to reached** paid-to time (S30). Not editable. |
| 31d.4 | Time to — editable | 8d-iii.4. Defaults to the current scan's shutter time (10:41:07). Must be ≥ time from and ≤ issue time. |
| 31d.5 | Issuance time — captured at issue | 8d-iii.5. |

## Screen 31e — Step 4: Review & issue

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 31e.1 | Summary | Vehicle, location, offence and rule, evidence count, payment check. Each row returns to its step when tapped (**Proposed**). |
| 31e.2 | Time summary | 8d-iv.1: locked / editable / pending times together. |
| 31e.3 | Confirm checkbox | 8d-iv.2. Wording **OWNER VALIDATION REQUIRED**. |
| 31e.4 | Issue | 8d-iv.3. Enabled when confirmed. Calls EnforcementMAPS to create the PIN; Issue is local: the handset signs the issue statement over the completed record (decision record step 4), so Issue never waits on the network. Online → 31f and the record syncs at once; offline → 31g.1 (issued, sync queued). |

## Screen 31f — Issued

Surface: EnforcementMAPS · handset · 272×560 · No fold. Print replica linked below the frame (S8 8g; deliberate style break, not redrawn here).

| # | Element | Annotation |
|---|---|---|
| 31f.1 | ■ PIN ISSUED | Persistent result (replaces S8's transient "PIN Issued" alert, 8f.1/8j.1): I-N (20 digits, grouped for reading), issue time, officer. Purple. |
| 31f.2 | Timing closed as issued | **New.** PlateWatch stores the PIN back on the scan and closes the observation with a new status `issued` (`ObservationStatus` gains `'issued'`). A later sighting of the plate on this segment starts a new timing (**Proposed**; OQ31-4). |
| 31f.3 | Print notice | Prints the notice (S8 8g replica). Reprint allowed; the PIN does not change. |
| 31f.4 | Next scan | Back to the camera. |

## Screen 31g — Issue states

Surface: EnforcementMAPS · handset · 272×560 · No fold. A state catalogue (as S8 8b): each card appears alone, at the step where it applies.

| # | Element | Annotation |
|---|---|---|
| 31g.1 | ■ PIN ISSUED + ◔ SYNC QUEUED — issued offline | **Owner decisions OQ31-1 and OQ31-8**, consistent with the decision record. The number was allocated and the issue statement signed on the handset, so **Print notice** works offline once every required field passed validation (IR-9–IR-15). Statements wait in the handset's `statement_queue` (`apps/enforcementmaps-mobile/src/infringement-numbers/store.ts`) and are sent when the connection returns; the server accepts them within the offline window. |
| 31g.2 | ? EVIDENCE — 2 of 3 photos | Step 2 / Issue: fewer than 3 photos and no override. Add photo or Override (31c.3). |
| 31g.4 | ▲ SYNC REJECTED — offline window passed | From the build: the server refuses a statement signed more than the offline window before receipt (`OFFLINE_WINDOW_EXCEEDED`; 72 hours by default, `CIVICMAPS_IN_OFFLINE_WINDOW_HOURS`). The handset keeps the rejected statement with its code (`status = 'rejected'`). The notice is already on the vehicle, so what happens next is OQ31-12. Other server refusals (sequence gap or duplicate, chain break, end-dated key) show the same card with their own reason. |
| 31g.3 | ? PLATE CHANGED | Registration edited in step 1 to a different plate (`DT5512` is a look-alike of `DTS512`, S→5). The sighting no longer supports the offence until PlateWatch re-checks the new plate against the segment (`check()` with the officer correction). Re-run check (returns to PlateWatch, then back to the wizard with the new result) or Undo change. Issue is blocked until one is done. |

## Screen 31h — Record after issue

Surface: EnforcementMAPS · handset · 272×560 · **Fold:** capture metadata and integrity check below the timing card.

| # | Element | Annotation |
|---|---|---|
| 31h.1 | PIN card | PIN, offence and rule, time from → to, issue time. Stored on the scan record (`infringement`, requirements §8). |
| 31h.2 | Evidence — locked | 8d-ii.4: evidence cannot be edited or removed after issue. PlateWatch's "Delete record" and "Edit plate" are disabled on a scan with a PIN (**New**; today `record.ts` allows both). |
| 31h.3 | Notes — locked, append only | 8d-ii.4: notes may be appended, never edited. |
| 31h.4 | Timing — closed · issued | Observation status `issued` (31f.2). |
| 31h.5 | Void infringement… | **New** (OQ31-3). Opens 31i. Shown to the issuing officer. Hidden while a void request is pending or once voided. |

## Screen 31i — Void: reissue (no approval) or void only (approval)

Surface: EnforcementMAPS · handset · 272×560 · No fold. Bottom sheet over the record.

| # | Element | Annotation |
|---|---|---|
| 31i.1 | Void infringement + I-N | **New** (OQ31-3, revised). |
| 31i.2 | Void & reissue / Void only | The owner rule as the first choice. **Void & reissue — no approval:** the officer corrects the details and reissues; the original is voided as a required part of the reissue. **Void only — supervisor approval:** no replacement follows, so a supervisor must approve. Segments 34 px. |
| 31i.3 | Reasons for the chosen path | Only the council's reasons for that path are listed. Void & reissue (drawn): incorrect offence, incorrect vehicle details. Void only: officer error, permit displayed, non-conforming signage. Which reasons sit in which path is council configuration (`voidPolicy`); the split drawn is **Proposed** from the owner's "incorrect details must link to a reissuance". |
| 31i.4 | Note | Required free text. |
| 31i.5 | Start reissue → / Request approval | Void & reissue: opens the reissue wizard (31k), which allocates a **new number** from today's sequence. The original stays in force until the reissue is issued. Void only: submits the request (31j). |

## Screen 31j — Void only: awaiting supervisor approval

Surface: EnforcementMAPS · handset · 272×560 · No fold. Different scenario: `2FF2NR`, 702 issued by officer 3920; a resident permit was found on the dashboard.

| # | Element | Annotation |
|---|---|---|
| 31j.1 | Infringement card | The infringement as issued, unchanged. |
| 31j.2 | ◔ VOID REQUESTED | Path (void only), reason, request time, officer. Blue: waiting on the supervisor. Declined → "Void declined" with the supervisor's note; the infringement stands. Approved → grey `VOIDED`. |
| 31j.3 | Still in force | The infringement stays in force until approval; the officer contacts the supervisor (owner direction). |

## Screen 31k — Reissue: new number, original linked

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 31k.1 | Reissue of … | The wizard in reissue mode. The header shows the **new** number (`…002…`, the next in the officer's sequence for the day). The banner names the original and the reason, and that the original is voided when this is issued. |
| 31k.2 | Location pre-filled | From the original infringement. |
| 31k.3 | Registration | From the original; changing it triggers the PlateWatch re-check (31g.3). |
| 31k.4 | Corrected field highlighted | The field the reason concerns, amber for correction (the offence chip for "incorrect offence"). Values representative. |
| 31k.5 | Carried over | Evidence, offence (unless that is the correction) and locked times carry over; the original's evidence and notes stay locked (8d-ii.4). Cancelling the reissue signs a cancellation for the new number (consumed) and leaves the original in force — it does not void it (**Proposed**, so a void without approval cannot happen through an abandoned reissue). |

## Screen 31m — Reissued: original voided in the same step

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 31m.1 | ■ PIN ISSUED — reissue | The new number, issued. Its issue statement carries the link to the original (`reissueOf`). |
| 31m.2 | – VOIDED — original | Voided at the same time as the reissue was issued (no gap, never two live infringements), with the reason and "replaced by". No approval was needed. Shown in CommandMAPS for information (31l). |
| 31m.3 | Print notice | Prints the reissued notice. |

## Screen 31l — CommandMAPS: approve void-only requests

Surface: CommandMAPS · laptop/desktop · 740×463 (scale 0.514 both axes) · No fold.

| # | Element | Annotation |
|---|---|---|
| 31l.1 | Voids list | **New.** Void-only requests awaiting approval (blue `APPROVAL`) and, for information, voids completed through a reissue (grey `REISSUED`, no action). |
| 31l.2 | Request detail | Officer, vehicle, path, reason, note, evidence, and the council's approver rule. "S. Patel (Team Supervisor)" representative; approver roles are council configuration. |
| 31l.3 | Decline / Approve void | Approve voids the infringement; Decline requires a note and leaves it in force. Only allowed reasons can be approved. CommandMAPS never creates or reissues a number — reissue happens only on the officer's handset. ≥ 22.6 px. |

---

## Turn 2 — Tablet

## Screen 31c-tablet — Step 2 (tablet, 380×544)

Surface: EnforcementMAPS · tablet · 380×544 (scale 0.456 both axes) · No fold.

| # | Element | Annotation |
|---|---|---|
| 31c-tablet.1 | Photos column | Pre-attached scans drawn large plus Add photo; same rules as 31c.1. |
| 31c-tablet.2 | Notes column + override | 31c.3–31c.4 beside the photos so the officer writes notes while looking at the evidence. |

## Screen 31e-tablet — Step 4 (tablet, 380×544)

Surface: EnforcementMAPS · tablet · 380×544 · No fold.

| # | Element | Annotation |
|---|---|---|
| 31e-tablet.1 | Summary beside evidence | 31e.1 with the two sighting images beside it. |
| 31e-tablet.2 | Time summary | 31e.2; confirm and Issue below, 28 px. |

Laptop/desktop: not drawn (OQ26-10).

---

## Open questions

Full list with context in the requirements document §13. Summary:

- **OQ31-1** — **RESOLVED 23/11/2026 (owner):** queue, never block (31g.1).
- **OQ31-2** — "Plate checked on the vehicle": required on every infringement, or only on a
  look-alike link?
- **OQ31-3** — **RESOLVED 23/11/2026 (owner, revised):** void with reissue needs no approval (void is part of the reissue); void with no reissue needs supervisor approval (31i–31m).
- **OQ31-4** — After issue, does a later sighting start a new timing (drawn) or is the vehicle
  exempt from a second PIN for the same period?
- **OQ31-5** — Both 701 and 702 reached (OQ30-5): one PIN with the other noted, or two PINs?
- **OQ31-6** — Development build: hide the button (proposed), or keep a local "would issue"
  record for field testing?
- **OQ31-7** — **RESOLVED:** the I-N format is the approved 20-digit `OOOOO YYMMDD SSS TTTT CC` (decision record, PR #79). S7's `PIN-2026-004821` and S8's `PIN-2026-00341` are out of date.
- **OQ31-8** — **RESOLVED 23/11/2026 (owner):** the PIN is produced on the device; printing is
  allowed once all required fields are populated; the queued infringement syncs to the system when
  the connection is restored.
- **OQ31-11** — **RESOLVED by the decision record:** uniqueness comes from officer + date + sequence,
  and only one signing key per officer can be active (`infringement_signing_keys_active_idx`), so two
  handsets never share a pool. No reserved ranges or device prefixes are needed.
- **OQ31-12** — An infringement printed and left on the vehicle offline, then rejected by the server
  (offline window passed, 31g.4): who resolves it, and is it voided, re-submitted after review, or
  accepted by an administrator? **DECISION REQUIRED.**
- **OQ31-13** — Limits from the number layout: 999 numbers per officer per day (state when reached,
  not drawn) and the 72-hour offline window — confirm both suit field use.
