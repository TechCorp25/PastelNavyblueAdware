# CivicMAPS Rebuild — Wireframe Annotation Document
## Sequence 27 — PlateWatch: Check Results and Decisions (EnforcementMAPS digital-chalking module)

**Document ID:** WF-S27-ANN
**Status:** Draft for owner review
**Companion artefact:** `Wireframes S27 - PlateWatch Check Results and Decisions.dc.html`
**Fidelity:** Low-fi (structure only). Hi-fi follows owner sign-off.
**Date:** 22/11/2026 · **Rev B:** 29/11/2026 (automatic payment lookup — 27a.2, 27b.5, 27c.4, 27c.5, 27c-tablet.2 redrawn; new 27h, timing restarts when the plate is seen elsewhere; rev A kept in `superseded/`)
**Source repository:** `CivicMAPS/platewatch` @ `ccr-6bf29962-xm7olc` (`fe2cad6`)
**Related:** `WF-S26` (capture, near match), `PlateWatch Design-System Assessment - 2026-11-22.md` §3 (status mapping), `WF-S9` OQ9-6 / OQ9-8, `WF-S8` 8d (Issue Infringement)

The result phase of `src/ui/views/scan.ts` (`resultPanel()`, `decisionPanel()`,
`comparisonPanel()`, `hotAlert()`, `statusCard()`), driven by the pure decision engine
`src/lib/engine.ts` (`evaluate()`, `resighting()`, `newObservation()`). Every check is
evaluated at the **shutter time**, not when Check was pressed. This sequence covers each
timed-list decision (`timed_new`, `timed_resighting` within allowance and overstay,
`timed_exempt`, `timed_not_in_force`, `timed_possible`) and the hot-list interrupt that can sit
above any of them. Hot-list-only and allow-list-only scan results (`hot_none`, `allow_member`,
`allow_none`) are list-management checks and move to Sequence 29.

**Status mapping.** All colour is the proposed mapping in the assessment §3 — **DECISION
REQUIRED** before hi-fi, except the hot-list row, resolved 23/11/2026. Red is not used anywhere: Code 1 is duress or man-down only.

| Outcome | Was (PlateWatch) | Drawn as |
|---|---|---|
| First sighting / timing | sky card | blue ◔ TIMING |
| Within allowance | **amber** panel | blue ◔ WITHIN ALLOWANCE |
| Overstay | **red** panel | amber ▲ OVERSTAY |
| Permit valid | emerald card | green ✓ PERMIT VALID |
| Not in force | slate card | grey – NOT IN FORCE |
| Possible earlier sighting | amber card | amber ? VERIFY |
| Hot list match | **red**, pulsing | amber persistent interrupt (OQ27-1 resolved) |

Example data continues from WF-S26 (`com-20055`, 2P Sat–Sun 07:00–22:00, EasyPark 7514).
Plates are real field readings from `tests/fixtures/plate-readings.tsv`. The SHA-256 prefix,
evidence accuracy figures, the allow-list entry in 27d and the hot-list entry in 27g are
**representative** — the example releases carry no allow or hot lists.

### How to read this document

Each numbered marker maps to a row below, scoped to its screen (`27c.4` = marker 4 on screen 27c).

---

## Screen 27a — First sighting recorded

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 27a.1 | ◔ TIMING — "First sighting recorded" | `decisionPanel` case `timed_new`: no active observation for this plate on the segment, a restriction is in force at the shutter time, and no valid permit. `recordNew()` saves the scan (`outcome: 'recorded'`) and opens an observation (the digital chalk mark) that lasts until the restriction period it started in ends. Body is the source string with the code, `formatMinutes(limit)` and expiry = capture time + limit (`formatClock`). Blue: the allowance clock is running (in progress), not an alert. |
| 27a.2 | Payment lookup result (automatic) | **Rev B — owner direction 29/11/2026.** Every scan in a paid space queries the connected payment system automatically for this plate and the payment numbers of the restriction in force (`paymentFor()`; here EasyPark 7514). The card shows the result, not an instruction: ✓ PAID *Paid session current* with paid from → to, or ▲ NO PAYMENT FOUND (702 at once, 30c), or ▲ PAYMENT API OFFLINE *Manual payment check required* (30b, non-blocking). "Lookup automatic · 10:41:08" records that the result came from the provider and when. Replaces the rev A display-only "Check payment before enforcing" card. Payment states, data and offences: S30 rev B. |
| 27a.3 | Saved · SHA-256 · view record | `resultPanel()`: first 16 hex characters of the evidence image's SHA-256 (computed at capture, `capture.ts`) and a link to the record (Sequence 29). Hash shown is representative. |
| 27a.4 | Next scan | Sticky bottom bar (`next-scan`), returns to the live camera (`resetToLive()`); 40 px. For patrol captures it moves to the next queued capture instead (Sequence 28). |

