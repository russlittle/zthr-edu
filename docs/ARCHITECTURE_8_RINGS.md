# ZTHR EDU — Complete 8-Ring Ecosystem Architecture

## Concentric Ring Map (Center Outward)

```mermaid
flowchart TB
  R0["Ring 0 · ZTHR Core\nRLS/RBAC · FERPA/HIPAA/GLBA Compartments\nAGM Dual-Store · Double-Entry & Evidence Ledger · Graph · Metrology"]
  R1["Ring 1 · Single-College OS (Main + Satellite Campuses + Regional Centers)\nCanon · Bench (3-Variant Mobile LMS + Testing + CPL + IRR) · Pathway\nBeacon (Success Matrix + Early Alerts) · Enroll · Ops (Clinicals/Labs/Bookstore/Library/Duplicating)\nLedger (Finance/FinAid/Grants/HR/Payroll/Chargebacks) · Infra (IT/Licenses) · Pulse (Statutory/IR)"]
  R2["Ring 2 · ZTHR System\nMulti-College Consortium · State System · Cross-Registration\nShared Clinical/Lab Pools · Statewide Transfer Graph · Inter-College FTE Settlement"]
  R3["Ring 3 · ZTHR Bridge\nK–12 Dual Enrollment & CTE Articulation\nEmployer Competency & Apprenticeship Loop · WIOA / OJT"]
  R4["Ring 4 · ZTHR Passport\nStudent-Owned Cryptographic Learning & Competency Record (LCR)\nInstant Outcome-Level Transfer Equivalency · Zero-Fee Credentials"]
  R5["Ring 5 · ZTHR Commons\nApache-2.0 / CC-BY Open Curriculum & Calibrated Gauge Exchange\nCross-College Krippendorff α Telemetry · Zero-Textbook-Cost OER"]
  R6["Ring 6 · ZTHR Observatory\nPrivacy-Preserving Federated Retention & Barrier-Intervention Research Network"]
  R7["Ring 7 · ZTHR Twin\nPolicy, Tuition, FinAid, Funding-Formula & Schedule Digital Twin Simulator"]
  R8["Ring 8 · ZTHR Civic\nCross-Sector Public Infrastructure OS (K–12 · Workforce Boards · Human Services · Health Training)"]

  R0 --> R1 --> R2 --> R3 --> R4 --> R5 --> R6 --> R7 --> R8
```

---

## Ring 0 — `ZTHR Core` (The 5-Primitive Institutional Kernel)

Every capability in Rings 1–8 composes from five kernel primitives:

1. **Identity, SSO/IdP & Compartment Gate**:
   - Built-in OIDC/SAML2 + MFA + database-enforced **Row-Level Security (RLS)** and **RBAC**.
   - **FERPA Compartment**: Scopes rosters/records by legitimate educational interest; masks directory opt-outs automatically.
   - **HIPAA Compartment**: Isolates clinical health/immunization/accommodation files (`clinical_clearance: cleared | pending` exposed to schedulers; zero raw medical exposure).
   - **GLBA & Payroll Compartment**: Isolates ISIR/tax/compensation tables from academic users.
   - **Automatic Audit Receipts**: Every sensitive read/write/export logs silently to the ledger.
2. **AGM Dual-Store Spine**:
   - `governing.db` (Locked Standards): State Board rules, accreditor outcomes, rubrics, prerequisite graphs, tax/Title IV tables, license limits.
   - `working.db` (Free Execution): Faculty course shells, AI-drafted study guides, Student Companion chats, provisional schedules.
3. **Immutable Double-Entry & Evidence Ledger**:
   - Hash-chained append-only postings for credits, grades, financial transactions, chargebacks, referrals, and asset/license allocations.
4. **Effective-Dated Dependency, Taxonomy & Capacity Graph**:
   - First-class `campus_id` / `site_id` support for main campuses, satellite campuses, and regional centers.
   - Typed capability nodes for programs, courses, outcomes, prerequisites, rooms/labs, clinical slots, supports, and software entitlements.
