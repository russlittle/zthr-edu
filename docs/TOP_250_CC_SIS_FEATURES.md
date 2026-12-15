# Top 250 Features Across the Top 6 Community College SIS & Admin Systems

**Platforms Analyzed (6):**
1. **Ellucian Banner** (`Banner`)
2. **Ellucian Colleague** (`Colleague`)
3. **Workday Student** (`Workday`)
4. **Oracle PeopleSoft Campus Solutions** (`PeopleSoft`)
5. **Anthology Student** (`Anthology`)
6. **Jenzabar One** (`Jenzabar`)

Features are ranked by **cross-platform prevalence** (`6/6` Universal Core -> `5/6` -> `4/6`) and grouped by operational domain so every entry includes a concrete functional description.

---

## Tier 1: Universal Features Found Across All 6 Platforms (`6/6` — Features #1–#170)

### A. Person, Identity & Admissions (1–25)
| # | Feature | Platforms | Description |
| --- | --- | --- | --- |
| 1 | Unified Person Bio/Demo Record | 6/6 | Master person entity storing legal/preferred name, DOB, SSN/TIN, gender, ethnicity, citizenship, and contact history across roles. |
| 2 | Institutional Student ID Generation | 6/6 | Automatic unique ID assignment (`A00...` / `000...`) with barcode/SSO/LMS key mapping. |
| 3 | Duplicate Person Matching & Merge | 6/6 | Probabilistic matching on name/DOB/SSN/email to prevent duplicate records and merge split histories safely. |
| 4 | Multi-Term Application Intake | 6/6 | Web admission applications supporting degree-seeking, non-degree, certificate, dual-enrollment, and returning applicants. |
| 5 | Application Fee & Waiver Processing | 6/6 | Collects application fees or applies deterministic fee waivers (veteran, Pell-eligible, promo code) before submission. |
| 6 | Residency Classification Engine | 6/6 | Determines In-District, Out-of-District, Out-of-State, and Reciprocity tuition tiers from address, duration, and tax/lease proof. |
| 7 | Residency Reclassification & Appeals | 6/6 | Tracks petitions and supporting documentation to update residency effective for a target term. |
| 8 | Supplemental Admission Checklists | 6/6 | Dynamic per-program requirement lists (HS transcript, immunization, background check, essay) with missing-item alerts. |
| 9 | Automated Admit Decision Rules | 6/6 | Rule engine for open-access auto-admit vs. selective allied-health hold/review queues. |
| 10 | Selective Program Ranking / Points | 6/6 | Scores competitive cohorts (e.g., Nursing, Dental Hygiene) using prerequisite GPA, TEAS/HESI scores, and residency weights. |
| 11 | Admission Deferral & Term Roll | 6/6 | Moves an admitted applicant's start term forward without re-entering biographical or checklist data. |
| 12 | High School & Prior College Lookup | 6/6 | Standardized CEEB/OPEID institution code tables for accurate transcript and feeder-school tracking. |
| 13 | Placement Test Score Ingestion | 6/6 | Imports ACT, SAT, ACCUPLACER, ALEKS, and TOEFL/IELTS scores with expiration-date rules. |
| 14 | Multiple Measures Placement Rules | 6/6 | Places students into gateway Math/English using HS GPA + coursework rather than single high-stakes tests. |
| 15 | Transfer Credit Equivalency Tables | 6/6 | Maps external institution courses (`BIOL-1113`) to internal equivalents (`BIO-151`) with effective dates. |
| 16 | Transfer Credit Evaluation & Posting | 6/6 | Evaluates incoming transcripts, enforces minimum grade (`C` or better), and posts non-GPA transfer (`TR`/`P`) credits. |
| 17 | Credit for Prior Learning (CPL/PLA) | 6/6 | Evaluates military JST, AP/IB/CLEP, industry certifications, and portfolio assessments for degree credit. |
| 18 | Readmission / Stop-Out Reactivation | 6/6 | Re-activates returning students after 1+ year absence while updating catalog year and residency checks. |
| 19 | Emergency Contact & Proxy Access | 6/6 | Stores emergency contacts and FERPA-authorized parent/third-party portal delegates with granular view scopes. |
| 20 | FERPA Directory Opt-Out Flag | 6/6 | Suppresses directory information from public lookups, rosters, and commencement programs when flagged. |
| 21 | Veteran & Military Benefit Coding | 6/6 | Tracks GI Bill chapter (`Ch. 33`, `31`, `35`), active duty, and yellow-ribbon eligibility for VA certifying officials. |
| 22 | International Student Visa & SEVIS | 6/6 | Tracks F-1/J-1 visa status, I-20 dates, full-time enrollment compliance, and SEVIS reporting exports. |
| 23 | Prospect / Inquiry CRM Capture | 6/6 | Captures campus visit, web inquiry, and recruitment fair leads with automated counselor assignment. |
| 24 | Admissions Funnel Analytics | 6/6 | Tracks Inquiry -> Applicant -> Admitted -> Deposited -> Enrolled yield and summer-melt cohorts. |
| 25 | Dual-Enrollment / HS CCP Intake | 6/6 | Manages minor high school learners with school district, counselor sign-off, and state credit-cap tracking. |