## Screen 27b — Re-sighting: within allowance

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 27b.1 | ◔ WITHIN ALLOWANCE panel | `comparisonPanel()` for `timed_resighting` with `overstay: false`: the plate has an active observation on this segment and elapsed < limit + grace. Source paints this amber ("Re-sighting — within allowance"); amber is interaction-required only, so it moves to Pending blue with a clock icon (assessment D4). |
| 27b.2 | Plate + elapsed since scan 1 | Elapsed is capture time − `observation.startedAt` (`formatDuration`). 09:12:40 → 10:41:07 = 1h 28m 27s. |
| 27b.3 | Scan 1 / Scan n evidence tiles | `evidenceTile()`: first-scan and current-scan images with capture time and GPS accuracy (or "no GPS"). Each tile links to its record. Label uses the observation's running `scanCount` ("Scan 2"). |
| 27b.4 | Vehicle moved — restart timing | `resetObservation()`: confirm dialog "Vehicle moved?" ("Close the current timing for {plate} and start a new allowance from this scan (HH:MM:SS)." · Restart timing), closes the observation as `reset` and opens a new one from this scan. If no restriction is in force at that moment, timing closes and a warning toast says no new allowance started. Source strings; dialog follows the set's confirm pattern (not drawn). |
| 27b.5 | Payment lookup result (automatic) | As 27a.2, looked up again at this scan. Paid to 11:10 is after the scan time, so no payment offence; the allowance line above reads "2P allowance 2h · 31m 33s remaining". |

## Screen 27c — Overstay

Surface: EnforcementMAPS · handset · 272×560 · **Fold:** the "Vehicle moved — restart timing" action (27c.6) sits behind the sticky Next scan bar at this content; it is reached by scrolling.

| # | Element | Annotation |
|---|---|---|
| 27c.1 | ▲ OVERSTAY panel | `timed_resighting` with `overstay: true` (elapsed ≥ limit + grace). The observation records `overstayFlaggedAt` the first time. Source: red border, red heading, red elapsed (assessment D3). Drawn amber: an overstay is the point where the officer must act, which is exactly the design system's amber meaning. Feedback tone stays `warn`. |
| 27c.2 | Elapsed + "exceeded by" | `formatDuration(-remainingMs)` after the allowance line: 08:20:05 → 10:41:07 = 2h 21m 02s, exceeded by 21m 02s on a 2h allowance with no grace. |
| 27c.3 | Scan 1 / Scan 2 evidence | As 27b.3. These two tiles are the pair that would travel with any infringement. |
| 27c.4 | ▲ PAID SESSION EXPIRED — from / to (automatic) | **Rev B.** The second-scan lookup found a session that has ended; the card shows **paid from and paid to** (08:18 → 10:18) as the owner directed. If no session existed it reads ▲ NO PAYMENT FOUND. Here the allowance is exceeded, so the offence is **701 whatever the payment state** (time first, 25/11/2026); the payment result is evidence and context only. Replaces the rev A manual checkbox. |
| 27c.5 | Issue infringement → (officer-confirmed hand-off) | Hands the overstay to the issue wizard (S31) with 701 preselected and the payment lookup attached as evidence. Never auto-issued from an OCR read (OQ9-6). Enabled by the result itself (OQ27-6 answered by S30): no checkbox is needed. |
| 27c.6 | Vehicle moved — restart timing | As 27b.4. Placed below the hand-off so the enforcement path reads first; the officer uses it when valve-stem or position shows the vehicle left and returned. |

