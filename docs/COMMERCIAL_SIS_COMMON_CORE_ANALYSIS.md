# Commercial Higher-Ed SIS / ERP / LMS Feature Inventory & Common-Core Analysis

**Scope:** Ellucian Banner, Ellucian Colleague, Workday Student, PeopleSoft Campus Solutions, and their required satellite ecosystem (CourseLeaf CIM/CAT, PowerFAIDS, TouchNet/Nelnet, 25Live/Ad Astra, EAB Navigate / SSP, Canvas/D2L, PeopleAdmin, Jaggaer, BoardDocs, NSC/IPEDS).

**Purpose:** Catalog the **224 concrete operational features** across **14 institutional domains** and collapse them from first principles into:
1. **The True Common Core** (irreducible primitives shared by every 2-year community college & workforce system).
2. **Configurable Edges** (state, CBA, accreditor, and program-specific policy tables).
3. **Legacy Commercial Bloat** (features that exist only because commercial suites stitch together acquired silos).

---

## Executive Synthesis: How 224 Features Collapse

| Classification | Feature Count | Share | Architectural Home in ZTHR EDU |
| --- | ---: | ---: | --- |
| **Universal Common Core** | 128 | 57% | `core.ts`, `sis_engine.ts`, `ledger_infra.ts`, `enrollment_money.ts`, `registrar_finaid.ts` |
| **Policy / Regulatory Edge** | 64 | 29% | Deterministic rule packs (`union_flac.ts`, `leave_timeoff.ts`, `clinicals_scheduling_testing.ts`, `pulse.ts`, `workforce.ts`) |
| **Commercial Silo Bloat (Eliminated)** | 32 | 14% | Batch ETL bridges, duplicate identity tables, manual SIS-to-LMS/FinAid/CE syncs — eliminated by single SQLite + ledger spine |

**Key Finding:** Banner, Colleague, and Workday feel massive because they re-implement **the same 6 core state machines** (Person/Identity, Catalog/Curriculum, Term/Section/Enrollment, Grade/Credential, Double-Entry Subledger, and Rule-Gated Workflow) separately across Credit SIS, Continuing Ed, Financial Aid, HR/Payroll, and Finance, and then sell integration middleware to reconcile them. Collapsing those 6 state machines into one kernel eliminates ~32 sync-only features outright and makes the remaining 192 features cleanly composable.

---

## Domain-by-Domain Feature Matrix (224 Features)

Status legend against current `zthr-edu` (`main`):
- `LIVE` = SQLite-backed + tested + interactive UI
- `ENGINE` = Implemented & tested in backend engine, partial/no dedicated UI
- `GAP` = Not yet built in `zthr-edu`

### 1. Admissions, Recruiting & Enrollment Funnel (18 features)
| # | Feature (Banner / Colleague / Workday) | Classification | ZTHR EDU Status |
| --- | --- | --- | --- |
| 1.1 | Prospect / Inquiry CRM capture & source attribution | Core | `GAP` |
| 1.2 | Multi-term Application for Admission (Credit, CE, Dual-Enroll, Workforce) | Core | `GAP` |
| 1.3 | Duplicate Person / Identity Matching & SSN/DOB Merge | Core | `GAP` |
| 1.4 | Residency Classification (In-District, Out-of-District, Out-of-State, Reciprocity) | Core | `LIVE` |
| 1.5 | Residency Appeal & Verification Document Checklist | Edge | `GAP` |
| 1.6 | Selective / Allied-Health Program Application & Ranking (Nursing Points) | Edge | `GAP` |
| 1.7 | Placement Testing & Multiple Measures (HS GPA, ACT/SAT, Accuplacer, Guided Self-Placement) | Core | `ENGINE` |
| 1.8 | Transfer Credit Evaluation & Equivalency Tables (TES / Transferology) | Core | `GAP` |
| 1.9 | Credit for Prior Learning (CPL / JST Military / Industry Cert / Portfolio) | Core | `LIVE` |
| 1.10 | International Student SEVIS / I-20 Tracking | Edge | `GAP` |
| 1.11 | High School Dual-Enrollment / CCP 4-Party Consent (Student/Parent/HS/College) | Edge | `GAP` |
| 1.12 | Immunization, Background Check & Clinical Onboarding Checklist | Edge | `LIVE` |
| 1.13 | Orientation & Advising Intake Hold Enforcement | Core | `LIVE` |
| 1.14 | Readmission / Returning Stop-Out Auto-Activation | Core | `GAP` |
| 1.15 | Automated Admit Decision Rules (Open-Access vs Selective) | Core | `GAP` |
| 1.16 | Admissions Funnel Yield & Melt Analytics | Core | `GAP` |
| 1.17 | Legacy Paper-Batch Import / Imaging Bridge (Banner BDMS) | Bloat | Eliminated |
| 1.18 | CRM-to-SIS Nightly Sync Connector (Slate -> Banner) | Bloat | Eliminated |

