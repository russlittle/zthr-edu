# ZTHR EDU: Comprehensive Capability Audit, Remaining World-Class Features by Area, and 3 Uncovered Areas

**Audit Date:** 2026-12-15  
**Scope:** Honest baseline audit of implemented code (`src/*.ts`, 37 modules, 38 passing test suites) vs. documented target catalogs (`docs/*.md`, `#1`–`#2000`), identifying the **remaining features required per operational unit** (capped well under 500 per area) to achieve **world-class market leadership for a Community College**, plus **3 major uncovered areas**.

---

## Part 1: Honest Baseline Audit — What Is Actually Built vs. What Remains

### Unit 1: Core SIS, Admissions, Registrar & Degree Audit
- **Currently Built (`src/sis_engine.ts`, `admissions_transfer.ts`, `advising_whatif.ts`, `registrar_census_graduation.ts`, `registrar_finaid.ts`, `admin_controls.ts`):**
  - Relational `sis_student`, `sis_section`, `sis_enrollment`, `sis_transcript` tables; CRN registration with prerequisite, capacity, waitlist, and hold gates; linked Lec/Lab co-enrollment; census non-attendance purge; repeat-course forgiveness; Fresh Start masking; Incomplete auto-lapse; basic What-If audit; transfer equivalency evaluation; dual-enrollment consent; NSC export stub; graduation conferral check.
- **Honest Gap:** Currently single-term seeded (`2026FA`), lacks real EDI/XML transcript exchange (SPEEDE/Parchment), automated reverse-transfer matching, complex placement-test ingestion (ACCUPLACER/ALEKS/Multiple Measures), residency/in-district tax-parcel verification, VA GI Bill/SCO enrollment certification, athletic/international (SEVIS I-20) compliance, and multi-campus room conflict resolution during schedule roll-forward.
- **Remaining Features to Reach World-Class Leadership (32 Features):**
  1. **Automated Multiple-Measures Placement Engine** — Ingest high school GPA, 11th-grade transcripts, ACT/SAT, ACCUPLACER, and guided self-placement to assign corequisite vs. college-ready pathways automatically.
  2. **SPEEDE / PESC XML & EDI Electronic Transcript Exchange** — Automated inbound/outbound transcript ingestion and OCR parsing directly into transfer equivalency tables.
  3. **Rule-Based Transfer Equivalency & TES-Style Crowd-Verified Matrix** — Dynamic course-to-course, block-transfer, and military JST/ACE equivalency rules with expiration dates.
  4. **In-District / County Tax-Parcel & Residency Verification** — Automated address geocoding against community college taxing district boundaries for automatic in-district vs. out-of-district tuition tiering.
  5. **VA GI Bill / VR&E School Certifying Official (SCO) Module** — Track Chapter 30/31/33/35 benefits, tuition/fee reporting to VA-ONCE/Enrollment Manager, and 85/15 rule compliance.
  6. **SEVIS F-1 / M-1 International Student Compliance** — Track I-20 issuance, full-course-of-study (12-credit / max 1 online course) guardrails, CPT/OPT authorizations, and SEVIS batch reporting.
  7. **Automated Reverse-Transfer & Degree-Audit Conferral Sweep** — Nightly sweep identifying stopped-out or university-transferred students who have met associate degree or embedded certificate requirements.
  8. **Multi-Part-of-Term & Dynamic Mini-Mester Calendar Engine** — Support 16-week, 8-week, 5-week, 12-week, and open-entry/open-exit drop/add/refund/census dates per section.
  9. **Cross-Listed & Variable-Credit Section Engine** — Shared enrollment caps across cross-listed courses (e.g., `SOC-210` / `PSY-210`) and variable-credit independent study/internships.
  10. **Waitlist Auto-Offer with SMS/Email Time-Window Expiration** — 24-hour reservation hold when a seat opens, auto-advancing to the next student if unclaimed.
  11. **Selective Admissions & Competitive Health-Science Ranking Engine** — Weighted rubric scoring (TEAS/HESI, GPA, residency, healthcare experience) with automated cohort offers and alternates.
  12. **High School Dual-Enrollment / CCP District Clearinghouse** — Bulk high school roster upload, state funding cap tracking, FERPA parent-consent workflow, and high school counselor portal.
  13. **Academic Standing & Probation Contract Workflow** — Term-end automated calculation of Good Standing, Warning, Probation, and Suspension with advisor-signed recovery contracts.
  14. **Grade Change & Retroactive Withdrawal Workflow** — Multi-step electronic approval (Instructor -> Dean -> Registrar) with immutable audit diff and FinAid R2T4 re-check trigger.
  15. **Course Substitution & Program Modification Audit Trail** — Electronic petition routing from Advisor -> Dept Chair -> Dean directly into the student's Degree Audit.
  16. **Official Diploma & Digital Credential (OpenBadges / CLR) Issuance** — Automated Parchment/Credly-compatible cryptographically signed digital diplomas and Comprehensive Learner Records.
  17. **Student Name/Pronoun/Preferred-Identity & Legal-Name Separation** — Display chosen name across LMS/rosters while isolating legal name strictly for Title IV/1098-T/Payroll.
  18. **Catalog Year Lock & Student-Favorable Catalog Switching** — Lock student to entry catalog year with one-click "Best-Fit Catalog" simulation.
  19. **Prior Learning Assessment (CPL) Portfolio & Exam Ledger** — Unified AP, IB, CLEP, DSST, Industry Cert, and Faculty Portfolio evaluation with automatic transcript posting.
  20. **Automated Time-Conflict & Travel-Time Guard** — Block concurrent registrations or satellite-campus back-to-back sections without sufficient drive-time buffer.
  21. **Registrar Batch Verification Letters** — Instant self-service PDF enrollment verification for auto insurance, health insurance, and loan deferment.
  22. **Deceased Student & Record-Freeze Protocol** — Immediate suppression of all marketing, billing, and collection notices across every college subsystem.
  23. **Commencement Ceremony, Regalia & Honors RSVP Engine** — Track Latin/Phi Theta Kappa honors, pronunciation audio, guest tickets, and diploma mailing addresses.
  24. **Pre-Requisite End-of-Term Drop Sweep** — Automatically drop enrolled next-term students who fail a required prerequisite in the current term, with instant advisor alert.
  25. **Block-Scheduling / Cohort Auto-Registration** — One-click registration of entire nursing, welding, or academy cohorts into pre-built linked schedules.