## Screen 27d — Permit valid

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 27d.1 | ✓ PERMIT VALID card | `timed_exempt`: exact plate match on an allow list linked to this segment (`allowListIds`), valid at the shutter time (`validFrom`/`validTo`). A sighting is saved as evidence (`outcome: 'permit_valid'`), **no observation starts**, so the vehicle can never become an overstay while the permit is valid. A possible (look-alike) match never exempts a vehicle — it goes through 26e. "Sighting recorded; no time limit applies." is the source string. |
| 27d.2 | Permit detail rows | Source packs these into one sentence ("On {list} ({label}) · permit #{no} · valid {from} → {to}"); split into labelled rows here. Validity is stored as entered (`YYYY-MM-DD` in the CSV template) and shown `DD/MM/YYYY` (OQ26-9). List name, label, permit number and dates are **representative**. Source of permit data in EnforcementMAPS: OQ27-5. |
| 27d.3 | Saved line | As 27a.3. |

## Screen 27e — Restriction not in force

Surface: EnforcementMAPS · handset · 272×560 · No fold. Scenario: same segment, capture at 22:14 on Saturday, after the 2P period ends at 22:00.

| # | Element | Annotation |
|---|---|---|
| 27e.1 | – NOT IN FORCE card | `timed_not_in_force`: no restriction applies at the shutter time. Body is the source string with `next.restriction.code` and `formatDateTime(next.start)` — here Sunday's 2P from 07:00 — or "No upcoming restriction found." **No record is created**, so there is no saved line and no evidence kept. Grey: nothing to enforce. **Variant not drawn:** a placeholder segment with no restrictions at all shows "Restrictions not entered yet — … Add them under Edit list, then re-scan. No record created." in amber — the "Edit list" advice is wrong for system lists, which officers cannot edit (OQ26-5); copy changes to a report action (OQ26-14); the redesign makes it unreachable by disabling scan on such segments (WF-S26 26a.8, OQ26-14). |
| 27e.2 | Captured time | Added so the officer can see why nothing is in force (the decision uses the shutter time). Not in the source result panel. |

## Screen 27f — Possible earlier sighting

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 27f.1 | ? VERIFY — "Possible earlier sighting" | `decisionPanel` case `timed_possible`: the plate is a look-alike (`comparePlates() === 'possible'`) of one or more plates already being timed on this segment. Title and body are source strings. **Source flow defect:** `check()` adds `timed_possible` candidates to the near-match list and returns to the confirm screen first (26e); choosing that sheet's dismiss action then rewrites `timed_possible` to `timed_new`. So this panel and `resolvePossible()` cannot be reached in the current build — OQ27-3. Drawn as the proposed destination when 26e's candidate is a *tracked plate on this segment*. |
| 27f.2 | Candidate row — Same vehicle | Per candidate: first-scan thumbnail, plate, "First seen HH:MM". "Same vehicle" calls `resolvePossible(obs)`: the scan joins that observation as a re-sighting (`resighting()`), giving 27b or 27c, while the confirmed plate text stays as read. |
| 27f.3 | Different vehicle — record new | `resolvePossible(null)`: starts a new observation from this scan (27a). |

## Screen 27g — Hot list match: officer-safety interrupt

Surface: EnforcementMAPS · handset · 272×560 · No fold. Shown above whatever timed decision applies (here a first sighting would sit below, not drawn).

