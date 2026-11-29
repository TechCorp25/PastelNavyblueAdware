---
document_id: WF-PW-REQ-INFRINGE
title: PlateWatch — Issue Infringement requirements (digital chalking → EnforcementMAPS wizard)
status: Draft for owner review
version: 0.4
revised: 23/11/2026 — owner decisions OQ31-1 (queue), OQ31-3 (void authority, reissue), OQ30-4 (5 min grace), OQ31-8 (PIN produced on device, offline print), OQ31-3 revised (approval only for void without reissue), I-N per approved decision record
date: 23/11/2026
owner_direction: 23/11/2026 — work item 4 ("build the screens for the issue-infringement workflow and document the requirements")
source_repository: CivicMAPS/platewatch @ claude/platewatch-import-lists-restore-fovwsv (2184809)
wizard_model: enforcementmaps/components/dispatch/IssueInfringementWorkflow.tsx, as redesigned in WF-S8 8d-i–8d-iv (proposed)
companion_sequences: [S31 (screens), S30 (701 / 702), S28 (look-alike link), S8 8d (wizard), S7 7c.4 (PIN lock)]
offence_source: City of Melbourne parking rules page (701 = Road Safety Road Rules 2017 r 205; 702 = r 207), checked 23/11/2026
format: Markdown with JSON Schema (draft 2020-12)
---

# PlateWatch — Issue Infringement requirements

Requirement IDs are `IR-n`. **MUST** / **SHOULD** / **MAY** as in RFC 2119. Anything marked
**Proposed** has not been decided by the owner; **DECISION REQUIRED** items are listed in §12.

## 1. Scope

| In scope | Out of scope |
|---|---|
| Starting the EnforcementMAPS Issue Infringement wizard from a PlateWatch result | The wizard's own offence list and penalty calculation (EnforcementMAPS). I-N generation is specified by `TechCorp25/CivicMaps-rebuild` `docs/architecture/decisions/infringement-number-generation.md` (approved, implemented in PR #82); this document only consumes it |
| Pre-filling the wizard from the sighting | Printing layout (S8 8g print replica) |
| Validation that depends on PlateWatch data (plate, times, evidence) | Review, appeal and payment of the PIN (S23–S25) |
| What PlateWatch stores back after issue | Live payment-provider lookup (OQ27-4) |
| Audit events emitted by PlateWatch | The standalone development build (no wizard; IR-3) |

- **IR-1** PlateWatch MUST NOT issue, or cause to be issued, an infringement without the officer
  completing and confirming every wizard step and pressing Issue (OQ9-6).
- **IR-2** PlateWatch MUST pass the sighting to the wizard as a pre-fill; every pre-filled field
  except the locked times MUST remain editable by the officer.
- **IR-3** In the standalone development build (no EnforcementMAPS host), "Issue infringement"
  MUST be hidden (**Proposed**, OQ31-6).

## 2. Actors and permissions

| Actor | May | Source |
|---|---|---|
| Enforcement officer (EnforcementMAPS, signed in) | Start the wizard, edit pre-filled fields, issue, print, append notes after issue | S8 8d; officer identity from the operating context |
| Team supervisor / team leader | View issued infringements in CommandMAPS; approve or decline **void-only** requests (§9a). Cannot create or reissue a number | S7 7c; owner decision 23/11/2026 |
| Parking services management | As supervisor, plus offence-table and penalty configuration per financial year | S21 |
| PlateWatch (engine) | Suggest an offence and lock time-from; never decide | `engine.ts` (pure decision functions) |

- **IR-4** Issue MUST require an officer identity from the EnforcementMAPS operating context;
  the PIN records the officer number.
- **IR-5** Voiding MUST follow §9a: a void with a reissue needs no approval; a void with no reissue
  needs supervisor approval. PlateWatch MUST NOT offer any other cancel path.

## 3. Entry points

| Entry | Screen | Offence preselected | Time from (locked) |
|---|---|---|---|
| Overstay in a timed space | 27c, 28d | 701 | First sighting |
| Overstay in a paid space, paid to still valid | 30d | 701 | First sighting |
| No payment found at the first scan | 30c | 702 | First scan |
| Re-scan after paid to + 5 min grace (timed + paid, or all-day paid) | 30e, 30f | 702 | Paid to |
| Manual offence choice (other codes, e.g. 793 No Stopping, 728 Permit Zone) | 31d Change | Officer's choice | Per the offence's rule in EnforcementMAPS |