---

### Unit 2: Curriculum Management (CMT-Class Standard), Governance & Program Review
- **Currently Built (`src/canon.ts`, `curriculum_engine.ts`, `bench.ts`):**
  - Canonical course outcomes + Bloom constructive alignment gate; 3 prebuilt course variants; curriculum proposal/ratification quorum voting; prerequisite DAG cycle check; catalog generation.
- **Honest Gap:** Missing full multi-year curriculum revision diffs, state CIP/HEGIS taxonomy crosswalks, 5-year Academic Program Review & Viability scoring, general education / state transfer module tagging (e.g., OT36 / IGETC / C-ID), syllabus-to-LMS auto-publishing, and external Program Advisory Board minutes integration.
- **Remaining Features to Reach World-Class Leadership (24 Features):**
  1. **Side-by-Side Redline Curriculum Diff Viewer** — Field-level comparison of current vs. proposed course/program outcomes, credits, contact hours, and fees.
  2. **State CIP / SOC / Transfer Module Tagging** — Enforce state higher-ed general education and statewide transfer guarantee tags before committee ratification.
  3. **Impact-Analysis Ripple Detector** — Before retiring or changing credits/prereqs on a course, automatically list every degree, certificate, CPoS aid rule, and articulation agreement affected.
  4. **Syllabus-of-Record Master Template & Auto-Sync** — Generate ADA-accessible official syllabi dynamically combining locked canonical outcomes with faculty-editable teaching plans.
  5. **5-Year Academic Program Review & Viability Engine** — Combine enrollment trends, retention, completion, cost-per-credit-hour, and regional job placement into a 5-year review dossier.
  6. **Credit/Contact-Hour Ratio & Federal Credit Hour (34 CFR 600.2) Validator** — Deterministic audit verifying lecture/lab/clinical contact hours meet federal and accreditor credit-hour definitions.
  7. **2+2 University Articulation & Transfer Pathway Builder** — Map associate degree courses semester-by-semester to partner four-year university bachelor's requirements.
  8. **Embedded Stackable Credential Auto-Mapper** — Design certificates that nest 100% inside AAS/AS degrees for automatic stackable credential awards.
  9. **Competency-Based Education (CBE) Direct-Assessment Crosswalk** — Map competencies to credit-hour equivalents for Title IV federal approval.
  10. **Program Advisory Committee Sign-Off Gate** — Require documented regional employer advisory board endorsement for new CTE/workforce programs.
  11. **OER / Zero-Textbook-Cost (ZTC) Tagging & Search Filter** — Flag courses using zero-cost OER materials in the student registration search.
  12. **State Higher-Ed Board Submission Packet Generator** — Export formatted new-program proposals and substantive-change filings for state approval.
  13. **Course Fee Justification & Lab-Consumable Ledger** — Require itemized consumable cost backup for any new special course/lab fee.
  14. **Multi-Campus Curriculum Parity Monitor** — Verify satellite and online sections assess identical canonical learning outcomes as main campus sections.
  15. **Curriculum Effective-Term & Teach-Out Plan Manager** — Enforce formal HLC/SACSCOC teach-out schedules whenever a degree or certificate is deactivated.
  16. **Micro-Credential & Industry Certification Alignment** — Link course outcomes directly to AWS, CompTIA, NCLEX, NIMS, or ASE exam blueprints.
  17. **General Education Institutional Learning Outcomes (ILOs) Heat Map** — Visualize where Critical Thinking, Quantitative Reasoning, and Communication are assessed across all programs.
  18. **Automated Catalog PDF & Web Micro-Site Publisher** — Publish searchable, versioned annual college catalogs with zero manual layout work.