### 2. Curriculum Management & Academic Catalog (16 features)
| # | Feature (CourseLeaf CIM/CAT, Curriculog, Banner SCACRSE) | Classification | ZTHR EDU Status |
| --- | --- | --- | --- |
| 2.1 | Course Inventory Master (Subject, Number, Title, Credits, Lecture/Lab/Clinical Hours, CIP) | Core | `LIVE` |
| 2.2 | Prerequisite / Corequisite Boolean Expression Builder (`(BIO-151 AND MTH-118) OR Placement`) | Core | `LIVE` (single prereq) |
| 2.3 | Program / Degree / Certificate Structure & Catalog-Year Versioning | Core | `LIVE` |
| 2.4 | Curriculum Proposal Workflow (Originator -> Dept -> Curriculum Comm -> Senate -> State) | Core | `ENGINE` |
| 2.5 | Learning Outcomes Mapping (Course -> Program -> Institutional Gen-Ed Outcomes) | Core | `LIVE` |
| 2.6 | Constructive Alignment Gate (Bloom level vs Assessment Mode) | Core | `LIVE` |
| 2.7 | Course Fees & Special Tuition Differential Attachment | Core | `LIVE` |
| 2.8 | Effective-Term Dating & Teach-Out / Course Deactivation Rules | Core | `GAP` |
| 2.9 | State Course Equivalency / Transfer Guarantee Tagging (OT36 / TAG / IAI) | Edge | `GAP` |
| 2.10 | Automated Catalog Publication (HTML/PDF driven directly from Canon) | Core | `ENGINE` |
| 2.11 | Syllabus Template Locking (Canon outcomes locked; Bench pedagogy free) | Core | `LIVE` |
| 2.12 | Stackable Micro-Credential / Certificate-to-Degree Pathways | Core | `LIVE` |
| 2.13 | Program Advisory Board Curriculum Currency Sign-Off | Edge | `ENGINE` |
| 2.14 | Impact Analysis ("Which degrees break if I change BIO-151 credits?") | Core | `GAP` |
| 2.15 | CourseLeaf-to-Banner Nightly Export Bridge | Bloat | Eliminated |
| 2.16 | Manual Catalog Copy-Paste Word/InDesign Publishing | Bloat | Eliminated |

### 3. Academic Scheduling & Facilities Management (15 features)
| # | Feature (Banner SSASECT, 25Live, Ad Astra) | Classification | ZTHR EDU Status |
| --- | --- | --- | --- |
| 3.1 | Term / Part-of-Term Calendar (16-wk, 1st 8-wk, 2nd 8-wk, Dynamic Dated) | Core | `ENGINE` |
| 3.2 | CRN Section Creation (Method: LEC, LAB, CLI, ONL, HYB, OJT, CEU) | Core | `LIVE` |
| 3.3 | Cross-Listed / Linked Sections (Lecture + Mandatory Lab Co-Registration) | Core | `GAP` |
| 3.4 | Room & Equipment Capability Matching (Sim Lab, BSL-2 Wet Lab, CNC Bay) | Core | `LIVE` |
| 3.5 | Time-Slot Conflict & Turnover Buffer Detection | Core | `ENGINE` |
| 3.6 | Multi-Campus Instructor & Cohort Travel Buffer Solver | Edge | `ENGINE` |
| 3.7 | Section Capacity, Waitlist Queue & Auto-Seat-Offer Expiration | Core | `LIVE` (waitlist count) |
| 3.8 | Clinical Site Rotation Assignment & Preceptor 1:8 Cap | Edge | `LIVE` |
| 3.9 | ADA Extended-Time Testing & Lab Room Reservation | Edge | `ENGINE` |
| 3.10 | Final Exam Schedule Matrix Generator | Core | `GAP` |
| 3.11 | Ad-Hoc Event / Room Booking & Facility Chargeback | Edge | `GAP` |
| 3.12 | Section Fill-Rate, Bottleneck & Low-Enrollment Cancellation Alerts | Core | `GAP` |
| 3.13 | Course Roll-Forward (Copy 2025FA Schedule to 2026FA) | Core | `GAP` |
| 3.14 | 25Live / Ad Astra Bidirectional SIS Sync Daemon | Bloat | Eliminated |
| 3.15 | Manual Spreadsheet Room Grid Reconciliation | Bloat | Eliminated |

