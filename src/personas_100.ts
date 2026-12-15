export interface CollegePersona {
  persona_id: string;
  category: 'student' | 'faculty' | 'staff_admin_stakeholder';
  sub_role: string;
  name: string;
  identity: string;
  backstory: string;
  goals: string[];
  barriers: string[];
  active_college_state: Record<string, string | number | boolean>;
  actions_to_complete: [string, string, string, ...string[]];
  information_needed: string[];
  intent_definition: string;
  recommended_app_area: string;
  required_blocks: string[];
}

export const PRODUCT_GUIDE = {
  schema: 'zthr.edu.product_guide/1',
  title: 'ZTHR EDU · Platform Capabilities, Boundaries & Control Architecture',
  summary:
    'ZTHR EDU is an open-source, double-entry, Intent-locked Community College & Workforce Operating System unifying Student Records, LMS, Title IV Financial Aid, Bursar/GASB GL, Purchasing/AP, HR/FLAC Payroll, Facilities CMMS, Campus Safety, and Statutory Reporting.',
  what_it_does: [
    'Enforces unified enrollment across Credit, Continuing Education (10:1 CEU), Workforce OJT, and Dual-Enrollment in one relational SQLite spine.',
    'Executes integer-cent double-entry GASB 34/35 General Ledger postings with Three-Way Match AP and encumbrance controls.',
    'Enforces Title IV Federal SAP (GPA, 67% Pace, 150% Max Timeframe), Pell 600% LEU, R2T4, and 501(c)(3) stewardship gates before disbursement.',
    'Runs system-authored IPEDS, State MIS, and 6 Role Playbook hooks directly from live tables with automatic drift detection.',
    'Protects competency-based credentials with non-compensatory rubric mastery and blind multi-family inter-rater reliability.',
  ],
  what_it_does_not_do: [
    'Does NOT allow free-text or unapproved overrides of Title IV SAP, Pell LEU, clinical 1:8 state ratios, or double-entry GL balance.',
    'Does NOT allow AI companions to ghostwrite student assignments or alter instructor-of-record grades without formal grade-change audit trails.',
    'Does NOT expose raw HIPAA clinical/counseling notes to advisors, faculty, bursar staff, or general FERPA views.',
    'Does NOT allow human manual editing of system-authored IPEDS/compliance packets or System Docs (HUMAN_DOC_EDIT_FORBIDDEN).',
    'Does NOT mark software delivery "done" on code deploy alone — requires intent completion and role proficiency toward defined adoption outcomes.',
  ],
  controls: [
    {
      domain: 'Privacy & Compartmentalization (FERPA & HIPAA)',
      why: 'Students with clinical clearances, counseling visits, or directory opt-outs require strict statutory isolation across roles.',
      how: 'Kernel RLS masks directory opt-out fields for auditors; raw HIPAA clinical/counseling notes are isolated to compliance_officer only, returning only binary cleared/pending status to scheduling & advising.',
      verifiable_by: 'EDU-01 & WAVE2-UNIT5-ADVISING-CAREER tests + live /api/student/holds & /api/advising/compartment-check.',
    },
    {
      domain: 'Immutable Audit Ledger & Non-Repudiation',
      why: 'Accreditors, state auditors, and boards require tamper-evident provenance for every grade, disbursement, hold, and GL journal.',
      how: 'Every mutation appends a SHA-256 hash-chained record to ledger_entry protected by SQL BEFORE UPDATE and BEFORE DELETE abort triggers.',
      verifiable_by: 'GET /health (ledger.valid=true), Audit Ledger view, and Cross-System Story Feed.',
    },
    {
      domain: 'Financial Integrity & Anti-Fraud Gates',
      why: 'Colleges lose millions to duplicate invoices, unbalanced fund transfers, and unstewarded restricted scholarship disbursements.',
      how: 'blocks/money enforces integer-cent arithmetic; Three-Way Match blocks AP settlement on quantity/price mismatch; Foundation awards require thank_you_submitted=true.',
      verifiable_by: 'FIELD-03, WAVE2-UNIT4-FINAID-GASB & WAVE4-DEPTH tests.',
    },
    {
      domain: 'Physical Safety, Ratios & Space Buffers',
      why: 'Lab double-booking, expired hospital MOUs, and childcare/clinical ratio breaches create immediate safety and accreditation liability.',
      how: 'blocks/booking enforces 15-minute turnover buffers; clinical & childcare gates block placement/check-in when MOU expired or ratios exceeded.',
      verifiable_by: 'FIELD-04, SPEC-01 & WAVE4-DEPTH room-booking conflict tests.',
    },
  ],
  factory_intents_to_register: [
    {
      intent_id: 'root:intent:zthr-edu:safety-security-privacy-audit',
      title: 'Crystal-Clear Platform Boundaries, FERPA/HIPAA Isolation & Immutable Audit Controls',
      job: 'Enforce strict what-it-does/does-not-do boundaries, HIPAA/FERPA compartment walls, SHA-256 hash-chained audit ledger, and zero silent overrides.',
    },
    {
      intent_id: 'root:intent:zthr-edu:persona-100-ecosystem',
      title: '100-Persona Community College Ecosystem Alignment',
      job: 'Ensure every application workspace and certified block directly serves the 30 students, 30 faculty, and 40 staff/admin/community personas.',
    },
  ],
};