---

### Unit 3: Teaching & Learning (LMS), Assessment Integrity & Student Companion AI
- **Currently Built (`src/course_content.ts`, `lms_engine_ext.ts`, `evidence_defense.ts`, `bench.ts`):**
  - Course modules/assignments/grading; QR attendance + Last Date of Attendance (LDA) sync; adaptive dosage quiz with remediation micro-lesson; non-compensatory rubric mastery defense + SHA-256 evidence; Krippendorff Alpha IRR; anti-ghostwriting student companion.
- **Honest Gap:** No real LTI 1.3 tool provider/consumer, QTI 2.1/3.0 item bank, rubric-based SpeedGrader, Canvas/Blackboard course import (Common Cartridge), mobile offline-sync reading/quizzes, discussion boards/peer review, or automated WCAG accessibility checker on faculty uploads.
- **Remaining Features to Reach World-Class Leadership (28 Features):**
  1. **LTI 1.3 Advantage & Deep Linking Hub** — Standards-compliant integration with publisher labs (Pearson, McGraw-Hill, ATI), proctoring, and virtual lab sandboxes.
  2. **IMS Common Cartridge (1.3) & QTI 2.1/3.0 Import/Export** — One-click migration of existing Canvas, Blackboard, or D2L Brightspace course shells and question banks.
  3. **SpeedGrader-Class Unified Annotation & Video Feedback** — Inline PDF/Docx markup, audio/video instructor comments, and side-by-side canonical rubric scoring.
  4. **Real-Time UDL & WCAG 2.1 AA Accessibility Checker** — Block publishing inaccessible PDFs, missing alt-text, or low-contrast slides; offer one-click remediation.
  5. **Mobile-First Offline-Capable PWA Course Player** — Download lessons, readings, and low-bandwidth videos on campus Wi-Fi for offline study on buses/rural homes.
  6. **Threaded Discussions, Peer Review & Group Workspaces** — Structured seminar discussions with rubric grading and anonymous peer-review pairing.
  7. **Authentic AI-Resistant Assessment & Oral/Process Defense** — Built-in process-history inspection, randomized parameter math/dosage items, and short audio/video verbal defense prompts.
  8. **Weighted Gradebook, Drop-Lowest & What-If Student Calculator** — Full gradebook policies synced continuously with SIS midterm/final grades and early-alert triggers.
  9. **Competency Mastery Tracker & Outcome-Level Gradebook** — Separate traditional points from canonical outcome mastery so faculty and accreditors both see true learning.
  10. **Automated Accommodation (ADA) Time-Multiplier & Alt-Format Engine** — Apply 1.5x/2x extended quiz time and screen-reader formats globally from Student Accessibility Services approvals.
  11. **Course Blueprinting & Master-Shell Propagation** — Push canonical outcome updates or fixed typo corrections across 40 adjunct sections without overwriting instructor customizations.
  12. **Item Analysis & Distractor Psychometrics Dashboard** — Show faculty KR-20 reliability, discrimination index, and broken test questions after every exam.
  13. **Student Companion Proactive Syllabus & Deadline Nudge Engine** — Context-aware mobile alerts quoting exact syllabus late-work policies and campus tutoring hours.
  14. **Clinical / Lab E-Portfolio & Longitudinal Reflection Journal** — Multi-semester artifact showcase mapped to program outcomes for capstone defense.
  15. **Interactive Video Quiz & Mandatory Checkpoint Pauses** — Embed graded check-for-understanding questions directly inside lecture videos.
  16. **Automated Zero-Submission & Attendance Drop-Off Triage** — Flag students missing Week 1/Week 2 assignments directly to Advisors and Financial Aid LDA monitors.
  17. **Academic Integrity & Citation Coach (Pre-Submission)** — Help students fix missing citations before submitting rather than relying solely on punitive post-hoc detectors.
  18. **Sandbox / Sandbox-Reset Course Builder for Adjunct Onboarding** — Instant pre-built 3-variant starter courses so last-minute adjuncts start Day 1 with complete, high-rigor shells.

---

### Unit 4: Financial Aid (Title IV), Bursar, Purchasing & Governmental Fund Accounting
- **Currently Built (`src/finaid_engine_ext.ts`, `finaid_packaging_1098t.ts`, `enrollment_money.ts`, `ledger_infra.ts`, `governance_purchasing_exec.ts`, `registrar_finaid.ts`):**
  - Immutable double-entry `gl_journal`; Title IV SAP 3-check + Pell 600% LEU + R2T4 oracle; ISIR ingestion; CPoS eligibility check; Direct Loan origination & G5 check; 14-day credit-balance refund; 1098-T generation; installment payment plan; three-way match PO/AP & budget encumbrance.
