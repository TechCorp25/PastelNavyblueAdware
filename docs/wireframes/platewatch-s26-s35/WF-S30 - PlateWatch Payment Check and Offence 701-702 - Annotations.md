# CivicMAPS Rebuild — Wireframe Annotation Document
## Sequence 30 — PlateWatch: Payment Check and Offence 701 / 702 — rev B

**Document ID:** WF-S30-ANN
**Status:** Draft for owner review (rev B)
**Companion artefact:** `Wireframes S30 - PlateWatch Payment Check and Offence 701-702.dc.html`
**Fidelity:** Low-fi (structure only). Hi-fi follows owner sign-off.
**Date:** 23/11/2026 · **Rev B:** 29/11/2026 — rev A (officer-entered check) kept in `superseded/`
**Source repository:** `CivicMAPS/platewatch` @ `main` (`02be1ef`, 26/11/2026)

**Owner direction (29/11/2026) — this revision:**
- The payment check is done **automatically as part of the scan**: PlateWatch queries the connected
  payment system for the road segment being scanned. It runs on **every scan** (first and second;
  owner answer Q1).
- On the second scan: **no payment** is shown on the second-scan card; a session that **existed but
  has expired** is shown on the card **with its from and to times**.
- When the lookup cannot run, the card shows **PAYMENT API OFFLINE · MANUAL PAYMENT CHECK REQUIRED**.
  It is **not blocking**: the officer simply continues to the next scan and checks payment once
  complete or at the second scan (owner answer Q2).
- S27 and S30 are revised in place (owner answer Q3).

**Unchanged owner rules.** Time first (25/11/2026): past the allowance it is **701** whatever the
payment state; within it, **702** when no valid payment was found or paid to + 5 min grace has passed.
No payment at the first scan is a 702 at once. Timing always starts at the first scan. 702e is derived
(`no_payment` / `expired_session`) and never an officer choice. Disability permit: no payment required.

**Project instruction applied.** Provider configuration, a successful lookup, an unavailable service
and an unchecked result are distinct states; only an authoritative result establishes payment; timed
patrol stays available without a provider.

**What the build does today.** `paymentLookup()` (`src/lib/backend.ts`) calls the development
backend's test provider `GET /api/payments/lookup?plate=&at=&ref=` (6 s timeout), but only from a
*Look up paid session (test provider)* button that fills the officer's form (`scan.ts`
`lookupPayment()`); the officer still saves. Rev B makes that call automatic and removes the form
from the normal path. **Not yet in code.**

### Lookup states (shown on the scan card)

| State | Card | 702 offered? | Next scan |
|---|---|---|---|
| Paid session current | ✓ PAID · from → to · *Lookup automatic* | No | Enabled |
| Paid session expired (paid to + 5 min passed) | ▲ PAID SESSION EXPIRED · from → to | Yes, within the allowance | Enabled |
| No session found | ▲ NO PAYMENT FOUND | Yes, within the allowance (first scan: at once) | Enabled |
| Session found for another parking area, segment or side (OQ30-11) | ▲ NO VALID PAYMENT · last valid payment saved to the scan | Yes, as no payment | Enabled |
| Lookup not possible (offline, provider down, no provider set up) | ▲ PAYMENT API OFFLINE · Manual payment check required (no reason shown; cause recorded internally) | **No**, until a lookup or manual result exists | **Enabled** (non-blocking) |
| Manual check saved | ✓ PAID · MANUAL CHECK or NO PAYMENT FOUND (manual) | As the result | Enabled |
| Manual check and lookup disagree (OQ30-13) | ? APPROVAL REQUIRED · both results + plate re-check (30j) | No, until one result is approved | Enabled |
| Past the allowance (any of the above) | Payment block shown as context | **701** offered instead | Enabled |

**Example data.** `com-20055` Little Bourke St (Chinatown), EasyPark 7514, 2P Sat–Sun (metered).
Fixture plates `DA8899`, `1XA5PL`, `2FF2NR`, `DTS512`. **Representative:** every paid from / to,
lookup times, the Docklands all-day meter (30f), officer 4471.