const STUDENT_SEEDS: Array<[string, string, string, string[], string[], Record<string, string | number | boolean>, [string, string, string], string[], string, string, string[]]> = [
  ['Maya Lin', 'First-gen AAS Nursing student, age 24, in-county resident', 'Works 20 hrs/wk as a CNA while completing clinical rotations and relying on Title IV Pell and institutional scholarships.', ['Graduate AAS Nursing on time', 'Pass NUR-201 clinicals', 'Maintain SAP & Pell eligibility'], ['Tight shift schedule', 'Clinical MOU/CPR renewal deadlines'], { program: 'AAS-NURS', enrolled_credits: 12, sap_status: 'GOOD', pell_leu_pct: 150, clinical_cleared: true }, ['Check 2026FA clinical schedule & map', 'Review Degree Audit & NUR-201 rubric evidence', 'Confirm Pell disbursement on Bursar ledger'], ['Degree progress %', 'Clinical clearance status', 'Net bursar balance'], 'Complete clinical nursing degree with verified competency evidence and transparent aid.', 'Student & Advising', ['rbac', 'audit', 'money', 'validate']],
  ['Devon Brooks', 'Working parent & IT Cybersecurity student, age 29', 'Returned after 6 years to earn an AAS in Cybersecurity while raising a 3-year-old needing campus childcare.', ['Complete 9 credits this term', 'Secure CCAMPIS childcare slot', 'Land paid IT apprenticeship'], ['Childcare waitlist & ratio caps', 'Evening transit gaps'], { program: 'AAS-CYBER', enrolled_credits: 9, sap_status: 'GOOD', childcare_waitlist: false, bus_pass: true }, ['Check in child at Campus Childcare Center', 'Request 30-day transit pass from Basic Needs', 'Match with regional IT apprenticeship employer'], ['Childcare room occupancy', 'Transit pass availability', 'Apprenticeship wage & hours'], 'Balance parenting, basic needs, and workforce apprenticeship without dropping out.', 'Campus Ops & Safety', ['booking', 'rbac', 'workflow']],
  ['Elena Alvarez', 'Dual-Enrollment (CCP) high school senior, age 17', 'Taking 6 college credits tuition-free through county school district agreement before graduating high school.', ['Earn 6 transferable GenEd credits', 'Keep 4-party CCP consent active', 'Transition seamlessly to full-time fall'], ['4-party consent signature delay', 'State credit cap'], { program: 'CCP-GENED', enrolled_credits: 6, ccp_consent_signed: true, district: 'MONTGOMERY' }, ['Verify 4-party CCP consent status', 'Register for ENG-101 & MTH-150 CRNs', 'Run 2+2 university transfer articulation check'], ['CCP credit cap remaining', 'Prerequisite clearance', 'District chargeback status'], 'Complete college credits in high school with full guardian/counselor/college consent.', 'Student & Advising', ['validate', 'workflow', 'audit']],
  ['Marcus Thorne', 'U.S. Army Veteran (Ch. 33 GI Bill) Welding student, age 31', 'Transitioned out of active duty to earn AWS welding certifications and an AAS in Industrial Technology.', ['Certify 12 credits with VA SCO', 'Log 120 OJT apprenticeship hours', 'Avoid tuition late holds during VA pay'], ['VA BAH housing delay', 'Lab safety equipment checkout'], { program: 'AAS-WELD', enrolled_credits: 12, va_chapter: 'CH33', ojt_hours: 84 }, ['Submit VA SCO enrollment certification request', 'Log weekly Welding OJT hours', 'Reserve evening Welding Lab bay with turnover guard'], ['VA certified credit count', 'OJT hours to credential', 'Lab room availability'], 'Certify GI Bill benefits accurately while completing hands-on welding credentials.', 'Campus Ops & Safety', ['booking', 'time', 'audit']],
  ['Priya Patel', 'F-1 International Computer Science student, age 20', 'Studying on an F-1 visa and must strictly maintain 12+ credits with no more than 3 online credits per SEVIS rules.', ['Maintain full-time SEVIS compliance', 'Complete Calculus II & Data Structures', 'Transfer to state university'], ['Strict 3-credit online limit', 'Out-of-state tuition rate'], { program: 'AS-CS', enrolled_credits: 12, online_credits: 3, sevis_compliant: true }, ['Run SEVIS credit-load compliance check before drop/add', 'Use non-ghostwriting Course Companion for study rubric', 'Verify 2+2 transfer pathway equivalency'], ['SEVIS in-person vs online credit split', 'Tuition payment plan schedule', 'Transfer equivalency map'], 'Stay 100% SEVIS-compliant while preparing for university CS transfer.', 'Student & Advising', ['validate', 'workflow', 'money']],
  ['Jordan Vance', 'Returning Adult Fresh Start student, age 38', 'Had a 1.4 GPA 12 years ago due to family medical crisis; returning under Academic Fresh Start for Accounting.', ['Mask 12-year-old failing grades', 'Pass ACC-101 with B or better', 'Qualify for SAP appeal'], ['Prior SAP suspension flag', 'Employer tuition reimbursement paperwork'], { program: 'AAS-ACCT', enrolled_credits: 6, fresh_start_applied: true, sap_appeal: 'APPROVED' }, ['Verify Fresh Start GPA recalculation on transcript', 'Set up 4-installment Bursar payment plan', 'Submit employer sponsor PO voucher'], ['Recalculated Fresh Start GPA', 'Installment due dates', 'Sponsor AR receipt'], 'Restart academic standing cleanly and fund courses via payment plan and employer sponsor.', 'Student & Advising', ['money', 'audit', 'validate']],
  ['Sofia Morales', 'ABE / ESL & GED bridge learner, age 26', 'Working full-time in hospitality while improving English and math NRS levels to enter Healthcare.', ['Gain 1+ NRS Educational Functioning Level', 'Earn GED credential', 'Enroll in Phlebotomy certificate'], ['No prior college transcript', 'Evening work shifts'], { program: 'ABE-ESL', nrs_efl: 4, instructional_hours: 44, msg_earned: true }, ['View NRS post-test Measurable Skill Gain status', 'Use Guide to Resources for free tutoring & pantry', 'Enroll in non-credit Phlebotomy CEU bridge'], ['NRS EFL progress', 'Instructional hours logged', 'CEU bridge schedule'], 'Achieve measurable literacy/math gains and bridge into a healthcare certificate.', 'Campus Ops & Safety', ['validate', 'workflow', 'audit']],
  ['Caleb Foster', 'NJCAA Men’s Basketball student-athlete, age 19', 'Must maintain 12+ enrolled credits and 2.0+ GPA every term to remain eligible for NJCAA competition.', ['Keep 12+ credits through census', 'Meet weekly advising check-in', 'Graduate with AA Liberal Arts'], ['Mid-season travel absences', 'Risk of dropping below 12 credits'], { program: 'AA-GENED', enrolled_credits: 12, gpa: 2.65, njcaa_eligible: true }, ['Verify NJCAA 12-credit eligibility guard before schedule change', 'Review faculty support-only early alert feedback', 'Submit protected athletic travel notice'], ['NJCAA credit/GPA status', 'Early alert action plan', 'Missing assignment checklist'], 'Stay eligible on the court and on track for an Associate of Arts degree.', 'Student & Advising', ['validate', 'notify', 'audit']],
  ['Hannah Kim', 'Selective-Admission Dental Hygiene applicant, age 22', 'Completed prerequisites and TEAS exam, competing for 24 fall seats in Dental Hygiene.', ['Maximize selective admission ranking', 'Verify in-district tax residency', 'Clear clinical background check'], ['Competitive 24-seat cap', 'Tax-district proof requirement'], { program: 'PRE-DENT', gpa: 3.75, teas_score: 88, tax_district: 'IN_COUNTY' }, ['Submit tax-parcel residency verification', 'Calculate composite selective admission score', 'Upload immunization & CPR status to HIPAA compartment'], ['Composite ranking score', 'In-district tuition rate', 'Clinical clearance status'], 'Gain transparent, rubric-scored admission to Dental Hygiene.', 'Student & Advising', ['validate', 'rbac', 'audit']],
  ['Tariq Hassan', 'CDL-A & Diesel Workforce Apprentice, age 27', 'Sponsored by regional logistics employer to earn CDL-A ELDT hours and Diesel Technician micro-credential.', ['Log 160 CDL range & road hours', 'Pass DOT medical clearance gate', 'Earn WIOA-funded certificate'], ['DOT medical card expiration', 'Employer invoice timing'], { program: 'CDL-ELDT', ojt_hours: 112, medical_cleared: true, sponsor: 'VND-LOGISTICS' }, ['Verify DOT medical clearance before range session', 'Log 4 hours of range backing instruction', 'Confirm sponsor voucher billing on Bursar subledger'], ['Remaining ELDT hours', 'Medical card expiry date', 'Sponsor payment status'], 'Complete federally compliant ELDT training funded by employer sponsor.', 'Campus Ops & Safety', ['validate', 'money', 'audit']],
];