- **Honest Gap:** Missing real COD (Common Origination & Disbursement) XML batching, NSLDS/SAIG file transport, FAFSA Simplification SAI/Pell tables, Federal Work-Study payroll split (75% Fed / 25% Inst), GASB 34/35 fund financial statements, bank reconciliation/NACHA ACH positive pay, and automated 1099-NEC vendor tax reporting.
- **Remaining Features to Reach World-Class Leadership (30 Features):**
  1. **FAFSA Simplification Pell & SAI Lookup Engine** — Full federal Minimum/Calculated/Maximum Pell formulas tied to enrollment intensity (credit-by-credit proration).
  2. **COD (Common Origination & Disbursement) XML Batching & Ack Parser** — Generate and reconcile `CRPG`/`CRDL` schema files for Pell, Direct Loans, and TEACH grants.
  3. **NSLDS Enrollment & Transfer Monitoring (FAME/SAIG) Sync** — Automated NSLDS Roster reporting and Transfer Student Monitoring alerts before mid-year aid release.
  4. **Verification Document Portal (V1/V4/V5) with Mobile Upload** — Self-service student/parent e-sign verification worksheets with automated ISIR-to-Tax conflict detection.
  5. **Professional Judgment (PJ) & Special Circumstance Workflow** — Structured SAI/COA adjustment petitions with mandatory federal documentation checklists.
  6. **Federal Work-Study (FWS) Fund Split & Community Service 7% Tracker** — Automated 75/25 federal/institutional payroll split and mandatory 7% community-service allocation guard.
  7. **Automated Satisfactory Academic Progress (SAP) Batch & Appeal Portal** — Term-end batch evaluation, student appeal submission, and academic-plan milestone tracking.
  8. **1098-T IRS FIRE Electronic Filing & Student Correction Audit** — Validate Box 1/Box 5 qualified tuition vs. scholarships and generate IRS FIRE submission files.
  9. **NACHA ACH Direct Deposit, Positive Pay & Card PCI-DSS Tokenization** — Automated student refund direct deposits, vendor ACH runs, and check positive-pay bank files.
  10. **Sponsor / Third-Party Contract & Employer Tuition Deferment Billing** — Automated invoicing to employers, military TA, state VocRehab, and union training trusts.
  11. **Collections, State Tax-Offset & Payment-Plan Auto-Dunning** — Aged AR buckets (30/60/90/120), automated SMS/email reminders, and state Attorney General offset export.
  12. **GASB 34/35 Governmental Fund Accounting & Trial Balance** — Segregate Unrestricted General, Restricted Grants, Auxiliary, Plant, and Agency funds with automated year-end close.
  13. **2 CFR 200 Grant Time-and-Effort Certification & Indirect Cost (F&A)** — Quarterly faculty/staff effort certifications and automated indirect-cost drawdown calculations.
  14. **Bank Statement Auto-Reconciliation & Treasury Cash-Flow Forecast** — Match daily Bursar deposits and AP disbursements against bank feeds.
  15. **E-Procurement Punchout (Amazon Business / Staples / Fisher Sci)** — Catalog punchout requisitions with real-time budget encumbrance checks before order placement.
  16. **W-9 Vendor Onboarding, SAM.gov Debarment & 1099-NEC Filing** — Require verified W-9/TIN before AP payment and generate annual 1099-NEC IRS files.
  17. **Fixed Asset Depreciation & Capitalization Threshold Ledger** — Track capital equipment (> \$5,000), GASB depreciation schedules, and federal-grant equipment tagging.
  18. **Travel & P-Card Expense Reconciliation with Receipt OCR** — Per-diem GSA rate enforcement, mileage calculators, and automated GL coding.
  19. **Scholarship & Emergency Micro-Grant Stacking / Overaward Guard** — Prevent external scholarships or institutional waivers from violating Cost of Attendance (COA) limits.
  20. **Automated Bad-Debt Allowance & Tuition Revenue Deferral** — Accrual-basis fiscal year-end deferral of fall/summer tuition collected across fiscal boundaries.

---

### Unit 5: Advising, Guided Pathways, Student Support & Retention
- **Currently Built (`src/pathway_beacon.ts`, `advising_whatif.ts`, `leave_timeoff.ts`, `workforce.ts`):**
  - Guided pathways detector; support resource matrix matching barriers to campus resources; early alerts; closed-loop referrals; What-If program audits; protected student leave; workforce/apprenticeship OJT hours & sponsor billing.