### 4. Student Registration & Academic Records / Registrar (22 features)
| # | Feature (Banner SFAREGS/SHATERM, Colleague, Workday) | Classification | ZTHR EDU Status |
| --- | --- | --- | --- |
| 4.1 | Registration Eligibility & Time-Ticket Priority (Honors/Veterans/Credits Earned) | Core | `GAP` |
| 4.2 | Hold Enforcement (Bursar, Advising, Immunization, Disciplinary, Library) | Core | `LIVE` |
| 4.3 | Prerequisite, Corequisite & Major-Restriction Enforcement at Add Time | Core | `LIVE` |
| 4.4 | Credit Overload & Repeat-Course Limit Checks | Core | `GAP` |
| 4.5 | Time-Conflict & Duplicate-Section Prevention | Core | `LIVE` (dup check) |
| 4.6 | Add / Drop / Withdrawal Deadlines by Part-of-Term (100% / 50% / W / WF) | Core | `LIVE` (drop/W) |
| 4.7 | Administrative Drop for Non-Attendance (Census / 14-Day Purge) | Core | `GAP` |
| 4.8 | Official Grade Roster Entry (`A–F, W, I, P/NP, AU`) + Last Date of Attendance (LDA) | Core | `LIVE` |
| 4.9 | Grade Change Workflow with Reason Code & Immutable Audit Trail | Core | `LIVE` |
| 4.10 | Incomplete (`I`) Contract & Automated Expiration Lapse to `F` | Core | `ENGINE` |
| 4.11 | Repeat-Course Forgiveness / Highest-Grade GPA Recalculation | Core | `LIVE` |
| 4.12 | Academic Standing Engine (Good, Warning, Probation, Suspension, Dismissal) | Core | `ENGINE` |
| 4.13 | Academic Fresh Start / Bankruptcy Term Masking | Edge | `ENGINE` |
| 4.14 | Pass/Fail & Audit Grade Mode Elections | Core | `GAP` |
| 4.15 | Official & Unofficial Transcript Generation + Signed Digital Passport | Core | `LIVE` |
| 4.16 | Enrollment & Degree Verification (NSC / Clearinghouse Export) | Core | `GAP` |
| 4.17 | Graduation Application, Audit & Commencement Conferral | Core | `GAP` |
| 4.18 | FERPA Directory Opt-Out & Proxy/Parent Access Consent | Core | `ENGINE` |
| 4.19 | Census Freeze Snapshot (14th-Day FTE & Headcount Lock) | Core | `GAP` |
| 4.20 | Parchment / Credential Vendor Transcript Bridge | Bloat | Eliminated |
| 4.21 | Manual DegreeWorks Scribing vs SIS Curriculum Tables | Bloat | Eliminated |
| 4.22 | Batch Nightly Transcript/GPA Recalculation Job | Bloat | Eliminated |

### 5. Degree Audit & Guided Pathways (MAP) (12 features)
| # | Feature (DegreeWorks, Workday Academic Progress, Sinclair MAP) | Classification | ZTHR EDU Status |
| --- | --- | --- | --- |
| 5.1 | Requirement Block Evaluation (Gen-Ed, Pre-Major, Major Core, Electives) | Core | `LIVE` |
| 5.2 | Term-by-Term Sequence Plan (MAP) with Prerequisite Ordering | Core | `LIVE` |
| 5.3 | "What-If" Program / Major Switch Simulator | Core | `GAP` |
| 5.4 | Course Substitution & Waiver Petition Workflow | Core | `GAP` |
| 5.5 | Excess / Stranded Credit & Remedial Dead-End Detector (CCRC Pathways) | Core | `LIVE` |
| 5.6 | Gateway Math & English First-Year Momentum Tracking | Core | `ENGINE` |
| 5.7 | Milestone & Licensure Checkpoint Alerts (e.g., Clinical Readiness) | Edge | `LIVE` |
| 5.8 | Student Planner-to-CRN One-Click Registration Bridge | Core | `GAP` |
| 5.9 | Transfer Equivalency "Look-Ahead" in Audit | Core | `GAP` |
| 5.10 | Advisor Plan Lock / Sign-Off Stamp | Core | `GAP` |
| 5.11 | DegreeWorks Scribe Language Compilation | Bloat | Eliminated |
| 5.12 | Separate Planning App Syncing Nightly with SIS | Bloat | Eliminated |

