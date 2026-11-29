# CivicMAPS Rebuild — Wireframe Annotation Document
## Sequence 34 — PlateWatch: Evidence Record, Lists and Settings

**Document ID:** WF-S34-ANN
**Status:** Draft for owner review
**Companion artefact:** `Wireframes S34 - PlateWatch Evidence Record, Lists and Settings.dc.html`
**Fidelity:** Low-fi (structure only). Hi-fi follows owner sign-off.
**Date:** 29/11/2026
**Source repository:** `CivicMAPS/platewatch` @ `main` (`02be1ef`, 26/11/2026)
**Scope (handoff WF-PW-HANDOFF-03 §6, formerly S29):** record detail, edit plate + recheck, officer
lists (today only), import (development build only), Settings (incl. officer number, OQ29-4), Text
reader. The record's payment block (30h) and infringement block (31h) are drawn in their own
sequences and are below the fold of 34a.

**Discovery input (Vert ALPR screenshots, 29/11/2026).** Used to check coverage, not copied:

| Vert screen | PlateWatch equivalent | Drawn |
|---|---|---|
| Plate Scan (map, plate + vehicle images, Last chalked / Last seen, scan result, scan history) | Scan record: evidence, timing timeline, outcome | 34a; map tile proposed (34a.2) |
| ⋮ menu: Violation History, Edit Plate, Copy Plate, Delete Scan | Edit plate inline (34b), Delete at the end (34c); violation history = infringement block (31h); no copy | 34a.4 |
| Edit Plate dialog | Corrected plate + Save and recheck, with plate history | 34b |
| Settings: account, printers (Bluetooth), disable alerts for continuous scans, appearance, permissions, clear cache, admin dashboard, privacy, terms | Settings sections; printing belongs to EnforcementMAPS (S8 8g print replica); no alert suppression for Multi (every capture is reviewed, S33) | 34f, 34g |
| Android app permissions (camera, location, nearby devices allowed; phone not allowed; notifications blocked; *Manage app if unused* on) | Device & permissions shows camera and location only | 34f.2 proposed |
| Clear cache (deletes unsynced captures) | Retention and per-record delete only | 34g.4 |

**The *Disable alerts for continuous scans* toggle is not proposed:** a hot-list hit is always a
blocking interrupt (owner direction 25/11/2026), and Multi captures are checked one by one at review.

**Example data.** Fixture plates `DTS512`, `EDA8899` → `DA8899`; release `com-cbd-example.release.json`
(`com-20055`, `com-20567`). **Representative:** times, coordinates, accuracies, storage figures, event
counts, officer number 4471, retention 180 days, the Cardigan St segment in 34d, sign text in 34h.

### How to read this document

Each numbered marker on the graphic maps to one row below, scoped to its screen (`34f.2` = marker 2
on screen 34f). The graphic carries markers only.

---

## Turn 1 — Handset

## Screen 34a — Scan record: evidence and timing

**Status:** EXISTING, plus one proposed element (34a.2). Source: `src/ui/views/record.ts` (`#/record/:id`), `outcomeChip()`, timing timeline, `endTiming()`.

Surface: EnforcementMAPS · handset · 272×560 · **Fold:** below *Stop timing*; payment block (30h), infringement (31h), capture metadata (34c) and Share / Delete follow.