### How to read this document

Each numbered marker on the graphic maps to one row below, scoped to its screen (`30e.2` = marker 2
on screen 30e). The graphic carries markers only.

---

## Turn 1 — Handset

## Screen 30a — First scan: paid session found automatically

**Status:** **Rev B (owner direction 29/11/2026).** Replaces the rev A officer-entered check. Lookup: `src/lib/backend.ts` `paymentLookup()` → `GET /api/payments/lookup?plate=&at=&ref=` (test provider today; called by a button in code, automatic here).

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 30a.1 | TIMING — first sighting | `timed_new`: the observation opens and the 2P allowance starts at the shutter time, whatever the payment result (S27 27a.1). |
| 30a.2 | Allowance ends / Paid to | Allowance end (blue ◔, running) beside the paid to returned by the lookup (green ✓). 702 becomes possible from paid to + 5 min grace (12:20); 701 from the allowance end (12:41:07). Time first: once the allowance is exceeded it is 701 whatever the payment. |
| 30a.3 | ✓ PAID — automatic lookup result | The lookup runs automatically after the plate is confirmed, for the plate and the payment numbers of the restriction in force (here EasyPark 7514). Shown: result, number checked, paid from → to, and *Lookup automatic · {time}*. Saved on the scan as `payment` with `method: 'lookup'` and copied to the observation (`paidTo`) so the next scan can compare. No officer input. |
| 30a.4 | Saved line | As 27a.3. |

## Screen 30b — First scan: payment API offline, manual check required

**Status:** **Rev B (owner direction 29/11/2026).** New state.

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 30b.1 | TIMING — unaffected | Timed patrol carries on without a provider (project instructions): the observation and allowance start as usual, so 701 stays available on a later scan. |
| 30b.2 | ▲ PAYMENT API OFFLINE — Manual payment check required | Owner wording, one message for every case where the lookup cannot return an authoritative result (OQ30-14, owner 29/11/2026: the cause is irrelevant to the field officer, so no reason is shown). The cause — handset offline, provider not responding, or no provider set up for the segment — is still recorded internally as `payment.unchecked` (project instructions keep these states distinct). Amber: the officer has something to do, but it is **not blocking** — Next scan stays enabled. The scan is saved with `payment.status: 'unchecked'` and a reason; **no 702 is offered** until a lookup or a manual check supplies a result. |
| 30b.3 | Automatic retry | **Proposed.** The pending lookup is queued with the scan's shutter time and re-sent on reconnect; a late result is written to the record and shown on the next scan of the plate. A result is shown as delivered only when the provider answers (project instructions: report delivery only on confirmation). → OQ30-12. |
| 30b.4 | Next scan — enabled | Owner direction: the officer can simply continue to the next scan and check payment later, from the record (30h) or at the second scan (30g). |

## Screen 30c — First scan: no payment found → 702

**Status:** Rev B: result now comes from the automatic lookup. Offence logic unchanged: `src/lib/offence.ts`.

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 30c.1 | 702 ELIGIBLE — no valid payment | Owner rule: no payment at the first scan is a 702 at once. Chip text from `offence.ts` (`702 · No valid payment`); the internal `no_payment` classification is derived, never chosen. Timing also starts, so a later scan past the allowance offers 701 instead. |
| 30c.2 | ▲ NO PAYMENT FOUND — automatic | The provider answered with no session for this plate and payment number at the shutter time. An authoritative *none* — distinct from 30b, where no answer was received. |
| 30c.3 | Issue infringement · 702 | Officer-confirmed hand-off to S31 with 702 preselected and the lookup attached as evidence. |

## Screen 30d — Second scan: allowance exceeded → 701, payment shown