const EXTRA_STUDENT_NAMES = [
  'Aaliyah Robinson', 'Liam OConnor', 'Mei-Ling Zhou', 'Noah Goldstein', 'Camila Reyes',
  'Ethan Kowalski', 'Zoe Papadopoulos', 'Isaiah Washington', 'Nadia Mansour', 'Lucas Lindqvist',
  'Destiny Carter', 'Mateo Silva', 'Chloe Tremblay', 'Sanjay Gupta', 'Savannah Brooks',
  'Omar Farooq', 'Grace Callahan', 'Gabriel Morales', 'kiara Jenkins', 'Benji Takahashi',
];

const FACULTY_SEEDS: Array<[string, string, string, string[], string[], Record<string, string | number | boolean>, [string, string, string], string[], string, string, string[]]> = [
  ['Dr. Evelyn Keller', 'Full-Time Nursing Professor & Clinical Lead, 12 yrs service', 'Leads NUR-201 clinicals across 3 partner hospitals and mentors adjunct clinical instructors.', ['Maintain 1:8 state board clinical ratio', 'Enforce non-compensatory bedside mastery', 'Manage 15-TLU FLAC load'], ['Expired hospital MOU alerts', 'Clinical makeup scheduling'], { dept: 'NURS', tlu_load: 15, overload_tlu: 2, clinical_ratio: '1:8' }, ['Verify hospital MOU & CPR clearance for clinical roster', 'Submit blind rubric verdicts for NUR-201 artifacts', 'Review FLAC overload compensation statement'], ['Section clinical clearance summary', 'Blind IRR agreement alpha', 'FLAC load & overload pay'], 'Deliver safe, accreditation-defensible nursing clinicals with transparent union load accounting.', 'Faculty & Curriculum', ['rbac', 'audit', 'money']],
  ['Prof. Raymond Ortiz', 'Adjunct Welding & Fabrication Instructor (2 campuses)', 'Teaches evening lab sections at Main and North Regional Center while keeping weekly hours under the 30h ACA threshold.', ['Stay compliant with 29h cross-dept ACA cap', 'Bid on fall evening welding sections by seniority', 'Log lab equipment safety lockouts'], ['Cross-campus travel buffer', 'Adjunct seniority tie-breaking'], { dept: 'WELD', weekly_hours: 26, seniority_rank: 4, campus: 'MAIN+NORTH' }, ['Submit seniority course bid for 2026FA Welding CRNs', 'Check cross-department ACA 30-hour guard', 'Open CMMS work order for faulty MIG welder'], ['Seniority bid priority', 'Cross-campus ACA hours', 'CMMS repair ticket status'], 'Teach safely across campuses with predictable seniority scheduling and ACA protection.', 'Finance, AP & Payroll', ['time', 'booking', 'validate']],
  ['Dr. Simone Laurent', 'Curriculum Committee Chair & Biology Professor', 'Chairs the campus curriculum body ensuring every course change propagates cleanly to Catalog, Schedule, and LMS.', ['Enforce 34 CFR 600.2 credit-hour ratios', 'Run ripple impact before retiring BIO-105', 'Tag zero-cost OER sections'], ['Manual catalog-to-LMS drift', 'Quorum tracking on proposals'], { dept: 'BIOL', committee_role: 'CHAIR', active_proposals: 3 }, ['Validate 34 CFR 600.2 lecture/lab credit-hour formula', 'Run downstream prerequisite ripple impact check', 'Publish approved course blueprint to LMS shells'], ['Ripple impact degree list', 'Credit-hour compliance status', 'LMS blueprint sync state'], 'Keep Canon curriculum, Catalog, Schedule, and LMS 100% synchronized.', 'Faculty & Curriculum', ['workflow', 'validate', 'audit']],
  ['Prof. Marcus Chen', 'Computer Science Faculty & WCAG Accessibility Lead', 'Designs mobile-first OER programming courses with automated WCAG 2.1 AA checks and ADA 1.5x exam timers.', ['Pass WCAG 2.1 AA on all course assets', 'Apply ADA 1.5x extended exam timers', 'Track Last Date of Attendance (LDA)'], ['PDF accessibility remediation', 'Manual exam timer overrides'], { dept: 'CS', oer_adopted: true, wcag_pass: true }, ['Run WCAG 2.1 AA gate on CS-101 lab packet', 'Apply 1.5x ADA multiplier for approved student', 'Verify KR-20 psychometric reliability on midterm'], ['WCAG issue list', 'ADA effective timer minutes', 'Item-level KR-20 score'], 'Deliver accessible, psychometrically sound CS instruction.', 'Faculty & Curriculum', ['validate', 'audit', 'rbac']],
  ['Dr. Anita Rao', 'Full-Time Chemistry Faculty & Sabbatical Applicant', 'Tenured 9-year faculty member applying for a one-semester sabbatical to build open-source lab simulations.', ['Submit CBA sabbatical leave request', 'Verify replacement section coverage', 'Complete 5-year program viability review'], ['Sabbatical replacement budget', 'Incomplete grade auto-lapse'], { dept: 'CHEM', years_service: 9, leave_eligible: true }, ['Submit sabbatical leave check under CBA rules', 'Review 5-year Chemistry program margin & completers', 'Post final grades with incomplete auto-lapse date'], ['CBA leave balance', '5-year program viability tier', 'Roster grade status'], 'Plan sabbatical cleanly while maintaining program viability and grading compliance.', 'Finance, AP & Payroll', ['workflow', 'money', 'audit']],
];

