# CivicMAPS Rebuild — Wireframe Annotation Document
## Sequence 29 — PlateWatch: Hot-list Acknowledge and CommandMAPS Alert

**Document ID:** WF-S29-ANN
**Status:** Draft for owner review
**Companion artefact:** `Wireframes S29 - PlateWatch Hot-list Acknowledge and CommandMAPS Alert.dc.html`
**Fidelity:** Low-fi (structure only). Hi-fi follows owner sign-off.
**Date:** 23/11/2026
**Source repository:** `CivicMAPS/platewatch` @ `claude/platewatch-import-lists-restore-fovwsv` (`2184809`); CommandMAPS banner model `civicmaps/commandmaps/src/features/dashboard/Code1Banner.tsx` (WF-S3 3b)
**Owner direction (23/11/2026, work item 2):**
- The officer **must acknowledge** a hot-list alert at the time.
- Acknowledging captures **date, time, geolocation and officer number** and adds an entry to the **hot-list entry log** for that plate.
- It **sends a notification to dispatch and the officer's team supervisor in CommandMAPS**, shown as a banner in the same flashing format as a Code 1, except that it is **not** sent to all handsets, flashes **amber** (not red), carries **no** Code 1 welfare protocols, and is **closed when the recipient acknowledges** it.

**Owner decisions (23/11/2026, follow-up):**
- **OQ29-2 resolved — soft Code 1.** An acknowledged hot-list sighting is a **soft Code 1**: it alerts the two recipients only, and **requires a radio response from the officer**. If no radio response is received, either recipient can **escalate to a hard Code 1**, which fires the response exactly as if the officer had pressed duress on their handset.
- **OQ29-6 resolved — recipients.** **Dispatch** and the **compliance coordinator** (or the council's equivalent role). This replaces "the officer's team supervisor" in the original direction.
- Consequence for the banner: it no longer closes on acknowledgement. Acknowledging stops the flash; the banner stays (steady amber) until a radio response is logged or it is escalated. **OWNER VALIDATION REQUIRED** — this supersedes "closed when the recipient acknowledges" from the first direction.

**Related:** `WF-S27` 27g (interrupt this updates), OQ27-1 (amber, resolved), OQ27-2 (hot lists in EnforcementMAPS), `WF-S28` 28e (hot-list look-alike → this flow), `WF-S3` 3b (Code 1 banner), `WF-S21` (roles: compliance coordinator)

**What the build does today.** `hotAlert()` (`src/ui/views/scan.ts` line 991) renders the amber
interrupt at the top of the result. There is no acknowledgement: Next scan is enabled at once.
Exact hits are saved as `hot_sighting` records (`check()` line 583). There is no officer
identity (standalone PlateWatch has no sign-in, `docs/LIST-RULES.md`) and no server (IndexedDB
only), so everything sent to CommandMAPS here exists only in the **EnforcementMAPS build**.

**Status mapping.** Hot-list interrupt and soft Code 1 banner = amber (OQ27-1; soft Code 1 is not a duress event, so it stays amber). Hard Code 1 after escalation = red. Acknowledged = green ✓
`ACKNOWLEDGED`, matching S3 3b.2 (`CODE 1 ACK` uses a green check). Queued / retrying = blue ◔
`QUEUED` (in progress). Look-alike not matched = grey `NOT MATCHED`. Red appears **only** on Code 1 banners and Code 1 actions (ESCALATE, "Escalate to Code 1"), through stylesheet classes (`.c1bar`, `.c1dot`, `.c1txt`, `.c1btn`, `.dangerbtn`), never inline.

**Example data.** Plate `ZAF402` (fixture), segment `com-20055` Little Bourke St, S side,
Chinatown, Saturday 21/11/2026. Location −37.81277, 144.96443 sits between bays 58 and 59 of the
release (`com-20055:south:bay-58` at −37.8127332, 144.9645599). **Representative:** officer
numbers 4471 and 3920, the hot-list entry (description, risk, tags, notes), the earlier log
rows, dispatcher "M. Rossi", the SHA-256 prefix, timers. "J. Nguyen" (now shown as Compliance Coordinator),
"OFC-0142 · J. Park" and "Elizabeth St / Bourke St" are the S3 representative values, reused.

### How to read this document

Each numbered marker maps to a row below, scoped to its screen (`29e.2` = marker 2 on screen 29e).

---

## Turn 1 — EnforcementMAPS handset

## Screen 29a — Hot list match: must acknowledge (update of 27g)

Surface: EnforcementMAPS · handset · 272×560 · No fold. Sits above whatever timed decision applies (not drawn).

| # | Element | Annotation |
|---|---|---|
| 29a.1 | OFFICER SAFETY band | `hotAlert()` header, as 27g.1. Amber persistent interrupt (OQ27-1). Reached from an exact hit, or from 28e "Same vehicle — hot list sighting". |
| 29a.2 | Entry: plate, risk, description, tags, notes, list | `hotAlert()` list item, as 27g.2–27g.4 (`RISK_LEVEL_LABELS`, `RISK_TAG_LABELS`, notes, "List: {name}"). Entry representative. |
| 29a.3 | What acknowledging does | **Proposed / New** copy: "…raises a soft Code 1 with dispatch and the compliance coordinator", so the officer knows the acknowledgement is recorded, sent, and will be followed up by radio. **OWNER VALIDATION REQUIRED** on wording. |
| 29a.4 | Acknowledge | **New.** 42 px. Captures `acknowledgedAt` (device clock, ISO 8601 with offset), the current GPS fix (latitude, longitude, accuracy — a fresh fix, falling back to the scan's fix if none within 10 s, **Proposed**), the officer number and the device; appends an `acknowledged` entry to the plate's hot-list entry log; queues the CommandMAPS soft Code 1 notification (dispatch + compliance coordinator, OQ29-6). Requires an officer number: in EnforcementMAPS from the operating context; in the development build from Settings (OQ29-4). **Variant not drawn:** no officer number set → button replaced by an amber banner "Officer number required — set it in Settings to acknowledge hot-list alerts" with a Settings link. |
| 29a.5 | Next scan — disabled until acknowledged | **New.** Source enables Next scan at once (`resultPanel()` line 1188). Disabled (dimmed) until 29a.4 succeeds locally. Back navigation is also blocked while unacknowledged (**Proposed**). |

## Screen 29b — Acknowledged

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 29b.1 | ✓ ACKNOWLEDGED — "Soft Code 1 raised" | **New.** Shows what was captured: when (`21/11/2026 10:41:07 AEDT` on screen; ISO 8601 in the record), where (coordinates ±accuracy, JetBrains Mono), officer number, and who was alerted (dispatch · compliance coordinator). "Soft Code 1 raised" appears once CommandMAPS has accepted the notification (`status: 'sent'`). The entry card above collapses (notes hidden) to make room. |
| 29b.2 | View entry log | Opens 29d for this plate. Text link, 31 px line height. |
| 29b.4 | Respond by radio | **New** (OQ29-2). Amber because the officer must act: dispatch will call on the radio and the officer must answer; with no answer, dispatch or the compliance coordinator can escalate to a hard Code 1 (29j). The officer is not shown a timer (**Proposed**; the decision to escalate is the recipients'). |
| 29b.3 | Next scan — enabled | Back to the camera (`resetToLive()`). The interrupt does not reappear for this scan. A later scan of the same plate shows the interrupt again and needs a new acknowledgement (**Proposed**; each sighting is acknowledged). |

## Screen 29c — Acknowledged offline: alert queued

Surface: EnforcementMAPS · handset · 272×560 · No fold.

| # | Element | Annotation |
|---|---|---|
| 29c.1 | ◔ QUEUED — "Acknowledged · alert not sent yet" | **New.** The acknowledgement is saved on the device first (IndexedDB), so it never depends on the network; the notification is queued (`status: 'queued'`) and retried with back-off (attempt count and countdown shown). Blue: in progress, not an alert. When it sends, the card becomes 29b.1. |
| 29c.2 | Retry now | Retries the send at once. 32 px. |
| 29c.3 | Tell dispatch by radio | **Proposed.** Amber because the officer must act: until the alert sends, dispatch and the compliance coordinator do not know. **OWNER VALIDATION REQUIRED** on the instruction (ties to the radio / Zello channel in EnforcementMAPS). |
| 29c.4 | Next scan — enabled | The officer has acknowledged, so the gate (29a.5) is satisfied even while the send is pending. The queued send continues in the background and survives an app restart (**Proposed**). |

## Screen 29d — Hot-list entry log for the plate

Surface: EnforcementMAPS · handset · 272×560 · **Fold:** none at four rows; older rows scroll.

| # | Element | Annotation |
|---|---|---|
| 29d.1 | Entry summary | Risk level, description and list for the hot-list entry. **New** screen: the build lists `hot_sighting` records under the hot list (`listDetail.ts`), but has no per-entry log. |
| 29d.2 | Log rows, newest first | **New.** One row per event on this entry: sightings (scan time, officer, segment; amber `SIGHTING`), acknowledgements (green `ACK`), radio responses logged in CommandMAPS (green `RADIO OK`), escalations, look-alike decisions from 28e.5 (grey `NOT MATCHED`). The rows from this sighting are tinted. Earlier rows representative. Tapping a sighting opens its record (S34). |
| 29d.3 | Retention line | **Proposed.** The log holds personal and safety data; retention and access logging are OQ29-5. |

---

## Turn 2 — CommandMAPS laptop

## Screen 29e — Soft Code 1 (hot list) banner active, stacked below Code 1

Surface: CommandMAPS · laptop/desktop · 740×463 (scale 0.514 both axes) · No fold. Shell as S3 (shellbar, Dashboard).

| # | Element | Annotation |
|---|---|---|
| 29e.1 | Code 1 banner (existing) | `Code1Banner.tsx`, unchanged (S3 3b.1). Drawn to show the stacking rule: **Code 1 banners are always above hot-list banners**. Red via stylesheet classes only. |
| 29e.2 | SOFT CODE 1 · HOT LIST banner — active | **New**, modelled on 3b.1: beacon (`!`), `SOFT CODE 1 · HOT LIST` label (wording **OWNER VALIDATION REQUIRED**), plate, officer number + segment, elapsed `mm:ss` timer from `sentAt`, `ACKNOWLEDGE`. **Differences from Code 1:** amber, flashing on/off (`.hlbar`, 1.2 s, two-step) instead of red `animate-ping`; sent only to **dispatch and the compliance coordinator** (OQ29-6; not every CommandMAPS user, never to handsets); no automatic welfare check-in timers — the follow-up is the officer's radio response, and escalation to a hard Code 1 is a manual decision (29f, 29j). Acknowledging stops the flash; it does not close the banner. One banner per sighting, below all Code 1 banners. **Reduced motion:** `prefers-reduced-motion: reduce` stops the flash; the banner keeps a steady amber border and the beacon icon. Narrows with the right panel as 3b.3. ACKNOWLEDGE ≥ 22.6 px. |
| 29e.3 | Map pin | **Proposed.** Amber beacon pin at the acknowledgement location (accuracy ring at hi-fi), labelled with the plate. Removed when the banner is closed by all recipients. |
| 29e.4 | Hot-list sightings panel | **Proposed.** Right-panel section listing open soft Code 1s: amber `SOFT CODE 1`, plate, officer, sighting time, and each recipient's acknowledgement. Persists after the banner closes so the record stays reachable. |

## Screen 29f — Acknowledged: awaiting the officer's radio response

Surface: CommandMAPS · laptop/desktop · 740×463 · No fold.

| # | Element | Annotation |
|---|---|---|
| 29f.1 | Banner — steady, awaiting radio | **New** (OQ29-2). After acknowledging, the banner stops flashing (`.hlbar.steady`) and reads `SOFT CODE 1 · AWAITING RADIO`; the timer keeps counting from the sighting. Two actions: **RADIO OK** (dispatch has had a radio response from the officer → 29i) and **ESCALATE** (no response → 29j). ESCALATE is red because it raises a Code 1. Both recipients see both actions. ≥ 22.6 px. |
| 29f.2 | Record — acknowledgements and radio status | Each recipient's acknowledgement with time, and the radio status ("no response · 03:58"). Names representative. |

## Screen 29g — Hot-list sighting detail

Surface: CommandMAPS · laptop/desktop · 740×463 · No fold. Opened from the banner (plate) or the panel.

| # | Element | Annotation |
|---|---|---|
| 29g.1 | Evidence image | The `hot_sighting` scan's evidence (data bar burned in), shutter time and SHA-256 prefix, uploaded with the acknowledgement (EnforcementMAPS build only). Access is logged (OQ29-5). |
| 29g.2 | Map pin + location | Map with the pin and accuracy; coordinates in JetBrains Mono; segment description from the timed list. |
| 29g.3 | Entry log | Same log as 29d (newest first), including CommandMAPS acknowledgements and the radio response, plus the entry's description and risk tags. Authority Context ("City of Melbourne · Parking Services") top right, as CommandMAPS pages carry it. |

## Screen 29i — Radio response logged: closed

Surface: CommandMAPS · laptop/desktop · 740×463 · No fold.

| # | Element | Annotation |
|---|---|---|
| 29i.1 | Banner slot — closed | **New.** RADIO OK from either recipient closes the soft Code 1 for **both** (one fact: the officer answered). Proposed answer to OQ29-1 under the new flow. The Code 1 banner above is unaffected. |
| 29i.2 | Record — `RADIO OK` | Who logged the radio response and when, plus both acknowledgements. "Open sighting →" opens 29g. The event is written to the plate's entry log (29d, 29g). |

## Screen 29j — No radio response: escalate to Code 1 (confirm)

Surface: CommandMAPS · laptop/desktop · 740×463 · No fold. Modal over the dashboard.

| # | Element | Annotation |
|---|---|---|
| 29j.1 | "Escalate to Code 1?" | **New** (OQ29-2). Opened from ESCALATE on the banner. States the consequence in one sentence: the Code 1 is raised exactly as if the officer had pressed duress on their handset. Only dispatch and the compliance coordinator for this soft Code 1 can escalate (**Proposed**; OQ29-9). |
| 29j.2 | Context | Officer, last known location (the acknowledgement fix, or a newer location pulse if one exists), time since the soft Code 1, radio status. Gives the reason on record. |
| 29j.3 | Escalate to Code 1 / Cancel | `dangerbtn` (red: Code 1 action). Escalating calls the same Code 1 activation the officer's handset duress uses (CommandMAPS `/code1`, S3 3b), with `source: 'hot_list_escalation'` and the escalating user recorded. Cancel returns to 29f. |

## Screen 29k — Escalated: hard Code 1

Surface: CommandMAPS · laptop/desktop · 740×463 · No fold.

| # | Element | Annotation |
|---|---|---|
| 29k.1 | Code 1 banner for the officer | Existing `Code1Banner.tsx` (3b.1): red, all CommandMAPS users, handsets alerted, full Code 1 welfare protocols and escalation chain — identical to a handset duress. Sub-text adds "from hot list ZAF402" so responders know the trigger (**Proposed**). The soft banner is removed. |
| 29k.2 | Record — `ESCALATED` | Grey on the sighting record (the live state is now the Code 1): who escalated and when, and the Code 1 reference. Written to the entry log. |

---

## Turn 3 — CommandMAPS tablet

## Screen 29h — Banner at tablet width

Surface: CommandMAPS · tablet · 380×544 (scale 0.456 both axes) · No fold. CommandMAPS is laptop-primary; drawn because the banner layout changes.

| # | Element | Annotation |
|---|---|---|
| 29h.1 | Soft Code 1 banner on two lines | Label, plate and timer on line 1; officer, segment, time and ACKNOWLEDGE on line 2. ACKNOWLEDGE ≥ 20.1 px. Code 1 still above. Same flash, reduced-motion rule and states (acknowledged → RADIO OK / ESCALATE) as 29e–29f. |
| 29h.2 | Panel collapsed | Right panel collapses to a "Panel ▸" control (as 3e) so banners and map get the width. |

---

## Data (proposed)

```ts
/** Saved on the device at Acknowledge (IndexedDB), then sent. */
interface HotListAcknowledgement {
  id: string;
  plate: string;
  hotListId: string;
  hotListEntryId: string;
  /** The hot_sighting ScanRecord this acknowledges. */
  scanId: string;
  /** ISO 8601 with offset, e.g. 2026-11-21T10:41:07.402+11:00. */
  acknowledgedAt: string;
  lat: number;
  lng: number;
  accuracyM: number;
  officerNumber: string;
  /** Device identifier as EnforcementMAPS registers it. */
  device: string;
}

/** Hot-list entry log: every event on one entry, newest first when shown. */
type HotListLogEvent =
  | { kind: 'sighting'; at: string; scanId: string; officerNumber: string; listId: string }
  | { kind: 'acknowledged'; at: string; acknowledgementId: string; officerNumber: string }
  | { kind: 'lookalike_not_matched'; at: string; scanId: string; readAs: string; officerNumber: string }
  | { kind: 'recipient_acknowledged'; at: string; notificationId: string; role: 'dispatch' | 'compliance_coordinator'; userId: string };

/** CommandMAPS soft Code 1 (EnforcementMAPS build only). */
interface HotListNotification {
  id: string;
  type: 'hot_list_sighting';
  severity: 'soft_code1';
  acknowledgementId: string;
  plate: string;
  riskLevel: 'caution' | 'high' | 'extreme';
  recipients: { role: 'dispatch' | 'compliance_coordinator'; userId: string }[];
  status: 'queued' | 'sent' | 'awaiting_radio' | 'closed' | 'escalated';
  sentAt?: string;
  radioResponse?: { loggedBy: string; at: string };
  escalation?: { by: string; at: string; code1Id: string };
  acknowledgedBy: { userId: string; role: 'dispatch' | 'compliance_coordinator'; at: string }[];
}
```

`status`: `sent` → `awaiting_radio` on the first acknowledgement → `closed` when a radio
response is logged, or `escalated` when a recipient escalates (a Code 1 is then raised with
`source: 'hot_list_escalation'`). The recipient role "compliance coordinator" maps to a
council-configured role (the "or similar" in OQ29-6). Entry-log events add
`{ kind: 'radio_response'; at; loggedBy }` and `{ kind: 'escalated_code1'; at; by; code1Id }`.

---

## Open questions

- **OQ29-1** — Acknowledgement per recipient (drawn). Under the soft Code 1 flow a radio response
  from either recipient closes it for both (29i.1) — **OWNER VALIDATION REQUIRED**.
- **OQ29-2** — **RESOLVED 23/11/2026 (owner):** soft Code 1 to dispatch and the compliance
  coordinator; the officer must respond by radio; with no response either can escalate to a hard
  Code 1, fired as if the officer pressed duress (29b.4, 29f, 29j, 29k).
- **OQ29-3** — Is the officer told when a recipient acknowledges or logs the radio response?
  Proposed: a quiet line on 29b. Not drawn.
- **OQ29-4** — Officer number source in the development build. Proposed: Settings, required
  before hot lists can be acknowledged (29a.4 variant).
- **OQ29-5** — Retention of hot-list entry logs and acknowledgement records (personal data).
- **OQ29-6** — **RESOLVED 23/11/2026 (owner):** recipients are dispatch and the compliance
  coordinator (or the council's equivalent role).
- **OQ29-7** — Radio fallback instruction while the alert is queued (29c.3). **OWNER VALIDATION
  REQUIRED.**
- **OQ29-8** — Several open soft Code 1 banners: all stacked, or collapsed after a limit?
- **OQ29-9** — Who may escalate: only the two recipients of this soft Code 1 (drawn), or any
  dispatcher / coordinator on shift? Is a reason required on escalation?
- **OQ29-10** — Banner label "SOFT CODE 1 · HOT LIST" and the change from "closes on acknowledge"
  to "closes on radio response" (see owner decisions above). **OWNER VALIDATION REQUIRED.**