**Status:** Rev B. Second-scan lookup (owner direction 29/11/2026); offence rule time first (25/11/2026).

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 30d.1 | OVERSTAY + 701 | Allowance exceeded (08:20:05 → 10:41:07 = 2h 21m 02s) → **701 whatever the payment state**. |
| 30d.2 | Second-scan lookup — context only | Looked up again at this scan and shown on the second-scan card (owner direction). Here the session is still current (paid to 10:45), which does not change the offence: time first. Had it expired, the card would read ▲ PAID SESSION EXPIRED with from → to; still 701. |
| 30d.3 | Issue infringement · 701 | Hand-off to S31, 701 preselected; time from = first sighting 08:20:05. |
| 30d.4 | Dismiss offence alert | In code (S32 32d). A disability-permit dismissal doubles the allowance; payment is then not required. *Vehicle moved — restart timing* below it is unchanged (27b.4). |

## Screen 30e — Second scan: within allowance, paid session expired → 702

**Status:** Rev B. This is the owner's case: the session existed and has expired, shown on the second-scan card with from and to.

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 30e.1 | WITHIN ALLOWANCE + 702 | Within the 2P allowance (ends 12:41:07) but the scan (12:20:30) is past paid to + 5 min grace → 702. Chip from `offence.ts` (`702 · Paid session expired`); internal `expired_session` derived. Offence time = paid to. |
| 30e.2 | ▲ PAID SESSION EXPIRED — from / to | Owner direction: an expired session is shown on the second-scan card **with its from and to times**. The lookup returns the most recent session for the plate and number on that day, not only one covering the scan time (the test provider's `/api/payments/lookup` returns a covering session or `null` today → OQ30-11). A top-up found by this lookup replaces paid to and clears the 702 (history kept). |
| 30e.3 | Scan 1 / Scan 2 evidence | As 27b.3. |
| 30e.4 | Issue infringement · 702 | Hand-off to S31, 702 preselected; time from = paid to 12:15. |

## Screen 30f — All-day paid parking: second scan after paid to → 702

**Status:** Rev B. Model change still open (OQ30-10).

Surface: EnforcementMAPS · handset · 272×560 · No fold. **Representative segment** (no all-day paid restriction in either release).

| # | Element | Annotation |
|---|---|---|
| 30f.1 | Paid-only restriction | A paid restriction with no time limit has no allowance clock; the observation keeps the sighting and paid to only (OQ30-10). |
| 30f.2 | 702 — expired session | Second scan 13:20:45, past paid to 13:00 + 5 min grace → 702. No 701 is possible. |
| 30f.3 | Lookup — expired, from / to | As 30e.2, here against a meter number. |

## Screen 30g — Manual payment check (only when the lookup is offline)

**Status:** Rev B: the rev A first-scan form, kept as the **fallback** opened from *Record manual check* (30b) or from the record (30h). Never required before Next scan.

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 30g.1 | Result | The officer's own check (e.g. the provider's app or the meter display). Same two outcomes as rev A. |
| 30g.2 | Checked in | Source chips from the restriction's payment numbers, then Meter, Ticket, Other. Chips 31 px. |
| 30g.3 | Paid from / to | Required when a paid session is found. |
| 30g.4 | Save manual check | Saves `payment` with `method: 'manual'`, officer and time. A later automatic result for the same scan is kept beside it, never overwriting it; if they disagree both stay on the record → OQ30-13. |

## Screen 30h — Record: payment results per scan

**Status:** Rev B. Source: `record.ts` payment block (rev A 30g), extended to one row per scan.

Surface: EnforcementMAPS · handset · 272×560 · **Fold:** capture metadata below.

| # | Element | Annotation |
|---|---|---|
| 30h.1 | Payment section | One row per scan of the timing: result, number, paid from → to, and how it was obtained (*Lookup automatic* with time, or *Manual · Officer {n}*). A PAYMENT API OFFLINE row shows *Unchecked* until a late lookup or a manual check arrives. *Record manual check* opens 30g for any scan of an open timing; locked once an infringement is issued (31h). |
| 30h.2 | Scan 2 row | The second lookup: same session, now expired. Shown with from → to. |

## Screen 30i — Payment valid elsewhere: no valid payment here