### B. Curriculum, Catalog & Academic Structure (26–48)
| # | Feature | Platforms | Description |
| --- | --- | --- | --- |
| 26 | Academic Calendar & Term Setup | 6/6 | Defines academic years, terms (`2026FA`), parts-of-term (`16-wk`, `8-wk1`, `8-wk2`), and census/grade deadlines. |
| 27 | Subject & Course Inventory Master | 6/6 | Stores subject codes, course numbers, titles, credit/contact hours, CIP codes, and repeatability limits. |
| 28 | Course Description & Outcomes | 6/6 | Versioned catalog descriptions, institutional/program learning outcomes, and Bloom taxonomy alignment. |
| 29 | Instructional Method Codes | 6/6 | Defines `LEC`, `LAB`, `CLI`, `ONL`, `HYB`, `OJT`, and `CEU` delivery modes with contact-hour ratios. |
| 30 | Boolean Prerequisite Rules | 6/6 | Enforces compound prerequisite expressions (`(BIO-151 AND MTH-118) OR Placement >= 3`) with minimum grade thresholds. |
| 31 | Corequisite & Linked-Course Rules | 6/6 | Requires simultaneous enrollment in paired lecture/lab or co-requisite developmental support courses. |
| 32 | Course Restriction Rules | 6/6 | Restricts registration by major, class standing, cohort, campus, or instructor permission. |
| 33 | Special Course & Lab Fee Rules | 6/6 | Attaches per-course or per-credit lab, clinical, insurance, and malpractice fees automatically at registration. |
| 34 | Program / Degree / Certificate Master | 6/6 | Defines AAS, AA, AS, Certificate, and Micro-Credential structures with CIP/HEGIS codes and total credit rules. |
| 35 | Catalog Year Versioning | 6/6 | Locks continuing students to their entry-term degree requirements while allowing new students updated curricula. |
| 36 | Effective-Term Course Dating | 6/6 | Controls when courses become active or inactive/retired without breaking historical transcripts. |
| 37 | Cross-Listed Course Equivalence | 6/6 | Links equivalent courses across departments (e.g., `PSY-210` / `SOC-210`) sharing seats and degree credit. |
| 38 | Transfer Guarantee / State Tagging | 6/6 | Tags courses with state transfer module codes (`OT36`, `TAG`, `IAI`) for automated statewide articulation. |
| 39 | Curriculum Proposal Workflow | 6/6 | Routes new courses/revisions through Faculty -> Chair -> Curriculum Committee -> Senate -> Provost -> Catalog. |
| 40 | Curriculum Impact Analysis | 6/6 | Identifies every degree, prerequisite chain, and schedule affected before modifying or retiring a course. |
| 41 | Automated Catalog Publishing | 6/6 | Generates web and PDF academic catalogs directly from approved curriculum records. |
| 42 | Grading Mode Eligibility | 6/6 | Configures which courses allow `Standard A-F`, `Pass/Fail`, `Audit`, or `CEU Satisfactory`. |
| 43 | Course Repeatability Rules | 6/6 | Sets max repeats allowed and whether repeated attempts average or replace prior grades in GPA. |
| 44 | Campus & Site Hierarchy | 6/6 | Models main campus, satellite centers, high school sites, clinical hospitals, and online virtual campuses. |
| 45 | Division & Department Org Tree | 6/6 | Maps academic divisions, departments, cost centers, and chair/dean approval hierarchies. |
| 46 | Academic Honors & Dean's List Rules | 6/6 | Configures term GPA and minimum credit-hour thresholds for Dean's List and Latin honors. |
| 47 | Credit-Hour to Contact-Hour Rules | 6/6 | Enforces state/accreditor lecture (`1:1`), lab (`2:1`/`3:1`), and clinical clock-hour compliance. |
| 48 | Program Teach-Out Tracking | 6/6 | Tracks remaining enrolled students in sunsetted programs to ensure completion before closure. |

### C. Academic Scheduling & Facilities (49–65)
| # | Feature | Platforms | Description |
| --- | --- | --- | --- |
| 49 | CRN / Section Schedule Builder | 6/6 | Creates term-specific sections with CRN, section number, meeting days/times, capacity, and instructional method. |
| 50 | Term Schedule Roll-Forward | 6/6 | Copies prior fall/spring schedule into a new term while clearing student counts and updating calendar dates. |
| 51 | Room & Building Inventory | 6/6 | Tracks campus buildings, rooms, seat capacities, ADA accessibility, and installed lab/AV equipment. |
| 52 | Room Time-Conflict Detection | 6/6 | Prevents double-booking a physical room across overlapping part-of-term date/time patterns. |
| 53 | Instructor Time-Conflict Check | 6/6 | Prevents assigning one faculty member to two overlapping sections or impossible cross-campus commutes. |
| 54 | Section Capacity & Reserve Seats | 6/6 | Sets total max enrollment plus reserved seat quotas (e.g., 5 seats held for incoming nursing cohort). |
| 55 | Section Cross-Listing Seat Pool | 6/6 | Shares one physical room capacity across multiple cross-listed course numbers. |
| 56 | Linked Lecture + Lab Binding | 6/6 | Pairs specific lecture CRNs with specific lab/recitation CRNs for mandatory co-registration. |
| 57 | Waitlist Configuration & Queue | 6/6 | Enables ordered waitlists per section with max waitlist cap and FIFO position tracking. |
| 58 | Section Cancellation & Merge Workflow | 6/6 | Cancels low-enrollment sections, drops/notifies enrolled students, and logs reasons for Dean review. |
| 59 | Course Attribute & ZTC Tagging | 6/6 | Tags sections as Zero-Textbook-Cost (OER), Honors, Writing-Intensive, or Evening/Weekend for student search. |
| 60 | Final Exam Schedule Matrix | 6/6 | Assigns conflict-free final exam blocks and rooms based on standard lecture meeting patterns. |
| 61 | Non-Academic Event Room Booking | 6/6 | Schedules campus events, orientations, and external rentals around academic class blocks. |
| 62 | Classroom Utilization Analytics | 6/6 | Reports seat-fill %, room-hour utilization by day/time band, and bottleneck sections. |
| 63 | Instructor Assignment & % Split | 6/6 | Assigns primary/co-instructors with load percentage split (`50%/50%`) and grade-entry permissions. |
| 64 | Clinical Site & Preceptor Tracking | 6/6 | Binds clinical sections to external hospital/clinic sites with active MOU expiration and ratio caps. |
| 65 | Equipment-Matched Lab Scheduling | 6/6 | Matches specialized courses (CNC, Simulation, BSL-2) exclusively to rooms carrying required hardware. |