- **IR-6** "Issue infringement →" MUST be shown only when PlateWatch offers an offence (701 or 702)
  or the officer opens the manual offence choice.
- **IR-7** (revised 29/11/2026, owner direction: automatic payment lookup) In a paid space a **702**
  hand-off MUST be enabled only when a payment result exists for the scan — an automatic lookup
  result (S30 30c, 30e) or a saved manual check (30g). With PAYMENT API OFFLINE and no manual check,
  702 is not offered (30b). A **701** hand-off is enabled on overstay whatever the payment state
  (time first). In a timed, unpaid space it is enabled on overstay.
- **IR-8** A hand-off confirmation (31a) MUST show what will be pre-filled before the wizard opens.

## 4. Pre-fill map

| Wizard field (S8 8d) | From PlateWatch | Editable | Notes |
|---|---|---|---|
| Street segment | `TimedList.segment.street` (`com-20055`: Little Bourke St) | Yes | Badge "From sighting" |
| Between / And | `segment.fromStreet` / `segment.toStreet` (Swanston St / Elizabeth St) | Yes | |
| Side of street | `segment.side` (S) | Yes | |
| Parking area | `TimedList.payment.parkingArea` (645) | Yes | |
| EasyPark / PayStay number | `ScanRecord.meta.payment` snapshot (EasyPark 7514) | Yes | The captured snapshot, not a fresh lookup |
| Registration | Confirmed plate `ScanRecord.plate`; look-alike link if any (S28) | Yes → triggers re-check (IR-14) | "Plate checked on the vehicle" required when a link exists (IR-13) |
| Make / body / colour | Blank; or the description on a hot-list or allow-list entry for an **exact** match | Yes | Officer confirms |
| Evidence | Scan 1 and current scan images with SHA-256 | Add only | Minimum 3 photos (IR-16) |
| Officer notes | Template per offence (§5) | Yes, until issue | |
| Offence | 701 or 702 from S30 | Yes (Change) | Override logged |
| Time from | 701: first sighting · 702 not found: first scan · 702 paid to: paid to | **No (locked)** | |
| Time to | Current scan shutter time | Yes | IR-12 |
| Issuance time | Captured at issue | No | |
| Payment check | `ScanRecord.payment` status, source, paid from / to (S30) | No (shown) | |

## 5. Note templates

| Offence | Template (placeholders in braces) |
|---|---|
| 701 | `First sighted {firstSeen}, re-sighted {scanTime}, {code} allowance exceeded by {exceededBy}.` + payment line when a paid space |
| 702 — not found | `No paid session found at {scanTime} ({source} {sourceRef} checked).` |
| 702 — paid to passed | `Paid to {paidTo} ({source} {sourceRef}); vehicle still parked at {scanTime}, {passedBy} after paid to.` |
| Payment line | `Paid to {paidTo} ({source} {sourceRef}).` |
| Look-alike link | `Plate read as {readAs}; linked to timing for {linkedPlate} by officer at {decidedAt}.` |

Times `HH:MM:SS` (24 h). Template wording **OWNER VALIDATION REQUIRED**.

## 6. Validation rules

- **IR-9** The wizard MUST NOT advance from step 1 without street segment, side, registration.
- **IR-10** The wizard MUST NOT advance from step 2 without 3 photos, or the override switched on
  with a reason (8d-ii.2).