**Status:** **Rev B, owner decision OQ30-11 (29/11/2026).** The lookup returns the vehicle's payment history for the current 24 hours, each payment with its parking area (road segment and side of street).

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 30i.1 | 702 — no valid payment | Owner rule (OQ30-11): a payment that is current but belongs to a different parking area, road segment or side of street is **not** a valid payment here, so the result is the same as no payment: **702** (`no_payment`) at the first scan, or within the allowance on a later scan. Past the allowance it is still 701 (time first). |
| 30i.2 | ▲ NO VALID PAYMENT | The lookup for this plate returned a session, but not for EasyPark 7514 / `com-20055` S side where the vehicle was scanned. Matched on the payment's parking area and its linked road segment and side (from the release: `provider_area_assignments`). |
| 30i.3 | Last valid payment — saved to the scan record | Owner direction: the last valid payment's details (area, linked segment and side, paid from → to) are added to the plate's scan record **within that scan** as evidence, so the reviewer and the infringement hand-off see that the driver paid, but elsewhere. **Representative** area 7520 and segment. |
| 30i.4 | Issue infringement · 702 | As 30c.3; the last valid payment travels with the evidence. |

## Screen 30j — Manual check and lookup disagree: approval required

**Status:** **Rev B, owner decision OQ30-13 (29/11/2026).** Not in code.

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 30j.1 | Approval required | Raised when a manual check (30g) and an automatic lookup for the **same scan** give different results (paid vs not paid, or different paid to). Owner: a manual approval is required, to make sure the plate checked was the right plate. No 702 is offered and *Issue infringement* stays unavailable until it is approved; Next scan stays enabled (non-blocking, as 30b). |
| 30j.2 | The two results | Side by side with source, who / what and when. Both are kept on the scan record whatever is chosen. |
| 30j.3 | Plate re-check | The capture crop and the plate as recorded; the officer confirms it against the vehicle and corrects it if it was misread (*Save and recheck*, S34 34b), which re-runs the lookup for the corrected plate. |
| 30j.4 | Approve one result | The chosen result is embedded in the scan record for this scan workflow (`payment.approved`: which result, officer, time) and drives the 701 / 702 decision; the other stays on the record as history. Approved by the officer on the handset, in the scan workflow (owner 29/11/2026, OQ30-15): no supervisor authorisation, which would break the patrol workflow. |

Laptop/desktop: OQ26-10.

## Turn 2 — Tablet

## Screen 30g-tablet — Manual payment check (tablet, 380×544)

**Status:** Rev B (the rev A 30a-tablet, now the fallback form).

Surface: EnforcementMAPS · tablet · 380×544 (scale 0.456 both axes) · No fold.

| # | Element | Annotation |
|---|---|---|
| 30g-tablet.1 | Offline status + evidence | 30b.2 above the scan 1 evidence, so the officer can read a dashboard ticket or meter display from the image while filling the form. |
| 30g-tablet.2 | Form column | 30g.1–30g.4; controls 22–26 px (≥ 20.1 px). |

---

## Data (proposed)

```ts
/** On ScanRecord: one payment result per scan (automatic lookup, or the officer's manual check). */
payment?: {
  status: 'paid' | 'expired' | 'not_found' | 'unchecked';
  method: 'lookup' | 'manual';
  /** Why no lookup result: distinct states per the project instructions. */
  unchecked?: 'offline' | 'provider_unavailable' | 'not_configured';
  source: 'easypark' | 'paystay' | 'meter' | 'ticket' | 'other';
  sourceRef?: string;          // e.g. "7514"
  paidFrom?: number;           // epoch ms
  paidTo?: number;
  lookedUpAt?: number;         // provider answer time (lookup)
  checkedAt?: number; checkedBy?: string;   // manual
  /** When a manual check and a lookup disagree, the officer's approval of one (OQ30-13). */
  approved?: { method: 'lookup' | 'manual'; by: string; at: number };
  /** A later lookup or manual result for the same scan is appended, never overwrites. */
  history?: Omit<ScanRecord['payment'], 'history'>[];
};
/** Saved on the scan when the only payment found is for another area (OQ30-11). */
lastValidPayment?: { source; sourceRef; segmentId: string; side: 'N' | 'S' | 'E' | 'W'; paidFrom: number; paidTo: number };

/** Lookup contract (owner decision OQ30-11, 29/11/2026; server-side credentials only, never on the handset). */
// GET /api/payments/lookup?plate=&at= → { sessions: PaymentSession[] }
// Every payment for the vehicle in the 24 hours before `at`, each with its parking area and the
// road segment and side of street that area is linked to.
interface PaymentSession { source: 'easypark' | 'paystay' | 'meter' | 'ticket'; sourceRef: string;
  segmentId: string; side: 'N' | 'S' | 'E' | 'W'; paidFrom: number; paidTo: number }
// PlateWatch picks the session for the scanned segment + side + restriction's payment numbers:
//   current → PAID; ended → PAID SESSION EXPIRED (from / to); none here → NO PAYMENT FOUND,
//   or NO VALID PAYMENT with `lastValidPayment` when sessions exist only for other areas.
```