| # | Element | Annotation |
|---|---|---|
| 27g.1 | OFFICER SAFETY header band | `hotAlert()`. Hot lists are **always** checked on every scan, whichever list is being scanned (`evaluate()` → `hotHits`). Source: red border, red background, pulsing (`animate-pulse-alert`), alarm feedback. **Resolved (OQ27-1):** a hot-list sighting is a warning that calls for a dynamic risk assessment, not a Code 1 (Code 1 = duress or man-down). Amber, as drawn: persistent interrupt with a dark amber band, icon and text. Persistent: never a toast, stays until acknowledged. |
| 27g.2 | Plate + risk level | Plate (`plateBadge` lg) and `RISK_LEVEL_LABELS` (Caution / High risk / Extreme risk). Source colours the three levels amber / orange / red; drawn as one amber pill with the level in text — the level is carried by the word, not the hue (follows OQ27-1: amber). A look-alike hit adds "Possible match — verify plate" (not drawn). |
| 27g.3 | Vehicle description + risk tags | `[colour, make, model, bodyType]` joined, or "No vehicle description"; risk tags from `RISK_TAG_LABELS` (Aggressive, Previous assault, Spitting, Verbal abuse, Threats / intimidation, Weapon sighted, Flees / evades, Other). Entry shown is **representative**. |
| 27g.4 | Notes + list name | Free-text notes and "List: {name}". Notes and list name **representative**. Hot lists carry personal and safety data: the integration assessment keeps them out of the first eMAPS slice unless the owner approves, with privacy, retention and role controls (OQ27-2). |
| 27g.5 | Acknowledge (proposed) | **Proposed.** Source has no acknowledgement: the alert sits at the top of the result and Next scan is available immediately. An explicit Acknowledge (logged with time and officer) gates Next scan so a match cannot be scrolled past. Whether acknowledging should also notify a team leader or CommandMAPS is OQ27-2. |
| 27g.6 | Sighting recorded | Exact hot-list matches are saved as `hot_sighting` records on the hot list even while another list is being scanned. When the scanned list *is* the hot list, `decisionPanel` case `hot_match` shows "Sighting recorded — Evidence image with location and time saved to this hot list." (source string). Record pill for `hot_sighting` in lists and history: amber ▲ `HOT LIST SIGHTING` (OQ27-1 resolved); the blue RECORDED pill here only confirms the save. |

---

## Screen 27h — Same plate scanned in another location: timing restarts

**Status:** Rev B — owner direction 29/11/2026. **Not in code.**
Surface: EnforcementMAPS · handset · 272×560 · No fold. **Representative:** 2P on `com-20567` (the release holds it as a placeholder without restrictions), end time.

**Rule (owner):** an end-to-end chalking workflow needs **two scans of the same plate in the same road segment and the same parking area ID / number**. If the plate is scanned again in a different location, the first scan is **automatically disregarded** and the workflow starts again from this scan. **Every scan still goes to the plate's scan record / history.**

| # | Element | Annotation |
|---|---|---|
| 27h.1 | ◔ TIMING — first sighting here | The scan opens a new observation for this segment, side and parking area; the allowance starts now. It is a first sighting even though the plate was scanned 15 minutes earlier elsewhere. |
| 27h.2 | – EARLIER TIMING CLOSED — seen in another location | The open observation for the plate on Little Bourke St (parking area 645, EasyPark 7514) is closed automatically, status `reset`, reason `seen_elsewhere`, closed at this scan's shutter time. It can no longer produce an overstay or a 702, so a return to Little Bourke St starts a new timing too. Grey: a recorded fact, not an alert. **Code today:** observations are matched per list only (`engine.ts` filters `o.listId === list.id`); an open observation on another list stays open, and the parking area number is not part of the match → build change. |
| 27h.3 | Plate history link | Opens the plate's scan history (S35 35f): both scans, in both locations, with the closed timing. Nothing is deleted. |

## Turn 2 — Tablet

## Screen 27c-tablet — Overstay (tablet, 380×544)

Surface: EnforcementMAPS · tablet · 380×544 (scale 0.456 both axes) · No fold.

| # | Element | Annotation |
|---|---|---|
| 27c-tablet.1 | Overstay panel with elapsed top-right | Same content as 27c.1–27c.3; elapsed moves into the header row and the evidence pair gets more width, which matters when comparing tyre and kerb position. Icon rail as WF-FF. |
| 27c-tablet.2 | Payment result beside actions | The automatic lookup result (27c.4) and the two actions (27c.5, 27c.6) side by side. Buttons 26 px / 24 px (≥ 20.1 px). |

Laptop/desktop: not drawn. Depends on which capture path EnforcementMAPS Web uses (OQ26-10); if PlateWatch's web path is chosen, results reuse the WF-S9 9i Capture Review modal frame.

---

## Open questions