- **IR-11** Time from MUST equal the value PlateWatch passed for the preselected offence; if the
  officer changes the offence, time from MUST be recomputed for the new offence (or left to the
  offence's own rule for manual choices) and remain locked.
- **IR-12** Time to MUST be ≥ time from and ≤ issuance time.
- **IR-13** When the sighting has a look-alike link, "Plate checked on the vehicle" MUST be ticked
  before step 1 can advance (OQ28-6). Otherwise it SHOULD be offered (OQ31-2).
- **IR-14** If the registration is changed to a plate other than the sighting's, Issue MUST be
  blocked until PlateWatch re-runs the check for the new plate (31g.3) or the change is undone.
- **IR-15** Issue MUST require the confirm checkbox (8d-iv.2).

## 7. Evidence rules

- **IR-16** Minimum 3 photos; the two PlateWatch scans count. Fewer requires the override reason.
- **IR-17** PlateWatch images MUST be passed as captured (JPEG with EXIF GPS and
  DateTimeOriginal, data bar burned in) with their SHA-256; EnforcementMAPS SHOULD verify the
  hash on receipt and record the result.
- **IR-18** The evidence data bar MUST NOT be altered by the hand-off.

## 8. Offline behaviour

- **IR-19** PlateWatch's own records (scans, payment check) MUST be saved locally before the
  wizard opens, so nothing is lost if the network drops.
- **IR-20** Issuing MUST NOT depend on the network (OQ31-1, OQ31-8). The I-N MUST be allocated on
  the handset when the infringement starts and the issue statement signed on the handset at Issue,
  exactly as the I-N decision record specifies (allocation statement, issue statement, cancellation
  statement). Offline, statements wait in the handset queue and are sent when the connection
  returns; the server accepts them within the offline window (72 hours by default).
- **IR-20a** Printing the notice MUST be allowed offline once all required fields are populated
  (IR-9–IR-15). The printed I-N is the allocated number, unchanged.
- **IR-20b** Uniqueness is guaranteed by the decision record (officer + date + sequence; one active
  signing key per officer). No further numbering scheme is introduced here.
- **IR-20c** A statement refused by the server (offline window passed, sequence or chain failure)
  MUST stay on the handset with its reason and be shown to the officer (31g.4); resolution is OQ31-12.
- **IR-21** Whichever is chosen, a draft wizard MUST survive an app restart.

## 9. Immutability after issue

- **IR-22** After issue, evidence MUST NOT be edited or removed; notes MAY be appended, never
  edited (8d-ii.4).
- **IR-23** In PlateWatch, a scan with a PIN MUST NOT be deleted, have its plate edited, or be
  removed by retention purge until the PIN's own retention allows (**Proposed**).
- **IR-24** The observation MUST be closed with status `issued`.

## 9a. Void and reissue (owner decision 23/11/2026, revised)

Council-configured policy (values representative except the owner's reasons):

```json
{
  "voidPolicy": {
    "reissueReasons": ["incorrect_offence", "incorrect_vehicle_details"],
    "voidOnlyReasons": ["officer_error", "permit_displayed", "non_conforming_signage"],
    "approverRoles": ["team_supervisor", "team_leader", "parking_services_manager"]
  }
}
```

- **IR-27** Only the council's reasons for the chosen path MAY be offered; a note MUST accompany the
  reason.
- **IR-28** **Void with reissue — no approval.** The officer MAY reissue for a reissue reason without
  approval. The reissue allocates a new I-N on the handset (next in the officer's daily sequence).
  The original MUST be voided as a required part of the reissue, in the same step as the reissue is
  issued, so there is never a gap or two live infringements. Cancelling the reissue consumes the new
  number and leaves the original in force.
- **IR-29** **Void only — approval required.** With no reissue, the officer MUST submit a void
  request; the infringement stays in force until an approver approves it in CommandMAPS. Approval is
  only possible for a void-only reason; decline MUST carry a note.
- **IR-30** Links: `reissueOf` on the new infringement, `replacedBy` on the old.
- **IR-31** A voided infringement's evidence and notes stay locked; the reissue carries evidence over
  by reference. CommandMAPS MUST NOT create or reissue a number.

## 10. Data handed to EnforcementMAPS

JSON Schema (draft 2020-12) for the hand-off payload. Times are ISO 8601 with offset.

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://civicmaps.example/schemas/platewatch-infringement-handoff.v1.json",
  "title": "PlateWatch infringement hand-off",
  "type": "object",
  "required": ["schemaVersion", "handoffId", "source", "officerNumber", "location", "vehicle", "offence", "times", "evidence", "sighting"],
  "additionalProperties": false,
  "properties": {
    "schemaVersion": { "const": "1.0" },
    "handoffId": { "type": "string", "format": "uuid" },
    "source": { "const": "platewatch" },
    "officerNumber": { "type": "string" },
    "device": { "type": "string" },
    "location": {
      "type": "object",
      "required": ["listId", "street", "fromStreet", "toStreet", "side"],
      "additionalProperties": false,
      "properties": {
        "listId": { "type": "string" },
        "displayId": { "type": "string", "examples": ["com-20055"] },
        "externalId": { "type": "string", "examples": ["com-20055:south:bay-58-bay-72"] },
        "street": { "type": "string" },
        "fromStreet": { "type": "string" },
        "toStreet": { "type": "string" },
        "side": { "enum": ["both", "north", "south", "east", "west", "centre", "odd", "even"] },
        "suburb": { "type": "string" },
        "parkingArea": { "type": "string" },
        "easyPark": { "type": "array", "items": { "type": "string" } },
        "payStay": { "type": "array", "items": { "type": "string" } },
        "patrolZone": { "type": "string" },
        "lat": { "type": "number" },
        "lng": { "type": "number" },
        "accuracyM": { "type": "number" }
      }
    },
    "vehicle": {
      "type": "object",
      "required": ["registration"],
      "additionalProperties": false,
      "properties": {
        "registration": { "type": "string", "pattern": "^[A-Z0-9]{1,10}$" },
        "ocrText": { "type": "string" },
        "corrected": { "type": "boolean" },
        "plateCheckedOnVehicle": { "type": "boolean" },
        "lookalike": {
          "type": "object",
          "required": ["readAs", "candidatePlate", "source", "choice", "decidedAt"],
          "properties": {
            "readAs": { "type": "string" },
            "candidatePlate": { "type": "string" },
            "source": { "enum": ["timed", "hot", "allow"] },
            "choice": { "enum": ["same", "different", "hot_confirmed", "not_hot", "permit_plate", "not_permit"] },
            "decidedAt": { "type": "string", "format": "date-time" }
          }
        },
        "description": { "type": "string", "description": "From an exact hot/allow entry only; officer confirms" }
      }
    },
    "offence": {
      "type": "object",
      "required": ["suggestedCode", "basis"],
      "additionalProperties": false,
      "properties": {
        "suggestedCode": { "enum": ["701", "702"] },
        "paidToGraceMinutes": { "const": 5 },
        "basis": { "enum": ["allowance_exceeded", "paid_to_passed", "no_payment_found"] },
        "secondary": { "type": "object", "properties": { "code": { "enum": ["701", "702"] }, "timeFrom": { "type": "string", "format": "date-time" } } },
        "restrictionCode": { "type": "string", "examples": ["2P"] },
        "spaceType": { "enum": ["timed", "meter", "ticket", "meter_all_day", "ticket_all_day"] },
        "limitMinutes": { "type": "integer" },
        "graceMinutes": { "type": "integer" },
        "concession": { "enum": ["disability"] }
      }
    },
    "times": {
      "type": "object",
      "required": ["timeFrom", "timeTo"],
      "additionalProperties": false,
      "properties": {
        "timeFrom": { "type": "string", "format": "date-time", "description": "Locked" },
        "timeTo": { "type": "string", "format": "date-time", "description": "Default; officer may edit" },
        "firstSightingAt": { "type": "string", "format": "date-time" },
        "scanAt": { "type": "string", "format": "date-time" }
      }
    },
    "payment": {
      "type": "object",
      "required": ["status", "source", "checkedAt", "checkedBy"],
      "additionalProperties": false,
      "properties": {
        "status": { "enum": ["paid", "not_found"] },
        "source": { "enum": ["easypark", "paystay", "meter", "ticket", "other"] },
        "sourceRef": { "type": "string" },
        "paidFrom": { "type": "string", "format": "date-time" },
        "paidTo": { "type": "string", "format": "date-time" },
        "ticketNo": { "type": "string" },
        "checkedAt": { "type": "string", "format": "date-time" },
        "checkedBy": { "type": "string" }
      }
    },
    "evidence": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "required": ["scanId", "role", "capturedAt", "sha256", "mime"],
        "additionalProperties": false,
        "properties": {
          "scanId": { "type": "string" },
          "role": { "enum": ["first_sighting", "current_scan", "resighting"] },
          "capturedAt": { "type": "string", "format": "date-time" },
          "sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" },
          "mime": { "const": "image/jpeg" },
          "lat": { "type": "number" },
          "lng": { "type": "number" },
          "accuracyM": { "type": "number" }
        }
      }
    },
    "notesTemplate": { "type": "string" },
    "sighting": {
      "type": "object",
      "required": ["observationId", "scanId"],
      "additionalProperties": false,
      "properties": {
        "observationId": { "type": "string" },
        "scanId": { "type": "string" },
        "scanCount": { "type": "integer" },
        "alertDismissal": { "type": "object", "description": "Present if an overstay alert was dismissed and later re-raised (S32)" }
      }
    }
  }
}
```

Example (the S31 scenario, abbreviated):

```json
{
  "schemaVersion": "1.0",
  "handoffId": "6f1c2a9e-0b7d-4d43-9a51-2f4b8c1e7d20",
  "source": "platewatch",
  "officerNumber": "4471",
  "location": { "listId": "…", "displayId": "com-20055", "street": "Little Bourke Street", "fromStreet": "Swanston Street", "toStreet": "Elizabeth Street", "side": "south", "parkingArea": "645", "easyPark": ["7514"], "payStay": [], "patrolZone": "Chinatown" },
  "vehicle": { "registration": "DTS512", "corrected": false, "plateCheckedOnVehicle": true },
  "offence": { "suggestedCode": "701", "basis": "allowance_exceeded", "restrictionCode": "2P", "spaceType": "meter", "limitMinutes": 120, "graceMinutes": 0 },
  "times": { "timeFrom": "2026-11-21T08:20:05+11:00", "timeTo": "2026-11-21T10:41:07+11:00", "firstSightingAt": "2026-11-21T08:20:05+11:00", "scanAt": "2026-11-21T10:41:07+11:00" },
  "payment": { "status": "paid", "source": "easypark", "sourceRef": "7514", "paidFrom": "2026-11-21T08:18:00+11:00", "paidTo": "2026-11-21T10:45:00+11:00", "checkedAt": "2026-11-21T08:21:02+11:00", "checkedBy": "4471" },
  "evidence": [
    { "scanId": "…", "role": "first_sighting", "capturedAt": "2026-11-21T08:20:05+11:00", "sha256": "3f8a51c0…", "mime": "image/jpeg" },
    { "scanId": "…", "role": "current_scan", "capturedAt": "2026-11-21T10:41:07+11:00", "sha256": "9c41e07b…", "mime": "image/jpeg" }
  ],
  "notesTemplate": "First sighted 08:20:05, re-sighted 10:41:07, 2P allowance exceeded by 21m 02s. Paid to 10:45 (EasyPark 7514).",
  "sighting": { "observationId": "…", "scanId": "…", "scanCount": 2 }
}
```

(Values are representative; hashes are truncated for readability and MUST be 64 hex characters.)

## 11. What PlateWatch stores back

On the scan record that triggered the hand-off (`ScanRecord.infringement`, **New**):

```ts
infringement?: {
  status: 'allocated' | 'cancelled' | 'issued' | 'void_requested' | 'voided';
  /** 'pending' while statements wait in the handset queue; 'rejected' if the server refused them. */
  sync: 'pending' | 'synced' | 'rejected';
  rejectCode?: string;
  syncedAt?: number;
  pinSource: 'device';
  handoffId: string;
  number: string;          // I-N, 20 digits, e.g. "04471261121001836393" (decision record)
  offenceCode: string;     // as issued (may differ from the suggestion)
  offenceOverridden: boolean;
  timeFrom: number;
  timeTo: number;
  issuedAt?: number;
  officerNumber: string;
  void?: { reason: string; note: string; requestedAt: number; requestedBy: string;
          path: 'reissue' | 'void_only'; decision?: 'approved' | 'declined' | 'not_required'; decidedAt?: number; decidedBy?: string };
  reissueOf?: string;   // PIN this replaces
  replacedBy?: string;  // PIN that replaces this
};
```

and on the observation: `status: 'issued'`, `closedAt = issuedAt` (`ObservationStatus` gains
`'issued'`).

- **IR-25** PlateWatch MUST store the PIN, issue time and issued offence code, and show them on the
  result (31f) and the record (31h).
- **IR-26** A later sighting of the same plate on the same segment SHOULD start a new timing
  (**Proposed**, OQ31-4).

## 12. Audit events

Emitted by PlateWatch (EnforcementMAPS build) to the audit trail (S10). Each carries officer
number, device, time (ISO 8601), scan and observation IDs.

| Event | When |
|---|---|
| `platewatch.offence_offered` | A result offers 701 / 702 (code, basis, time from) |
| `platewatch.payment_checked` | Payment check saved or updated (status, source, paid from / to) |
| `platewatch.handoff_started` | 31a Start infringement |
| `platewatch.handoff_cancelled` | 31a Cancel or wizard discarded |
| `infringement.offence_overridden` | Officer changed the suggested code |
| `infringement.registration_changed` | Registration edited in step 1 (old, new) |
| `infringement.recheck_run` | PlateWatch re-check after a registration change (result) |
| `infringement.evidence_override` | Fewer than 3 photos with a reason |
| `infringement.issued_offline` | PIN produced on the device with no connection (enters the sync queue) |
| `infringement.synced` | Queued infringement accepted by EnforcementMAPS (leaves the device queue) |
| `infringement.issued` | PIN created (PIN, code, times) |
| `infringement.note_appended` | Note appended after issue |
| `infringement.printed` | Notice printed / reprinted |
| `infringement.void_requested` | Void-only request submitted (reason, note) |
| `infringement.void_decided` | Void-only request approved or declined |
| `infringement.reissued` | Replacement issued and original voided in the same step (links old and new) |

## 13. Open questions

| ID | Question | Proposed |
|---|---|---|
| OQ31-1 | Offline at Issue | **Resolved 23/11/2026:** queue, never block |
| OQ31-2 | "Plate checked on the vehicle" on every infringement, or only with a look-alike link? | Required with a link; offered otherwise |
| OQ31-3 | Who may void | **Resolved (revised) 23/11/2026:** reissue needs no approval; void only needs approval (§9a) |
| OQ31-4 | After issue, does a later sighting start a new timing? | Yes |
| OQ31-5 | Both 701 and 702 reached: one PIN with the other noted, or two? | One PIN, other as secondary (OQ30-5) |
| OQ31-6 | Development build: hide Issue, or keep a local "would issue" record for field testing? | Hide |
| OQ31-7 | Number format | **Resolved:** 20-digit I-N per the decision record |
| OQ31-8 | What is left on the vehicle while queued | **Resolved 23/11/2026:** PIN produced on device; print allowed; syncs on reconnect |
| OQ31-11 | Uniqueness of device-produced numbers | **Resolved:** officer + date + sequence, one active key per officer (decision record) |
| OQ31-12 | Printed offline, then rejected by the server (offline window) | **DECISION REQUIRED** |
| OQ31-13 | 999 per officer per day; 72-hour offline window | Confirm for field use |
| OQ31-9 | Which reasons go to reissue vs void only | Proposed split in §9a; council configuration |
| OQ31-10 | Void and reissue effective together? | **Resolved:** yes, same step (IR-28) |
| OQ30-8 | Offence table and penalty amounts from council data per financial year | Never hard-coded |
| OQ28-6 | Registration on a look-alike-linked sighting | Officer confirms at the vehicle (IR-13) |

## 14. Traceability

| Requirement | Screen(s) | Origin |
|---|---|---|
| IR-1, IR-15 | 31e | OQ9-6; S8 8d-iv.2 |
| IR-2, §4 | 31b, 31c, 31d | Owner direction 23/11/2026; S8 8d-i–8d-iii |
| IR-3 | — | No server in standalone build (`docs/LIST-RULES.md`) |
| IR-6, IR-7 | 27c, 28d, 30c–30f | S30; OQ27-6 |
| IR-8 | 31a | New |
| IR-11 | 31d.3 | S30 decision table; S8 8d-iii.3 |
| IR-12 | 31d.4 | S8 8d-iii.4 |
| IR-13 | 31b.4 | S28; OQ28-6 |
| IR-14 | 31g.3 | New |
| IR-16 – IR-18 | 31c, 31g.2 | S8 8d-ii.1–8d-ii.2; `capture.ts` SHA-256 at capture |
| IR-19 – IR-21, IR-20a, IR-20b | 31g.1 | OQ31-1, OQ31-8 (resolved) |
| IR-27 – IR-31 | 31h.5, 31i–31l | OQ31-3 (resolved) |
| IR-22 – IR-24 | 31h | S8 8d-ii.4; S7 7c.4 |
| IR-25, IR-26 | 31f, 31h | New |
| §5 templates | 31c.4 | S8 8d-ii.3 |
