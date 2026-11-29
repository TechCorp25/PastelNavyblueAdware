# CivicMAPS Wireframes — Handoff

**Fidelity:** Low-fi (structure only), hand-drawn style. Hi-fi pending owner sign-off.
**Source:** `CivicMAPS/CivicMaps-preview` @ `main` (see `github.md` for sync state).
Each sequence has a companion `.dc.html` wireframe file and a `docs/WF-Sn ... - Annotations.md` doc (numbered markers trace every element to source).

## Status at a glance

- **Latest change:** owner decisions on OQ28-1, OQ29-2, OQ29-6, OQ30-4, OQ31-1, OQ31-3 applied 23/11/2026 (see "Owner decisions — 23/11/2026 (S28–S31 follow-up)"). S29 gained 29i–29k (radio response, escalate to Code 1, escalated); S31 gained 31i–31l (void, void requested, reissue, CommandMAPS approval); S29/S30/S31 screens and annotations and the requirements doc (v0.2, IR-27–IR-31) updated. Parity `ALL OK` throughout.
- **Last completed:** PlateWatch build-out — Sequences 28–31, 23/11/2026 (this session), from `CivicMAPS/platewatch` @ `claude/platewatch-import-lists-restore-fovwsv` (`2184809`), executing `docs/wireframes/HANDOFF - PlateWatch Wireframe Build-out - 2026-11-23.md`. S28 Look-alike Plates (28a–28h; 28b/28c tablet), S29 Hot-list Acknowledge and CommandMAPS Alert (29a–29d handset; 29e–29g CommandMAPS laptop; 29h CommandMAPS tablet), S30 Payment Check and Offence 701/702 (30a–30g; 30a tablet), S31 Issue Infringement Workflow (31a–31h; 31c/31e tablet) plus `docs/wireframes/PlateWatch - Issue Infringement Requirements - 2026-11-23.md`. Marker↔row parity `ALL OK` for all four; div balance 0; no red outside the stylesheet (the Code 1 banner in 29e/29h uses stylesheet classes). Reconciliation-with-`2184809` sections added to WF-S26 and WF-S27. Key finding: the set's example look-alike pair `1UP6YF`/`1UR6YF` is a real field misread but is **not** a look-alike in code (no R↔P in `LOOSE_MAP`) — OQ28-1. Open questions OQ28-1–8, OQ29-1–8, OQ30-1–10, OQ31-1–7. Next: S32 Permits, Exemptions and Known Vehicles.
- **Before that:** PlateWatch redesign — Sequences 26 and 27, 22/11/2026. Assessed `CivicMAPS/platewatch` @ `ccr-6bf29962-xm7olc` (`fe2cad6`) against the design system (`docs/wireframes/PlateWatch Design-System Assessment - 2026-11-22.md`, deviations D1–D16, proposed status mapping). Owner decision: PlateWatch is drawn as the **EnforcementMAPS digital-chalking module** (eMAPS shell, Authority Context, entered from Mark-Up → Digital). Built S26 Segment Finder and Capture (26a–26g handset; 26a-tablet, 26a-laptop, 26c-tablet) and S27 Check Results and Decisions (27a–27g handset; 27c-tablet). No red anywhere in either sequence (Code 1 only). Marker↔entry parity confirmed per screen in both directions; both files div-balance to 0. Open questions OQ26-1–14, OQ27-1–6. Next: S28 Patrol Mode and Review Queue, then S29 Evidence Record, Lists and Settings.
- **Before that:** Annotation-completeness audit against the standard's marker↔entry reconciliation rule, 2026-08-14 (this session) — re-verified the real inventory for Sequences 10–15 and 19–25 (13 sequences; Sequence 16 does not exist and never has — the numbered set runs 1–15, 17–25, confirming the earlier 2026-08-12 audit's own finding). All 13 already carried a companion annotation document from prior sessions; this pass checked every `.mk` marker on every graphic against its document row, screen by screen, in both directions. 11 of 13 matched exactly (S10, S11, S12, S13, S14, S15, S19, S20, S21, S22, S23). Found and fixed two real gaps in **Sequence 24**: 24g (Record Decision modal) had a marker 2 on the graphic — the required Decision Notes field — with no annotation row; 24h (Decided detail) had markers 2 and 4 (the Decision Notes echo, Decided By attribution) with no rows. All three entries written and reconciliation re-confirmed. **Sequence 25** initially flagged by an automated count but confirmed correct on manual read — its Turn 2 tablet/laptop section uses compound `25a-tablet.1 / 25a-laptop.1`-style rows covering two screens per row, which a naive per-screen count misses. A supplementary spot-check outside this session's scope (Sequences 1–9, 17, 18, FF) surfaced one confirmed pre-existing issue (Sequence 1's four oldest screens — 1a/1b/1c/1g — predate the `.mk` marker convention entirely, so their annotation docs cite numbered points with no matching on-graphic marker) and several unconfirmed count differences not run down this session — both recorded below, not actioned, per scope.
- **Before that:** Sequence 25 tablet/laptop coverage, 2026-08-13 (this session) — added a Turn 2 to `Wireframes S25 - Payment Portal.dc.html` covering the landing screen (25a) and both review-&-pay checkout screens (25c infringement, 25f permit fee) at tablet (380×544, widened single column) and laptop (740×463, real two-column order-summary + payment-form checkout split — a new pattern for this wireframe set). Lookup forms and receipts (25b/25d/25e/25g/25h) noted as layout-identical across form factors, same convention S18-20 used. Scoped to this sequence's own file, not the EnforcementMAPS-only FF cross-cutting file, since this is a public web portal not the native app.
- **Before that:** Sequence 25 — Payment Portal, 2026-08-13 (this session) — net-new/proposed (no repo source; confirmed via full-repo search that no payment/billing code exists anywhere). Citizen-facing, reuses S22/23/24's public mobile-browser frame. Two parallel tracks off one landing screen: pay an infringement (25b-25d, reuses 24b's exact notice 202608042/$155) and pay a permit fee (25e-25g, new illustrative application PL-PERMIT-2026-00091/$120 Footpath Trading, distinct from 18f's already-issued permit), plus a shared declined-payment state (25h). Patched Sequence 24's disabled "Pay this infringement" CTA (24b) into a live link now that this exists. Five open questions logged (OQ25-1–5), including a real sequencing gap in Session 18 (18d treats permit approval and issuance as the same moment, no fee-payment gate — OQ25-1).
- **Before that:** FF follow-up pass, 2026-08-13 (this session) — resolved OQ-FF-1: EnforcementMAPS Web keeps the SOS/duress control (repo evidence — `enforcementmaps-web/src/app/App.tsx` has its own Patrol screen alongside Dispatch/Mark-up/Settings, so it's a field companion, not dispatch-only; 2d-laptop redrawn with the control, N compass stays omitted). Also fixed a visibility bug on 20a-tablet/20a-laptop — their outer card background matched the page background with only a near-invisible border, so both rendered as unbounded floating fragments; added a visible border+shadow frame to both.
- **Before that:** Owner-decision closeout pass, 2026-08-13 (this session) — resolved all three owner decisions the 2026-08-12 audit left open, plus the S18/S20 caption drift:
  - **Frame-size table:** amended `_ds/wireframe-standard.md` §4.1 to codify the set's real 272×560 handset frame and reclassify the 820px-wide CommandMAPS/admin content-card convention as scrollable page content (not a device-frame bezel) — no pixel migration needed across S4–S7, S12–S17, S21–S24.
  - **EnforcementMAPS tablet/laptop coverage:** closed via a new cross-cutting artefact, `Wireframes FF - EnforcementMAPS Tablet and Laptop Coverage.dc.html` (+ annotations doc) — 7 primary/landing screens (2d, 4f, 8a, 9a, 18m, 19a, 20a) redrawn at tablet (380×544, docked-panel + icon-rail layout) and laptop/desktop (740×463, browser-chrome EnforcementMAPS Web layout). Every other EnforcementMAPS mobile screen in S2, S8, S9, S18, S19, S20 now carries an explicit "layout-identical across form factors" note under its sequence's turn header.
  - **EnforcementMAPS Web surface:** added as a fourth row to the standard's surface table (§4).
  - **Departmental content variance** codified as non-defect in the standard (§1.1) — domain packs may swap field content without being flagged as inconsistency.
  - **S20 caption drift:** stripped the two remaining inline-caption blocks (after 20b-iv, after 20c) — both already covered by WF-S20's existing annotation entries. S18's own caption drift (18m/18n) was fixed earlier this session; S19 checked and found already clean.
- **Before that:** Wireframe-integrity repair pass, 2026-08-13 (earlier this session) — closed out the prior session's open follow-up plus a set of real defects found while doing it:
  - S9/S11 mobile frames fixed to the set's fixed-272×560-with-internal-scroll convention (was 900/640px, content grew the frame).
  - Found and fixed a genuine pre-existing HTML bug affecting S3, S8, S9, S20: the `.dv-opt` wrapper for several screens per file was missing its closing `</div>`, silently nesting later screens *inside* earlier ones instead of as flex siblings (invisible until you inspect the DOM — the flex layout partially masked it). Fixed via exact stack-based div-balance analysis in all four files; a fresh sweep of all 24 sequences afterward confirmed every file now balances to 0.
  - S9: added the missing WF-S9 annotation entry for 9n (marker existed on the graphic with no doc row — a real §2 violation), then stripped all 16 inline captions off the graphic now that the doc covers every screen. Fixed a duplicate-marker bug on 9a (two badges both numbered "1") and a marker clipped by its own overflow:hidden container.
  - S3: fixed three clipped/duplicated markers on 3a (right-panel label, a zrow badge overlapping real text), removed two inline annotation-prose blocks embedded on the graphic (3b's dashed note, 3f's caption — both already covered in WF-S3), standardised modal/widget card widths to the set's established conventions (320/260/560px), and rebuilt 3e as a proper 820px desktop frame with browserbar+shellbar (it was a disconnected 420×220 mini mockup misrepresenting the real dashboard viewport).
  - S8: stripped 17 inline captions off the graphic (all content already duplicated in WF-S8), fixed 3 markers clipped by their own dialog-box overflow:hidden on 8f, and one clipped marker on 8e.
  - S1 (oldest sequence, predates the `.pf`/`.sb`/`.mk` shared convention): rebuilt 1d/1e/1f onto the standard 272×560 mobile frame, widened 1c to match 1a/1b/1g's 620px desktop width, rebuilt 1h's two phone mockups onto the same 272×560 frame (was ad-hoc 196px), and fixed two marker/heading-text overlaps (1d, 1g).
  - S2: rebuilt 2b as a real 380×544 tablet frame with browserbar (was an unbounded 270px-wide box with no fixed height) and 2e's two EnforcementMAPS screens onto the standard 272×560 frame (was 200×300), plus fixing marker-overlap regressions those resizes introduced.
  - S20: same missing-`</div>` bug as above, fixed; not yet caption-stripped (still carries the same inline-caption drift as S9/S18/S19 did — see below).
  - Full sweep: all 24 `.dc.html` sequence files now div-balance to 0 (was 4 with the nesting bug).
- **Before that:** Standard-compliance audit against `_ds/wireframe-standard.md` and `_ds/viewport-framing.md`, 2026-08-12 — full findings: `docs/wireframes/Wireframe Standard Compliance Audit - 2026-08-12.md`. Fixed: Sequences 10–15 were missing their companion annotation documents entirely — all six written, inline captions stripped to match convention. Recorded, owner decision needed: the set's real frame dimensions (272px mobile / 820px desktop) don't match the standard's literal table (272×588 / 380×544 / 740×463); EnforcementMAPS has no tablet/laptop-desktop frames anywhere despite the standard requiring per-form-factor coverage; EnforcementMAPS Web is a fourth real surface not in the standard's three-row table. **Still unresolved, carried forward.**
- **Next up:** S20/S18/S19 still carry inline-caption drift on their graphics (prose duplicated on-screen instead of living only in their annotation docs) — same class of fix as S9/S3/S8/S17/S21-23 this session, not yet applied; check each screen's caption content is already in its WF doc before stripping. Then either the frame-dimension/EnforcementMAPS-form-factor decisions above, or Session 25 — Payment portal. Full forward plan: `docs/wireframes/Roadmap - Sequences 16-25.md`.
- **Convention (binding):** one sequence = one `Wireframes Sn - <Title>.dc.html` + one linked `docs/wireframes/WF-Sn - <Title> - Annotations.md`. Never combine multiple sequences into one file/screen — this was corrected once already (an earlier hi-fi tabbed file mixing Platform Admin/CommandMAPS/Dispatch/Mobile was deleted and rebuilt per-sequence). Full build procedure: `docs/wireframes/Wireframe-Sequence-Agent.md`.
- **Open questions log:** carried forward inline below, per sequence, numbered `OQn-x`. Session 16's owner decisions (resolved OQs) are struck through in place, not deleted.
- **Sections below are append-ordered by when each was built, not strictly numeric** — Sequence 19 is appended near the end, after Platform Admin (12-15) and the Session-16 architecture note, not after Sequence 18. Use the Roadmap doc's index table for the authoritative numeric/status list.

## Completed

### Sequence 1 — Entry & Authentication
`Wireframes S1 - Entry and Authentication.dc.html` · `docs/WF-S1 ... - Annotations.md`
- 1a Council entry / tenant landing (new, owner-directed)
- 1b CommandMAPS sign-in
- 1c CommandMAPS sign-in 403
- 1d Officer sign-in (mobile)
- 1e Officer sign-in 403 (mobile)
- 1f Account provisioning notice
- 1g Officer sign-in (web)
- 1h Code 2 sign-on

### Sequence 2 — Shell & Navigation
`Wireframes S2 - Shell and Navigation.dc.html` · `docs/WF-S2 ... - Annotations.md`
- 2a CommandMAPS shell — desktop header nav
- 2b CommandMAPS shell — mobile drawer
- 2c Post-login role routing (web auth gate)
- 2d EnforcementMAPS mobile nav chrome
- 2e EnforcementMAPS Inbox/Settings modal chrome

### Sequence 3 — Dashboard
`Wireframes S3 - Dashboard.dc.html` · `docs/WF-S3 - Dashboard - Annotations.md`
- 3a Dashboard — default state (KPIs, zone panel, map)
- 3b Code 1 emergency banner (active + acknowledged)
- 3c Assign/reassign officer modal
- 3d Location pulse — incoming request & chip states
- 3e Panel collapsed

### Sequence 4 — Live Map
`Wireframes S4 - Live Map.dc.html` · `docs/WF-S4 - Live Map - Annotations.md`
- 4a Zone polygon & label states (web)
- 4b Zone info panel — boundaries / streets (web)
- 4c Officer marker & Code21/SR pin cluster (web)
- 4d Code 1 duress beacon & live officer pins (web)
- 4e Mark-Up pin states (web)
- 4f EnforcementMAPS live map detail (mobile — corrects 2d's placeholder)

### Sequence 5 — Directory, Assignments & Look Up
`Wireframes S5 - Directory Assignments and Look Up.dc.html` · `docs/WF-S5 - Directory Assignments and Look Up - Annotations.md`
- 5a Directory — roster list (grouped, search)
- 5b Directory — employee detail panel
- 5c New employee onboarding form
- 5d Onboarding success & password-reset states
- 5e Assignments — zone board
- 5f Add officer modal (co-assignment ranking)
- 5g Look Up — tabbed hub

### Sequence 6 — Code21 Create & Dispatch
`Wireframes S6 - Code21 Create and Dispatch.dc.html` · `docs/WF-S6 - Code21 Create and Dispatch - Annotations.md`
- 6a New Service Request — default state
- 6b Address search & zone/officer resolution states
- 6c Vehicle description & offence-type lookup
- 6d Assign Officer — auto vs. manual override
- 6e Review Service Request — pre-dispatch

### Sequence 7 — Code21 Detail & Lifecycle
`Wireframes S7 - Code21 Detail and Lifecycle.dc.html` · `docs/WF-S7 - Code21 Detail and Lifecycle - Annotations.md`
- 7a Workbench — filter & status list
- 7b Detail — editable state (unlocked)
- 7c Detail — locked state (PIN recorded)
- 7d Detail — No Report evidence (locked)
- 7e Close Service Request modal
- 7f Void PIN modal (destructive)
- 7g Audit trail (expanded) & closure reason

### Sequence 8 — EnforcementMAPS Officer Dispatch Workflow
`Wireframes S8 - Officer Dispatch Workflow.dc.html` · `docs/WF-S8 - Officer Dispatch Workflow - Annotations.md`
- 8a Patrol map — active dispatch bottom sheet (Dispatched Active)
- 8b Dispatch card states & status legend
- 8c Vehicle Details form
- 8d-i Issue Infringement — Step 1: Location & Vehicle (proposed)
- 8d-ii Issue Infringement — Step 2: Evidence & Officer Notes (proposed)
- 8d-iii Issue Infringement — Step 3: Offence & Time (proposed)
- 8d-iv Issue Infringement — Step 4: Review & Issue (proposed)
- 8e No Report — evidence capture
- 8f Native alert dialogs (Alert.alert)
- 8g Printed Infringement Notice — print-replica, real Code128/QR, PDF-ready (own `doc_page` file)
- 8h-i–8h-iv Issue Infringement — Animal Management department variant (Location & Animal/Owner, Evidence & Officer Notes, Offence & Time, Review & Issue)
- 8i-i–8i-iv Issue Infringement — Rangers (Parks & Gardens) department variant (Location & Party Details, Evidence & Officer Notes, Offence & Time, Review & Issue)

### Sequence 9 — EnforcementMAPS Mobile: Mark-Up (Digital Chalking) Create & Detail
`Wireframes S9 - Mark-Up Create and Detail.dc.html` · `docs/WF-S9 - Mark-Up Create and Detail - Annotations.md`
- 9a New Mark-Up — create form (physical/digital split)
- 9b Active Mark-Ups list (timers, DIGITAL badge + Resume)
- 9c-i Mark-Up Expired — completion (Physical, Chalk Mark Evidence + Marks Collected)
- 9c-ii Mark-Up Expired — completion (Digital, capture summary)
- 9d Mark-Up Archive — search & results
- 9e Digital Chalking — segment screen (mode select, scan list, offending decision banner)
- 9f Digital Chalking — live capture (camera viewfinder, lock progress, frame/hit counters)
- 9g Scanned plates list, per segment (proposed — plate image + editable OCR plate)
- 9h EnforcementMAPS Web — Digital Mark-Up Live Capture (browser companion, `getUserMedia`)
- 9i-i/9i-ii EnforcementMAPS Web — Capture Review Modal (normal / offending)
- 9j CommandMAPS — Mark-Ups: Team Review (read-only, team/branch-scoped list)
- 9k Mark-Up Detail — Compliance Review (read-only drawer, digital capture summary)
- 9l Digital Capture Review — per-scan list (proposed, read-only OCR + flag-for-follow-up)
- 9m Tablet-responsive Mark-Up Detail (field use, CommandMAPS)
- Scope: all four Mark-Up surfaces now covered — EnforcementMAPS mobile, EnforcementMAPS Web, and CommandMAPS (OQ9-3 resolved).

### Sequence 10 — Audit Trail
`Wireframes S10 - Audit Trail.dc.html` · `docs/WF-S10 - Audit Trail - Annotations.md` (backfilled 2026-08-12 — see compliance audit)
- 10a Employee Audit Trail — Directory detail (existing, expanded; badge/RBAC changes logged through the same feed)
- 10b Zone Assignment Audit Trail (proposed — no backing data today)
- 10c Code21 Full-Lifecycle Audit — dedicated view (existing chain from SR generation through closure; adds a Location map like 9n's, plus a net-new "Related Requests" cross-linking panel)
- 10d Infringement Issuance Audit (proposed — no infringement record model exists; includes a flagged customer-withdrawal-request row)
- 10e Related SRs — same address/location list (proposed; a real query against existing address/coordinate fields, opened from 10c's Location card)

### Session 16b — `alert()` → toast/banner sweep
Applied OQ3-1's Session 16 decision (one-off notifications → transient toast; anything requiring a response → inline/persistent banner) across every screen using native `alert()`/`Alert.alert()`:
- `Wireframes S3 - Dashboard.dc.html` — new 3f: pulse-declined + no-GPS-fix notices → toast.
- `Wireframes S5 - Directory Assignments and Look Up.dc.html` — new 5h: onboarding server-validation failure → banner (was already banner in source, drawn visually for the first time).
- `Wireframes S6 - Code21 Create and Dispatch.dc.html` — new 6f: dispatch-failure → banner (same note as 5h — already banner in source).
- `Wireframes S8 - Officer Dispatch Workflow.dc.html` — new 8j: "PIN Issued" → toast, "Location Required" → banner. "Confirm No Report" (two-choice decision, not a notification) intentionally left native — re-scoped under OQ5-2, not this sweep.
- `Wireframes S11 - Settings.dc.html` — checked, no change needed: 11g/11i already show the real source behaviour (banner, not `alert()`).
- Code 1/Code 2 messaging is untouched — stays banned from toast per the design system, regardless of this sweep.

### Sequence 11 — Settings
`Wireframes S11 - Settings.dc.html` · `docs/WF-S11 - Settings - Annotations.md` (backfilled 2026-08-12 — see compliance audit)
- 11a CommandMAPS Settings — default (non-officer): Change password, Display theme
- 11b CommandMAPS Settings — Duty status section (mixed-role state, unreachable today)
- 11c EnforcementMAPS Web Settings — full page (officer): password, theme, duty status
- 11d EnforcementMAPS mobile Settings — top (password, theme, duty status)
- 11e EnforcementMAPS mobile Settings — bottom (location sharing, granted)
- 11f EnforcementMAPS mobile Settings — location sharing warning states (GPS revoked, background not granted)
- 11g Change password — validation error
- 11h Change password — success
- 11i Duty status — update failed

### Sequence 17 — Case/Record Intake Queue (Local Laws)
`Wireframes S17 - Case Intake Queue.dc.html` · `docs/WF-S17 - Case Intake Queue - Annotations.md`
Net-new, proposed (no repo source) — establishes the record shape Sessions 18–20 issue into.
- 17a Local Laws — Intake Queue (list, status/category filter)
- 17b Case Detail — new, unassigned (Received)
- 17c Assign to Officer/Team modal (officer/team toggle, priority, due-by)
- 17d Case Detail — assigned, in progress (internal notes thread)
- 17e Action / Close Case modal (outcome-dependent Actioned/Closed split)
- 17f Case Detail — actioned/closed, audit trail

### Sequence 18 — Permit Issuance Workflow
`Wireframes S18 - Permit Issuance Workflow.dc.html` · `docs/WF-S18 - Permit Issuance Workflow - Annotations.md`
Net-new, proposed (no repo source). Busking Permit worked example.
- 18a Application Queue (list, status/permit type filter)
- 18b Application Detail — new, Submitted
- 18c Review & Decision modal (Approve/Reject branch, Approve pictured)
- 18d Application Detail — Approved (permit issued)
- 18e Application Detail — Rejected
- 18f Issued Permit — record card (distinct citable artefact from the application detail view)
- 18g-k CommandMAPS admin/management layer (Permit Registry w/ revoke, Reviewer Workload, Reporting, Permit-Type Configuration, Expiring Soon) — full desktop chrome (browser frame + shellbar + folder tabs), scoped to council ADMIN and team supervisors/people leaders
- 18l Dispatch Look Up — new "Permits & Licences" tab (search, incl. temporary permits) alongside Service Requests/Mark-Ups/Audit
- 18m-n EnforcementMAPS mobile — Permit Look Up entry point + results, for field-officer compliance checks

## Open questions carried forward
OQ2-1 (role label vs raw enum), OQ2-2 (dark map surface on EnforcementMAPS), OQ2-4 (OFFICER web-denial styling), OQ3-1 (`alert()` used for pulse-declined + form errors — standardise on a toast/banner?), OQ3-2 (KPI tiles have no drill-through), OQ4-1 (dashed zone-boundary convention is table-only, not a real map line style), OQ4-2 (zone fill-opacity code vs tokens mismatch), OQ4-3 (heading-aware officer marker is mobile-only, web uses a static pin), OQ4-4 (SR marker red for CANCELLED vs Code-1-only red rule), OQ4-5 (`Compass.tsx` looks like dead code), OQ5-1 (onboarding display-name rule applies to all ranks, not just OFFICER), OQ5-2 (two different destructive-action confirm patterns — native `confirm()` vs styled panel), OQ5-3 (Directory "Read Only" badge vs DS's documented disabled-state pattern), OQ5-4 (temp-password shown in amber "alert" styling though it's informational, not action-required), OQ6-1 (address suggestion S/H/G badges have no in-UI legend), OQ6-2 (`travelMode` hardcoded to FOOT, no UI control despite contract supporting VEHICLE), OQ6-3 (SR date/time silently stamped from client clock at create-time, not editable/backfillable), OQ6-4 (manual-officer-select default option text is the only signal distinguishing "no zone yet" from "zone resolved, no active officer"), OQ7-1 (Close-SR vs Void-PIN role lists are asymmetric with no overlap), OQ7-2 (`canVoid` requires status exactly COMPLETED, not reachable once CLOSED), OQ7-3 (VOIDED/CANCELLED confirmed to use Code-1 red `#DC2626` per Tailwind config — extends OQ4-4), OQ7-5 (no reassignment control on the admin detail view despite `ReassignCode21Schema` existing), OQ8-1 (No Report location-permission denial exits the workflow with no retry path), OQ8-2 (VehicleDetailsForm/IssueInfringementWorkflow use raw hex instead of theme tokens), OQ8-3 (No Report header border uses the "issued" purple token with no semantic link), OQ8-4 (every destructive/terminal action on mobile routes through native Alert.alert — extends OQ3-1), OQ8-6 (Edit Vehicle button stays visible/tappable after PIN lock instead of hiding), OQ8-7 (dispatch/Mark-Up sheets are plain View/Modal, not Expo Router formSheet — checked against building-native-ui), OQ8-8 (No Report header uses a hardcoded Platform.OS safe-area constant instead of safe-area-context), OQ8-9 (remove-photo hit target is 28×28px, under the 44px minimum), OQ8-10 (proposed 4-step Issue Infringement redesign has no backing data source/API for location lookup, department offence filtering, or evidence override), OQ8-11 (Animal Management/Rangers department variants referenced but not yet screened), OQ8-12 (post-issuance append-only enforcement point not yet confirmed).

OQ8-13 (barcode notice-number format vs. app's alphanumeric PIN format), OQ8-14 (printed penalty amount is illustrative, needs real indexed penalty-unit value), OQ8-15 (no print/PDF backend endpoint exists yet — 8g built from owner-provided reference docs, not repo source), OQ8-16 (8d-i–8d-iv steps skip `ScrollView contentInsetAdjustmentBehavior` per building-native-ui, though hit targets clear 44px), OQ8-17 (no automated owner-ID lookup for Animal Management, unlike plate lookup), OQ8-18 (Animal Management offence codes/penalties are illustrative placeholders, no backing constants), OQ8-19 (icon-removal direction scoped to Review screens only — confirm if a full emoji sweep is wanted), OQ8-20 (Rangers Permit Status lookup has no backing API/contract), OQ8-21 (Parks & Gardens offence codes are illustrative placeholders, no backing constants), OQ9-1 (MarkUpForm/MarkUpArchive hardcode an off-palette raw hex, corrected to Civic Navy in this wireframe), OQ9-2 (archive marks badge doesn't distinguish digital-zero from physical-zero), OQ9-4 (complete-markup contract isn't split by capture mode), OQ9-5 (frame/hit counters not persisted), OQ9-6 (no defined behaviour for an OCR-plate correction), OQ9-7 (9g has no backing screen/route/API), OQ9-8 (web Capture Review reuses emergency red for a non-Code-1 offending state), OQ9-9 (CommandMAPS team/branch scoping for markups not wired server-side yet), OQ9-10 (no admin-facing digital-capture/scan API), OQ9-11 ("Flag for follow-up" has no backing data model). OQ9-12 (per-scan GPS vs. Mark-Up GPS consistency check has no backing proximity logic — proposed in 9n). OQ10-1 (does compliance want a Zone Assignment audit trail at all, given assignment changes already surface on the officer's own audit trail). OQ10-2 (Code21 has no reporter/complainant identity field, blocking same-individual/geographic-clustering audit linking). OQ11-1 (auth.ts's UserResponseSchema role enum is narrower than the full 8-tier RBAC in shared/schema/enums.ts — Settings' role badge/isOfficer check both read from the narrower type), OQ11-2 (ShareLocationToggle's own Task #30 comment says location-sharing is mandatory/locked for officers, no onToggle — but settings.tsx still wires an interactive onToggle in), OQ11-3 (settings.tsx omits ShareLocationToggle's hasBackgroundPermission prop, so its own warning text never fires; a separate hand-rolled Background location block duplicates the check instead), OQ11-4 (CommandMAPS's isOfficer/DutyStatusSection branch is unreachable — AuthGate denies OFFICER sign-in to CommandMAPS entirely), OQ11-5 (settingsService.ts's real getPreferences/updatePreferences pair is unused by any of the three Settings screens — ThemeSection goes through a separate useTheme() context instead), OQ11-6 (mobile settings.tsx's two primary buttons use Patrol Gold as a button fill with dark text — a direct hit against the design system's "never for buttons" rule; both web Settings pages correctly use civic-primary navy + white text for the same CTA).

OQ10-3 (no citizen-facing surface exists for a customer-initiated infringement withdrawal request to originate from).

OQ17-1 (reporter contact hidden by default on case detail — reveal path undefined), OQ17-2 (Local Laws breach category taxonomy is illustrative, no backing list), OQ17-3 (no "Refer to Permits" outcome linking a closed case forward into Session 18's flow), OQ17-4 (team-held case assignment — claim step and note/action permissions undefined), OQ17-5 (RBAC scoping for the queue is a guess, not confirmed), OQ17-6 (no manual case-logging entry point built — how a phone-reported case enters the queue is undesigned).

OQ18-1 (permit rejection reason taxonomy is illustrative, no backing list), OQ18-2 (application record shape drawn for busking only — unconfirmed whether other permit types share it), OQ18-3 (fee has no payment-status tracking), OQ18-4 (single claim-and-decide modal vs. Sequence 17's two-step assign/action pattern — confirm intentional), OQ18-5 (public permit verification link/QR has no backing endpoint or citizen-facing host), OQ18-6 (OQ17-3's cross-domain routing between Local Laws and Permits still unresolved from this side too), OQ18-7 (registry Revoke action has no confirm-step modelled), OQ18-8 (ADMIN vs. supervisor/people-leader permission split within the management layer undefined), OQ18-9 ("Permits Admin" top-level nav entry not confirmed), OQ18-10 (mobile Look Up icon placement/RBAC-hidden-vs-disabled behaviour undefined).

OQ19-1 (move-on grounds/directive taxonomy is illustrative, extends OQ17-2), OQ19-2 (no backing data model/contract exists for a "Notice" record type), OQ19-3 (case-originated vs. ad-hoc field-issuance entry point relationship to Sequence 17 undefined), OQ19-4 (Breached → escalate-to-infringement has no backing workflow, deferred to Session 20), OQ19-5 (evidence minimum-photo count is a non-blocking recommendation, no policy basis), OQ19-6 (Notice Register RBAC scoping inferred by analogy, not confirmed against a real route), OQ19-7 (compliance-window durations are illustrative, not sourced from statute or config), OQ19-8 ("ID sighted: Refused" procedural consequence undefined).

~~OQ8-11~~ (Animal Management department variant not yet screened) — **resolved**: built as 8h-i–8h-iv above.

~~OQ2-3~~ (`enforcementmaps/tabs/` likely dead code) — **resolved/withdrawn**: confirmed live in Sequence 7 research as the officer-side PIN-issuance/No-Report workflow, now built out as Sequence 8 above.

~~OQ9-3~~ (CommandMAPS admin Mark-Up view not yet screened) — **resolved**: built as 9j–9m, a read-only team/branch-scoped compliance review surface (9j–9m above).

## Sequence 12-15 — Platform Admin (complete)

New surface, no repo source — every screen is net-new, owner-directed, same footing as 1a's tenant-landing screen. Scoping: a new platform-operator role sits above all 8 council-scoped roles; hidden top-level area inside CommandMAPS (not a separate tool); "departments" covers both meanings (domain-pack access per council, and literal org-chart teams).

### Sequence 12 — Shell & Municipality Directory
`Wireframes S12 - Platform Admin Shell and Municipality Directory.dc.html` · `docs/WF-S12 - Platform Admin Shell and Municipality Directory - Annotations.md` (backfilled 2026-08-12 — see compliance audit)
- 12a Platform Admin shell — global chrome (slate + Patrol Gold signal rule, icon-only rail)
- 12b Municipality directory — list (status pills, search, + Add municipality)
- 12c Single municipality — overview (sandbox-boundary explainer, domain-pack chips, first-admin account)
- 12d Platform Admin entry point (proposed root-domain sign-in — resolves OQ12-1)

### Sequence 13 — Onboarding Wizard
`Wireframes S13 - Onboarding Wizard.dc.html` · `docs/WF-S13 - Onboarding Wizard - Annotations.md` (backfilled 2026-08-12 — see compliance audit)
- 13a Step 1 — Council identity (name, subdomain slug, crest placeholder)
- 13b Step 2 — Domain-pack selection (8 packs, checkbox grid)
- 13c Step 3 — Seed first council admin (reuses 5c/5d's temp-password pattern)
- 13d Step 4 — Review & provision
- 13e Provisioned — success state

### Sequence 14 — Domain-pack Assignment & Sandbox Model
`Wireframes S14 - Domain Pack Assignment and Sandbox Model.dc.html` · `docs/WF-S14 - Domain Pack Assignment and Sandbox Model - Annotations.md` (backfilled 2026-08-12 — see compliance audit)
- 14a Domain packs — live council (toggle list)
- 14b Remove pack — destructive confirm (open-record impact warning)
- 14c Sandbox boundary — explainer diagram (isolated vs. shared, informational only)

Literal org-chart/team structure kept out of scope per OQ12-2, not built here.

### Sequence 15 — Cross-council Usage/Health Dashboard
`Wireframes S15 - Cross-council Usage and Health Dashboard.dc.html` · `docs/WF-S15 - Cross-council Usage and Health Dashboard - Annotations.md` (backfilled 2026-08-12 — see compliance audit)
- 15a Cross-council dashboard — default (KPIs, sortable council table, Degraded row)
- 15b Single-council health drill-in (degraded signal detail)

### Open questions — Platform Admin
OQ12-1 (platform-admin sign-in can't route through any council's `<council>.civicmaps.gov.au` subdomain per 1a's own model — 12d proposes a separate root domain). **Left unresolved by owner request (Session 16)** — no candidate confirmed; carries forward.

~~OQ12-2~~ (platform operator's hand in council org-chart) — **resolved (S16)**: platform operator gets full edit access to a council's org-chart/team structure, not domain-pack-only. Note: the owner-supplied target-state architecture (S01-TEN-006) requires platform administration not bypass tenant isolation implicitly — any future build of this must route edits through an audited action, not a silent override. Not yet built (still queued as Session 21).

~~OQ12-3~~ (municipality status set) — **resolved (S16)**: Active/Provisioning/Suspended confirmed as-is, no screen change needed.

~~OQ13-1~~ (subdomain slug uniqueness) — **resolved (S16)**: globally unique, immutable after provisioning. Patched into 13a's helper text.

~~OQ14-1~~ (open-record count per pack) — **resolved (S16)**: flagged as a real backend query to build; wireframe keeps the illustrative placeholder meanwhile. No screen change.

~~OQ15-1~~ (health-check criteria & usage metrics) — **resolved (S16)**: stays illustrative. Owner-supplied target-state architecture confirms no SLI/SLO/availability target exists anywhere in the current or target platform spec yet — nothing to bind the wireframe to. Revisit once that architecture work defines it.

### Open questions — general
~~OQ3-1~~ (`alert()` used for pulse-declined + form errors) — **resolved (S16), applied (S16b)**: split by kind — one-off confirmations (e.g. pulse-declined) become a transient toast; form-validation errors become an inline/persistent banner near the field, not a toast. Native `alert()` stays banned per the design system's Code 1/Code 2 rule regardless. Applied across S3 (3f), S5 (5h), S6 (6f), S8 (8j); S11 already compliant. OQ8-4's destructive-confirm half re-scoped to OQ5-2 (still open).

## Owner-supplied architecture context (Session 16)
Three docs uploaded (`uploads/arch_docs-*.md`): Section 01 (Authoritative Foundation), Section 02 (Current-State Assessment), Section 03 (Target-State Architecture — index/scaffold only, content not yet approved). These describe a much larger multi-tenant/multi-jurisdiction target architecture (Tenant/Organisation/Jurisdiction/Authority Realm model) than the wireframes' current "municipality" model. Useful as background for Platform Admin and future sessions; not adopted wholesale since Section 03 itself is unapproved scaffolding. Flag for the owner: worth a dedicated pass once the org-chart (Session 21) and cross-council (S12-15) surfaces need finer-grained tenancy concepts.

## Sequence 19 — Move-On Order & Notice Issuance (complete)

`Wireframes S19 - Move-On Order and Notice Issuance.dc.html` · `docs/WF-S19 - Move-On Order and Notice Issuance - Annotations.md`
Net-new, proposed (no repo source) — Local Laws domain, parallel to Sequence 8's officer-side issuance pattern but for a non-monetary directive rather than an infringement.
- 19a Patrol map — action row adds Notice (mobile, Local Laws-permissioned officers only)
- 19b New Notice — Step 1: Party & Grounds
- 19c New Notice — Step 2: Evidence & Officer Notes (non-blocking photo capture, GPS/time stamp per `system-policy.ts`)
- 19d New Notice — Step 3: Directive & Compliance Window
- 19e Step 4: Review & Issue
- 19f Issued Notice — record card (links to `Move-On Notice - Print Replica.dc.html`, own `doc_page` file, no barcode — not a payable instrument)
- 19g Compliance outcome — Complied / Breached (Breached's "Escalate to Infringement" shown disabled, deferred to Session 20)
- 19h CommandMAPS — Move-On Notice Register (read-only, branch/team-scoped by analogy to `actorHasScopeOverObject`)

OQ19-1–8 logged below.

## Sequence 20 — Infringement Issuance (Local Laws variant) (complete)

`Wireframes S20 - Infringement Issuance (Local Laws).dc.html` · `docs/WF-S20 - Infringement Issuance (Local Laws) - Annotations.md`
Fourth department variant of Sequence 8's 4-step Issue Infringement wizard (after parking/8d, Animal Management/8h, Rangers/8i). Only modelled entry point is escalating a Breached move-on notice from 19g — resolves OQ19-4.
- 20a Breached Move-On Notice — Escalate to Infringement (now active)
- 20b-i Step 1: Location & Party Details (new locked Related-Notice reference; Party left genuinely unidentified — the source notice never sighted ID)
- 20b-ii Step 2: Evidence & Officer Notes (same minimum/override pattern as 8d-ii/8h-ii/8i-ii)
- 20b-iii Step 3: Offence & Time (illustrative LL-009/$296 — no Local Laws rows in `offence-codes.ts`)
- 20b-iv Step 4: Review & Issue
- 20c Issued Infringement — record card (links to `Local Laws Infringement Notice - Print Replica.dc.html`, party-based, no vehicle block)
- 20d Move-On Notice record — closes the loop with a link to the escalated infringement; notice keeps its terminal Breached status

OQ20-1–5 logged below.

## Open questions — Sequence 20

OQ20-1 (no rule resolves issuing an infringement against a never-identified party — extends OQ19-8), OQ20-2 (LL-009/$296 illustrative — no Local Laws offence rows exist, extending OQ8-18/OQ8-21/OQ19-1), OQ20-3 (Time From locked to the breach-observation moment rather than the original notice's issue time — proposed convention, not backed by a rule), OQ20-4 (penalty formula illustrative, same footing as OQ8-14), OQ20-5 (a standalone/non-escalation entry point into this wizard is plausible but deliberately not drawn this session).

## Sequence 21 — Department/team org structure & permissions (complete)

`Wireframes S21 - Org Structure and Permissions.dc.html` · `docs/WF-S21 - Org Structure and Permissions - Annotations.md`
Net-new, proposed (no repo source) — council-level ADMIN-scoped config surface, distinct from Platform Admin's cross-council view (S12-15). Built directly from `DirectoryPage.tsx`'s existing branch/team/manager fields and `shared/roles.ts`'s real RBAC gate functions, not invented from scratch.
- 21a Organisation — Branch & Team Structure (admin chrome, first dedicated view of data implicit in 5a's flat list)
- 21b Team Detail — roster, supervisor pairing, RBAC-gated Remove (real rank-tie denial)
- 21c Add Team Member modal (branch-scoped picker, not disabled-but-visible)
- 21d New Branch modal (proposed, deliberately shown with no backing endpoint)
- 21e Permissions Matrix — full role × capability reference built from real exported gate functions/role sets
- 21f Unassigned Officers — orphan branch/team rows, visibility gated per `actorHasScopeOverObject`'s own "safe default: deny"

OQ21-1–6 logged below, including a fresh codebase finding (OQ21-6: two divergent `canResetPassword` implementations).

## Open questions — Sequence 21

OQ21-1 (no Organisation nav entry/route exists in real `AppShell.tsx` — same unconfirmed footing as OQ18-9), OQ21-2 (branch is a fixed seeded list, no create/rename/delete endpoint), OQ21-3 (`teamName` is a bare string, not a Team entity with an ID or cascading rename — extends OQ21-2), OQ21-4 (officers with null branch/team are invisible to every role below Admin/Compliance Lead/Dispatcher, per `actorHasScopeOverObject`'s own documented safe default), OQ21-5 (Role has no direct editor anywhere — fully derived server-side from Position via `POSITION_ROLE_MAP`), OQ21-6 (two functions both named `canResetPassword` exist with different logic — `shared/roles.ts`'s position-scope version is the one actually imported by `DirectoryPage.tsx`; `shared/password-reset-permissions.ts`'s rank-tier version isn't wired to any screen found — likely a stale duplicate, flagged for cleanup).

## Sequence 22 — Public Service Request Submission (complete)

`Wireframes S22 - Public Service Request Submission.dc.html` · `docs/WF-S22 - Public Service Request Submission - Annotations.md`
Net-new, proposed (no repo source) — opens Phase 2 (citizen-facing surfaces). Unauthenticated public web portal, mobile-browser frame (deliberately not EnforcementMAPS's native app chrome). Built as the entry point Session 17's Local Laws Intake Queue receives from, and as a separate unauthenticated companion to Code21's dispatcher-only creation flow (6a).
- 22a Public portal landing (crest lockup, Start a report CTA, disabled "Track an existing report" forward-ref)
- 22b Step 1 of 4 — Category selection (13b's real 8-pack list + Parking as the origin domain, Asset Inspections deliberately excluded)
- 22c Step 2 of 4 — Location & description (6b's real address-typeahead reused verbatim, new optional photo attach)
- 22d Step 3 of 4 — Your details (anonymous toggle — the front half of 17b.5's reporter-identity pattern)
- 22e Step 4 of 4 — Review & submit
- 22f Confirmation (LL-2026-##### reference number, per S17's own numbering convention)
- 22g Where it lands — reuses 17a's real queue-row markup with a new "Public (web)" reporter tag, making the roadmap's "entry point Session 17's queue receives from" framing literal

OQ22-1–7 logged below.

## Open questions — Sequence 22

OQ22-1 (no repo evidence of any public/unauthenticated submission surface or subdomain — invented by analogy to 1a's own precedent), OQ22-2 (only Local Laws has a built receiving queue; the other 7 categories submit with no confirmed landing screen, extends OQ17-2/OQ17-3), OQ22-3 (Parking's Code21 SR creation has no confirmed unauthenticated-caller endpoint, extends 6a), OQ22-4 (anonymous-toggle internal visibility policy undefined, informs OQ17-1 from the other side), OQ22-5 (photo attachment has no backing field on Session 17's Case model), OQ22-6 (reference-number prefixes for the 6 non-Local-Laws/non-Parking categories are unconfirmed guesses), ~~OQ22-7~~ ("Track an existing report" deliberately disabled) — **resolved**: built as Sequence 23 below.

## Sequence 23 — Status Tracking (complete)

`Wireframes S23 - Status Tracking.dc.html` · `docs/wireframes/WF-S23 - Status Tracking - Annotations.md`
Net-new, proposed (no repo source) — resolves OQ22-7. Citizen-facing, unauthenticated, same public mobile-browser frame as Sequence 22. Collapses two real backing status sets (Code21's real 11-state `SR_LIFECYCLE`/`LifecycleStatusPill` from the design-system bundle, and Session 17's Case status set) into one public 3-state vocabulary: Received → In Progress → Resolved.
- 23a Track a report — manual lookup (reference number + email; magic link is the default arrival path, this is the fallback)
- 23b Not found (inline banner, reuses the Session 16 `alert()`→banner sweep convention)
- 23c Multiple reports found (email-scoped list, mixed Case/Code21 records under one pill vocabulary)
- 23d Request status — core screen (3-step public tracker, Add more information / Withdraw actions)
- 23e Add more information (one-way note + optional photo, not a chat)
- 23f Withdraw this report (reason required, amber interaction-required banner, direct-to-terminal on submit)
- 23g Report withdrawn (neutral-grey terminal pill, distinct from Code 1 red)

OQ23-1–5 logged below.

## Open questions — Sequence 23

OQ23-1 (no lockout state drawn for Add-info/Withdraw once a report reaches Resolved), OQ23-2 (neither backing status set has a confirmed applicant-initiated-withdrawal contract distinct from staff-side cancellation/closure), OQ23-3 (withdrawal reason taxonomy is illustrative, no backing list), OQ23-4 (no email/notification template designed this session despite 23d's "you'll get an email" microcopy), OQ23-5 (23e's post-submission note has no backing field on either the Case model or a Code21 SR, extends OQ22-5).

## Sequence 24 — Internal Review / Appeal Request (complete)

`Wireframes S24 - Internal Review and Appeal Request.dc.html` · `docs/wireframes/WF-S24 - Internal Review and Appeal Request - Annotations.md`
Net-new, proposed (no repo source) — resolves OQ10-3. Citizen side reuses Sequences 22/23's public mobile-browser frame; internal side reuses Sequences 17/18's CommandMAPS admin chrome. Scoped to an already-issued infringement (PIN), a different record than Sequence 23's Case/SR tracker — lookup matches notice number + vehicle registration since Code21 carries no citizen contact field. The decision workflow's "Withdraw" branch maps directly onto voiding the PIN, the same real action and RBAC gate (`canVoidPin`, `shared/roles.ts`) Sequence 7's Void PIN modal (7f) already models.
- 24a Find your infringement notice — manual lookup (notice # + vehicle rego)
- 24b Notice found — detail (real offence-codes.ts values) & Request a Review CTA, disabled Pay CTA forward-referencing Session 25
- 24c Request an Internal Review — form (grounds, explanation, evidence, first citizen-identity capture tied to a PIN)
- 24d Review request submitted — confirmation (RR-2026-##### reference)
- 24e Infringement Review Queue (CommandMAPS admin, proposed "Review Requests" nav entry)
- 24f Review Request Detail — Submitted, unassigned
- 24g Record Decision modal (Uphold / Withdraw — Withdraw branch reuses 7f's Void PIN action & RBAC gate)
- 24h Review Request Detail — Decided, audit trail (Voided PIN, closes the loop 10d flagged)

OQ24-1–6 logged below.

## Open questions — Sequence 24

OQ24-1 (no rule confirms whether a review request pauses the due date or enforcement action), OQ24-2 (extends OQ7-2: void-eligibility requires Code21 status exactly COMPLETED, not reachable once CLOSED — collides with a review request arriving after closure), OQ24-3 (Review Requests queue RBAC scoping inferred by analogy to `actorHasScopeOverObject`, not confirmed, extends OQ19-6), OQ24-4 (no Review Request record model/endpoint/nav entry exists anywhere in the repo), OQ24-5 (grounds-for-review taxonomy and 10-business-day SLA are illustrative), OQ24-6 (no statutory/limitation window modelled for how long after issuance a review can be lodged).

## Sequence 25 — Payment Portal (complete)

`Wireframes S25 - Payment Portal.dc.html` · `docs/wireframes/WF-S25 - Payment Portal - Annotations.md`
Net-new, proposed (no repo source — confirmed by full-repo search: no payment/billing/gateway code exists anywhere). Citizen-facing, unauthenticated, reuses Sequences 22/23/24's public mobile-browser frame.
- 25a Payment portal landing (choose infringement vs. permit fee)
- 25b Pay an infringement — find your notice (reuses 24a's lookup fields)
- 25c Infringement — review & pay (reuses 24b's notice 202608042/$155, card-only payment form)
- 25d Payment received — infringement receipt (new "Paid" status, proposed)
- 25e Pay a permit fee — find your application
- 25f Permit fee — review & pay (new illustrative application PL-PERMIT-2026-00091, Footpath Trading, $120 — Session 18's real fee value)
- 25g Payment received — permit issued
- 25h Payment declined (shared failure state, reuses the set's existing red error-banner convention)

Also patched: Sequence 24's 24b "Pay this infringement" CTA, previously disabled with a "Coming in a future session" note, now links live to 25c pre-resolved on the same notice.

OQ25-1–5 logged below.

## Open questions — Sequence 25

OQ25-1 (Session 18's 18d treats permit approval and issuance as the same moment, no fee-payment gate modelled — this session assumes an interim "Approved, fee due" state that doesn't exist as a drawn S18 screen, extends OQ18-3), OQ25-2 (no payment gateway/PSP selected — card-only, no BPAY/phone/in-person alternative, magic-link arrival path asserted but not built), OQ25-3 ("Paid" is a new proposed status, no backing value in the real SR_LIFECYCLE or this project's own PIN/permit models, extends OQ8-13/OQ18-3), OQ25-4 (no refund/payment-plan flow — a Sequence 24 Withdraw decision against an already-paid notice has no reconciliation path, extends OQ24-2), OQ25-5 ("card details aren't stored" asserts a tokenised/PCI-compliant flow with no real integration decision behind it).

## Annotation-completeness audit — 2026-08-14

Ran the reconciliation the standard requires (every graphic marker \u2194 exactly one document row) across the audit's named range, Sequences 10\u201316 and 19\u201325. Real inventory: **13 sequences, not 14** \u2014 Sequence 16 was never built and has no reserved slot; the numbered set is 1\u201315, 17\u201325 (this was already established by the 2026-08-12 audit; re-confirmed by direct inspection of the file listing and the roadmap doc, not assumed). All 13 already had a companion `WF-Sn ... - Annotations.md` document from earlier sessions \u2014 the ~90-screen "no annotation document at all" gap the audit describes was the 2026-08-12 state, already closed by that session's own backfill of S10\u2013S15; nothing in the current project matches that description any more.

**Fixed this session:** Sequence 24 had 3 markers with no annotation row \u2014 24g.2 (Decision Notes field) and 24h.2/24h.4 (Decision Notes echo, Decided By). All three written; 24g and 24h now reconcile exactly.

**Confirmed clean (marker count = entry count, pairing checked, not just totals):** S10 (10/10), S11 (13/13), S12 (6/6), S13 (6/6), S14 (3/3), S15 (3/3), S19 (16/16), S20 (12/12, incl. 4 unmarked "\u2014" narrative rows the document's own convention allows for design notes not tied to a badge), S21 (15/15), S22 (17/17), S23 (12/12), S25 (29 markers across 8 screens + 6 markers across Turn 2's 6 tablet/laptop screens \u2014 the Turn 2 table uses compound rows covering two screens each, which reconciles correctly on manual read though an automated per-screen count misses it).

**Observed, not actioned (outside this session's S10\u201316/S19\u201325 scope):**
- Sequence 1's oldest four screens (1a, 1b, 1c, 1g) predate the shared `.mk` marker convention \u2014 their annotation doc cites numbered points (e.g. `1a.1`\u20135) with no corresponding marker on the graphic at all. Confirmed by direct inspection, not inferred. A dedicated pass would need to either add markers to those four screens or accept prose-only annotation for them as a documented exception.
- A first-pass automated count also flagged possible marker/entry mismatches on S2, S3, S5, S6, S8, S9, S18 and the FF cross-cutting file. Spot-checking S20 (in-scope) showed the same pattern is usually a false positive \u2014 the documents' own "\u2014" convention for unmarked narrative rows, which a naive counter misreads as a gap. These seven files were not individually re-verified by hand this session (out of the requested scope) \u2014 flag for a dedicated marker\u2194entry parity pass across S1\u2013S9/17/18/FF if full-set parity is wanted, using the per-screen (not per-file) comparison method used here rather than a raw count.

## Marker↔entry parity pass — S1–S9/17/18/FF, 2026-08-14

Followed up the audit above with the dedicated parity pass it flagged. Precise per-screen diff (marker numbers present on the graphic vs. entry numbers in the doc, not just counts) across all nine files.

**Fixed:** two real gaps where a marker existed with no entry — **5h.3** (Create Employee button, S5) and **9m.1/9m.2** (header bar, Digital Capture Review panel, S9's tablet screen — replaced a screen-level note that didn't map to either marker with two proper per-marker rows).

**False positives resolved, no change needed:** every other apparent mismatch (S1, S2's 2d, S3's 3b, S5's 5e, S6's 6c/6d, S8's 8a/8c/8e/8h-iii/8h-iv/8i-iii/8i-iv, S9's 9b/9d/9e/9l, S18's 18e/18f/18j/18k/18n, FF's 2d-laptop) turned out to be one of three legitimate, already-established patterns, confirmed by direct read: a compound row covering two marker numbers under one entry (e.g. "9l.1–9l.2"), a design-decision/behavioural note not tied to any single badge (e.g. 3b.3's responsive-width note), or a screen whose entries describe a separate linked artefact's own markers (8g, 18e/18f link out to their own print-replica/record-card files).

**Correction, 2026-08-14 (later same day):** the "Sequence 1 predates the `.mk` convention, no markers exist" finding above was wrong. Re-inspection for the owner-approved S1 marker retro-fit found 1a (5), 1b (5), 1c (2) and 1g (4) already carried fully correct, correctly-numbered markers pairing 1:1 with their annotation entries — they used one-off inline styling that duplicated every `.mk` property instead of the shared class, which is why the earlier `class="mk"` search missed them. See the retro-fit entry below.

## Sequence 1 marker normalization — 2026-08-14 (owner-approved retro-fit)

1a, 1b, 1c and 1g all already had correct, correctly-numbered `.mk`-equivalent markers pairing exactly with their annotation entries — 1a (5/5), 1b (5/5), 1c (2/2), 1g (4/4) — implemented as inline style duplicating every `.mk` property rather than the shared class. Normalized all 16 markers across the four screens to `class="mk"` with only positional (top/right/left) inline overrides, identical in markup to 1d/1e/1f/1h and every other sequence. No entries changed, no marker renumbered or repositioned, no frame or layout touched — pure markup normalization. Reconciliation: every marker in Sequence 1 now uses `class="mk"` and pairs 1:1 with its document entry; no screens left unmarked. `div` balance unaffected (no divs added or removed).

## Sequence 26 — PlateWatch: Segment Finder and Capture (complete)
`Wireframes S26 - PlateWatch Segment Finder and Capture.dc.html` · `docs/wireframes/WF-S26 - PlateWatch Segment Finder and Capture - Annotations.md`
Source: `CivicMAPS/platewatch` @ `ccr-6bf29962-xm7olc` (`home.ts`, `listDetail.ts`, `scan.ts`). Surface: EnforcementMAPS module (owner decision 22/11/2026). Companion assessment: `docs/wireframes/PlateWatch Design-System Assessment - 2026-11-22.md`.
- 26a Digital chalking — segment finder (from PlateWatch Home)
- 26b Segment detail — restrictions & tracked vehicles
- 26c Live camera — manual capture (proposed SOS in camera top bar)
- 26d Confirm plate — editable reading & capture metadata
- 26e Near match — compare before checking (bottom sheet; replaces unstyled dialog)
- 26f Live camera unavailable — device-camera fallback
- 26g Confirm plate — blocking validation as persistent banners (replaces toasts)
- 26a-tablet / 26a-laptop Finder + segment detail master/detail; 26c-tablet camera with docked last-result panel. 26d–26g layout-identical.

## Open questions — Sequence 26
OQ26-1 Authority Context content (OWNER VALIDATION) · OQ26-2 module name · OQ26-3 red outside Code 1 / destructive actions / remaining toasts · OQ26-4 SOS over full-screen capture · OQ26-5 list ownership in eMAPS · OQ26-6 "Dismiss" rename · OQ26-7 "Overdue" label vs "Recheck due" · OQ26-8 GPS accuracy tones · OQ26-9 on-screen date format · OQ26-10 laptop capture path (PlateWatch web vs WF-S9 9h) · OQ26-11 segment map source · OQ26-12 Text reader · OQ26-13 40 px chips (build note) · OQ26-14 placeholder segments.

## Sequence 27 — PlateWatch: Check Results and Decisions (complete)
`Wireframes S27 - PlateWatch Check Results and Decisions.dc.html` · `docs/wireframes/WF-S27 - PlateWatch Check Results and Decisions - Annotations.md`
- 27a First sighting recorded — allowance started
- 27b Re-sighting — within allowance (blue, was amber)
- 27c Overstay — payment check & officer-confirmed Issue Infringement hand-off (amber, was red; hand-off proposed)
- 27d Permit valid — linked allow list exemption
- 27e Restriction not in force — nothing recorded
- 27f Possible earlier sighting — same or different vehicle (source path unreachable, OQ27-3)
- 27g Hot list match — officer-safety interrupt with Acknowledge (proposed; colour OQ27-1)
- 27c-tablet Overstay side-by-side. Laptop not drawn (depends on OQ26-10).

## Open questions — Sequence 27
OQ27-1 hot-list colour / Code-1 classification · OQ27-2 hot lists in eMAPS (privacy, notify) · OQ27-3 unreachable `timed_possible` result in `scan.ts` · OQ27-4 live payment check · OQ27-5 vehicle-permit source · OQ27-6 Issue Infringement enable rule and pre-fill.

## Owner decisions — 23/11/2026 (PlateWatch)
- **OQ27-1 resolved:** Code 1 = duress or man-down only. Hot-list sighting = warning + dynamic risk assessment → amber persistent interrupt (as drawn).
- **OQ26-1 resolved:** Authority Context as drawn; outside a council package the council name falls back to **CivicMAPS**.
- **OQ26-5 resolved:** officers cannot edit system-applied lists; an officer may create and edit a list that lasts for that day only. 26b now shows a `SYSTEM` tag instead of ✎. Open detail for S29: expiry boundary and fate of sightings on expired officer lists.
- Proposed-but-unbuilt behaviours awaiting a build decision: hot-list Acknowledge (27g.5), manual payment-check confirmation (27c.4), Issue infringement hand-off (27c.5), tracked look-alikes → Possible earlier sighting (27f / OQ27-3).

## Session handoff — 23/11/2026
Next session starts from `docs/wireframes/HANDOFF - PlateWatch Wireframe Build-out - 2026-11-23.md`. Source branch moves to `claude/platewatch-import-lists-restore-fovwsv` @ `2184809`. Sequence plan **renumbered**: S28 Look-alike Plates, S29 Hot-list Acknowledge and CommandMAPS Alert, S30 Payment Check and Offence 701/702, S31 Issue Infringement Workflow (+ requirements doc), S32 Permits, Exemptions and Known Vehicles, S33 Patrol Mode and Review Queue (was S28), S34 Evidence Record, Lists and Settings (was S29). The S28/S29 descriptions under "Next set" below are superseded by this numbering. Builder tools: `_tools/platewatch-wireframes/`.

## Sequence 28 — PlateWatch: Look-alike Plates (complete)
`Wireframes S28 - PlateWatch Look-alike Plates.dc.html` · `docs/wireframes/WF-S28 - PlateWatch Look-alike Plates - Annotations.md`
Source: `CivicMAPS/platewatch` @ `2184809` (`scan.ts` `check()`, `resolvePossible()`, `hotAlert()`; `plate.ts` `comparePlates()`; `engine.ts`). Owner work item 1.
- 28a Confirm plate — look-alike detected before Check (entry point, amber VERIFY)
- 28b Possible earlier sighting — one timed candidate (refresh of 27f, side-by-side evidence)
- 28c Possible earlier sighting — several candidates
- 28d Linked as same vehicle — overstay result with link note
- 28e Hot-list look-alike — verify form of the interrupt (never dropped)
- 28f Permit look-alike — check the displayed permit (never exempts)
- 28g Patrol review — same routing from the review queue
- 28h Record — look-alike link in the timing timeline
- 28b-tablet / 28c-tablet comparison layouts. Others layout-identical; laptop OQ26-10.

## Open questions — Sequence 28
~~OQ28-1~~ resolved: add look-alike classes (R · P decided; A · 4, F · E, N · M proposed) — code change pending · OQ28-2 correct the stored plate on "Same vehicle"? (proposed no) · OQ28-3 auto-resolution (proposed none) · OQ28-4 notify on "Not the hot-list vehicle"? · OQ28-5 undecided capture lost if app closes · OQ28-6 registration on a linked sighting · OQ28-7 keep all candidates on the record · OQ28-8 pre-check hint for hot-list look-alikes.

## Sequence 29 — PlateWatch: Hot-list Acknowledge and CommandMAPS Alert (complete)
`Wireframes S29 - PlateWatch Hot-list Acknowledge and CommandMAPS Alert.dc.html` · `docs/wireframes/WF-S29 - PlateWatch Hot-list Acknowledge and CommandMAPS Alert - Annotations.md`
Source: `scan.ts` `hotAlert()`; banner model `commandmaps/src/features/dashboard/Code1Banner.tsx` (S3 3b). Owner work item 2.
- 29a Hot list match — must acknowledge (Next scan disabled; update of 27g)
- 29b Acknowledged — soft Code 1 raised with dispatch and the compliance coordinator; respond by radio
- 29c Acknowledged offline — alert queued, retrying
- 29d Hot-list entry log for the plate
- 29e CommandMAPS laptop — amber flashing SOFT CODE 1 · HOT LIST banner stacked below Code 1 (reduced-motion: steady border)
- 29f CommandMAPS laptop — acknowledged: steady banner awaiting the officer's radio response (RADIO OK / ESCALATE)
- 29g CommandMAPS laptop — sighting detail (evidence, map pin, entry log)
- 29i CommandMAPS laptop — radio response logged: closed for both recipients
- 29j CommandMAPS laptop — escalate to hard Code 1 (confirm)
- 29k CommandMAPS laptop — escalated: hard Code 1, as if the officer pressed duress
- 29h CommandMAPS tablet — banner on two lines, panel collapsed

## Open questions — Sequence 29
OQ29-1 radio response from either recipient closes both (OWNER VALIDATION) · ~~OQ29-2~~ resolved: soft Code 1, radio response, manual escalation to hard Code 1 · OQ29-3 tell the officer when a recipient acts · OQ29-4 officer number in the development build · OQ29-5 retention of hot-list logs · ~~OQ29-6~~ resolved: dispatch + compliance coordinator · OQ29-7 radio fallback copy · OQ29-8 many open banners · OQ29-9 who may escalate / reason required · OQ29-10 banner label and close-on-radio change (OWNER VALIDATION).

## Sequence 30 — PlateWatch: Payment Check and Offence 701 / 702 (complete)
`Wireframes S30 - PlateWatch Payment Check and Offence 701-702.dc.html` · `docs/wireframes/WF-S30 - PlateWatch Payment Check and Offence 701-702 - Annotations.md`
Source: `scan.ts` `paymentCard()`; `payment.ts`; release rule `com-rule-82826649` (2P metered). Codes per City of Melbourne: 701 = r 205, 702 = r 207. Owner work item 3. Decision table in the annotations.
- 30a Payment check on the first scan (paid + timed space)
- 30b Paid session saved — paid to beside allowance end
- 30c No payment found — 702 at the first scan
- 30d Re-scan — allowance exceeded, paid to valid → 701
- 30e Re-scan — paid to reached first → 702
- 30f All-day paid parking → 702 (representative segment)
- 30g Record — payment check block
- 30a-tablet form beside evidence.

## Open questions — Sequence 30
OQ30-1 top-up · OQ30-2 expired paid to at first check · OQ30-3 ticket number · ~~OQ30-4~~ resolved: 5 min grace after paid to · OQ30-5 both reached · OQ30-6 timing after 702-at-first-scan · OQ30-7 typed space type (today description text only) · OQ30-8 offence table and penalties from council data (S8's `$117` is representative) · OQ30-9 check mandatory before Next scan? · OQ30-10 paid-only restriction model.

## Sequence 31 — PlateWatch: Issue Infringement Workflow (complete)
`Wireframes S31 - PlateWatch Issue Infringement Workflow.dc.html` · `docs/wireframes/WF-S31 - PlateWatch Issue Infringement Workflow - Annotations.md` · requirements `docs/wireframes/PlateWatch - Issue Infringement Requirements - 2026-11-23.md` (IR-1–IR-26, hand-off JSON Schema, audit events, traceability)
Wizard model: S8 8d-i–8d-iv. Owner work item 4.
- 31a Hand-off confirmation from the overstay / 702 result
- 31b Step 1 Location & vehicle — pre-filled
- 31c Step 2 Evidence & notes — sighting images pre-attached
- 31d Step 3 Offence & time — 701 preselected, time from locked
- 31e Step 4 Review & issue
- 31f Issued — PIN ISSUED, timing closed as issued (links S8 8g print replica)
- 31g Issue states — issued offline (PIN on device, print allowed, sync queued), missing evidence, plate changed
- 31h Record after issue — locked evidence and notes, Void infringement…
- 31i Void — void & reissue (no approval) or void only (approval)
- 31j Void only — awaiting supervisor approval
- 31k Reissue — new number allocated, original linked
- 31m Reissued — original voided in the same step
- 31l CommandMAPS laptop — supervisor approves void-only requests
- 31c-tablet / 31e-tablet.

## Open questions — Sequence 31
~~OQ31-1~~ resolved: queue, never block · OQ31-2 "plate checked on the vehicle" always or only with a link · ~~OQ31-3~~ resolved (revised): void with reissue needs no approval; void only needs approval · OQ31-4 new timing after issue · OQ31-5 both 701 and 702 · OQ31-6 development build · ~~OQ31-7~~ resolved: 20-digit I-N per the CivicMaps-rebuild decision record · ~~OQ31-8~~ resolved: PIN produced on device, print allowed offline, syncs on reconnect · ~~OQ31-11~~ resolved by the decision record (officer + date + sequence, one active key per officer) · OQ31-12 printed offline then rejected by the server (DECISION REQUIRED) · OQ31-13 999/day and 72 h window · OQ31-9 which reasons go to reissue vs void only · ~~OQ31-10~~ resolved: same step.

## Owner decisions — 23/11/2026 (S28–S31 follow-up)
- **OQ28-1:** extend look-alike pairs with logical OCR examples (O↔0, P↔R, …). R · P added; A · 4, F · E, N · M proposed. Build: `plate.ts` `LOOSE_MAP` + `PlateRules.java` `LOOSE` + vectors in `plate-readings.tsv`.
- **OQ29-2:** an acknowledged hot-list sighting is a **soft Code 1** to dispatch and the compliance coordinator only; the officer must respond by radio; with no response either can escalate to a **hard Code 1**, fired as if the officer pressed duress.
- **OQ29-6:** recipients = compliance coordinator (or equivalent) + dispatch.
- **OQ30-4:** 5-minute grace after paid to before 702.
- **OQ31-1:** offline → queue to infringement, never block.
- **OQ31-8:** the infringement still issues offline; the PIN is produced on the device; printing is allowed once all required fields are populated; the queued infringement syncs to the system when the connection returns.
- **OQ31-3 (revised):** a void followed by a reissue needs no approval (the void is part of the reissue); a void with no reissue needs supervisor approval. Reasons from the council list (officer error, permit displayed, incorrect offence, incorrect vehicle details, non-conforming signage).
- **Infringement number:** follow `TechCorp25/CivicMaps-rebuild` `docs/architecture/decisions/infringement-number-generation.md` (approved by merge PR #79; implemented PR #82): 20-digit `OOOOO YYMMDD SSS TTTT CC`, allocated and signed on the officer's handset when the infringement starts, verified by the server, offline window 72 h. The `PIN-2026-…` examples in S7 and S8 are out of date (not redrawn).

## Reconciliation with `2184809`
WF-S26 and WF-S27 each carry a "Reconciliation with 2184809" section listing where the code now differs from the drawings and which sequence covers it (not redrawn).

## Sequence 32 — PlateWatch: Permits, Exemptions and Known Vehicles (complete)
`Wireframes S32 - PlateWatch Permits, Exemptions and Known Vehicles.dc.html` · `docs/wireframes/WF-S32 - PlateWatch Permits, Exemptions and Known Vehicles - Annotations.md`
Drawn from code on `main` @ `02be1ef`.
- 32a Permit pop-up — valid, applies here · 32b expired permit (owner red exception) · 32c Exempt here result
- 32d Dismiss offence alert — reasons · 32e disability → 2 × allowance · 32f statutory restriction (emergency only)
- 32g Known vehicle check (next day) · 32h Tagged vehicles (development build) · 32i CommandMAPS tag removal (laptop, proposed)

## Open questions — Sequence 32
~~OQ32-1~~ closed by owner decision 23/11/2026 (valid / expired + scope) · OQ32-2 *Confirmed* copy says "no timer" for disability (OWNER VALIDATION) · OQ32-3 tags not synced, CommandMAPS removal needs sync + reasons (DECISION) · OQ32-4 draw foreshore / permit-zone variants (DECISION) · OQ32-5 expired-permit red reported by `checks.py` by design.

## Sequence 33 — PlateWatch: Patrol Mode and Review Queue (complete)
`Wireframes S33 - PlateWatch Patrol Mode and Review Queue.dc.html` · `docs/wireframes/WF-S33 - PlateWatch Patrol Mode and Review Queue - Annotations.md`
- 33a Native overlay — walking patrol, Multi (SOS proposed) · 33b first-use capture-mode explainer (proposed, Vert discovery) · 33c vehicle patrol, Single, zoom slider
- 33d Review queue — confirm a patrol capture · 33e dismissing a hot-list plate · 33f Dismissed captures

## Open questions — Sequence 33
OQ33-1 first-use explainer (DECISION) · OQ33-2 SOS over the native overlay, carries OQ26-4 (DECISION) · OQ33-3 status pill on the hot-list dismiss confirm (OWNER VALIDATION).

## Sequence 34 — PlateWatch: Evidence Record, Lists and Settings (complete)
`Wireframes S34 - PlateWatch Evidence Record, Lists and Settings.dc.html` · `docs/wireframes/WF-S34 - PlateWatch Evidence Record, Lists and Settings - Annotations.md`
- 34a Scan record — evidence and timing (map tile proposed) · 34b edit plate and recheck · 34c metadata, integrity, share / delete
- 34d New timed list for today (officer list) · 34e Import lists (development build)
- 34f Settings — device and permissions (Android permission health proposed), display, scanning · 34g diagnostics, officer, list rules, retention, backup · 34h Text reader
- 34a-tablet record with evidence beside timing

## Open questions — Sequence 34
OQ34-1 map tile on the record (DECISION) · OQ34-2 Android permission health on the APK (DECISION) · OQ34-3 officer-list expiry and the report-missing-restrictions path, carried from LIST-RULES / OQ26-14 (OWNER VALIDATION) · OQ34-4 officer-list notice copy.

## Sequence 35 — PlateWatch: Today Summary, Alerts and Scan History (new, all proposed)
`Wireframes S35 - PlateWatch Today Summary, Alerts and Scan History.dc.html` · `docs/wireframes/WF-S35 - PlateWatch Today Summary, Alerts and Scan History - Annotations.md`
Owner direction 29/11/2026: new pages from the Vert ALPR screenshots (Drive folder `1te1OflQzYNkrwELdKedL1dk5KjR-RXOH`), Vert treated as discovery.
- 35a Digital chalking home with today summary · 35b Alerts today · 35c Scan history by day + plate search · 35d one day with map
- 35e Plate search results · 35f scans for a plate · 35g lists for a plate · 35d-tablet map beside list

## Open questions — Sequence 35
OQ35-1 adopt / placement (DECISION) · OQ35-2 all-time totals are CommandMAPS reporting (OWNER VALIDATION) · OQ35-3 one search field or two (DECISION) · OQ35-4 which outcomes are alerts (DECISION) · OQ35-5 history is device-only and retention-bound (OWNER VALIDATION).

## Session — 29/11/2026
Vert ALPR screenshots (35 files) imported from Google Drive and used as discovery for S33–S35. Source moved from `claude/platewatch-import-lists-restore-fovwsv` @ `2184809` to `main` @ `02be1ef` (26/11/2026), which includes the S28–S31 build and the hot-list CODE 1 / SAFE & CLEAR change (25/11/2026). Builders: `_tools/platewatch-wireframes/build_s32.py`–`build_s35.py` (markers and annotation rows written together, `ann.py`).

## Revision — S27 / S30 rev B: automatic payment lookup (29/11/2026)
Owner direction: payment is looked up automatically in the connected payment system on every scan (first and second); no payment, or an expired session with its from / to times, is shown on the scan card; when the lookup cannot run the card reads **PAYMENT API OFFLINE · MANUAL PAYMENT CHECK REQUIRED**, non-blocking (officer continues, checks later or at the second scan). S27 27a, 27b, 27c, 27c-tablet redrawn (OQ27-4 resolved); S30 redrawn as 30a–30h + 30g-tablet (manual form now the offline fallback, 30g; OQ30-9 resolved; new OQ30-11–14). Requirements IR-7 revised. **OQ30-11 resolved (owner, 29/11/2026):** the lookup returns the vehicle's 24-hour payment history with each payment's parking area and linked segment + side; a payment for another area is *no valid payment* at the scan and the last valid payment is saved to that scan record (new 30i). **OQ30-13 resolved:** manual check and lookup disagreeing needs a manual approval (plate re-checked), the chosen result embedded in the scan record (new 30j; approved by the officer, no supervisor step — OQ30-15 resolved). **OQ30-14 resolved:** "PAYMENT API OFFLINE" is the only field message; no reason shown. **Scan workflow rule (owner):** an end-to-end chalking workflow needs two scans of the same plate in the same segment and parking area ID; a scan elsewhere closes the earlier timing and starts again, all scans kept in the plate history (new 27h; code matches per list only — build change). Rev A pages and annotations in `superseded/`. Code still has the manual form with a test-provider button (`scan.ts` `lookupPayment()`): build change not yet made.

## Next set — not yet scheduled

S32–S35 are drawn. Owner decisions on OQ32–OQ35 (above) come next, then any redraws they cause.

Earlier candidates still open:
 an owner decision on OQ25-1 (Session 18's approve-vs-issue sequencing gap), a CommandMAPS-side payment reconciliation/refund view (closes OQ25-4), a dedicated S1–S9/17/18/FF marker↔entry parity pass (see audit above), or a fresh scoping pass per `docs/wireframes/Roadmap - Sequences 16-25.md`.