- **OQ27-1** — **RESOLVED 23/11/2026 (owner):** Code 1 is duress or man-down only. A hot-list sighting is a warning and a dynamic-risk-assessment action, so **amber** (persistent interrupt) is correct. Risk levels (Caution / High / Extreme) all amber, distinguished by text. Supersedes the related part of OQ9-8 for PlateWatch.
- **OQ27-2** — Hot lists inside EnforcementMAPS: whether they migrate at all, who maintains them, retention, role scoping, and whether an acknowledged match notifies a team leader or CommandMAPS (27g.4, 27g.5).
- **OQ27-3** — Unreachable `timed_possible` result (27f.1). In `check()`, tracked-plate look-alikes go to the near-match sheet first and its dismiss action converts the decision to `timed_new`; `resolvePossible()` never runs. Recommend: near matches whose candidate is a tracked plate on this segment go to 27f ("Same vehicle / Different vehicle") instead of 26e, so the officer can link the sighting without retyping the plate.
- **OQ27-4** — **RESOLVED 29/11/2026 (owner):** payment is looked up automatically in the connected payment system on every scan; no payment and an expired session (with paid from / to) are shown on the scan card; when the lookup cannot run the card reads PAYMENT API OFFLINE · MANUAL PAYMENT CHECK REQUIRED and the officer can continue. Provider credentials stay server-side. Detail in S30 rev B.
- **OQ27-5** — Permit source. Host permits have no vehicle/plate or zone fields; PlateWatch allow lists are the only plate-level permit data today (27d). Decide the vehicle-permit model and source of truth before the permit check moves to host data.
- **OQ27-6** — Issue infringement enable rule (27c.5): always available on overstay, or only after the payment check is confirmed? And which fields the hand-off pre-fills in WF-S8 8d (plate, location, both evidence images, restriction code, observation ID).

---

## Reconciliation with `2184809`

Added 23/11/2026. The field-testing branch `claude/platewatch-import-lists-restore-fovwsv` @
`2184809` moved on from `fe2cad6`. The screens are **not redrawn**; differences and where they are
covered:

| Screen | Code at `2184809` | Covered by |
|---|---|---|
| Before 27a–27c | A **permit pop-up** (`timed_permit`, `permitSheet()`) can appear before any timed result when the plate holds a permit on any allow list: statuses `ACTIVE_IN_AREA`, `ACTIVE_NOT_IN_AREA`, `ACTIVE_SCOPE_UNKNOWN`, `NOT_ACTIVE_EXPIRED`, `NOT_YET_ACTIVE`; "Exempt here" / "Not exempt here — continue" | S32 |
| Before 27a–27c | A **check-vehicle pop-up** (`timed_flag_check`, `flagSheet()`) for plates tagged after a disability / emergency dismissal: Confirmed / Dismiss | S32 |
| 27a, 27b | With a displayed disability permit the allowance is **2 ×** the signed time (`withDisabilityConcession()`; "2 × 2h, disability permit" on the comparison panel) | S32 |
| 27c | Overstay panel now has **Dismiss offence alert** (`comparisonPanel()` line 1042) with reasons: disability permit displayed, emergency services vehicle, permit displayed; statutory (red-sign) restrictions offer the emergency reason only | S32 (drawn as in code in 28d, 30d) |
| 27c payment check (marker 4) | Payment check still display-only; no payment field on `ScanRecord` | **S30** |
| 27c hand-off (marker 5) | Still no infringement concept in the repo | **S31** |
| 27d | `timed_exempt` is now reached through the permit pop-up ("Exempt here"), and records the permit on the scan (`exemption`) | S32 |
| New | `timed_dismissed`: a later scan in the same restriction period after an emergency / permit dismissal is recorded as exempt ("Alert dismissed earlier today") | S32 |
| 27f | Still unreachable (`check()` lines 561, 570) | **S28** (28b, 28c) |
| 27f example | `1UP6YF` / `1UR6YF` is not a look-alike at `2184809` (no R↔P in `LOOSE_MAP`); owner decision 23/11/2026 adds R · P (code change pending) | **OQ28-1** (resolved) |
| 27g | `hotAlert()` restyled amber (OQ27-1); still no acknowledgement; `possible` hits shown in the same interrupt | **S29** (acknowledge), **S28** 28e (verify form) |
| All | Low-light theme option and `DIAG` indicator (see WF-S26 reconciliation) | S34 |