const EXTRA_FACULTY_NAMES = [
  'Prof. Garrett Vance', 'Dr. Linnea Bergstrom', 'Prof. Hector Salgado', 'Dr. Nadia Okafor', 'Prof. Thomas McAllister',
  'Dr. Mei-Hua Wu', 'Prof. Samuel Goldstein', 'Dr. Carmen Delgado', 'Prof. Derek Holloway', 'Dr. Fatima Al-Zahra',
  'Prof. Kevin ODonnell', 'Dr. Angela Rossi', 'Prof. Brandon Tate', 'Dr. Yael Shapira', 'Prof. Victor Nguyen',
  'Dr. Denise Washington', 'Prof. Gregory Novak', 'Dr. Priya Ramanathan', 'Prof. Luis Mendoza', 'Dr. Claire Beaumont',
  'Prof. Arthur Pendelton', 'Dr. Keiko Watanabe', 'Prof. Jamal Crawford', 'Dr. Miriam Klein', 'Prof. Oscar Lindholm',
];

const STAFF_STAKEHOLDER_SEEDS: Array<[string, string, string, string, string[], string[], Record<string, string | number | boolean>, [string, string, string], string[], string, string, string[]]> = [
  ['Brenda Holloway', 'Advisor & Student Success', 'Senior Academic Advisor (Caseload: 280 Nursing/Health students)', 'Coordinates early alerts, barrier-to-resource matching, and Title IV SAP appeals.', ['Resolve high-severity early alerts within 48h', 'Match food/transit barriers to campus & community programs', 'Guide What-If degree audits'], ['Students disappearing silently', 'HIPAA vs FERPA boundary'], { caseload: 280, open_alerts: 14, sms_opt_in: true }, ['Send opt-in SMS nudge to at-risk advisee', 'Run What-If program audit for Nursing-to-GenEd pivot', 'Log closed-loop referral to Basic Needs Pantry'], ['Student stop-out risk list', 'Resource directory availability', 'What-If credit applicability'], 'Intervene early with support-only alerts and closed-loop referrals.', 'Student & Advising', ['notify', 'rbac', 'workflow']],
  ['Victor Mercer', 'Bursar & Controller', 'College Controller & Bursar Director (CPA)', 'Owns GASB 34/35 fund trial balance, Three-Way Match AP, and 1098-T/sponsor billing.', ['Keep GASB General Ledger 100% balanced', 'Block mismatched vendor invoices via 3-Way Match', 'Settle sponsor & student AR cleanly'], ['Duplicate vendor POs', 'Manual month-end reconciliation'], { gl_balanced: true, open_pos: 3, fund_count: 4 }, ['Inspect GASB 34/35 Trial Balance across all funds', 'Run Three-Way Match on vendor medical supply invoice', 'Verify W-9 & SAM.gov clearance before AP payout'], ['Debit/Credit balance per fund', 'PO vs Receipt vs Invoice delta', 'SAM.gov vendor status'], 'Guarantee zero-drift fund accounting and fraud-proof AP disbursements.', 'Finance, AP & Payroll', ['money', 'audit', 'validate']],
  ['Sandra Vance', 'Financial Aid & Title IV', 'Director of Financial Aid', 'Administers FAFSA Simplification Pell intensity, COD XML batches, FWS 75/25 payroll split, and R2T4.', ['Run FAFSA Simplification Pell intensity calculations', 'Export COD XML award batches', 'Prevent Title IV payouts on SAP suspension'], ['Enrollment intensity shifts at census', 'R2T4 60% withdrawal timing'], { pending_awards: 42, cod_ready: true, fws_split: '75/25' }, ['Compute term Pell intensity for 9-credit enrollment', 'Generate COD XML disbursement batch', 'Split Federal Work-Study 75% Fed / 25% Inst payroll'], ['SAP 3-check status', 'Pell LEU % remaining', 'COD batch confirmation'], 'Disburse Title IV aid accurately with zero audit findings.', 'Finance, AP & Payroll', ['money', 'validate', 'reports']],
  ['Derrick Boone', 'Registrar & Records', 'College Registrar', 'Owns academic calendar, census purge, degree conferral, NSC clearinghouse feeds, and grade-change audit.', ['Execute clean census drop/purge', 'Confer verified degrees & honors', 'Ensure zero unauthorized grade edits'], ['Late faculty grade submissions', 'Duplicate student records'], { term: '2026FA', census_locked: false, pending_conferrals: 18 }, ['Run 2026FA Census Snapshot & non-attendance purge', 'Verify and confer Nursing AAS graduate', 'Audit grade-change log in immutable ledger'], ['Census headcount & FTE', 'Conferral GPA & honors check', 'Ledger grade-change entries'], 'Protect academic record integrity from admission through NSC conferral.', 'Student & Advising', ['audit', 'validate', 'reports']],
  ['Monica Chen', 'IR & Statutory Compliance', 'Director of Institutional Research & Accreditation', 'Authors IPEDS EF/C/SFA/F1B/HR submissions, Federal FVT/GE debt-to-earnings, and HLC Criterion 4.B evidence.', ['Keep IPEDS & State hooks VERIFIED_FRESH', 'Export RFC 4180 IPEDS CSVs with zero manual edits', 'Track FVT/GE debt-to-earnings pass rates'], ['Manual spreadsheet copy-paste errors', 'FERPA small-cell disclosure'], { ipeds_fresh: true, fvt_pass: true, hlc_artifacts: 12 }, ['Run & verify automated IPEDS compliance hooks', 'Download RFC 4180 IPEDS CSV bundle', 'Evaluate Federal Gainful Employment (FVT/GE) threshold'], ['IPEDS snapshot freshness', 'Small-cell FERPA mask status', 'FVT/GE debt-to-earnings %'], 'Eliminate manual compliance prep with live, system-authored evidence.', 'Governance & Compliance', ['reports', 'tabular', 'audit']],
  ['Carlos Mendez', 'Facilities & Campus Ops', 'Director of Facilities CMMS & Space Scheduling', 'Oversees lab equipment maintenance, room capability scheduling, and 15-minute turnover buffers.', ['Prevent lab double-booking with 15-min buffers', 'Close CMMS work orders with GL chargeback', 'Schedule preventive maintenance intervals'], ['Equipment downtime before lab start', 'Unrecorded room reservations'], { open_wo: 2, rooms: 14, buffer_min: 15 }, ['Reserve Nursing Sim Lab with 15-min turnover guard', 'Close open CMMS work order & post $45 GL', 'Schedule 90-day recurring PM inspection'], ['Room booking calendar', 'Open CMMS priority queue', 'GL chargeback journal'], 'Keep campus labs safe, maintained, and conflict-free.', 'Campus Ops & Safety', ['booking', 'money', 'audit']],
  ['Lt. Patricia Miller', 'Campus Police & Safety', 'Campus Police Lieutenant & Clery Coordinator', 'Manages CAD incident dispatch, Clery daily crime log, and mutual-aid handoffs.', ['Dispatch & resolve CAD incidents cleanly', 'Maintain accurate Clery daily log', 'Respect FERPA/FOIA redaction boundaries'], ['Incomplete incident dispositions', 'Delayed Clery classification'], { active_cad: 1, clery_compliant: true }, ['Dispatch new Police CAD + Clery log entry', 'Resolve active CAD incident to CLOSED_CLEARED', 'Verify Clery log status in audit ledger'], ['Active CAD disposition queue', 'Clery daily log summary', 'Resolution timestamps'], 'Maintain transparent campus safety operations and Clery compliance.', 'Campus Ops & Safety', ['audit', 'rbac', 'workflow']],
  ['Rebecca Vance', 'Foundation & Basic Needs', 'Executive Director, 501(c)(3) College Foundation', 'Manages donor endowments, scholarship disbursements, stewardship thank-you gates, and food pantry support.', ['Enforce donor thank-you stewardship gate', 'Keep Basic Needs Pantry stocked', 'Match scholarships to eligible students'], ['Disbursing aid without thank-you note', 'Pantry meal-kit stockouts'], { endowment_cents: 45000000, pantry_items: 2 }, ['Record 501(c)(3) endowment payout entry', 'Award scholarship with thank-you stewardship check', 'Restock Shelf-Stable Family Meal Box inventory'], ['Stewardship gate status', 'Endowment spendable balance', 'Pantry on-hand counts'], 'Connect donor generosity directly to student retention with full 501(c)(3) accountability.', 'Campus Ops & Safety', ['money', 'validate', 'audit']],
  ['Dr. Arthur Sterling', 'Executive & Board', 'College President & Board Liaison', 'Presents GL-reconciled Board agendas, accreditation milestones, and taxpayer ROI to trustees and voters.', ['Present live Glass Box proof to Trustees', 'Track adoption & proficiency toward outcomes', 'Demonstrate taxpayer & employer ROI'], ['Disconnected departmental reports', 'Low software adoption after go-live'], { board_packet_ready: true, adoption_targets: 4 }, ['Inspect Glass Box Proof & Adoption Scorecard', 'Run Policy Twin simulation for nursing seat expansion', 'Publish Board agenda & Taxpayer ROI summary'], ['Adoption target % vs actual', 'Taxpayer payback years', 'GASB GL & IPEDS freshness'], 'Lead a transparent, outcome-proven institution accountable to students and voters.', 'Governance & Compliance', ['reports', 'audit', 'workflow']],
  ['Laura Henderson', 'Employer & Workforce', 'Regional Hospital Workforce VP & Advisory Board Chair', 'Partners with Nursing & Allied Health programs to hire graduates and sponsor employee upskilling.', ['Sign off on Nursing Advisory curriculum updates', 'Sponsor employee cohorts via PO vouchers', 'Track apprentice OJT readiness'], ['Curriculum lagging hospital tech', 'Slow sponsor invoicing'], { sponsored_learners: 14, advisory_signoff: true }, ['Review Nursing Advisory Board recommendation', 'Track sponsored cohort OJT & credential readiness', 'Verify institutional invoice on sponsor AR'], ['Graduate job placement %', 'OJT hours completed', 'Sponsor PO balance'], 'Ensure college programs produce job-ready healthcare talent.', 'Campus Ops & Safety', ['workflow', 'money', 'reports']],
];

