# CivicMAPS Rebuild — Wireframe Annotation Document
## Sequence 28 — PlateWatch: Look-alike Plates (EnforcementMAPS digital-chalking module)

**Document ID:** WF-S28-ANN
**Status:** Draft for owner review
**Companion artefact:** `Wireframes S28 - PlateWatch Look-alike Plates.dc.html`
**Fidelity:** Low-fi (structure only). Hi-fi follows owner sign-off.
**Date:** 23/11/2026
**Source repository:** `CivicMAPS/platewatch` @ `claude/platewatch-import-lists-restore-fovwsv` (`2184809`)
**Owner direction:** 23/11/2026 — build the screens and workflow for a scanned plate that is a look-alike of, or similar to, a plate already held (work item 1, `HANDOFF - PlateWatch Wireframe Build-out - 2026-11-23.md` §5.1)
**Related:** `WF-S26` 26e (near-match sheet), `WF-S27` 27f (possible earlier sighting), 27g (hot-list interrupt), `WF-S29` (hot-list acknowledge), `WF-S31` (issue infringement), `WF-S32` (permit pop-up, queued), `WF-S33` (patrol mode, queued)

**What "look-alike" means in code.** `comparePlates(a, b)` (`src/lib/plate.ts`) returns `exact`
when the plates are equal, and `possible` when they are equal after the OCR look-alike map
`LOOSE_MAP` (mirrored in `PlateRules.java` `LOOSE`). A `possible` match never exempts a vehicle,
never starts a hot-list sighting record, and never joins a timing without the officer choosing.

**Look-alike classes — owner decision 23/11/2026 (OQ28-1 resolved).** The map is extended with
logical OCR pairs, starting with P↔R. `LOOSE_MAP` maps each character to one canonical character,
so pairs are really **classes**: every member of a class is a look-alike of every other member.

| Class (canonical first) | Status at `2184809` | Decision |
|---|---|---|
| 0 · O · Q · D | In code | Keep (O↔0 named by the owner) |
| 1 · I · L | In code | Keep |
| 8 · B | In code | Keep |
| 5 · S | In code | Keep |
| 2 · Z | In code | Keep |
| 6 · G | In code | Keep |
| 7 · T | In code | Keep |
| V · U | In code | Keep |
| **R · P** | Missing | **Add** (owner; field misread `1UP6YF` / `1UR6YF` in `tests/fixtures/plate-readings.tsv`) |
| A · 4 | Missing | Add — **proposed** "logical example", confirm against field readings |
| F · E | Missing | Add — **proposed** |
| N · M | Missing | Add — **proposed** |

Not merged: D stays in the 0 class, so `1UD6YF` (also in the fixture) is still not a look-alike
of `1UR6YF` / `1UP6YF`; joining D to P/R would make every P and R a look-alike of 0/O/Q too.
Build note: change `LOOSE_MAP` and `PlateRules.java` together and add vectors for each new class
to `plate-readings.tsv` so the TypeScript and native readers stay in step. Not yet in code.

**What the build does today (`src/ui/views/scan.ts` @ `2184809`, `check()` lines 555–573).**
Look-alikes from all three sources are collected into one list of strings and shown in the
near-match sheet (26e) before any decision is recorded. The sheet offers "Edit plate" or "Not a
match — check as read". Choosing "Not a match" re-runs `check()` with `dismissed` set, which:

- rewrites `timed_possible` to `timed_new` (line 570), so the "Possible earlier sighting" panel
  (`decisionPanel` case `timed_possible`, line 1120) and `resolvePossible()` (line 733) can never
  run (OQ27-3);
- drops every `possible` hot-list hit (line 569), so a hot-list look-alike disappears silently;
- empties `allow_none.possible` (line 572).

**What this sequence proposes.** Route each candidate by where it came from:

| Candidate source | Today | Drawn here |
|---|---|---|
| A plate **being timed on this segment** (`timed_possible`) | Near-match sheet → "Not a match" starts a new timing | 28a hint → **straight to "Possible earlier sighting"** (28b, 28c). "Same vehicle" joins that timing as a re-sighting; "Different vehicle — record new" starts a new timing. One row per candidate |
| A plate on a **hot list** (`HotHit.strength === 'possible'`) | Near-match sheet; "Not a match" drops it | Hot-list interrupt in **verify** form (28e). Officer must choose; never dropped |
| A plate on a **permit (allow) list** | Near-match sheet | "Similar permit plate — check the vehicle's displayed permit" (28f). Never exempts |

Where a read has look-alikes from more than one source, the order is **hot list → permit → timed**
(officer safety first; a confirmed permit plate changes the plate before any timing is touched).

**Status mapping.** VERIFY = amber `?` (interaction required, assessment §3). Overstay = amber ▲,
first sighting = blue ◔, as S27. The look-alike link itself is not a status: it is drawn as a
neutral dashed chip `⇄ LOOK-ALIKE LINK` so it never competes with the outcome pill. No red.

**Example data.** Segment `com-20055` Little Bourke St, Swanston St – Elizabeth St, S side,
bays 58–72, 2P Sat–Sun 07:00–22:00 (metered), EasyPark 7514, Chinatown. Saturday 21/11/2026.
Plates from `tests/fixtures/plate-readings.tsv`: `1UR6YF` / `1UP6YF` (a real field misread pair,
linked by the new R · P class), `DA8899`, `2FE70T`, `ZAF402`. **Representative** (not in the fixture): the reads
`DA8B99`, `DABB99`, `2AF402`, `2FE707`; all times after 09:12:40, GPS accuracies, the OCR
confidence in 28a, the permit holder's vehicle "Grey Mazda 3", and every hot-list and permit
entry (the example releases carry no hot or allow lists).

### How to read this document

Each numbered marker maps to a row below, scoped to its screen (`28b.3` = marker 3 on screen 28b).
Rows cite the source (file + function) or say **Proposed / New**.

---

## Screen 28a — Confirm plate: look-alike detected before Check

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 28a.1 | Number plate (editable) | `confirmPanel()` plate field (`scan.ts`, `plate-input`). Unchanged from 26d: always editable, uppercase A–Z/0–9, JetBrains Mono. OCR line is the source string (`OCR confidence n% · n ms · raw "…"`). Confidence value representative. |
| 28a.2 | ? VERIFY — "Look-alike of a plate held" | **Proposed / New.** The entry point. While the officer is on the confirm screen, the plate field is compared (`comparePlates`) against the plates already loaded for this check: running timings on this segment, every hot list, and allow lists linked to the segment (the same sources `check()` reads at line 559). When any is `possible`, this amber strip names the nearest candidate and its source ("timed on this segment · since 09:12"). It updates as the officer edits the plate, and disappears when the plate no longer has a look-alike. It does not block: Check stays enabled. For a hot-list candidate the strip reads "Look-alike of a hot-list plate — Check will ask you to verify" and does **not** show the hot-list plate or risk (no personal data before the interrupt). Strip replaces the near-match sheet (26e) for these three sources; 26e stays for anything else. |
| 28a.3 | Capture time + accuracy | `metaSummary()` shutter time and GPS accuracy, `DD/MM/YYYY HH:MM:SS AEDT` (D10). The decision still uses this shutter time, not the moment Check is pressed (`check()` line 556). |
| 28a.4 | Retake / Check | Source buttons (`Retake`, `check`). **Proposed routing on Check:** timed candidate only → 28b (one) or 28c (several) — no sheet in between, no "Not a match" path that rewrites `timed_possible` to `timed_new`. Hot-list candidate → 28e first. Permit candidate → 28f first. Each 38 px (≥ 30.7 px). |

## Screen 28b — Possible earlier sighting: one timed candidate

Surface: EnforcementMAPS · handset · 272×560 · No fold. Refresh of 27f: side-by-side evidence replaces the single thumbnail.