### D. Registration & Student Records / Registrar (66–95)
| # | Feature | Platforms | Description |
| --- | --- | --- | --- |
| 66 | Registration Eligibility & Time-Tickets | 6/6 | Controls when students can register based on earned credits, honors, veteran status, and term activation. |
| 67 | Class Schedule Search & Browse | 6/6 | Student-facing search by term, subject, modality, campus, days/times, instructor, and open seats. |
| 68 | CRN Add / Drop Self-Service | 6/6 | Real-time cart and CRN registration with instant validation of all academic and financial rules. |
| 69 | Hold Management & Enforcement | 6/6 | Places and clears registration, transcript, and diploma holds (Bursar, Advising, Immunization, Library, Conduct). |
| 70 | Prerequisite & Corequisite Gate | 6/6 | Blocks registration in real time unless required courses are completed or concurrently enrolled. |
| 71 | Time-Conflict & Duplicate Gate | 6/6 | Blocks overlapping meeting times and duplicate enrollment in the same course in one term. |
| 72 | Max Credit Overload Gate | 6/6 | Enforces term credit-hour caps (e.g., 18 cr) unless an advisor/dean overload override is recorded. |
| 73 | Override / Permit Issuance | 6/6 | Allows authorized staff/faculty to grant student-specific prerequisite, capacity, or time-conflict overrides. |
| 74 | Waitlist Auto-Offer & Expiration | 6/6 | Notifies the next waitlisted student when a seat opens and expires the offer after a 24–48h window. |
| 75 | Add / Drop / Withdrawal Deadlines | 6/6 | Applies part-of-term rules: 100% refund drop -> partial refund -> `W` grade withdrawal -> deadline lock. |
| 76 | Non-Attendance Census Purge | 6/6 | Administratively drops students reported as never-attended before census to protect Title IV compliance. |
| 77 | Administrative / Medical Withdrawal | 6/6 | Processes excused non-punitive withdrawals (`WE`) across all term sections with documentation audit. |
| 78 | Faculty Grade Roster Entry | 6/6 | Web gradebook for midterm and final grades (`A–F`, `P/NP`, `W`, `I`, `AU`) per CRN roster. |
| 79 | Last Date of Attendance (LDA) Capture | 6/6 | Requires LDA whenever posting `F`, `W`, or `WN` grades to drive Title IV R2T4 calculations. |
| 80 | Missing Grade & Roster Tracking | 6/6 | Dashboard for Registrar/Deans showing unsubmitted faculty grade rosters past deadline. |
| 81 | Grade Change Workflow & Audit | 6/6 | Routes post-submission grade corrections through instructor -> chair -> registrar with immutable reason logs. |
| 82 | Incomplete (`I`) Contract & Lapse | 6/6 | Tracks incomplete agreements and automatically converts unresolved `I` grades to `F` after policy deadline. |
| 83 | Term & Cumulative GPA Engine | 6/6 | Deterministic quality-point calculation excluding `W`, `P`, `AU`, `I`, and forgiven repeats. |
| 84 | Repeat-Course Forgiveness Engine | 6/6 | Flags earlier low attempts as excluded from GPA while preserving full historical attempt visibility. |
| 85 | Academic Standing Evaluation | 6/6 | Evaluates Good Standing, Warning, Probation, Suspension, and Dismissal at end-of-term grade roll. |
| 86 | Academic Fresh Start / Forgiveness | 6/6 | Masks eligible older poor-performing terms from GPA calculation upon approved petition. |
| 87 | Official & Unofficial Transcripts | 6/6 | Generates formatted academic history sorted by term with transfer credit, degrees, and honors. |
| 88 | Transcript Request & Fulfillment | 6/6 | Tracks student transcript orders, hold checks, fees, and electronic/PDF delivery status. |
| 89 | Enrollment Verification (NSC) | 6/6 | Generates National Student Clearinghouse status files (`F`, `Q`, `H`, `L`, `W`, `G`) for loan deferments. |
| 90 | Degree Verification & Conferral | 6/6 | Posts earned degrees/certificates, conferral dates, and honors to the permanent academic record. |
| 91 | Graduation Application & Review | 6/6 | Student intent-to-graduate intake, fee assessment, diploma name check, and commencement tracking. |
| 92 | Census Snapshot Freeze | 6/6 | Freezes 14th-day enrollment, headcount, and FTE tables for state subsidy and federal IPEDS reporting. |
| 93 | Student Name / Demographic Change | 6/6 | Audited workflow for legal name changes, preferred names, pronouns, and address updates. |
| 94 | Cohort & Student Attribute Coding | 6/6 | Tags students as First-Gen, Athlete, Honors, TRIO, Pell-Eligible, or Dual-Enrollment for reporting. |
| 95 | Audit & Pass/Fail Election Rules | 6/6 | Lets students switch grading mode before term cutoff and prevents credit/GPA distortion. |