const EXTRA_STAFF_ROLES: Array<[string, string, string]> = [
  ['Academic Advisor', 'Student & Advising', 'Advising caseload & stop-out outreach'],
  ['Career Coach', 'Student & Advising', 'Employer apprenticeship matching & resumes'],
  ['Accessibility Coordinator', 'Student & Advising', 'ADA 1.5x exam accommodations & WCAG audits'],
  ['Veterans Certifying Official (SCO)', 'Student & Advising', 'VA Chapter 33/31 enrollment certification'],
  ['Admissions Evaluator', 'Student & Advising', 'Multiple-measures placement & transfer credit'],
  ['Bursar Specialist', 'Finance, AP & Payroll', 'Payment plans, holds & third-party billing'],
  ['AP Specialist', 'Finance, AP & Payroll', 'PO receiving & Three-Way Match invoice queue'],
  ['Payroll Accountant', 'Finance, AP & Payroll', 'FLAC overload, FWS 75/25 & STRS/PERS withholdings'],
  ['Financial Aid Counselor', 'Finance, AP & Payroll', 'ISIR verification, SAP appeals & R2T4'],
  ['Grants Compliance Officer', 'Finance, AP & Payroll', 'Restricted Perkins/WIOA allowability & drawdowns'],
  ['HR & Blind ATS Recruiter', 'Finance, AP & Payroll', 'Blind resume screening & CBA leave balances'],
  ['SBDC Business Advisor', 'Campus Ops & Safety', 'SBA Form 641 counseling & capital formation'],
  ['Bookstore & OER Manager', 'Campus Ops & Safety', 'HEOA textbook opt-out & zero-cost OER tagging'],
  ['Library & Reserves Lead', 'Campus Ops & Safety', 'MARC21/ILL loans & damaged-book bursar holds'],
  ['Childcare Center Director', 'Campus Ops & Safety', 'CCAMPIS state ratio guard & daily check-in'],
  ['Print Shop Supervisor', 'Campus Ops & Safety', 'Departmental print chargebacks to GASB GL'],
  ['Dental Clinic Coordinator', 'Campus Ops & Safety', 'HIPAA-compartmented public clinic POS'],
  ['Box Office & Performing Arts Mgr', 'Campus Ops & Safety', 'QR seat ticketing & community event revenue'],
  ['FOIA & Legal Counsel', 'Governance & Compliance', 'FOIA RapidReview PII redaction & public logs'],
  ['CISO & IT Asset Manager', 'Governance & Compliance', 'SaaS seat cap reclamation & audit ledger checks'],
  ['Division Dean (Health Sciences)', 'Governance & Compliance', 'Section fill rates, bottlenecks & division P&L'],
  ['Provost / VP Academic Affairs', 'Governance & Compliance', '5-year program reviews & HLC accreditation'],
  ['Board Trustee', 'Governance & Compliance', 'Board agenda ratification & fiduciary oversight'],
  ['Community Taxpayer & Voter', 'Governance & Compliance', 'Public ROI portal & degree payback transparency'],
  ['Local Manufacturing Employer', 'Campus Ops & Safety', 'Apprenticeship OJT sign-off & advisory input'],
  ['High School CCP Counselor', 'Student & Advising', 'Dual-enrollment 4-party consent & grade sync'],
  ['Basic Needs Pantry Coordinator', 'Campus Ops & Safety', 'Anonymous dignity pantry visits & stock restock'],
  ['NJCAA Compliance Officer', 'Campus Ops & Safety', '12-credit athlete eligibility & travel letters'],
  ['Consortium Exchange Coordinator', 'Campus Ops & Safety', 'Cross-college tuition settlement'],
  ['System Enablement Coach', 'Governance & Compliance', 'Staff proficiency tracking & adoption outcomes'],
];