| # | Element | Annotation |
|---|---|---|
| 34a.1 | Header | Reached from a result's *view record* link, a list's recent records, a timing row (26b) or plate search (S35). Subtitle = the list name. |
| 34a.2 | Evidence image + location map | Evidence image with the burned-in data bar (time, location, payment numbers). The **map tile is proposed** (Vert discovery: Vert's plate-scan screen opens with a map and Directions). PlateWatch today shows `Lat, lng` as a link to an external map (34c). Map source is OQ26-11 → OQ34-1. |
| 34a.3 | Plate + outcome chips | `outcomeChip(outcome, scan)`; a dismissed alert adds a grey *Dismissed · {reason}* pill (S32), a look-alike link a dashed chip (28h), an issued infringement a purple chip (31h). |
| 34a.4 | Edit plate | Opens the correction form (34b). Hidden once an infringement is issued (31h, IR-23). Vert discovery: Vert offers *Edit Plate*, *Copy Plate*, *Delete Scan* and *Violation History* from a ⋮ menu; PlateWatch keeps edit inline and delete at the bottom (34c). |
| 34a.5 | Timing timeline + Stop timing | Every scan on the observation, oldest first; the current record highlighted. Each row links to its record. *Stop timing (vehicle left)* only while the observation is active → confirm 'Stop timing this vehicle? Use when the vehicle has left or moved. Scan records are kept.' Vert discovery: Vert shows *Last chalked* / *Last seen* and a *Scan history* list; the PlateWatch timeline carries both. |

## Screen 34b — Scan record: edit plate and recheck

**Status:** EXISTING. Source: `record.ts` draft form, `saveDraft()`, `src/lib/corrections.ts`; README *Correcting a saved record*.

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 34b.1 | Corrected plate form | Re-runs the check for the corrected plate **at the original shutter time**, moves the record to the right observation (or none) and repairs both observations' scan 1 / overstay outcomes. The evidence image and its SHA-256 are never altered. A look-alike of a plate held opens the near-match sheet first. |
| 34b.2 | Recheck result | `banner('pending', 'Rechecked after plate correction', amendmentResult …)` — the outcome of the recheck as stored (`amendmentResult`). Shown after save. |
| 34b.3 | Plate history | `revisions[]`: every previous plate, the outcome it had and when it was amended. Fixture: `EDA8899` corrected to `DA8899` (plate frame read as a leading E). |

## Screen 34c — Scan record: capture metadata and integrity

**Status:** EXISTING. Source: `record.ts` *Capture metadata*, `verify()`, `share()`, `remove()`.

Surface: EnforcementMAPS · handset · 272×560 · Scrolled to the end of the record; no further content.

| # | Element | Annotation |
|---|---|---|
| 34c.1 | Metadata | Clock read at the shutter (device time, ISO 8601 with offset, UTC, IANA zone) and the GNSS fix closest to the shutter (≤ 15 s, never later). Lat, lng opens an external map. Rows without data (altitude, heading, speed) are omitted. Embedded as EXIF too. **Representative** values; date format DD/MM/YYYY on screen, ISO 8601 only in evidence metadata. |
| 34c.2 | Verify | Re-hashes the stored image and reads the EXIF back. |
| 34c.3 | Integrity result | Green ✓ on a match. Mismatch: amber ▲ 'Hash mismatch — image differs from capture. Do not rely on this image as evidence.' |
| 34c.4 | Share / Delete | Share the evidence file (ISO-8601-UTC-prefixed name). Delete → 'Delete scan record?' (danger confirm); deleting the first sighting of an active timing also closes the timing. Delete is disabled when the record is locked by an issued infringement. |

## Screen 34d — New timed list for today (officer list)

**Status:** EXISTING. Source: `src/ui/views/listForm.ts` (timed), `src/lib/listPolicy.ts`, `docs/LIST-RULES.md` (owner OQ26-5, 23/11/2026).

Surface: EnforcementMAPS · handset · 272×560 · **Fold:** below the first restriction; *Add restriction*, *Linked allow lists* and *Save* follow.

| # | Element | Annotation |
|---|---|---|
| 34d.1 | Officer-list notice | EnforcementMAPS build: officers create **timed lists only**, for segments **not linked to paid parking**, valid for the day they are made (expiry local midnight, `serviceDay`). Paid-parking fields are hidden. **Proposed copy** — the code enforces the rule, the notice wording is drawn here (Settings → List rules carries similar text). |
| 34d.2 | Street segment | Street, between streets and side are the segment identity (owner rule). **Representative** segment (Carlton, from the Vert discovery area). |
| 34d.3 | Restriction | Sign code → automatic allowance (Victorian signage: nP = n hours; 1/2P = 30 min, 1/4P = 15 min), days, hours (incl. overnight / all times), grace. At least one restriction is required. |

## Screen 34e — Import lists (development build)

**Status:** EXISTING (development build only). Source: `src/ui/views/importView.ts`, `src/lib/importer.ts` `planImport()`.

Surface: EnforcementMAPS · handset · 272×560 · **Fold:** inside "What will happen"; the list of rows left out and *Import* follow.

| # | Element | Annotation |
|---|---|---|
| 34e.1 | System-list banner | Imported lists carry the neutral `SYSTEM` tag (provenance). In an EnforcementMAPS build this screen is replaced by 'Lists are imported in CommandMAPS' and no file can be chosen on the device. |
| 34e.2 | Files + detected kind | Each file's kind is detected and shown (release, kerbside segment, road segment, area dataset, timed segments / bays / allow / hot list CSV, residential parking permits JSON, …). Releases are schema-validated first; unreadable files raise a persistent banner (D6). |
| 34e.3 | Plan preview | `planImport()` result before anything is saved: created, updated (re-imports match extent IDs, then street + side, and update in place), placeholders (segments not yet surveyed, 26a.8) and rows left out with their reason. Real data: `com-20055` and `com-20567` in the example release. |

## Screen 34f — Settings: device, display, scanning

**Status:** EXISTING, with one proposed section (34f.2). Source: `src/ui/views/settings.ts`.

Surface: EnforcementMAPS · handset · 272×560 · **Fold:** after *Scanning*; 34g continues the same screen.

| # | Element | Annotation |
|---|---|---|
| 34f.1 | Device & permissions | Camera and Location permission states as the browser / WebView reports them (Granted, Denied, Not yet asked), device time and zone, secure context, storage usage and persistence; *Test GPS* and *Load OCR*. **Representative** values. |
| 34f.2 | Android permissions (proposed) | **Proposed — not in code.** From the Vert discovery screenshots of the test handset (29/11/2026): notifications were blocked for the app and Android's *Manage app if unused* was on, which can remove camera and location access from an idle enforcement device. PlateWatch cannot see either today. Proposed: show both on the APK and link to the Android app-info page. Amber because the officer should act. → OQ34-2. |
| 34f.3 | Display | Light (default) or Low light (`data-theme=dark`, the design system's dark overrides). The camera is always dark. |
| 34f.4 | Scanning | Require GPS fix, accuracy warning threshold (metres; drawn below the fold), vibration and sound alerts. Toggles 18 px drawn inside 31 px rows (the whole row is the target). |

## Screen 34g — Settings: officer, list rules, retention, backup

**Status:** EXISTING. Source: `settings.ts` sections *Field diagnostics*, *Officer*, *List rules*, *Data retention*, *Backup*.

Surface: EnforcementMAPS · handset · 272×560 · Scrolled; *Backend* (development build) sits between *Officer* and *List rules* and is not drawn (see `docs/BACKEND.md`).

| # | Element | Annotation |
|---|---|---|
| 34g.1 | Field diagnostics | On by default during development. Export as JSON or clear. Diagnostics include plates, OCR text and locations and stay on the device unless exported. |
| 34g.2 | Officer number | Development build only: required to acknowledge hot-list alerts and to allocate infringement numbers (OQ29-4). Inside EnforcementMAPS it comes from the sign-in and this section is not shown. **Representative** number. |
| 34g.3 | List rules | Explains the list rules of the running build (`docs/LIST-RULES.md`); *Tagged vehicles* (S32 32h) only in the development build. |
| 34g.4 | Data retention | Evidence images and metadata older than this are permanently deleted (dismissed captures included). Vert discovery: Vert's *Clear cache* deletes unsynced captures; PlateWatch has no equivalent and deletes only by retention or per record. **Representative** value; the real figure is a privacy decision (CMP-001). |
| 34g.5 | Backup | Export lists, or lists + scan records, as JSON; *Include dismissed captures* off by default. Import merges or replaces ('Replace all data?' confirm). |

## Screen 34h — Text reader

**Status:** EXISTING. Source: `src/ui/views/textReader.ts` (on-device Tesseract).

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 34h.1 | Photo | Camera capture (or file) of any text: signs, paper permits, tickets. Read on the device; no network. |
| 34h.2 | Editable text | Result is plain editable text. Empty result: 'No text found. Try a closer, sharper photo.' **Representative** sign text. |
| 34h.3 | Copy text | Copies to the clipboard ('Copied to clipboard.'); on failure asks the officer to select and copy manually. Scope of this screen in EnforcementMAPS: OQ26-12. |

Laptop/desktop: OQ26-10.

## Turn 2 — Tablet

## Screen 34a-tablet — Scan record (tablet, 380×544)

**Status:** EXISTING content, tablet layout proposed (two columns).

Surface: EnforcementMAPS · tablet · 380×544 (scale 0.456 both axes) · **Fold:** below the timing column; metadata continues.

| # | Element | Annotation |
|---|---|---|
| 34a-tablet.1 | Evidence column | Evidence image large enough to read the plate and data bar, the proposed map (34a.2) and *Edit plate*. Buttons 24 px (≥ 20.1 px). |
| 34a-tablet.2 | Timing column | 34a.5 beside the evidence so both scans can be compared without scrolling. |

---

## Open questions

- **OQ34-1** — Location map on the scan record (34a.2, from Vert discovery): adopt? Depends on the map
  source (OQ26-11) and works offline only with cached tiles. **DECISION REQUIRED.**
- **OQ34-2** — Android permission health on the APK (34f.2): the field handset had notifications blocked
  and *Manage app if unused* on (screenshots 29/11/2026). Show both with a link to Android app info?
  On a managed EnforcementMAPS device these may be set by device policy instead. **DECISION REQUIRED.**
- **OQ34-3** — Carried from `docs/LIST-RULES.md`: officer-list expiry at local midnight (built) or end
  of shift; what happens to sightings recorded on an expired officer list; the *report missing
  restrictions* path for placeholder segments (OQ26-14), which still says "Add them under Edit list".
  **OWNER VALIDATION REQUIRED.**
- **OQ34-4** — The officer-list notice copy in 34d.1 is proposed; the rule itself is in code.

## Verification

- Markers ↔ rows: per screen, both directions, by number (`parity.py`: ALL OK).
- Frames: handset 272×560, tablet 380×544 (scale 0.456 both axes); same as S26–S33.
- Touch targets: handset 31–34 px (≥ 30.7 px);
  tablet 24 px (≥ 20.1 px).
- Statuses: GRANTED (green ✓), BLOCKED (grey –), ON — TURN OFF (amber ▲), OVERSTAY (amber ▲), FIRST
  SIGHTING (blue ◔): colour + glyph + text.