The offence engine (`offence.ts` `offenceFor`) is unchanged: it reads `paidTo` and the not-found state
from the payment result, whichever way it was obtained. `unchecked` yields no 702.

## Open questions

- **OQ30-1** — Top-up: answered by the lookup — a newer session found at a later scan replaces paid to
  and clears a 702 (history kept). **OWNER VALIDATION REQUIRED.**
- **OQ30-2** — Session found at the first scan whose paid to is already past (beyond grace): shown as
  PAID SESSION EXPIRED with from / to, 702 `expired_session` (as code).
- **OQ30-3** — Ticket number capture in the manual check (30g) for P Ticket. Open.
- **OQ30-4** — Resolved 23/11/2026: 5-minute grace after paid to.
- **OQ30-5** — Superseded by the time-first rule (25/11/2026).
- **OQ30-6** — Resolved 25/11/2026: timing always starts at the first scan.
- **OQ30-7** — Typed `spaceType` instead of parsing "Meter" / "Ticket" from the description. Open.
- **OQ30-8** — Offence labels and penalties from the council offence table. Open.
- **OQ30-9** — **Resolved 29/11/2026 (owner):** the payment check is not mandatory before Next scan;
  without a lookup result the card says so and the officer continues.
- **OQ30-10** — Paid-only (all-day) restrictions need a model change. Open.
- **OQ30-11** — **RESOLVED 29/11/2026 (owner):** the lookup returns the vehicle's payment history for the
  current 24-hour period, each payment with its parking area and the linked road segment and side of
  street. A payment for another segment or area is **no valid payment** at the scan; the last valid
  payment's details are saved to the plate's scan record within that scan (30i). Provider contracts
  (EasyPark, PayStay) must supply this; the test provider returns one covering session today.
- **OQ30-12** — Retry of a lookup that failed offline (30b.3): queue with the shutter time and re-send
  on reconnect, writing the late result to the record. **OWNER VALIDATION REQUIRED.**
- **OQ30-13** — **RESOLVED 29/11/2026 (owner):** when the officer's manual check and the automatic lookup
  disagree, a manual approval is required so the plate checked is confirmed as the right plate; the
  chosen result is embedded in the scan record for that scan workflow (30j). The other is kept as history.
- **OQ30-14** — **RESOLVED 29/11/2026 (owner):** "PAYMENT API OFFLINE" is the single field message for
  every no-result case; the reason is irrelevant to field officers and is not shown (recorded internally).
- **OQ30-15** — **RESOLVED 29/11/2026 (owner):** the officer approves in 30j, on the handset, as part of
  the scan workflow. Supervisor authorisation would break the workflow and is not used.

## Verification

- Markers ↔ rows: per screen, both directions, by number (`parity.py`: ALL OK).
- Frames: handset 272×560, tablet 380×544 (scale 0.456 both axes).
- Statuses: PAID (green ✓), PAID SESSION EXPIRED / NO PAYMENT FOUND / PAYMENT API OFFLINE / 701 / 702
  ELIGIBLE (amber ▲), TIMING / WITHIN ALLOWANCE (blue ◔). No red.