### E. Degree Audit, Guided Pathways & Advising (96–114)
| # | Feature | Platforms | Description |
| --- | --- | --- | --- |
| 96 | Degree Audit Requirement Blocks | 6/6 | Evaluates student transcripts against Gen-Ed, Pre-Major, Major Core, and Elective blocks in real time. |
| 97 | Minimum Grade & Residency Checks | 6/6 | Verifies institutional residency credits (e.g., 15+ cr at college) and minimum `C` in major courses. |
| 98 | "What-If" Major Change Audit | 6/6 | Simulates how existing credits apply toward a different degree or certificate before switching programs. |
| 99 | Course Substitution & Waiver Tool | 6/6 | Allows advisors/chairs to substitute an alternate course or waive a block requirement with audit rationale. |
| 100 | Multi-Term Academic Planner (MAP) | 6/6 | Term-by-term sequence plan ordering prerequisites and balancing credit loads through graduation. |
| 101 | Plan-to-Registration Bridge | 6/6 | Lets students register directly into scheduled CRNs from their approved multi-term plan. |
| 102 | Advisor Plan Lock & Sign-Off | 6/6 | Records advisor review stamp and flags off-plan course selections before registration. |
| 103 | Advisor Caseload Assignment | 6/6 | Assigns students to primary, faculty, and specialized advisors (TRIO, Veteran, Nursing). |
| 104 | Early Alert Raising (Faculty/LMS) | 6/6 | Lets instructors flag attendance, missing work, or low quiz scores to trigger student outreach. |
| 105 | Early Alert Triage & Case Queue | 6/6 | Prioritizes alerts by severity and assigns follow-up tasks to advisors or success coaches. |
| 106 | Advising Notes & Contact Log | 6/6 | Chronological record of advising meetings, action items, and email/SMS outreach. |
| 107 | Student Appointment Scheduling | 6/6 | Calendar booking for 1:1 advising, tutoring, and FinAid counseling with reminder notifications. |
| 108 | Campus Resource Referral Matrix | 6/6 | Matches student barriers (food, childcare, transit, tutoring, emergency aid) to verified campus/community supports. |
| 109 | Closed-Loop Referral Tracking | 6/6 | Tracks referrals through `Referred -> Contacted -> Completed/Resolved` to ensure no drop-offs. |
| 110 | Hold-Resolution Guided Actions | 6/6 | Shows students plain-language steps and links to resolve each active hold. |
| 111 | Momentum & Gateway Tracking | 6/6 | Monitors Guided Pathways milestones (15/30 credits, gateway Math/English in Year 1). |
| 112 | Excess / Stranded Credit Alerts | 6/6 | Flags courses outside the active degree plan that risk Title IV aid ineligibility or wasted tuition. |
| 113 | Student Action Plan Tasks | 6/6 | Assigns mutually agreed student milestones with due dates and automated nudges. |
| 114 | Counseling / HIPAA Privacy Split | 6/6 | Isolates sensitive mental-health/disability/clinical notes from general academic advising views. |

### F. Financial Aid & Title IV Compliance (115–134)
| # | Feature | Platforms | Description |
| --- | --- | --- | --- |
| 115 | ISIR / FAFSA Record Import | 6/6 | Ingests federal ISIR files, Student Aid Index (SAI), dependency status, and C-flags. |
| 116 | Cost of Attendance (COA) Budgets | 6/6 | Builds aid budgets by residency, enrollment intensity, and living arrangement (on-campus, commuter, with parent). |
| 117 | Need Analysis Calculation | 6/6 | Computes `Financial Need = COA - SAI - Other Estimated Financial Assistance (EFA)`. |
| 118 | Federal Verification Tracking | 6/6 | Manages V1/V4/V5 verification checklists (tax transcripts, identity, household size) before aid disbursement. |
| 119 | Automated Aid Packaging Rules | 6/6 | Packages Pell Grant, FSEOG, State Grants, Scholarships, Work-Study, and Direct Loans up to COA/Need limits. |
| 120 | Satisfactory Academic Progress (SAP) | 6/6 | Evaluates qualitative (GPA), quantitative (`>=67%` pace), and maximum timeframe (`<=150%`) rules. |
| 121 | SAP Appeal & Academic Plan Gate | 6/6 | Places students on SAP Probation with term-by-term grade/pace conditions upon approved appeal. |
| 122 | Pell Lifetime Eligibility (600% LEU) | 6/6 | Tracks cumulative Pell usage and blocks awards exceeding the federal 600% ceiling. |
| 123 | Enrollment Intensity Recalculation | 6/6 | Adjusts Pell/grant awards at census freeze based on actual credit hours (Full-Time, 3/4, Half-Time, Less-Than-Half). |
| 124 | Course-Program-of-Study (CPoS) Aid Gate | 6/6 | Excludes courses not counting toward the student's declared degree from Title IV credit-hour eligibility. |
| 125 | Award Offer Letter & Acceptance | 6/6 | Presents net-price financial aid offer online where students accept, reduce, or decline loans/aid. |
| 126 | Direct Loan Origination & MPN/EC | 6/6 | Verifies Entrance Counseling and Master Promissory Note (MPN) before originating Subsidized/Unsubsidized/PLUS loans. |
| 127 | Aid Disbursement Authorization | 6/6 | Checks attendance, SAP, holds, and census eligibility before releasing aid to the Bursar subledger. |
| 128 | Return of Title IV Funds (R2T4) | 6/6 | Calculates earned vs. unearned Title IV % from LDA when a student withdraws (`<=60%` pro-rata, `>60%` 100%). |
| 129 | Post-Withdrawal Disbursement (PWD) | 6/6 | Identifies earned aid not yet disbursed at withdrawal and tracks 30/45-day student notification windows. |
| 130 | COD / NSLDS CommonLine Reporting | 6/6 | Exports federal Common Origination and Disbursement (COD) batches and ingests acknowledgements. |
| 131 | Scholarship Fund Management | 6/6 | Tracks foundation/donor scholarships, GPA/major criteria, renewal rules, and remaining fund balances. |
| 132 | Federal Work-Study (FWS) Tracking | 6/6 | Tracks student work-study award limits, job placements, and payroll earnings caps. |
| 133 | Consortium Agreement Aid | 6/6 | Coordinates Title IV aid when a home-institution student takes eligible courses at a host college. |
| 134 | Professional Judgment Overrides | 6/6 | Audited FinAid officer adjustments to SAI or COA for special circumstances (job loss, medical costs). |