- **Honest Gap:** Missing real calendar/appointment booking with Outlook/Google 2-way sync, SMS/two-way student messaging, predictive ML risk scoring with bias-audit guardrails, structured case-management notes with FERPA/counseling privacy tiers, and automated career-services job board/resume matching.
- **Remaining Features to Reach World-Class Leadership (22 Features):**
  1. **Advisor Appointment Scheduler with Two-Way Calendar Sync** — Smart routing by meta-major, campus, and modality (in-person/video/drop-in kiosk queue).
  2. **Two-Way SMS / WhatsApp Student Nudge & Campaign Engine** — Track opt-in, automated registration/FAFSA reminders, and advisor two-way texting logs.
  3. **Bias-Audited Persistence Risk Signals (Explainable Only)** — Surface transparent attendance/LMS/hold risk indicators without opaque demographic black-box scoring.
  4. **Multi-Tiered Case Note Compartments** — Separate general advising notes from confidential mental-health counseling, disability (ADA), and CARE/BIT notes.
  5. **Basic Needs & Community Resource Closed-Loop Network** — Track referrals to campus food pantry, housing navigators, transit passes, and UniteUs/211 community partners.
  6. **Interactive Semester-by-Semester Degree Planner** — Drag-and-drop academic map synced with course rotation schedules (Fall-only/Spring-only warnings).
  7. **Automated "Nudge-to-Enroll" Stop-Out Re-Engagement Queue** — Identify near-completers (45+ credits, no degree) and trigger targeted completion scholarships.
  8. **Peer Mentoring & Supplemental Instruction (SI) Attendance Sync** — Track tutoring/SI visits and correlate attendance with gateway Math/English pass rates.
  9. **Student Disability Services (ADA) Accommodation Portal** — Intake medical documentation, generate faculty accommodation letters, and schedule proctored testing seats.
  10. **Career Services, Co-Op & Apprenticeship Employer Matching** — Match student skills/credentials directly to regional employer internships and registered apprenticeships.
  11. **First-Generation & New-Student Orientation Checklist** — Mobile onboarding tracker guiding placement, FAFSA, advising, ID card, and Week-1 readiness.
  12. **Student Satisfaction Pulse & Exit-Survey Analytics** — Capture why students drop or transfer out to fix institutional bottlenecks.

---

### Unit 6: HR, Faculty Workload (FLAC), Payroll, Union CBA & Executive Governance
- **Currently Built (`src/union_flac.ts`, `hr_credentialing_payroll.ts`, `leave_timeoff.ts`, `governance_purchasing_exec.ts`, `boards_community.ts`, `work_engine.ts`, `hooks_and_flow.ts`):**
  - FLAC lecture/lab/release load + overload + ACA adjunct cap guard; seniority bidding; HLC credential check; biweekly payroll GL; CBA leave/sabbatical/FMLA/USERRA; shared governance/executive board packet; public BoardDocs/taxpayer ROI portal; work engine dependencies; mandatory doc/training hooks.
- **Honest Gap:** Missing full applicant tracking (ATS), state public-pension (STRS/PERS/OPERS) & IRS 941/W-2 tax engine, benefit open enrollment (ACA 1095-C), rank/promotion/tenure dossier workflow, employee performance evaluations, and union grievance arbitration step timers.
- **Remaining Features to Reach World-Class Leadership (24 Features):**
  1. **Higher-Ed Applicant Tracking (ATS) & Search Committee Portal** — Blind screening options, EEO compliance, faculty teaching-demo rubrics, and automated reference checks.
  2. **Electronic Onboarding, I-9 / E-Verify & Background Check Gate** — Enforce criminal/fingerprint clearance before campus keycard or classroom access activates.
  3. **Full Tax & State Pension Payroll Engine (W-2, 941, STRS/PERS)** — Multi-state/local tax withholding, union dues deduction, 403(b)/457(b), and state retirement reporting.
  4. **ACA 1095-C & Adjunct Variable-Hour Lookback Tracker** — Real-time measurement-period alerts preventing unintentional ACA full-time penalty exposure.
  5. **Benefits Open Enrollment & COBRA / Qualifying-Event Portal** — Self-service medical/dental/vision enrollment synced with payroll deductions.
  6. **Position Control & Multi-Year Salary Schedule / Step Matrix** — Tie every budgeted FTE line to union step/lane tables and prevent unbudgeted hires.
  7. **Faculty Promotion, Tenure & Post-Tenure Peer Review Dossiers** — Structured electronic portfolio routing through Dept Committee, Dean, Provost, and Board.
  8. **Union CBA Grievance, Arbitration & Ombudsman Timelines** — Enforce contractual Step 1/2/3 response clocks with automated counsel alerts.
  9. **Professional Development & Tuition-Waiver Benefit Tracker** — Track faculty/staff PD funds, CEU compliance, and employee/dependent tuition waivers.
  10. **Classified / Exempt Timecards & FLSA Overtime Rules** — Mobile clock-in/out, shift differentials, comp-time banks, and supervisor sign-off.
  11. **Workers' Compensation & OSHA 300/300A Injury Log** — Track workplace injuries, restricted-duty accommodations, and mandatory annual OSHA postings.
  12. **Board of Trustees Agenda Builder, Roll-Call Voting & Minutes Archive** — Full BoardDocs-class packet assembly, conflict-of-interest recusal logging, and Sunshine Act notice audit.