### 6. Advising, Student Success (SSP) & Early Alert (14 features)
| # | Feature (EAB Navigate, Starfish, Sinclair SSP, Maxient) | Classification | ZTHR EDU Status |
| --- | --- | --- | --- |
| 6.1 | Caseload Assignment & Risk-Triaged Advising Queue | Core | `LIVE` |
| 6.2 | Support-Only Early Alert Dispatch (Attendance, Missing Work, Financial) | Core | `LIVE` |
| 6.3 | Barrier-to-Resource Matching Matrix (Childcare, Food, Transit, Tutoring, Micro-Grant) | Core | `LIVE` |
| 6.4 | Closed-Loop Referral Tracking (Referred -> Contacted -> Resolved) | Core | `GAP` |
| 6.5 | Plan of Action (SSP) Goals & Advisor Follow-Up Tasks | Core | `ENGINE` |
| 6.6 | Appointment Scheduling & Kiosk / Mobile Check-In | Core | `GAP` |
| 6.7 | Advising Notes with Role-Scoped Privacy (General vs Counseling/HIPAA) | Core | `ENGINE` |
| 6.8 | Student Medical / Military / Bereavement Leave & Seat-Return Protection | Edge | `LIVE` |
| 6.9 | Behavioral Intervention / Care Team Escalation (Non-Punitive) | Edge | `GAP` |
| 6.10 | Predictive Stop-Out Risk Scoring (Attendance + LMS + Bursar signals) | Core | `GAP` |
| 6.11 | SMS / Email / Push Nudge Campaigns | Core | `GAP` |
| 6.12 | Consent-Gated External Civic / 211 Agency Referrals | Edge | `ENGINE` |
| 6.13 | Starfish/Navigate ETL Extract from Banner/Canvas | Bloat | Eliminated |
| 6.14 | Separate Case-Management Database Disconnected from Holds/FinAid | Bloat | Eliminated |

### 7. Continuing Ed, CEUs, Workforce & Apprenticeships (14 features)
| # | Feature (Destiny One, Lumens, DOL RAPIDS, Credly) | Classification | ZTHR EDU Status |
| --- | --- | --- | --- |
| 7.1 | Unified Lifelong Learner ID Across Credit & Non-Credit | Core | `LIVE` |
| 7.2 | Open-Enrollment / Fast-Checkout CE & Community Ed Registration | Core | `LIVE` |
| 7.3 | Deterministic Contact-Hour-to-CEU Conversion (`10h = 1.0 CEU`) | Core | `LIVE` |
| 7.4 | Corporate / Contract Training Custom Cohort Billing | Edge | `ENGINE` |
| 7.5 | Employer / WIOA / Perkins Sponsor Voucher Billing (Third-Party AR) | Core | `LIVE` |
| 7.6 | Registered Apprenticeship OJT Hour & Preceptor Sign-Off Tracking | Edge | `LIVE` |
| 7.7 | Stackable Micro-Credential & OpenBadge / Verifiable Passport Issuance | Core | `ENGINE` |
| 7.8 | CE-to-Credit CPL Bridge (Articulated Clock-Hours -> Degree Credit) | Core | `LIVE` |
| 7.9 | Instructor Stipend / Per-Contact-Hour CE Pay Calculation | Edge | `GAP` |
| 7.10 | Minimum-Enrollment Break-Even & Auto-Cancel Thresholds | Core | `GAP` |
| 7.11 | State Workforce / WIOA Eligible Training Provider (ETPL) Outcomes Reporting | Edge | `GAP` |
| 7.12 | Continuing Ed Certificate & Transcript Printing | Core | `ENGINE` |
| 7.13 | Dual-Database CE System (Lumens) Re-Keying into Credit SIS | Bloat | Eliminated |
| 7.14 | Manual Employer Invoice Spreadsheets | Bloat | Eliminated |