| # | Element | Annotation |
|---|---|---|
| 28b.1 | ? VERIFY — "Possible earlier sighting" | `decisionPanel` case `timed_possible` (`scan.ts` line 1120): `decideTimed()` found one or more running observations on this segment whose plate is `possible` against the read (`engine.ts` line 273). Title and body are source strings with "a tracked plate" changed to "a plate being timed here" (clearer for the officer; copy **OWNER VALIDATION REQUIRED**). Nothing is recorded yet: `applyTimed()` case `timed_possible` only loads each candidate's first scan into `possibleFirsts` (line 647). |
| 28b.2 | This scan / Scan 1 of timing | Side-by-side crops: the current capture (plate as read, shutter time, accuracy) and the candidate observation's first scan (`possibleFirsts.get(o.id)`, `formatClock(o.startedAt)`). Source shows a 64 px thumbnail of scan 1 only. **Proposed:** equal-size crops so plate characters can be compared directly. Times and accuracies representative. |
| 28b.3 | Same vehicle — link to this timing | `resolvePossible(obs)` (line 733): `resighting(obs, at)` then `recordResighting()`, so the scan joins the timing and the result becomes 27b (within allowance) or 28d (overstay). The scan keeps the plate **as read** (`1UP6YF`). **Proposed / New:** the scan also stores the link (`lookalike`, see Data below) and the observation records the linked scan, so the link shows on both records (28h). Label lengthened from "Same vehicle" so the consequence is on the button. |
| 28b.4 | Different vehicle — record new | `resolvePossible(null)`: `recordNew()` starts a new timing from this scan → 27a. **Proposed:** the choice is logged on the new scan (`lookalike.choice = 'different'`, with the candidate plate and time) so a later reviewer can see the officer compared them. |
| 28b.5 | Edit plate | **Proposed.** Returns to the confirm screen (28a) with the plate field focused, for the case where the read is simply wrong. Text link, 31 px line height. |
| 28b.6 | Next scan — disabled until a choice | **Proposed.** Source leaves Next scan enabled while `timed_possible` is undecided; pressing it calls `resetToLive()` and the capture is lost with no record. Disabled (dimmed) until 28b.3 or 28b.4. If the app closes mid-decision the capture is lost today — OQ28-5. |

## Screen 28c — Possible earlier sighting: several timed candidates

Surface: EnforcementMAPS · handset · 272×560 · **Fold:** none with two candidates. A third candidate pushes "Different vehicle — record new" below the sticky Next scan bar; the panel scrolls.

| # | Element | Annotation |
|---|---|---|
| 28c.1 | ? VERIFY · 2 CANDIDATES + this scan | Same decision as 28b.1 with `d.candidates.length > 1`. Pill states the count. This scan's crop and plate sit once at the top so each candidate row is compared against it. Source lists candidates without repeating the current read. |
| 28c.2 | Candidate row — DA8899 | One row per candidate, ordered by first-seen time (oldest first, **Proposed**; source order is the order `getObservations()` returns). Scan 1 thumbnail, plate, "First seen HH:MM:SS", time since first seen (`formatDuration`), and its own "Same vehicle — link" button (`resolvePossible(o)`). `DA8899` from the fixture; read `DA8B99` and times representative. |
| 28c.3 | Candidate row — DABB99 | As 28c.2. `DABB99` representative. Both reduce to the same loose key as `DA8B99` (`0A8899`). |
| 28c.4 | Different vehicle — record new | As 28b.4: none of the candidates is this vehicle. |

## Screen 28d — Linked as same vehicle: overstay result

Surface: EnforcementMAPS · handset · 272×560 · **Fold:** the payment check (27c.4, redesigned in S30) and "Vehicle moved — restart timing" (27c.6) sit below "Issue infringement →" and scroll behind the sticky Next scan bar.