---

### Unit 7: Campus Auxiliary Ops (Facilities CMMS, Bookstore, Print Shop, Library, Licenses)
- **Currently Built (`src/campus_aux_ops.ts`, `clinicals_scheduling_testing.ts`):**
  - Facilities room/lab capability registry + CMMS work orders with GL closeout; Bookstore HEOA ISBN adoptions + inclusive-access opt-out/voucher GL; Duplicating print job departmental GL chargeback; Library circulation + Bursar `HOLD_LIB_FINE` sync; Software license seat cap; clinical/testing room turnover solver.
- **Honest Gap:** Built as clean core transactions, but lacks preventative maintenance (PM) recurring schedules, utility/HVAC energy telemetry, ISBN wholesale EDI/vendor ordering & used-book buyback, print-shop PDF preflight & finishing queue, MARC21/Z39.50 library cataloging & OCLC Interlibrary Loan, and software SSO/usage-harvesting (reclaiming idle seats).
- **Remaining Features to Reach World-Class Leadership (24 Features):**
  1. **Facilities Preventative Maintenance (PM) Recurring Scheduler** — Auto-generate monthly/annual work orders for HVAC filters, elevators, autoclaves, backflow preventers, and fire alarms.
  2. **25Live-Class Space Utilization & Heat-Map Optimizer** — Measure room fill-rates, prime-time bottlenecks, and energy-shutdown scheduling for empty Friday/evening wings.
  3. **Key/Access-Control & Fleet Vehicle Reservation Pool** — Manage campus motor-pool vans, brass keys, and badge access expirations.
  4. **Utility Sub-Metering & Capital Deferred Maintenance Index (FCI)** — Track building Facility Condition Index and kWh/sq-ft for state capital bond requests.
  5. **Bookstore POS Inventory, ISBN Wholesale EDI & Buyback** — Manage physical/digital inventory, publisher returns, end-of-term buyback pricing, and spirit-wear retail.
  6. **Bookstore Financial-Aid Charge Window & Tax-Exempt Rules** — Open/close Title IV bookstore charging windows automatically and enforce state textbook tax exemptions.
  7. **Print Shop PDF Preflight, Proof Approval & Bindery Queue** — Auto-check bleed/DPI on faculty uploads, route digital proofs, and track paper stock inventory.
  8. **Library MARC21 / RDA Cataloging & Z39.50 Copy-Cataloging** — Standard bibliographic records, authority control, and barcode label printing.
  9. **OPAC Discovery Layer, Course Reserves & Digital Reading Lists** — Student search across print holdings, e-books, and faculty course reserves inside the LMS.
  10. **OCLC / State Consortium Interlibrary Loan (ILL) & Patron Alerts** — Automated hold-shelf notifications, overdue notices, and inter-campus courier routing.
  11. **Software License Discovery, SSO Telemetry & Auto-Reclamation** — Reclaim unused Adobe/CAD/SPSS seats automatically after 30 days of zero SSO launch.
  12. **IT Asset & Classroom AV Hardware Lifecycle (CMDB)** — Track laptops, podium projectors, warranties, and 4-year refresh budgets.

---

### Unit 8: Specialized Instructional & Community Ops (Clinics, Academies, Childcare, ABE/NRS, SBDC, Box Office)
- **Currently Built (`src/specialized_college_ops.ts`, `docs/UNCOVERED_10_AREAS_TOP_500_FEATURES.md`):**
  - Public clinic POS + HIPAA consent/GL; CDL/Academy medical gate & hours; CCAMPIS childcare ratio guard; ABE/NRS EFL & MSG Type 1 calculator; Box Office seat-duplicate guard & deferred GL; 500-feature catalog (`#1501`–`#2000`) covering all 10 areas.