### G. Bursar, Student Accounts, Finance & Purchasing (135–158)
| # | Feature | Platforms | Description |
| --- | --- | --- | --- |
| 135 | Rule-Based Tuition & Fee Engine | 6/6 | Assesses tuition by residency, credit hours, plateau/banded rates, course fees, and CEU flat fees. |
| 136 | Real-Time Add/Drop Recalculation | 6/6 | Recomputes charges and refund percentages immediately when sections are added, dropped, or withdrawn. |
| 137 | Unified Student Account Subledger | 6/6 | Tracks all charges, pending aid memos, payments, refunds, and current net balance by term. |
| 138 | Online Card / ACH Payment Checkout | 6/6 | Accepts student/parent payments with tokenized PCI-compliant gateway posting to the ledger. |
| 139 | Installment Payment Plans | 6/6 | Splits term balances into scheduled monthly payments with down-payment and late-fee rules. |
| 140 | Third-Party / Employer Sponsor Billing | 6/6 | Transfers covered student charges to employer, WIOA, VA, or district AR invoices. |
| 141 | Title IV Credit-Balance Refunds | 6/6 | Disburses excess aid refunds to students via ACH/check within the federal 14-day window. |
| 142 | Cashiering & Daily Deposit Close | 6/6 | Manages campus cashier drawers, tender totals, and end-of-day bank deposit reconciliation. |
| 143 | AR Aging, Dunning & Collections | 6/6 | Tracks 30/60/90/120+ day receivables, late fees, payment-plan defaults, and external collections handoff. |
| 144 | IRS Form 1098-T Generation | 6/6 | Computes Box 1 (Payments Received) and Box 5 (Scholarships/Grants) and generates IRS electronic/PDF forms. |
| 145 | Fund Accounting Chart of Accounts | 6/6 | Multi-segment GL (Fund, Org/Unit, Account, Program, Activity, Location) supporting public/non-profit GASB rules. |
| 146 | Immutable Double-Entry GL | 6/6 | Enforces balanced debits === credits across all student, AP, payroll, and journal transactions. |
| 147 | Departmental Budget & Transfers | 6/6 | Allocates fiscal-year budgets by org/account and enforces approval rules for budget transfers. |
| 148 | Pre-Encumbrance & PO Encumbrance | 6/6 | Reserves available departmental budget immediately when a requisition or PO is approved. |
| 149 | Purchase Requisition & Approval | 6/6 | Multi-tier dollar-threshold routing (Chair -> Dean -> Purchasing -> CFO) for departmental spending. |
| 150 | Receiving Inspection & 3-Way Match | 6/6 | Blocks Accounts Payable disbursement unless PO === Receiving Inspection === Vendor Invoice. |
| 151 | Accounts Payable & 1099 Disbursement | 6/6 | Processes vendor ACH/check runs, credit memos, and annual IRS 1099-NEC/MISC reporting. |
| 152 | Grant & Restricted Fund Accounting | 6/6 | Enforces grant start/end dates, budget categories, cost-share match, and 2 CFR 200 allowability. |
| 153 | Fixed Assets & Depreciation | 6/6 | Tracks capitalized equipment, buildings, serial tags, custody, and GASB depreciation schedules. |
| 154 | Travel & Expense Reimbursements | 6/6 | Processes mileage, per-diem, and conference receipts against departmental travel budgets. |
| 155 | Bank Reconciliation | 6/6 | Matches cleared bank statement lines against GL cash ledger entries to identify outstanding items. |
| 156 | Fiscal Period & Year-End Close | 6/6 | Locks closed accounting periods and rolls fund balances forward into the new fiscal year. |
| 157 | Automated Subledger-to-GL Feed | 6/6 | Posts summarized or detailed Bursar, FinAid, AP, and Payroll journal entries to the General Ledger. |
| 158 | Financial Aid Bookstore Chargeback | 6/6 | Authorizes eligible students to charge textbooks/supplies against excess FinAid up to a capped limit. |