| # | Element | Annotation |
|---|---|---|
| 28d.1 | ▲ OVERSTAY panel | `comparisonPanel()` after `resolvePossible(obs)` with `overstay: true`, as 27c.1. Panel plate is the **observation's** plate (`o.plate`, `1UR6YF`); the header plate stays the read (`1UP6YF`). |
| 28d.2 | Elapsed + allowance + evidence | 09:12:40 → 11:24:31 = 2h 11m 51s, 2P allowance exceeded by 11m 51s (`formatDuration`). Evidence tiles as 27b.3; the second tile is labelled "Scan 2 · look-alike" (**Proposed**) so the pair that would travel with an infringement shows it was linked. |
| 28d.3 | ⇄ Linked look-alike note | **Proposed / New.** "1UP6YF read as 1UR6YF · Same vehicle chosen 11:24:58 · plate kept as read". Neutral dashed card, not a status. Shown on every result reached through a link (27b within allowance, 28d overstay). |
| 28d.4 | Dismiss offence alert | In code (`ca8cecb`): `comparisonPanel()` line 1042, opens the reasons sheet (`DISMISS_REASONS`, `dismissal.ts`). Drawn as it is in code; full treatment in **S32**. Works the same on a linked timing. |
| 28d.5 | Issue infringement → | **Proposed** hand-off (27c.5 → S31). On a linked sighting, step 1 of the wizard asks the officer to confirm the registration on the vehicle before continuing, because the timing's plate and the read differ (S31 31b, OQ28-6). |

## Screen 28e — Hot-list look-alike: verify form of the interrupt

Surface: EnforcementMAPS · handset · 272×560 · No fold. Sits above whatever timed decision applies, as 27g.

| # | Element | Annotation |
|---|---|---|
| 28e.1 | OFFICER SAFETY · VERIFY PLATE band | `hotAlert()` (line 991) shows `possible` hits in the same interrupt with a "Possible match — verify plate" pill (line 1005). **Proposed:** a separate verify form — `?` beacon, "Possible hot list match" — so a possible hit is never read as a confirmed one, and never removed by the near-match "Not a match" path (line 569). Amber persistent interrupt per OQ27-1; never a toast. |
| 28e.2 | This scan / Hot list | Read crop and plate beside the hot-list plate. Hot entries hold no image (`HotEntry` has no photo field), so the right tile says "no image held". `ZAF402` from the fixture; read `2AF402` representative (Z↔2). |
| 28e.3 | Risk level + vehicle description | `RISK_LEVEL_LABELS` and `[colour, make, model, bodyType]`, as 27g.2–27g.3. Risk tags and notes are not shown until the officer confirms (**Proposed**: less personal data on an unconfirmed match; **OWNER VALIDATION REQUIRED**). Entry representative. "Check the plate on the vehicle from a safe position." **Proposed** copy. |
| 28e.4 | Same vehicle — hot list sighting | **Proposed.** Treats the hit as exact: saves a `hot_sighting` record on the hot list (as `check()` line 583 does for exact hits) with the look-alike link, then shows the full 27g interrupt and the S29 acknowledge flow (29a). |
| 28e.5 | Not the hot-list vehicle | **Proposed.** Records the officer's decision (`lookalike.choice = 'not_hot'`, time, hot-list entry id) on the scan and on the hot-list entry log (29d), then continues the check as read. No notification is sent (OQ28-4). |
| 28e.6 | Next scan — disabled | **Proposed.** Disabled until 28e.4 or 28e.5, so a possible hot-list match cannot be scrolled past. |

## Screen 28f — Permit look-alike: check the displayed permit

Surface: EnforcementMAPS · handset · 272×560 · No fold. Bottom sheet over the confirm screen (frame as 26e).