### 8. Learning Management (LMS), Assessment & Accreditation Evidence (16 features)
| # | Feature (Canvas, D2L, ExamSoft, Watermark, eLumen) | Classification | ZTHR EDU Status |
| --- | --- | --- | --- |
| 8.1 | Auto-Provisioned Course Shells from Canon + CRN Roster | Core | `LIVE` |
| 8.2 | 3 Ready-to-Teach Mobile-First Course Variants (Standard, Accelerated, Hybrid) | Core | `LIVE` |
| 8.3 | Assignments, Quizzes, Discussions & Clinical Checkoffs | Core | `ENGINE` |
| 8.4 | Non-Compensatory Rubric Mastery (Critical Safety Criterion Gate) | Core | `LIVE` |
| 8.5 | Blind Multi-Family Inter-Rater Reliability (Krippendorff's Alpha) | Core | `LIVE` |
| 8.6 | SHA-256 Artifact Provenance & Credential Defense Dossier | Core | `LIVE` |
| 8.7 | Anti-Ghostwriting Student Study Coach & Syllabus Late-Policy Advocate | Core | `LIVE` |
| 8.8 | ADA Accommodation Timer & Alternate-Format Support | Edge | `ENGINE` |
| 8.9 | Item Psychometrics & Exam Reliability Analysis | Edge | `ENGINE` |
| 8.10 | Automatic Gradebook-to-SIS Midterm/Final Grade Sync | Core | `LIVE` |
| 8.11 | Outcomes Assessment Evidence Harvesting (Zero-Effort Accreditation) | Core | `LIVE` |
| 8.12 | Plagiarism / Authorship Provenance Check (Lab-Observed vs Draft) | Core | `ENGINE` |
| 8.13 | Mobile Offline / Low-Bandwidth Course Access | Core | `GAP` |
| 8.14 | LTI / LIS Roster & Grade Passback Middleware | Bloat | Eliminated |
| 8.15 | Separate Assessment Export into eLumen / Watermark | Bloat | Eliminated |
| 8.16 | Blank-Shell Course Creation Every Semester for Adjuncts | Bloat | Eliminated |

### 9. Financial Aid & Title IV Compliance (18 features)
| # | Feature (PowerFAIDS, Banner FinAid, COD, NSLDS, CampusLogic) | Classification | ZTHR EDU Status |
| --- | --- | --- | --- |
| 9.1 | ISIR / FAFSA Import & Student Aid Index (SAI) Intake | Core | `GAP` |
| 9.2 | Cost of Attendance (COA) Budget Assembly by Residency & Living Status | Core | `GAP` |
| 9.3 | Federal Verification Checklist (V1/V4/V5 Document Collection) | Edge | `GAP` |
| 9.4 | Automated Aid Packaging (Pell, SEOG, Direct Loans, State Grants, Scholarships) | Core | `ENGINE` |
| 9.5 | Satisfactory Academic Progress (SAP) 3-Check (2.0 GPA, 67% Pace, 150% Max) | Core | `LIVE` |
| 9.6 | SAP Appeal Petition & Academic Plan Probation Tracking | Core | `GAP` |
| 9.7 | Pell 600% Lifetime Eligibility Used (LEU) Hard Gate | Core | `LIVE` |
| 9.8 | Enrollment Intensity / Census Recalculation (FT, 3Q, HT, LHT) | Core | `GAP` |
| 9.9 | Title IV Disbursement Authorization & Bursar Memo/Posting | Core | `LIVE` |
| 9.10 | Return of Title IV Funds (R2T4) Calculation on Official/Unofficial Withdrawal | Core | `LIVE` |
| 9.11 | Post-Withdrawal Disbursement (PWD) Eligibility Check | Edge | `GAP` |
| 9.12 | Direct Loan Origination & COD / NSLDS CommonLine Reporting | Edge | `GAP` |
| 9.13 | Federal Work-Study (FWS) Eligibility & Earnings Cap Tracking | Edge | `GAP` |
| 9.14 | Scholarship Matching & Donor Restriction Enforcement | Core | `GAP` |
| 9.15 | Consortium / Contractual Agreement Aid Processing | Edge | `ENGINE` |
| 9.16 | Title IV Audit Trail & Rule-Version Citation | Core | `LIVE` |
| 9.17 | PowerFAIDS-to-Banner Nightly Bridge | Bloat | Eliminated |
| 9.18 | Manual Excel R2T4 Worksheets | Bloat | Eliminated |

### 10. Student Accounts / Bursar & Billing (16 features)
| # | Feature (Banner TSADETL, TouchNet, Nelnet) | Classification | ZTHR EDU Status |
| --- | --- | --- | --- |
| 10.1 | Rule-Driven Tuition & Fee Assessment (Residency, Credits, Lab/Course Fees, CEU) | Core | `LIVE` |
| 10.2 | Real-Time Tuition Recalculation on Add/Drop/Withdraw | Core | `LIVE` (add) |
| 10.3 | Unified Student Subledger Across Credit, CE, Workforce & Bookstore | Core | `LIVE` |
| 10.4 | Multi-Tender Payment Acceptance (Card, ACH, Pell, Sponsor Voucher, Scholarship) | Core | `LIVE` |
| 10.5 | Installment Payment Plans & Auto-Draft Scheduling | Core | `GAP` |
| 10.6 | Third-Party Sponsor / Employer Contract Billing & Invoicing | Core | `LIVE` |
| 10.7 | Title IV Credit-Balance Refund Processing (14-Day Rule) | Edge | `GAP` |
| 10.8 | Bursar Registration & Transcript Hold Automation + Thresholds | Core | `LIVE` |
| 10.9 | Aging, Collections, Late Fees & Write-Off Approvals | Core | `GAP` |
| 10.10 | IRS Form 1098-T Tuition Statement Generation | Edge | `GAP` |
| 10.11 | Bookstore Voucher / Aid-Chargeback Integration | Edge | `GAP` |
| 10.12 | Cashiering Session Close & Daily Deposit Reconciliation | Core | `GAP` |
| 10.13 | Dual-Enrollment District / State Chargeback Ledger | Edge | `GAP` |
| 10.14 | Automated Double-Entry GL Feed (`debits === credits`, integer cents) | Core | `LIVE` |
| 10.15 | TouchNet-to-Banner Nightly Posting Batch | Bloat | Eliminated |
| 10.16 | Separate Non-Credit Cash Register Disconnected from Bursar | Bloat | Eliminated |

### 11. Finance, General Ledger, Purchasing & Grants (18 features)
| # | Feature (Banner Finance, Workday Financials, Jaggaer) | Classification | ZTHR EDU Status |
| --- | --- | --- | --- |
| 11.1 | Fund Accounting Chart of Accounts (Fund, Org/Unit, Account, Program, Campus) | Core | `LIVE` |
| 11.2 | Double-Entry Immutable General Ledger (`gl_journal`) | Core | `LIVE` |
| 11.3 | Departmental Budget Allocation, Transfers & Position Control | Core | `LIVE` |
| 11.4 | Pre-Encumbrance & Purchase Order Encumbrance Gate | Core | `LIVE` |
| 11.5 | Purchase Requisition -> Approval Routing -> PO Issuance | Core | `LIVE` |
| 11.6 | Receiving Inspection & Three-Way Match (`PO === Receiving === Invoice`) | Core | `LIVE` |
| 11.7 | Accounts Payable Disbursement (ACH / Check) & 1099 Tracking | Core | `LIVE` (AP post) |
| 11.8 | Departmental Chargebacks (Duplicating, IT, Facilities, Fleet) | Core | `GAP` |
| 11.9 | Grant & Restricted Fund Accounting (2 CFR 200 Time/Effort, Period & Allowability) | Edge | `ENGINE` |
| 11.10 | Fixed Assets, Capital Projects & Depreciation | Core | `GAP` |
| 11.11 | Auxiliary Operations (Bookstore Inventory, Dining, Testing Center Fees) | Edge | `GAP` |
| 11.12 | Travel & Expense Reimbursement Workflow | Core | `GAP` |
| 11.13 | Bank Reconciliation & Cash Management | Core | `GAP` |
| 11.14 | Monthly / Fiscal-Year Close & Audited Trial Balance | Core | `ENGINE` |
| 11.15 | Consortium & Multi-Campus Cost Settlement | Edge | `ENGINE` |
| 11.16 | Executive & Board Financial Stewardship Packet | Core | `LIVE` |
| 11.17 | Jaggaer-to-ERP PO/Invoice Sync Middleware | Bloat | Eliminated |
| 11.18 | Manual Spreadsheet Budget-vs-Actuals Shadow Ledgers | Bloat | Eliminated |

### 12. HR, Payroll, Faculty Load (FLAC) & Union / Leave (17 features)
| # | Feature (Banner HR, Workday HCM, PeopleAdmin, AbsenceSoft) | Classification | ZTHR EDU Status |
| --- | --- | --- | --- |
| 12.1 | Position Control & Org Chart / Directory | Core | `LIVE` |
| 12.2 | Faculty Qualification & Tested-Experience Credentialing (HLC/SACSCOC) | Edge | `GAP` |
| 12.3 | FLAC Faculty Load Calculation (Lecture + Lab Multiplier + Clinical + Release) | Edge | `LIVE` |
| 12.4 | Overload Pay & Over-Cap Per-Student Stipend Engine | Edge | `LIVE` |
| 12.5 | Adjunct Seniority Bidding & Section Assignment | Edge | `ENGINE` |
| 12.6 | Cross-Department / Cross-Campus Adjunct ACA 30-Hour Cap Guard | Edge | `ENGINE` |
| 12.7 | Biweekly / Monthly Payroll & Tax Withholding | Core | `GAP` |
| 12.8 | Time & Attendance Clocking (Classified Staff & Student Workers) | Core | `GAP` |
| 12.9 | CBA Leave Accruals & Approvals (Sick, Vacation, Personal, Bereavement, Jury) | Core | `LIVE` |
| 12.10 | Faculty Sabbatical Eligibility Gate (`>= 6 yrs FT`) | Edge | `LIVE` |
| 12.11 | FMLA (480h Rolling Year) & USERRA Military Leave Protections | Core | `LIVE` |
| 12.12 | Union Release Time & Grievance / Arbitration Case Tracking | Edge | `ENGINE` |
| 12.13 | Faculty Promotion, Tenure & Annual Evaluation Workflow | Edge | `GAP` |
| 12.14 | Applicant Tracking & Onboarding (Staff / Faculty Recruiting) | Core | `GAP` |
| 12.15 | Benefits Enrollment & Separation Deprovisioning | Core | `GAP` |
| 12.16 | Manual Union Seniority & Load Spreadsheets | Bloat | Eliminated |
| 12.17 | Disconnected LMS/SIS/HR Faculty Assignment Sync | Bloat | Eliminated |

### 13. Institutional Research (IR), Statutory Reporting & Governance (14 features)
| # | Feature (IPEDS, State HEI/MIS, HLC Assurance, BoardDocs) | Classification | ZTHR EDU Status |
| --- | --- | --- | --- |
| 13.1 | IPEDS Automated Submissions (Fall Enrollment, Completions, 12-Mo, FinAid, HR, Finance) | Core | `ENGINE` |
| 13.2 | State MIS / FTE Subsidy & Performance-Funding Extracts | Edge | `ENGINE` |
| 13.3 | Perkins V & WIOA Core Indicators Reporting | Edge | `ENGINE` |
| 13.4 | Cohort Retention, 150%/200% Graduation & Equity-Gap Dashboards | Core | `GAP` |
| 13.5 | PII-Free / k-Anonymous Observatory Telemetry | Core | `LIVE` |
| 13.6 | Policy Digital Twin ("What-if we add 4 evening sim sections or microgrants?") | Core | `LIVE` |
| 13.7 | Board of Trustees Agendas, Motions & Immutable Vote Ledger (BoardDocs) | Core | `LIVE` |
| 13.8 | Public Taxpayer & Employer ROI Portal (Payback Years, Placement, Wages) | Edge | `LIVE` |
| 13.9 | Shared Governance & Faculty Senate Quorum Tracking | Edge | `ENGINE` |
| 13.10 | Accreditation Self-Study Evidence Packet Builder (HLC / ACEN / SACSCOC) | Core | `LIVE` |
| 13.11 | Departmental Operational & Dependency Project Tracker (Asana-grade) | Core | `LIVE` |
| 13.12 | Manual IR SQL Cleaning Across Mismatched SIS/FinAid/CE Tables | Bloat | Eliminated |
| 13.13 | Static 300-Page PDF Board Packets Re-Keyed from Spreadsheets | Bloat | Eliminated |
| 13.14 | Retroactive Multi-Year Accreditation Document Hunts | Bloat | Eliminated |

### 14. Security, Privacy, IT Infra & Software/Asset Operations (12 features)
| # | Feature (Okta/AD, Snipe-IT, ServiceNow, Kernel Security) | Classification | ZTHR EDU Status |
| --- | --- | --- | --- |
| 14.1 | Role-Based Access Control (RBAC) & Kernel FERPA Row-Level Security (RLS) | Core | `ENGINE` |
| 14.2 | HIPAA Clinical / Counseling Compartment Isolation | Edge | `LIVE` |
| 14.3 | Immutable Hash-Chained Security & Data-Mutation Audit Ledger | Core | `LIVE` |
| 14.4 | Software Seat-Cap & License Inventory Enforcement | Core | `ENGINE` |
| 14.5 | Lab Hardware & Clinical Equipment Asset Tracking | Core | `GAP` |
| 14.6 | IT Service Desk & Incident Ticketing | Core | `GAP` |
| 14.7 | Automated Doc / SOP / Training Sync Hooks (Fails Build on Stale Docs) | Core | `LIVE` |
| 14.8 | SSO / OIDC / SAML & MFA Identity Provider Integration | Core | `GAP` |
| 14.9 | Automated Data Retention & Legal Hold Rules | Core | `GAP` |
| 14.10 | Intent Studio Lock & Metrology Verification (`zthr-factory`) | Core | `LIVE` |
| 14.11 | Point-to-Point ETL Integration Scripts & Nightly Cron Fragility | Bloat | Eliminated |
| 14.12 | Shadow IT Spreadsheets Tracking SaaS Renewals | Bloat | Eliminated |

---

## First-Principles Conclusion: The 6 Irreducible Primitives

Every legitimate feature across all 224 rows reduces to **6 shared architectural primitives**:

1. **Unified Identity & Compartmented Authority (`sis_student` + `CallerContext` + FERPA/HIPAA RLS)** — One person record across credit, CE, workforce, dual-enrollment, and alumni; strict row-level compartment isolation.
2. **Versioned Canon & Requirement Graph (`canon` + `sis_section` + `sis_transcript`)** — Single source of truth for outcomes, prerequisites, CIP codes, and catalog-year degree blocks that automatically drives registration, degree audit, and LMS shells.
3. **Rule-Gated State Transitions (`ledger_entry`)** — Every registration, drop, grade change, clinical placement, Title IV disbursement, and CBA leave decision passes through deterministic gates and appends to an immutable hash-chained ledger.
4. **Integer-Cent Double-Entry Financial Spine (`gl_journal` + `bursar_transaction` + `dept_budget`)** — Tuition, CE fees, Pell, workforce sponsors, scholarships, PO encumbrances, and Three-Way Match AP share one balanced journal (`debits === credits`).
5. **Non-Compensatory Evidence & Calibration (`learning_artifact` + `blind_rater_verdict`)** — Proof of learning stays decoupled from instructional delivery, combining critical-criterion gates with blind multi-rater Krippendorff's alpha.
6. **Frozen Snapshot & Side-Effect Telemetry (`pulse` + `measure` + `observatory`)** — Statutory IPEDS/State/Accreditation reports, Board packets, and Taxpayer ROI are deterministic read-only projections over frozen snapshots—never manual cleanup projects.

## Highest-Value Next Build Priorities (Closing the Remaining Core Gaps)
1. **Cross-Listed Lab/Lecture Co-Registration + Waitlist Auto-Offer + Census Purge** (Domain 3 & 4)
2. **Admissions Funnel + Transfer Credit Equivalency Matrix + Dual-Enrollment 4-Party Consent** (Domain 1)
3. **Closed-Loop SSP Referrals + Course Substitution/What-If Degree Audit Simulator** (Domain 5 & 6)
4. **ISIR/COA FinAid Packaging + Installment Payment Plans + 1098-T Generation** (Domain 9 & 10)
5. **Faculty Credentialing (HLC) + Time/Attendance + Payroll Run** (Domain 12)