- **Honest Gap:** Currently foundational transaction slices for 6 of the 10 areas; SBDC/Incubator, Campus Police CAD/RMS, Legal/FOIA RapidReview, Broadcast Media/Captioning, and State-System Consortium only have catalog specs (`#1701`–`#2000`) or simple log entries, and the built slices need full industry workflows (e.g., dental odontograms/insurance EDI 837D, FMCSA TPR/FAA 147 logbooks, CACFP meal claims, NRS Table 4/5 XML export, reserved SVG seat maps).
- **Remaining Features to Reach World-Class Leadership (30 Features):**
  1. **Clinic Odontogram / SOAP Charting, Sterilization Log & EDI 837D Claims** — Full chairside clinical charting, autoclave spore logs, and Medicaid/commercial claim batching.
  2. **FMCSA TPR / FAA Part 147 / POST Statutory Export & DVIR App** — Direct federal CDL completion upload, aircraft squawk grounding lock, and mobile pre-trip inspection.
  3. **CCAMPIS Split Billing (Grant + State CCDF + Copay) & CACFP Meal Claims** — Automated split-ledger invoicing, USDA meal reimbursement counts, and US Dept of Ed APR generator.
  4. **ABE/ESL/GED NRS Table 4/4b/5 Generator & Distance Proxy-Hour Sync** — Full OCTAE federal reporting tables, 90-day exit automation, and IET bridge tracking.
  5. **SBDC Neoserra-Class Counseling, SBA Form 641 & Capital Infusion Module** — Build full SBA counseling timer, NDA isolation, capital attribution, and EDMIS/Nexus XML export.
  6. **Incubator Leases, Makerspace Safety Badges & Kitchen Compliance** — Tenant lease escalations, CNC/laser badge-unlocking, and ServSafe commercial-kitchen tracking.
  7. **Box Office Interactive SVG Seat Maps, Subscriptions & Donor Upsell** — Visual reserved seating, CYO flex-packs, mobile wallet tickets, and K-12 matinee invoicing.
  8. **Campus Police CAD Dispatch Board, Clery Geography & Daily Crime Log** — Live unit dispatch, Clery parcel tagging, automated 60-day public crime log, and ASR compiler.
  9. **Campus Police Evidence Vault, BIT Threat Files & Parking Citations** — Chain-of-custody barcodes, separated Threat Assessment files, and LPR/Bursar parking citations.
  10. **Legal Counsel FOIA RapidReview Redaction, Litigation Hold & CLM** — OCR/regex PII redaction overlays, automated exemption logs, and contract auto-renewal alerts.
  11. **Campus Media Live Stream Hub, WCAG Captioning Queue & Digital Signage** — Automated WebVTT caption SLA tracking, FCC public file, and emergency signage overrides.
  12. **State-System Multi-College Consortium Hub** — Cross-campus concurrent enrollment, FinAid consortium agreements, common course numbering, and PBF simulator.

---

## Part 2: 3 Major Operational Areas We Forgot to Cover

Even across `#1`–`#2000`, three massive, mission-critical pillars of real-world community colleges were **omitted** as dedicated operational units:

### Forgotten Area A: Student Life, Commuter Basic-Needs Hub, Campus Dining & NJCAA Athletics
*Why it matters:* Community colleges are overwhelmingly commuter institutions. Rather than 4-year residence halls, their student-life backbone is **basic-needs hubs** (food pantries, transit/emergency passes, clothing closets), **commuter café/meal vouchers**, **Student Government (SGA) & club treasuries**, **campus recreation**, and **NJCAA intercollegiate athletics**—each carrying strict agency-fund, Title IX, and eligibility compliance rules.

**World-Class Features Needed (12 Features):**
1. **Campus Food Pantry, Career-Clothing Closet & Basic-Needs Hub** — Dignity-preserving anonymous student check-in, shelf-life/USDA food bank inventory, and donor/grant restock metrics.
2. **Commuter Meal Vouchers, Campus Café POS & Declining-Balance Cards** — Financial-aid/emergency meal voucher redemption, culinary-program café integration, and vendor reconciliation.
3. **Transit Pass, Gas-Card & Commuter Parking Relief Ledger** — Issue and track regional bus passes, emergency fuel cards, and commuter carpool permits tied to persistence support.
4. **Student Government (SGA) & Club Treasury / Agency-Fund Accounting** — Student activity fee allocation, club travel/event requests, and advisor approval gates (strictly isolated from General Fund).
5. **Campus Life Event Approval, Risk Waivers & Off-Campus Trip Rosters** — Unified student-activities calendar with digital liability waivers and emergency contact manifests for club trips.
6. **Student Leadership, Civic Engagement & Co-Curricular Transcript** — Track club officer service, peer mentoring, and volunteer hours on a verified Co-Curricular Record.
7. **NJCAA Athletic Eligibility & 12-Credit Full-Time Real-Time Guard** — Instant alert to Athletic Director and Coach if a student-athlete drops below 12 credits or fails NJCAA GPA/progress rules.
8. **Athletic Physicals, Concussion Baseline & Insurance Verification** — Block practice/game roster clearance until athletic trainer verifies annual physicals and secondary insurance.
9. **Team Travel Rosters, Meal Per-Diem & Class-Absence Notifications** — Auto-notify faculty of excused NJCAA travel dates and reconcile team travel advances.
10. **Intramurals, Campus Recreation & Community Wellness Pass** — Waiver checks, equipment checkout, and community/alumni fitness-center memberships.
11. **Veterans & Military-Connected Lounge / Peer Resource Center** — Dedicated check-in, SVA chapter coordination, and seamless handoff to VA SCO benefits.
12. **Student Conduct, Title IX Support & Restorative Practice Intake** — Non-punitive commuter support triage separated cleanly from formal conduct due-process records.