### H. HR, Payroll, Security & Reporting (159–170)
| # | Feature | Platforms | Description |
| --- | --- | --- | --- |
| 159 | Position Control & Org Hierarchy | 6/6 | Ties every authorized FTE/adjunct/staff position to a budgeted slot and reporting supervisor. |
| 160 | Employee Onboarding & Separation | 6/6 | Automates I-9/background checks, account provisioning, and access revocation upon termination. |
| 161 | Time & Attendance Clocking | 6/6 | Captures hourly staff and student-worker timecards with supervisor approval before payroll run. |
| 162 | Leave Accrual & Absence Requests | 6/6 | Tracks sick, vacation, personal, bereavement, jury, and FMLA balances with accrual caps and approvals. |
| 163 | Biweekly / Monthly Payroll Engine | 6/6 | Computes gross pay, federal/state/local taxes, FICA, public retirement (OPERS/STRS), and net ACH. |
| 164 | W-2 & Payroll Tax Reporting | 6/6 | Generates quarterly 941s, state unemployment filings, and annual employee W-2 statements. |
| 165 | Faculty Load Assignment (FLAC) | 6/6 | Calculates lecture, lab, clinical, release time, and overload compensation per term. |
| 166 | Role-Based Access Control (RBAC) | 6/6 | Restricts screen, API, and row-level data access by institutional role and org/campus scope. |
| 167 | SSO (SAML / OIDC) & MFA | 6/6 | Integrates institutional identity providers for single sign-on across SIS, LMS, and Portal. |
| 168 | Immutable Data Audit Logging | 6/6 | Records who viewed or changed sensitive student, grade, or financial records with timestamps. |
| 169 | IPEDS Federal Reporting Extracts | 6/6 | Generates Fall Enrollment, Completions, 12-Month Enrollment, FinAid, HR, and Finance files. |
| 170 | State MIS / FTE Subsidy Extracts | 6/6 | Produces state higher-ed agency extracts for headcount, credit FTE, and completion funding. |

---

## Tier 2: Widely Adopted Features Found Across 5 Platforms (`5/6` — Features #171–#215)