5. **Metrology & Closed-Loop Dispatch Engine**:
   - Constructive Alignment validator, blind multi-family AI + human peer **Inter-Rater Reliability (Krippendorff's $\alpha$)**, and barrier-to-resource matching.

---

## Ring 1 — The Single-College Operating System (Standalone or Unified)

Ring 1 is engineered so a single community college (across its main campus, satellite campuses, and regional centers) can run its entire institution with **zero commercial enterprise SaaS**, or adopt individual modules via clean REST/Event adapters.

### 1A. `ZTHR Canon` — Curriculum, Outcomes & Academic Governance
- **Research Spine**: Backward Design (*Wiggins & McTighe, 2005*), 2D Revised Bloom's Taxonomy (*Anderson & Krathwohl, 2001*), Constructive Alignment (*Biggs, 1996*), and AAC&U VALUE-style rubrics (*Rhodes, 2010*).
- **Top-Down Lock**: Works backward from State Licensing Boards (e.g., State Board of Nursing / NCLEX-RN), Programmatic Accreditors (ACEN, CAAHEP, ABET), Institutional Accreditors (HLC, Middle States, SACSCOC), and State Gen Ed Transfer Frameworks.
- **Single-Source Generation**: Automatically drives the **Academic Catalog**, **Public Program Web**, **Degree Audit Rules**, **Term Schedule requirements**, **Bookstore adoptions**, and **Accreditation Evidence Packets**.
- **Academic Freedom Boundary**: Locks *what* must be learned and the *evidence bar*; never dictates *how* faculty teach.

### 1B. `ZTHR Bench` — Mobile-First LMS, 3 Course Variants, High-Stakes Testing, IRR & Generic CPL
- **Mobile-First (`360px+`)**: Offline-resilient drafts, photo/voice artifact upload for clinical/CTE/handwritten work, thumb-friendly formative checks.
- **3 Prebuilt, Student-Ready Course Variants** (guaranteed alignment for part-time/adjunct faculty & student success):
  1. *Structured & Scaffolded (Default)*: Weekly paced modules, worked examples, mandatory low-stakes checks, `Beacon` hooks.
  2. *Applied / Studio & Lab*: Authentic case/clinical/CTE artifacts from Week 1 with iterative critique.
  3. *Accelerated / Competency-Based*: Diagnostic pre-checks + direct mastery demonstration for working adults.
- **High-Stakes Testing**: Accommodations/extended timers, idempotent autosave, lockdown/proctoring hooks, forensic audit trail.
- **Student Companion Agents** (strict anti-ghostwriting lock):
  - *Socratic Tutor*, *Pre-Submission Rubric Proofreader*, *Syllabus-Aware Advocate* (cites exact syllabus late-work policies & options), and *Accountability Partner*.
- **Blind Assessment IRR (Gauge R&R)**: De-identified artifacts scored by blind multi-family AI + stratified human faculty samples; measures Krippendorff's $\alpha$ to grade *the assessment instrument itself*.
- **Generic CPL Engine**: Evaluates prior-learning portfolios, military JST, industry certifications, and challenge exams directly against locked `Canon` rubrics and posts credit to `Ledger`.

### 1C. `ZTHR Pathway` — Guided Pathways, Demand Forecasting & Scheduling
- **CCRC Guided Pathways** (*Bailey, Jaggars, & Jenkins, 2015*): Eliminates cafeteria-model drift and standalone remedial dead-ends (defaults to **corequisite** support).
- **Life-Aware Term Planning**: Routes courses around work shifts, caregiving, transit across satellite centers, placement, and FinAid credit minimums.
- **Live Demand Forecasting & Auto-Scheduling**: Aggregates active plans to tell chairs exactly how many day/evening/online/regional sections to open—paired with capability-aware room/lab assignment.

### 1D. `ZTHR Beacon` — Early Alerts, Support Matrix & AI Case Management
- **Student Success Matrix**: Live inventory of tutoring, SI, emergency micro-grants, food/housing/childcare, accommodations, counseling, and veteran/first-gen supports per campus/center.
- **Barrier-to-Resource Matching + Reference Guide**: Maps specific barriers to eligible, available supports.
- **Support-Only Predictive AI & Early Alerts**: Explains observable signals (LMS misses, attendance, holds); structurally prohibited from auto-dropping or gating students.
- **Autonomous Action Plans**: AI executes ~85% of routine nudges and referral verification, escalating non-responders and multi-barrier crises to human case managers with 1-screen briefs.

### 1E. `ZTHR Enroll` & `ZTHR Ops` — Lifecycle, Facilities, Clinicals, Library, Bookstore & Duplicating
- **Recruitment, Admissions & Onboarding**: CRM, guided self-placement, dual enrollment, orientation.
- **Registrar & Records**: Transcripts, transfer credit, graduation clearance, National Student Clearinghouse export.
- **Capability-Aware Facilities & Lab Management**: Typed rooms/labs (*BSL-2 Wet Lab*, *Nursing Sim Suite*, *Welding Bay*, *CAD Lab*) matched to `Canon` course requirements across all campuses/centers.
- **Clinicals & Apprenticeships**: Site MOUs, slot capacities, HIPAA/immunization/background-check gates, preceptor evaluations.
- **Library, Bookstore & Duplicating**: Reserves, OER/zero-textbook-cost tracking, FinAid bookstore vouchers, print queues, facilities/mailroom/fleet operations.

### 1F. `ZTHR Ledger` — Finance, Title IV FinAid, Grants, HR/Payroll & Chargebacks
- **Double-Entry GL, Bursar & A/P–A/R**: Tuition billing, payment plans, 1098-T, automated **Departmental Chargebacks** (Bookstore, Duplicating, IT, Facilities).
- **Title IV Financial Aid**: ISIR/FAFSA intake, SAP, packaging, disbursements, and certified R2T4 oracles.
- **Grants & Workforce**: Perkins V / WIOA / state grants, 2 CFR 200 time & effort reporting.
- **HR, Payroll & Governance**: Position control, adjunct contracts, load/overload math, bargaining rules, committee sign-offs.
- **Foundation & Alumni**: Donor/scholarship matching tied directly to `Beacon` student barriers.

### 1G. `ZTHR Infra` & `ZTHR Pulse` — IT Control, Actionable Analytics & Statutory Side-Effects
- **IT Asset, Software Inventory & License Management**: Hardware/lab imaging, software seat entitlements/renewals, automated provisioning, built-in SSO/IdP, service desk, SIEM/backups.
- **Actionable Analytics (`Pulse`)**: Bottleneck alerts, gateway DFW, equity-gap disaggregation, IRR parity—every chart links directly to an operational action.
- **Compliance as a Side Effect**: IPEDS, state FTE/census, Perkins/WIOA, Gainful Employment, Clery, 1098-T, 2 CFR 200, and regional/programmatic Accreditation Evidence Packets emitted deterministically with schema & cross-footing oracles.

---

## Ring 2 — `ZTHR System` (Multi-College Consortium & State-System Federation)
- Cross-college registration (one student plan spans College A + College B) with automated FinAid consortium agreements and FTE/revenue settlement in `Ledger`.
- Shared regional clinical/lab capacity pools (eliminating hospital-slot bidding wars).
- Statewide Gen Ed & CTE Transfer Equivalency Graph + shared IT/SOC/procurement for rural colleges.

## Ring 3 — `ZTHR Bridge` (K–12 Dual Enrollment & Regional Workforce / Employer Loop)
- Direct K–12 CTE & dual-enrollment articulation into `Canon` outcomes (zero manual transcript re-entry).
- Employer competency portals, apprenticeship/OJT hour tracking, preceptor signoffs, and WIOA placement verification.

## Ring 4 — `ZTHR Passport` (Portable Student-Owned Learning & Competency Record)
- Cryptographically signed, student-controlled Learning & Competency Record (LCR) carrying verified `Canon` outcomes, artifacts, CPL, JST/military, and micro-credentials.
- Zero-fee, instant outcome-level transfer resolution across any participating college or employer.

## Ring 5 — `ZTHR Commons` (Open Curriculum & Calibrated Assessment Exchange)
- Apache-2.0 / CC-BY repository of `Canon`-locked programs, 3-variant OER course shells, and calibrated rubrics backed by cross-college Krippendorff's $\alpha$ and completion telemetry—making zero-textbook-cost, accredited programs adoptable out of the box.

## Ring 6 — `ZTHR Observatory` (Federated Retention & Efficacy Research Network)
- Privacy-preserving, de-identified cross-college research network proving which `Beacon` interventions, course variants, and corequisite models actually raise completion for specific student barriers.

## Ring 7 — `ZTHR Twin` (Institutional & System Policy Digital Twin)
- Isolated simulation sandbox to test tuition, FinAid packaging, state funding formulas, placement rules, or section schedules against historical Cohort + Ledger data before touching live students or budgets.

## Ring 8 — `ZTHR Civic` (Cross-Sector Public Infrastructure OS)
- Extends the Ring-0 kernel (Authority Gate + Dual-Store Standards/Execution + Double-Entry Ledger + Capacity Graph + Barrier-to-Resource Dispatch) across K–12 districts, workforce boards, municipal/state human services, and community health training—connecting education, employment, and social supports on one open public-good spine.