---

### Forgotten Area B: Institutional Advancement, 501(c)(3) College Foundation & Scholarships
*Why it matters:* Nearly every public community college operates a legally separate **501(c)(3) Foundation** with its own General Ledger, IRS Form 990 compliance, donor CRM, endowed funds, and scholarship awarding engine. Without it, colleges buy expensive external suites (Blackbaud Raiser's Edge / AcademicWorks / AwardSpring).

**World-Class Features Needed (20 Features):**
1. **Separate 501(c)(3) Foundation General Ledger & GASB/FASB Isolation** — Strict legal separation between Foundation donor-restricted net assets and the College's governmental funds.
2. **Unified Constituent / Donor / Alumni / Corporate Partner CRM** — Household linking, giving history, event attendance, employer matching, and moves-management pipelines.
3. **Endowment Unitization & Annual Spending-Rule Distribution Engine** — Calculate annual 4%–5% endowment spendable payouts across hundreds of restricted funds while protecting principal.
4. **Gift Processing, Pledge Schedules & IRS-Compliant Tax Receipts** — Split-gift accounting (quid pro quo deduction for galas/golf outings), recurring gifts, and automated receipts.
5. **AcademicWorks-Class Universal Scholarship Match & Rubric Engine** — One student application matched automatically against 200+ donor criteria (major, GPA, county, first-gen, financial need).
6. **Donor Impact & Thank-You Stewardship Automation** — Require scholarship recipients to submit a thank-you note/video before fund disbursement; compile annual donor impact packets.
7. **Foundation-to-College FinAid Bursar Transfer & Overaward Sync** — Transfer awarded foundation scholarships cleanly into student FinAid packages without triggering Title IV overawards.
8. **Capital Campaign, Naming Rights & Grant-Match Tracking** — Track multi-year pledge fulfillment for new nursing/STEM buildings and state match certifications.
9. **Alumni Career Network, Mentorship & Outcomes Tracking** — Connect graduates as mentors, advisory board members, and employer recruiters.
10. **Foundation Board Packet, Investment Committee & Form 990 Export** — Generate audit-ready Schedule A/B/D/I support tables and donor-restriction compliance summaries.

---

### Forgotten Area C: Institutional Research (IR), IPEDS/State Data Warehouse & Accreditation Engine
*Why it matters:* Community colleges spend massive staff hours every year reconciling flat files for **IPEDS**, state higher-ed boards, **HLC / SACSCOC / ACCJC** accreditation, Gainful Employment (FVT/GE), and faculty/course evaluations. Making compliance a **deterministic side effect** of the core system is one of ZTHR EDU's founding promises—yet right now `pulse.ts` only has a minimal summary.

**World-Class Features Needed (22 Features):**
1. **Full 12-Survey Federal IPEDS Generator & NCES Schema Validator** — Automated generation of Fall Enrollment, Completions (CIP), 150%/200% Graduation Rates, Outcome Measures (OM), Student Financial Aid, Finance (GASB), and HR surveys.
2. **State Higher-Ed Census & Performance-Based Funding (PBF) Simulator** — Live term-by-term census freeze snapshots and real-time modeling of state funding formula weights (at-risk, STEM, completions).
3. **Federal Financial Value Transparency & Gainful Employment (FVT/GE) Engine** — Compute program-level debt-to-earnings and earnings-premium ratios per CIP code.
4. **Accreditation Assurance Argument & Evidence Room (HLC / SACSCOC / ACCJC)** — Map every institutional policy, committee minute, outcome assessment, and credential defense dossier directly to accreditation criteria.
5. **Course & Faculty Evaluation (IDEA / Watermark-Class) Engine** — End-of-term mobile-first anonymous student surveys with response-rate nudges, open-comment sentiment safeguards, and promotion-dossier aggregation.
6. **Census Freeze & Longitudinal Cohort Warehouse (Slowly Changing Dimensions)** — Immutable point-in-time snapshots (14th-day census, end-of-term, annual) so historical IPEDS/board numbers never drift retroactively.
7. **Equity-Gap & Disaggregated Outcomes Explorer** — Instant drill-down of gateway Math/English pass rates, retention, and completion across Pell, first-gen, race/ethnicity, age, and modality with small-cell (`n < 10`) FERPA suppression.
8. **Transfer-Out & National Student Clearinghouse (NSC) Outcomes Matcher** — Match NSC StudentTracker files back to local cohorts to measure 2-year-to-4-year transfer success.
9. **Workforce Wage-Record & LMI Return-on-Investment Linkage** — Privacy-preserving linkage to state UI wage records and regional job postings (Lightcast/BLS SOC codes).
10. **Automated Board KPI Factbook & Legislative District One-Pagers** — Zero-effort annual college Factbook and county-by-county taxpayer ROI reports.