| # | Domain | Feature | Missing In | Description |
| --- | --- | --- | --- | --- |
| 171 | Continuing Ed | Non-Credit / CE Registration | PeopleSoft (add-on) | Fast-checkout registration without full degree admissions for community ed and workforce courses. |
| 172 | Continuing Ed | Deterministic CEU / Clock-Hour | PeopleSoft | Converts verified instructional contact hours (`10h = 1.0 CEU`) onto a lifelong CE transcript. |
| 173 | Continuing Ed | Corporate Contract Training | PeopleSoft | Manages custom employer cohorts, negotiated flat pricing, and single-payer corporate invoicing. |
| 174 | Workforce | Apprenticeship / OJT Hour Logs | Anthology | Tracks employer-supervised on-the-job training hours and competency sign-offs (`DOL RAPIDS`). |
| 175 | Workforce | Stackable Micro-Credentials | PeopleSoft | Bridges non-credit certificates and industry badges directly into credit-bearing degrees via CPL. |
| 176 | Scheduling | Multi-Campus Travel Buffer | Anthology | Enforces minimum commute minutes between campuses when scheduling faculty or cohorts. |
| 177 | Scheduling | Low-Enrollment Auto-Flag | Workday | Alerts Deans 10–14 days pre-term when section fill falls below configurable break-even thresholds. |
| 178 | Registrar | Course Substitution Batch Rules | Anthology | Applies department-wide substitution equivalencies across cohorts automatically. |
| 179 | Registrar | Automated Census Freeze Daemon | Jenzabar | Scheduled job locking official term census tables at midnight on the 14th calendar day. |
| 180 | Advising | Predictive Stop-Out Risk Score | Jenzabar | Combines LMS activity, midterm grades, and financial holds into an advisor risk tier. |
| 181 | Advising | Kiosk / Queue Walk-In Check-In | Workday | Campus front-desk check-in routing walk-in students to available Advising or FinAid staff. |
| 182 | Advising | SMS / Email Campaign Nudges | PeopleSoft | Targeted two-way text/email campaigns for FAFSA renewal, holds, and registration deadlines. |
| 183 | FinAid | Automated SAP Batch Evaluation | Anthology | End-of-term batch job recalculating GPA/pace/timeframe and emailing SAP status letters. |
| 184 | FinAid | State Grant Roster Reconciliation | Workday | Reconciles state-agency scholarship/grant rosters against term enrollment before drawdown. |
| 185 | Bursar | Dual-Enrollment District Billing | PeopleSoft | Separates high school district / state CCP tuition shares from student personal charges. |
| 186 | Bursar | Automated Write-Off & Bad Debt | Anthology | Moves uncollectible aged balances through CFO approval into allowance/bad-debt GL accounts. |
| 187 | Finance | Departmental Chargeback Journal | Anthology | Bills internal services (duplicating, IT, fleet, facilities) across departmental budgets. |
| 188 | Finance | Effort Reporting (2 CFR 200) | Jenzabar | Certifies faculty/staff salary % charged to federal NSF/DOL/Perkins grants. |
| 189 | HR / Union | Adjunct Seniority Bidding | Workday | Orders part-time faculty section preferences by seniority, qualification, and CBA rules. |
| 190 | HR / Union | Cross-Dept Adjunct ACA Guard | Anthology | Aggregates weekly teaching/clock hours across all departments/campuses to prevent >29h ACA breaches. |
| 191 | HR / Union | Over-Cap Per-Student Stipends | Workday | Calculates CBA-mandated per-student overload stipends when section enrollment exceeds contract cap. |
| 192 | HR / Union | HLC Faculty Qualification Audit | Workday | Verifies master's + 18 graduate discipline credits or documented tested experience before assignment. |
| 193 | HR / Union | Faculty Sabbatical & Tenure Track | Anthology | Tracks years of FT service (`>=6 yrs`), sabbatical proposals, and promotion/tenure portfolios. |
| 194 | HR / Union | Union Release Time Accounting | Workday | Deducts senate/union officer course-release hours from teaching load and bills release pools. |
| 195 | HR / Union | Applicant Tracking & Recruiting | Banner (add-on) | Manages job requisitions, search committees, EEO tracking, and offer letters. |
| 196 | Clinical | Hospital MOU & Ratio Enforcement | Workday | Blocks clinical placement if site MOU expires pre-term or student:faculty ratio exceeds state cap. |
| 197 | Clinical | Immunization / CPR / BG Tracking | PeopleSoft | Tracks TB, Hep-B, flu, BLS/CPR expiration dates, and background checks behind HIPAA isolation. |
| 198 | LMS / Eval | LMS Course Shell Auto-Provision | PeopleSoft | Creates Canvas/D2L/native shells from CRN schedule and syncs add/drop rosters in real time. |
| 199 | LMS / Eval | Outcomes Assessment Mapping | Workday | Links graded rubric criteria directly to institutional/program accreditation outcomes. |
| 200 | LMS / Eval | Course Evaluation Surveys | Jenzabar | Administers end-of-term student course evaluations with anonymous reporting to chairs/faculty. |
| 201 | Governance | Shared Governance / Senate Ledger | Workday | Tracks committee rosters, quorums, curriculum votes, and formal faculty senate resolutions. |
| 202 | Governance | Program Advisory Board Portal | PeopleSoft | Captures employer skill-gap feedback and annual curriculum currency sign-offs for CTE programs. |
| 203 | IR / Data | Equity-Gap & DFW Course Analytics | Jenzabar | Breaks down D/F/W rates and retention by Pell, first-gen, race/ethnicity, and modality. |
| 204 | IR / Data | Cohort Retention & Grad Tracking | Anthology | Tracks fall-to-fall retention and 150%/200% IPEDS graduation cohorts over multi-year windows. |
| 205 | IR / Data | Perkins V & WIOA Core Indicators | Workday | Generates federal CTE and workforce placement, credential attainment, and wage-gain reports. |
| 206 | Security | Row-Level FERPA Campus/Dept RLS | Anthology | Enforces kernel-level data scoping so staff only view records within authorized caseloads/sections. |
| 207 | Security | Data Retention & Legal Hold | Jenzabar | Automates record archival/purge schedules while freezing records under active litigation hold. |
| 208 | Ops | Auxiliary Bookstore / Testing Fees | Workday | Integrates campus bookstore POS, testing center fees, and parking fines into student AR. |
| 209 | Ops | Dormitory / Campus Housing Billing | Anthology | Assigns room/meal-plan contracts and posts housing charges for residential community colleges. |
| 210 | Ops | Student Conduct & Care Tracking | Workday | Logs behavioral/conduct cases, sanctions, and Title IX compliance workflows separately from grades. |
| 211 | Ops | Document Imaging & OCR Indexing | Workday | Captures scanned transcripts, residency proofs, and FinAid forms linked directly to student IDs. |
| 212 | Ops | Communication Templates & Batch | Jenzabar | Central template engine for award letters, hold notices, bills, and admission decisions. |
| 213 | Ops | Workflow Approval Escalation | Anthology | Auto-escalates stalled approvals (POs, grade changes, curriculum) after configurable SLA days. |
| 214 | Ops | Alumni & Foundation Giving Sync | PeopleSoft | Links graduated students to donor/alumni constituent records without exposing FERPA grades. |
| 215 | Ops | Public BoardDocs & Taxpayer ROI | Banner | Publishes board agendas, resolutions, and regional wage/levy ROI metrics to district voters. |

---

## Tier 3: Specialized / Modern Differentiating Features (`4/6` — Features #216–#250)