| # | Element | Annotation |
|---|---|---|
| 28f.1 | ? VERIFY — "Similar permit plate" | **Proposed.** Today a permit look-alike only appears as a string in the near-match sheet (`check()` line 559, linked allow lists only). Body states the rule in the code: a similar plate never exempts (`findAllowHit`, `findPermits` match `plateKey` exactly, `engine.ts` lines 114 and 155). |
| 28f.2 | This capture / Permit held | Read beside the permit entry: plate, list name, permit number, vehicle description (`AllowEntry.vehicle`, `ca8cecb`) and valid-to date (`DD/MM/YYYY`). The description is what lets the officer compare the vehicle. `2FE70T` from the fixture; `2FE707`, list "RPA 7 residents", `#R7-0412` and "Grey Mazda 3" representative (27d used the same list and number). |
| 28f.3 | Permit plate confirmed — edit plate | **Proposed.** The officer has read the displayed permit and the vehicle's plate is the permit plate. Replaces the plate field with `2FE70T` and re-runs `check()` as an officer correction (`corrected: true`, `ocrText` kept). The re-check then follows the normal order (`docs/PERMITS-AND-EXEMPTIONS.md`): permit pop-up (S32) → "Exempt here" (27d) or "Not exempt here — continue". The look-alike itself never exempts. |
| 28f.4 | Not a match — check as read | Source label (`near-match-not-match`), now scoped to the permit candidate only. Continues with the plate as read and logs the choice. |

## Screen 28g — Patrol review: same routing from the review queue

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 28g.1 | Patrol frame | `fromPatrol` confirm (`scan.ts` line 935): the native overlay's frame with the plate box. Header shows the queue count ("3 more", source `review-remaining`) and "Dismiss" in place of "Retake" (source). Patrol mode is in **S33**. |
| 28g.2 | Possible earlier sighting in review | Same routing as 28b/28e/28f. Patrol readings come from ML Kit (`ocrEngine: 'patrol'`) and can arrive minutes after the frame; the decision still uses the frame's shutter time. **Proposed:** the 28a hint is skipped in review and Check routes directly, because the officer is clearing a queue. |
| 28g.3 | Edit plate | As 28b.5. |
| 28g.4 | Next capture — disabled | Source moves to the next queued capture after a result (27a.4). **Proposed:** disabled until the look-alike is decided, as 28b.6. Dismissing the capture (header) stays available and sends it to the Dismissed list (S33). |

## Screen 28h — Record: look-alike link in the timing timeline

Surface: EnforcementMAPS · handset · 272×560 · **Fold:** capture metadata and the integrity check (`record.ts` "Capture metadata") sit below the timeline.