const EXTRA_STAFF_NAMES = [
  'Rachel Vance', 'David Kowalski', 'Tanya Morales', 'Steven Park', 'Melissa Grant',
  'Brian OConnor', 'Latoya Williams', 'Kenji Sato', 'Heather Dawson', 'Pauline Dubois',
  'Ronald Jenkins', 'Nina Petrov', 'Craig Miller', 'Vanessa Cruz', 'Derek Simmons',
  'Lauren Alverez', 'Trevor Brooks', 'Stephanie Cho', 'Andre Baptiste', 'Kimberly Ross',
  'Malcolm Reed', 'Cynthia Lopez', 'Jeremy Walsh', 'Amber Patel', 'Scott Henderson',
  'Alicia Gomez', 'Nathaniel Price', 'Danielle Foster', 'Erica Zimmerman', 'Howard Lin',
];

function buildPersonas100(): CollegePersona[] {
  const out: CollegePersona[] = [];
  let idx = 1;
  const pad = (n: number) => `p-${String(n).padStart(3, '0')}`;

  // 30 Students (10 detailed seeds + 20 cohesive community college profiles)
  for (const s of STUDENT_SEEDS) {
    out.push({
      persona_id: pad(idx++),
      category: 'student',
      sub_role: 'Student',
      name: s[0],
      identity: s[1],
      backstory: s[2],
      goals: s[3],
      barriers: s[4],
      active_college_state: s[5],
      actions_to_complete: s[6],
      information_needed: s[7],
      intent_definition: s[8],
      recommended_app_area: s[9],
      required_blocks: s[10],
    });
  }
  const stuPrograms = ['AAS-NURS', 'AS-CS', 'AAS-CYBER', 'AA-GENED', 'AAS-WELD', 'CERT-PHLEB', 'AAS-ACCT', 'ABE-ESL', 'CDL-ELDT', 'PRE-DENT'];
  for (let i = 0; i < EXTRA_STUDENT_NAMES.length; i++) {
    const prog = stuPrograms[i % stuPrograms.length]!;
    const cr = 6 + (i % 3) * 3;
    out.push({
      persona_id: pad(idx++),
      category: 'student',
      sub_role: i % 5 === 0 ? 'Workforce / CE Student' : 'Credit Student',
      name: EXTRA_STUDENT_NAMES[i]!,
      identity: `${prog} community college learner, age ${19 + (i % 22)}, ${i % 2 === 0 ? 'part-time evening' : 'full-time'}`,
      backstory: `Balancing ${i % 2 === 0 ? 'full-time employment and family care' : 'campus work-study'} while progressing through ${prog} milestones.`,
      goals: [`Complete ${cr} credits this term`, `Stay clear of registration holds`, `Track degree audit completion`],
      barriers: [i % 2 === 0 ? 'Evening schedule conflicts' : 'Textbook & lab fee cost', 'Unclear prerequisite sequence'],
      active_college_state: { program: prog, enrolled_credits: cr, sap_status: i % 7 === 0 ? 'WARNING' : 'GOOD', oer_preferred: true },
      actions_to_complete: [
        `Review Degree Audit & ${prog} remaining requirements`,
        `Register or adjust 2026FA CRN schedule with prereq check`,
        `Check Bursar balance & apply payment or institutional aid`,
      ],
      information_needed: ['Degree progress %', 'Open CRN seats & OER status', 'Net balance after aid'],
      intent_definition: `Complete ${prog} term milestones with clear cost, schedule, and support visibility.`,
      recommended_app_area: 'Student & Advising',
      required_blocks: ['validate', 'money', 'audit'],
    });
  }

  // 30 Faculty (5 detailed seeds + 25 cohesive faculty profiles)
  for (const f of FACULTY_SEEDS) {
    out.push({
      persona_id: pad(idx++),
      category: 'faculty',
      sub_role: 'Faculty',
      name: f[0],
      identity: f[1],
      backstory: f[2],
      goals: f[3],
      barriers: f[4],
      active_college_state: f[5],
      actions_to_complete: f[6],
      information_needed: f[7],
      intent_definition: f[8],
      recommended_app_area: f[9],
      required_blocks: f[10],
    });
  }
  const facDepts = ['NURS', 'CS', 'ENGL', 'MATH', 'WELD', 'BIOL', 'ACCT', 'AUTO'];
  for (let i = 0; i < EXTRA_FACULTY_NAMES.length; i++) {
    const dept = facDepts[i % facDepts.length]!;
    const isAdjunct = i % 2 === 1;
    out.push({
      persona_id: pad(idx++),
      category: 'faculty',
      sub_role: isAdjunct ? 'Adjunct Faculty' : 'Full-Time Faculty',
      name: EXTRA_FACULTY_NAMES[i]!,
      identity: `${isAdjunct ? 'Adjunct' : 'Full-Time'} ${dept} Instructor, ${2 + (i % 14)} yrs teaching`,
      backstory: `${isAdjunct ? 'Teaches evening/hybrid sections while tracking ACA 30-hour limits.' : 'Leads core degree courses, advises students, and serves on curriculum review.'}`,
      goals: [`Deliver high-alignment ${dept} instruction`, 'Submit timely census & final grades', 'Receive accurate FLAC/payroll pay'],
      barriers: [isAdjunct ? 'Cross-campus prep time & ACA cap' : 'Lab equipment & rubric calibration workload'],
      active_college_state: { dept, employment: isAdjunct ? 'ADJUNCT' : 'FULL_TIME', tlu: isAdjunct ? 6 : 15, wcag_checked: true },
      actions_to_complete: [
        `Verify section roster & census attendance for ${dept}`,
        `Evaluate student competency artifacts & post final grades`,
        `Review FLAC teaching load & payroll stub deductions`,
      ],
      information_needed: ['Section roster & hold flags', 'Rubric IRR & WCAG pass status', 'FLAC TLU & net pay'],
      intent_definition: `Teach ${dept} cleanly with synchronized LMS shells, fair FLAC pay, and defensible grading.`,
      recommended_app_area: 'Faculty & Curriculum',
      required_blocks: ['rbac', 'audit', 'money'],
    });
  }

  // 40 College Staff, Admin, Governance & External Stakeholders (10 detailed + 30 balanced college roles)
  for (const st of STAFF_STAKEHOLDER_SEEDS) {
    out.push({
      persona_id: pad(idx++),
      category: 'staff_admin_stakeholder',
      sub_role: st[1],
      name: st[0],
      identity: st[2],
      backstory: st[3],
      goals: st[4],
      barriers: st[5],
      active_college_state: st[6],
      actions_to_complete: st[7],
      information_needed: st[8],
      intent_definition: st[9],
      recommended_app_area: st[10],
      required_blocks: st[11],
    });
  }
  for (let i = 0; i < EXTRA_STAFF_ROLES.length; i++) {
    const [roleTitle, appArea, focus] = EXTRA_STAFF_ROLES[i]!;
    out.push({
      persona_id: pad(idx++),
      category: 'staff_admin_stakeholder',
      sub_role: roleTitle,
      name: EXTRA_STAFF_NAMES[i]!,
      identity: `${roleTitle} at ZTHR Community College`,
      backstory: `Responsible for ${focus} across campus operations without manual spreadsheet re-keying.`,
      goals: [`Execute ${focus} accurately`, 'Eliminate cross-system data drift', 'Maintain 100% audit readiness'],
      barriers: ['Legacy departmental silos', 'Manual compliance verification overhead'],
      active_college_state: { role: roleTitle, area: appArea, active_queue: 2 + (i % 5) },
      actions_to_complete: [
        `Inspect live queue & status in ${appArea}`,
        `Execute ${roleTitle} operational control with ledger audit`,
        `Verify downstream GL / compliance / adoption impact in Glass Box`,
      ],
      information_needed: ['Live operational queue', 'Audit ledger trail', 'Downstream compliance freshness'],
      intent_definition: `Operate ${focus} with automated cross-system verification and zero manual rework.`,
      recommended_app_area: appArea,
      required_blocks: ['audit', 'validate', 'workflow'],
    });
  }

  return out;
}