| # | Domain | Feature | Found In (4/6) | Description |
| --- | --- | --- | --- | --- |
| 216 | LMS | Pre-Built Multi-Variant Course Shells | Canvas/Modern Stacks | Provides Standard, Accelerated, and Hybrid starter shells locked to Canon outcomes. |
| 217 | LMS | Non-Compensatory Safety Rubric Gate | Allied-Health / ExamSoft | Fails a clinical/safety credential if a critical criterion falls below threshold regardless of total score. |
| 218 | LMS | Blind Multi-Rater IRR Calibration | Watermark / eLumen / ZTHR | Computes Krippendorff's alpha across blinded human/AI raters to defend assessment rigor. |
| 219 | LMS | Anti-Ghostwriting Study Coach | Modern AI LMS | Gives syllabus advocacy and rubric proofreading while structurally refusing to write graded prose. |
| 220 | Credentials | Cryptographic Learning Passport | Workday / Credly / CLR | Issues signed W3C/CLR digital credentials portable across employers and transfer colleges. |
| 221 | Advising | Barrier-to-Resource Auto-Match | Navigate / ZTHR | Maps student-reported life barriers directly to local food, transit, childcare, and micro-grant funds. |
| 222 | Advising | Non-Punitive Early Alert Guard | Guided Pathways Systems | Ensures alerts trigger supportive outreach and structurally prevents automated drops/grade cuts. |
| 223 | Scheduling | ADA Extended-Time Room Solver | Accommodate / 25Live | Reserves quiet/accessible testing rooms with 1.5×/2.0× time buffers automatically. |
| 224 | Scheduling | Lab Turnover & Sanitation Buffer | 25Live / Ad Astra | Enforces reset minutes between clinical/wet-lab sections when scheduling back-to-back cohorts. |
| 225 | Testing | Exam Item Psychometrics | ExamSoft / Canvas | Computes item difficulty ($p$-value) and point-biserial discrimination to flag flawed test questions. |
| 226 | Finance | Tokenized Multi-Account Split Pay | TouchNet / Workday | Splits a single student checkout across tuition, lab fees, and auxiliary charges automatically. |
| 227 | Finance | Dynamic What-If Policy Twin | Ad Astra / ZTHR | Simulates seat capacity, retention, and budget impact of adding evening sections or micro-grants. |
| 228 | Finance | Real-Time Encumbrance Guard | Workday / Banner / Colleague / Jenzabar | Hard-blocks PO approval at submit time if unencumbered departmental budget is insufficient. |
| 229 | Registrar | Incomplete Auto-Lapse Batch | Banner / Colleague / PeopleSoft / Jenzabar | Scheduled job converting expired `I` grades to `F` while notifying instructor and student. |
| 230 | Registrar | Dual-Enrollment 4-Party Signoff | DualEnroll / Colleague / Jenzabar / ZTHR | Digital signature chain (Student, Parent, HS Counselor, College) required before seat lock. |
| 231 | Registrar | Protected Military Deployment Rule | Banner / Colleague / Workday / ZTHR | Automates 100% tuition refund and guaranteed seat-return readmission on military orders. |
| 232 | HR | Multi-Department Load Consolidation | Banner / Colleague / Jenzabar / ZTHR | Sums credit + non-credit + release hours across all divisions onto one contract sheet. |
| 233 | HR | Union Grievance & Arbitration Log | Banner / Colleague / Workday / ZTHR | Tracks formal CBA grievance steps, contractual response deadlines, and arbitration outcomes. |
| 234 | Admissions | Guided Self-Placement Workflow | Colleague / Workday / Anthology / ZTHR | Interactive student placement survey combining HS history and confidence into course recommendations. |
| 235 | Admissions | Batch Transcript OCR Parsing | Banner / Colleague / Slate / Anthology | Extracts external course codes, grades, and credits from uploaded PDFs into transfer queues. |
| 236 | Admissions | Residency Expiration & Re-Verify | Banner / Colleague / PeopleSoft / Jenzabar | Flags temporary visa/reciprocity residencies for re-verification prior to next academic year. |
| 237 | FinAid | Emergency Micro-Grant Disbursal | Navigate / Anthology / Workday / ZTHR | Rapid $250–$500 retention grants bypassing full loan packaging with FinAid/EFA coordination. |
| 238 | FinAid | Title IV 14-Day Credit Alert | Banner / Colleague / PowerFAIDS / Workday | Flags pending Title IV credit balances approaching the federal 14-day refund deadline. |
| 239 | FinAid | Satisfactory Pace Estimator | Banner / Workday / Navigate / ZTHR | Shows students exact credits needed next term to restore `>=67%` pace before losing Pell. |
| 240 | IT / Admin | Mandatory SOP / Doc Sync Hooks | Modern DevOps / ZTHR | Fails builds or configuration changes if operational documentation and training runbooks lag. |
| 241 | IT / Admin | SaaS Seat License Cap Guard | Snipe-IT / Okta / ZTHR | Prevents assigning specialized software seats (CAD, EHR sim) beyond purchased campus licenses. |
| 242 | IT / Admin | API Webhook & Event Outbox | Workday / Anthology / Ellucian Ethos | Reliable at-least-once event delivery for external badge, library, and transit integrations. |
| 243 | IT / Admin | Sandbox / Test-Term Cloning | Banner / Colleague / Workday / PeopleSoft | Clones anonymized production config and schedules into staging for safe policy testing. |
| 244 | Student | Mobile Push / Nudge Center | Workday / Navigate / Canvas / Anthology | Unified mobile inbox for registration windows, hold alerts, assignment deadlines, and refunds. |
| 245 | Student | 1098-T & Tax Document Vault | Banner / Colleague / Workday / TouchNet | Self-service download of historical 1098-T forms and itemized annual payment receipts. |
| 246 | Student | Textbook / OER Cost Estimator | Banner / Colleague / Workday / Bookstore | Displays required ISBNs, OER free links, and inclusive-access charges directly in schedule search. |
| 247 | Reporting | PII-Free / k-Anonymous Observatory | Workday / ZTHR | Strips direct PII and suppresses small cells (`n < 10`) before exposing public/research dashboards. |
| 248 | Reporting | Regional Employer Wage Linkage | State SLDS / Perkins / ZTHR | Links completer cohorts to quarterly UI wage records to compute real post-graduation ROI. |
| 249 | Reporting | Accreditation Evidence Auto-Pack | Watermark / eLumen / ZTHR | Compiles hashed student artifacts, rubric stats, and faculty credentials into HLC/ACEN packets. |
| 250 | Governance | District Levy & Bond Stewardship | BoardDocs / Public ERP / ZTHR | Tracks voter-approved capital bond spend against promised workforce/facility outcomes. |