| # | Element | Annotation |
|---|---|---|
| 28h.1 | Evidence image | `recordView()` evidence with the burned-in data bar. Header plate is the scan's plate as read. Full record redesign in **S34**. |
| 28h.2 | ⇄ Look-alike link card | **Proposed / New.** Read as, linked to (plate and the timing's start), the officer's choice, and when (`DD/MM/YYYY HH:MM:SS` on screen; ISO 8601 in the record). Shown on the linked scan **and** on the timing's first scan ("Linked: 1UP6YF at 11:24:31"), so the link is visible from both records. |
| 28h.3 | Timing timeline with link chip | `record.ts` Timing section (line 212): `timeline` from `getScansForObservation()`, one row per scan with time, offset from scan 1 and `outcomeChip()`. **Proposed:** each row shows its own plate, and a linked scan carries the `⇄ LOOK-ALIKE LINK` chip beside its outcome. Status line "Overstay · exceeded by 11m 51s" is `timingLine(observation)`. |

---

## Turn 2 — Tablet

## Screen 28b-tablet — Possible earlier sighting (tablet, 380×544)

Surface: EnforcementMAPS · tablet · 380×544 (scale 0.456 both axes) · No fold.

| # | Element | Annotation |
|---|---|---|
| 28b-tablet.1 | Large side-by-side crops | Same content as 28b.1–28b.2. At tablet width the two crops are 84 px tall in-frame (≈ 184 px real), which is the point of the tablet layout: plate characters compared at a readable size. Icon rail as WF-FF. |
| 28b-tablet.2 | Actions side by side | 28b.3 and 28b.4 in one row, 28 px (≥ 20.1 px). "Edit plate" below; Next scan disabled until a choice. |

## Screen 28c-tablet — Several candidates (tablet, 380×544)

Surface: EnforcementMAPS · tablet · 380×544 · No fold with up to three candidates; a fourth wraps to a second row.

| # | Element | Annotation |
|---|---|---|
| 28c-tablet.1 | This scan + one column per candidate | This scan (outlined) and each candidate in its own column with scan 1 crop, plate, first seen, time since, and "Same vehicle" (24 px). Same data as 28c.1–28c.3. |
| 28c-tablet.2 | Different vehicle — record new | As 28c.4, full width, 26 px. |

Laptop/desktop: not drawn (OQ26-10).

---

## Requirements recorded by this sequence

1. A look-alike (`possible`) candidate is never resolved without an officer choice. No
   auto-resolution, including on an identical vehicle description (**Proposed answer** to the
   owner question; OQ28-3).
2. A linked scan keeps the plate **as read** and stores the plate it was linked to.
3. The link is visible on both records: the linked scan and the timing's first scan (28h.2).
4. A look-alike link never starts or extends a permit exemption, and never counts as an exact
   hot-list match until the officer chooses "Same vehicle — hot list sighting".
5. Every choice is logged with its time: same vehicle, different vehicle, not the hot-list vehicle,
   permit plate confirmed, not a match.
6. Next scan / Next capture is disabled while a look-alike decision is open.
7. Order where several sources match: hot list → permit → timed.

## Data (proposed)

```ts
/** On ScanRecord. Absent when the read had no look-alike. */
lookalike?: {
  /** Plate as read on this scan (same as ScanRecord.plate). */
  readAs: string;
  /** The held plate it resembled. */
  candidatePlate: string;
  source: 'timed' | 'hot' | 'allow';
  /** Timed: the observation; hot: the hot-list entry; allow: the allow entry. */
  candidateId: string;
  choice: 'same' | 'different' | 'hot_confirmed' | 'not_hot' | 'permit_plate' | 'not_permit';
  /** Epoch ms; shown DD/MM/YYYY HH:MM:SS, stored ISO 8601 in the evidence metadata. */
  decidedAt: number;
};

/** On Observation: scans that joined this timing through a look-alike link. */
linkedScanIds?: string[];
```

Every candidate shown is kept on the scan (not only the chosen one) — OQ28-7.

---

## Open questions

- **OQ28-1** — **RESOLVED 23/11/2026 (owner):** extend the look-alike pairs with logical OCR
  examples (O↔0, P↔R, etc.). R · P added; A · 4, F · E, N · M proposed (class table above).
  Code change in `plate.ts` and `PlateRules.java` still to be made; until then the `1UP6YF` /
  `1UR6YF` example in 26e, 27f and S28 is not reachable in the build.
- **OQ28-2** — Should "Same vehicle" correct the stored plate to the earlier reading?
  **Proposed: no.** Keep the plate as read and store the link (requirement 2). The infringement
  takes its registration from the officer's confirmation at the vehicle (OQ28-6).
- **OQ28-3** — Is a look-alike ever auto-resolved (e.g. identical vehicle description held)?
  **Proposed: no auto-resolution.** **OWNER VALIDATION REQUIRED.**
- **OQ28-4** — "Not the hot-list vehicle" (28e.5): logged on the hot-list entry log (29d) only,
  or also notified to dispatch / the team supervisor like an acknowledged sighting (S29)?
  Proposed: logged only.
- **OQ28-5** — An open look-alike decision is held in memory only (`result`). If the app closes
  or the officer navigates away, the capture is lost. Keep a draft record until decided?
- **OQ28-6** — Issue infringement on a linked sighting: which registration goes on the PIN?
  Proposed: the officer confirms the registration at the vehicle in wizard step 1 (S31 31b); the
  wizard blocks until it is confirmed when `lookalike` is present.
- **OQ28-7** — Keep every candidate shown on the scan record (audit), or only the chosen one?
  Proposed: all, with the choice against the one acted on.
- **OQ28-8** — 28a hint for a hot-list look-alike: show nothing about the hot list until Check
  (current proposal), or show the strip with the plate? Personal-data handling ties to OQ27-2.