export const PERSONAS_100: CollegePersona[] = buildPersonas100();

export function reprocessFactoryLayoutFromPersonas(personas: readonly CollegePersona[] = PERSONAS_100) {
  const byArea = new Map<string, { area: string; persona_count: number; student_count: number; faculty_count: number; staff_count: number; top_blocks: Record<string, number> }>();
  for (const p of personas) {
    const cur = byArea.get(p.recommended_app_area) ?? {
      area: p.recommended_app_area,
      persona_count: 0,
      student_count: 0,
      faculty_count: 0,
      staff_count: 0,
      top_blocks: {},
    };
    cur.persona_count += 1;
    if (p.category === 'student') cur.student_count += 1;
    else if (p.category === 'faculty') cur.faculty_count += 1;
    else cur.staff_count += 1;
    for (const b of p.required_blocks) cur.top_blocks[b] = (cur.top_blocks[b] || 0) + 1;
    byArea.set(p.recommended_app_area, cur);
  }
  return {
    schema: 'zthr.edu.factory_layout_reprocess/1',
    total_personas: personas.length,
    breakdown: {
      students: personas.filter((p) => p.category === 'student').length,
      faculty: personas.filter((p) => p.category === 'faculty').length,
      staff_admin_stakeholder: personas.filter((p) => p.category === 'staff_admin_stakeholder').length,
    },
    recommended_workspaces: [...byArea.values()].sort((a, b) => b.persona_count - a.persona_count),
  };
}
