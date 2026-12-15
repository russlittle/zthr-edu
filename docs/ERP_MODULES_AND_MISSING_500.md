# Major ERP/SIS Platform Modules & 500 Missing Features (`#1001`–`#1500`)

## Part 1: Major Modules Across the 6 Leading Higher-Ed ERP / SIS Platforms

| Platform | Student / Academic Modules | Finance / HR / Operations Modules | Satellite / Platform Modules |
| --- | --- | --- | --- |
| **Ellucian Banner** | Banner Student (Admissions, General Student, Catalog, Schedule, Registration, Faculty/Advisor Self-Service, Academic History, DegreeWorks), Banner Financial Aid | Banner Finance (GL, Budget, Purchasing, AP, AR, Fixed Assets, Grants), Banner HR & Payroll (Position Control, Time, Leave, Benefits, FLAC) | Banner Document Management (BDMS), Ellucian Ethos Integration, Ellucian Experience, CRM Recruit / Advise / Advance |
| **Ellucian Colleague** | Colleague Student (Recruiting, Admissions, Curriculum, Registration, Records, Degree Audit, Financial Aid, Continuing Ed) | Colleague Finance (GL, Budget, Purchasing, AP, Projects/Grants), Colleague HR (Positions, Contracts, Payroll, Leave, Benefits) | Colleague Advancement, Colleague Self-Service, Ethos APIs, Perceptive Content |
| **Workday Student & Enterprise** | Workday Student (Recruiting & Admissions, Curriculum & Records, Academic Advising, Financial Aid, Student Financials) | Workday Financials (Core Accounting, Procurement, Expenses, Grants, Assets, Banking), Workday HCM (Recruiting, Compensation, Time, Absence, Benefits, Payroll) | Workday Adaptive Planning, Prism Analytics, Workday Extend, Peakon |
| **Oracle PeopleSoft Campus Solutions & ERP** | Campus Community, Recruiting & Admissions, Student Records, Academic Advisement, Student Financials, Financial Aid | PeopleSoft Financials (GL, AP, AR, Purchasing, Asset Mgmt, Cash Mgmt, Grants), PeopleSoft HCM (Core HR, Payroll, Benefits, Talent) | Contributor Relations, Portal Solutions, Integration Broker |
| **Anthology Student & ERP** | Anthology Student (Admissions, Academics, Financial Aid, Student Accounts, Career Services, Regulatory) | Anthology Finance & HCM (GL, AP, Budget, Procurement, Payroll, HR, Benefits) | Anthology Reach (CRM), Anthology Illuminate (Analytics), Blackboard Learn Ultra |
| **Jenzabar One** | Recruitment & Admissions, Registration & Records, Advising, Financial Aid, Continuing Education, Career Services | Accounting & Finance, Purchasing, HR & Payroll, Campus Marketplace, Auxiliary/Housing | Jenzabar Advancement, Retention & Analytics, Jenzabar Portal |

---

## Part 2: 500 Concrete Features We Do NOT Have Yet (`#1001`–`#1500`)

> **Scope rule:** None of the 500 features below are implemented in `zthr-edu` today. They represent the remaining enterprise gap beyond our existing `#1`–`#250` SIS/Admin core and our planned `#251`–`#1000` LMS/FinAid/Curriculum waves.

### Domain 1: Advancement, Alumni, Foundation & Donor Management (`1001–1050`)
| # | Feature | Description |
| --- | --- | --- |
| 1001 | Constituent & Donor CRM | Unified alumni, donor, parent, corporation, and foundation constituent profiles with relationship trees. |
| 1002 | Gift Intake & Batch Entry | Multi-tender gift entry (cash, check, card, ACH, stock, in-kind) with batch deposit balancing. |
| 1003 | Pledge Schedules & Reminders | Multi-year pledge installment schedules with automated donor payment reminders and write-offs. |
| 1004 | Matching Gift Tracking | Corporate matching-gift employer lookup, claim submission, and expected-match receivables. |
| 1005 | Recurring Sustainer Giving | Automated monthly/quarterly credit-card and ACH recurring donation subscriptions with card-updater. |
| 1006 | Planned Giving & Bequests | Tracks charitable remainder trusts, gift annuities, life insurance policies, and estate expectancies. |
| 1007 | Endowment Fund Unitization | Calculates market-value unit shares, realized/unrealized gains, and annual spendable payout distributions. |
| 1008 | Donor Restriction Enforcement | Hard-links foundation fund restrictions directly to Scholarship/Department spending rules. |
| 1009 | Automated Tax Receipts (IRS) | Issues compliant contemporaneous written acknowledgments and annual year-end giving summaries. |
| 1010 | Soft-Credit & Tribute Attribution | Tracks spouse, donor-advised fund (DAF), and honor/memorial tribute credits cleanly. |
| 1011 | Moves Management Pipeline | Prospect stage tracking (`Identification -> Qualification -> Cultivation -> Solicitation -> Stewardship`). |
| 1012 | Gift Officer Portfolio Scoring | Assigns wealth/capacity ratings and affinity scores to prioritize major-gift outreach. |
| 1013 | Capital Campaign Hierarchy | Tracks multi-year comprehensive campaigns across sub-funds, facilities, and endowment goals. |
| 1014 | Annual Fund & Giving Day Portal | Peer-to-peer micro-campaigns, leaderboards, challenge-match unlocks, and mobile checkout. |
| 1015 | Donor Stewardship & Impact Reports | Auto-generates annual scholarship-recipient impact letters without leaking protected FERPA grades. |
| 1016 | Alumni Directory & Opt-In Privacy | Searchable alumni networking directory honoring FERPA opt-out and alumni privacy preferences. |
| 1017 | Alumni Chapter & Affinity Groups | Manages regional chapters, nursing/CTE alumni societies, and leadership boards. |
| 1018 | Homecoming & Donor Events | Ticketing, table seating, dietary tracking, and VIP check-in for foundation galas and alumni events. |
| 1019 | Foundation-to-College Subgranting | Transfers restricted foundation scholarship/equipment funds to college GL accounts with audit trail. |
| 1020 | FASB / GASB Foundation Split | Produces separate IRS Form 990 / FASB foundation statements alongside college GASB reporting. |
| 1021 | Prospect Research & Wealth Screening | Ingests third-party wealth/real-estate/FEC indicators into prospect profiles securely. |
| 1022 | Volunteer & Mentor Registry | Tracks alumni volunteers serving as mock interviewers, advisory members, or clinical mentors. |
| 1023 | In-Kind Equipment Valuation | Documents donated CNC machines, vehicles, or medical equipment with IRS Form 8283 tracking. |
| 1024 | Split-Tender Event Tickets | Separates fair-market-value meal cost from tax-deductible charitable contribution on event receipts. |
| 1025 | Grant Proposal Pipeline (Pre-Award) | Tracks private/federal grant LOIs, budgets, PI approvals, and submission deadlines pre-award. |
| 1026 | Alumni Career Outcomes Survey | Automated 6-month and 1-year post-graduation employment/wage survey campaigns. |
| 1027 | Donor Preference & Channel Consent | Granular opt-in/opt-out for mail, phone, email, SMS, and annual report recognition listings. |
| 1028 | Stock/Crypto Gift Liquidation Log | Records security ticker, share count, receipt date valuation, and brokerage sale gain/loss. |
| 1029 | Board of Foundation Portal | Dedicated agenda, investment-committee packet, and fiduciary conflict-of-interest disclosure vault. |
| 1030 | Giving History Merge on Grad | Seamlessly promotes graduating student record into alumni constituent without duplicating person IDs. |
| 1031 | Memorial Brick / Naming Rights | Tracks physical campus naming rights, plaque terms, and endowment fulfillment milestones. |
| 1032 | Payroll Deduction Employee Giving | Lets faculty/staff pledge biweekly paycheck deductions routed straight to Foundation funds. |
| 1033 | Phonathon / Student Caller Queue | Call-list management, script prompts, pledge capture, and instant credit-card follow-up links. |
| 1034 | Endowment Underwater Guard | Blocks spendable payout distributions when endowment market value dips below historic gift corpus. |
| 1035 | DAF & IRA QCD Receipt Rules | Generates zero-deductible acknowledgment letters compliant with Donor Advised Fund & IRA QCD rules. |
| 1036 | Corporate Partnership Tiers | Tracks regional employer sponsors across hiring, apprenticeships, advisory boards, and giving. |
| 1037 | Foundation AP & Check Run | Separate foundation bank account check/ACH disbursement for donor-funded expenses. |
| 1038 | Case for Support Document Vault | Centralizes approved grant narratives, institutional boilerplate, and audited financial attachments. |
| 1039 | Lybunt / Sybunt Donor Retention | Automated lists of Last-Year-But-Unfortunately-Not-This-Year donors for annual-fund recovery. |
| 1040 | Scholarship Thank-You Portal | Collects student thank-you letters and photos before releasing second-semester donor awards. |
| 1041 | Alumni Transcript / Career Perks | Self-service alumni portal linking transcript orders, CE discounts, and career coaching. |
| 1042 | Solicitation Code Suppression | Prevents soliciting bereaved families, recent complainants, or active legal-hold constituents. |
| 1043 | Foundation Audit & 990 Schedule B | Exports confidential Schedule B major-donor schedules and audit workpapers. |
| 1044 | Gift Agreement Document Signing | Integrated e-signature workflow for endowed scholarship gift agreements. |
| 1045 | Constituent Deceased Processing | Cleanly closes active pledges/solicitations, notifies stewardship, and flags estate follow-up. |
| 1046 | Affinity Merchandise Storefront | Integrated alumni/foundation merch checkout with net-proceeds routing to student emergency funds. |
| 1047 | Multi-Currency Foreign Gift Entry | Converts international wire donations at spot rate with exchange gain/loss ledgering. |
| 1048 | Board Giving Participation KPI | Tracks 100% trustee/foundation-board annual giving participation metrics. |
| 1049 | Automated Welcome Packet on Grad | Triggers alumni welcome sequence and digital membership card on degree conferral. |
| 1050 | Endowment Fee Recovery Posting | Calculates and posts annual foundation administrative fee transfers consistently. |

### Domain 2: CRM, Recruitment, Marketing Automation & Enrollment Yield (`1051–1100`)
| # | Feature | Description |
| --- | --- | --- |
| 1051 | Multi-Channel Lead Capture | Embeddable RFI forms, QR event scans, and social-ad lead webhooks into prospective CRM. |
| 1052 | High School Territory Management | Maps feeder high schools, counselors, and recruiters by county/ZIP with visit calendars. |
| 1053 | Automated Drip Email/SMS Journeys | Conditional multi-step outreach sequences triggered by inquiry program or stalled application. |
| 1054 | Campus Tour & Open House Booking | Self-service tour scheduling with capacity limits, parking passes, and automated text reminders. |
| 1055 | Virtual Info Session Webinars | Registration, attendance tracking, and follow-up scoring for Zoom/Teams program info nights. |
| 1056 | Counselor Two-Way SMS Inbox | Shared team inbox allowing recruiters to text prospects from tracked college numbers. |
| 1057 | Application Abandonment Recovery | Detects incomplete applications after 48h and sends deep-linked resume reminders. |
| 1058 | Dual-Enroll to Matriculant Funnel | Automated senior-year conversion campaign turning HS dual-enrollment learners into full-time admits. |
| 1059 | Stop-Out Re-Engagement CRM | Targets former students with 30+ credits and no degree (`"Some College, No Credential"`) campaigns. |
| 1060 | Adult Learner Prior-Credit Estimator | Interactive pre-application widget estimating CPL/transfer credits to boost adult conversion. |
| 1061 | Recruiting Event Mobile Check-In | Offline-capable tablet check-in app for college fairs and high school visits. |
| 1062 | Inquiry Source & UTM Attribution | Multi-touch attribution tracking ROI by billboard, Google Ads, high school visit, or referral. |
| 1063 | Recruiter Activity & SLA Dashboard | Tracks time-to-first-contact (`<2h` SLA), call volume, and territory conversion rates. |
| 1064 | Dynamic Decision Letter Builder | Personalized web admission portal with confetti/next-steps checklist and printable PDF. |
| 1065 | Enrollment Intent / Deposit Gate | Tracks accepted-student confirmation and optional enrollment deposit with refund rules. |
| 1066 | New Student Orientation Registration | Schedules mandatory in-person/online orientation sessions and tracks completion holds. |
| 1067 | Summer Melt Risk Scoring | Predicts admitted students likely to no-show based on missing FAFSA, orientation, or advising. |
| 1068 | Parent / Family Newsletter Portal | Opt-in parent communication track explaining FAFSA, FERPA, and first-year transition milestones. |
| 1069 | Employer-Channel Lead Intake | Dedicated B2B intake for regional HR directors seeking customized workforce/apprenticeship cohorts. |
| 1070 | Multilingual Recruitment Pages | Localized Spanish/Arabic/French inquiry and application flows for diverse service districts. |
| 1071 | Duplicate Lead Consolidation | Merges multiple inquiries from the same prospect before creating permanent SIS person rows. |
| 1072 | Automated Counselor Round-Robin | Balances incoming inquiries fairly across admissions advisors by program and availability. |
| 1073 | Inquiry-to-Enroll Cost-Per-Enroll | Computes marketing spend divided by census-verified enrolled headcount per program. |
| 1074 | Waitlist Prospect Nurture | Keeps waitlisted selective-program applicants engaged with prerequisite prep and alternate pathways. |
| 1075 | International Agent / Agency Portal | Tracks authorized overseas recruitment agencies, commission rules, and applicant pipelines. |
| 1076 | HS Counselor Portal | Secure read-only portal where local HS counselors track their seniors' application/CCP status. |
| 1077 | Predictive Yield Modeling | Forecasts final census headcount by program 8 weeks prior to term start. |
| 1078 | A/B Subject & CTA Campaign Testing | Splits email/SMS cohorts to measure open/click/application completion lift. |
| 1079 | TCPA / CAN-SPAM Consent Ledger | Captures explicit express written consent timestamps before any automated SMS outreach. |
| 1080 | Micro-Survey & Exit Poll Engine | Captures why admitted non-enrollees chose another college or delayed entry. |
| 1081 | Dynamic Landing Page Builder | No-code campaign landing pages bound directly to real-time program outcomes and ROI. |
| 1082 | Chatbot Handoff to Live Recruiter | Transfers unanswered prospective student questions with transcript directly to staff queue. |
| 1083 | Veteran Transition Outreach Track | Tailored recruitment workflow translating military MOS/rating into college credit previews. |
| 1084 | Non-Credit-to-Credit Upsell Triggers | Automatically invites CE/certification completers into stackable degree pathways. |
| 1085 | Scholarship Offer Teaser Calculator | Shows prospective applicants estimated merit/need aid immediately on high school GPA entry. |
| 1086 | Document Upload OCR Pre-Check | Validates uploaded IDs/transcripts for legibility before advisor review. |
| 1087 | Call Center / VoIP Screen Pop | Pops student CRM/SIS summary automatically when a prospect calls admissions. |
| 1088 | Referral-a-Friend Student Campaign | Tracks current-student peer referrals with orientation ambassador credits. |
| 1089 | Feeder High School Yield Heatmap | Visualizes application-to-enrollment conversion across every district high school. |
| 1090 | Automated FAFSA Workshop Invites | Invites admits missing ISIRs to virtual/campus FinAid completion nights. |
| 1091 | Selective Cohort Interview Scheduler | Books MMI / program interviews for Nursing, PTA, and Sonography applicants. |
| 1092 | Conditional Admit Track Management | Tracks provisional admits required to complete developmental/bridge milestones in Term 1. |
| 1093 | CRM Data Hygiene & Bounce Purge | Suppresses hard-bounced emails and disconnected numbers automatically. |
| 1094 | Marketing Asset & Brand Library | Centralizes approved program flyers, logos, and compliance disclosures for recruiters. |
| 1095 | Community Event Booth Lead Scan | QR code kiosk mode for county fairs, job expos, and chamber events. |
| 1096 | Recruiter Travel Expense Link | Ties recruitment travel trips directly to territory yield metrics. |
| 1097 | Peer Ambassador Messaging | Connects prospective students with vetted current students in the same major. |
| 1098 | Program Capacity Wait-Alert | Alerts marketing to pause ad spend when high-demand cohorts hit capacity. |
| 1099 | CRM-to-SIS Promotion Audit | Logs exact moment an applicant converts to an active SIS student record. |
| 1100 | Year-Over-Year Weekly Funnel Diff | Compares current term apps/admits/enrolled week-by-week against prior 3 years. |

### Domain 3: Enterprise Procurement, Inventory, Warehousing & Fixed Assets (`1101–1150`)
| # | Feature | Description |
| --- | --- | --- |
| 1101 | Vendor Self-Service Portal | Allows suppliers to register, update banking ACH, upload W-9s, and track invoice status. |
| 1102 | Vendor Insurance & COI Tracking | Tracks vendor liability/workers-comp certificates and blocks POs on expired COIs. |
| 1103 | Competitive Bid / RFP Management | Manages sealed bids, vendor scoring matrices, public bid openings, and board award recommendations. |
| 1104 | State / Cooperative Contract Catalog | Loads state-negotiated & E&I/OMNIA punchout catalogs with pre-approved contract pricing. |
| 1105 | Punchout cXML Shopping Carts | Direct supplier catalog integration (Amazon Business, Grainger, Fisher Scientific) into requisitions. |
| 1106 | Blanket / Standing POs | Multi-month open POs for utilities, lab gases, and clinical supplies with draw-down caps. |
| 1107 | Change Order Workflow & History | Audited PO price/quantity/account amendments with re-approval if exceeding dollar thresholds. |
| 1108 | Central Receiving Dock Barcoding | Scans incoming packages at campus receiving, prints asset tags, and logs partial deliveries. |
| 1109 | Return Merchandise Authorization | Tracks damaged/incorrect vendor shipments, RMA numbers, and AP credit memos. |
| 1110 | Vendor Performance Scorecard | Scores suppliers on on-time delivery, price variance, and defect rates. |
| 1111 | Diverse / Local Spend Reporting | Tracks MBE, WBE, VBE, and in-district supplier spend percentages for board reporting. |
| 1112 | Automated 1099-NEC / 1099-MISC | Flags 1099-reportable vendors, validates TINs via IRS TIN-match, and generates e-files. |
| 1113 | P-Card Transaction Import & Coding | Ingests corporate procurement card feeds, enforces receipt uploads, and splits departmental GL codes. |
| 1114 | P-Card Policy Violation Detector | Flags split-purchases bypassing PO limits, unapproved MCC codes, or missing receipts. |
| 1115 | Central Storeroom Inventory | Tracks custodial, paper, lab consumables, and PPE stock levels with reorder points. |
| 1116 | FIFO / Weighted-Avg Costing | Computes accurate inventory valuation and COGS for storeroom chargebacks. |
| 1117 | Cycle Counting & Physical Audit | Mobile barcode cycle-count reconciliation adjusting shrinkage/overage to GL. |
| 1118 | Fixed Asset Capitalization Threshold | Auto-flags equipment purchases `>= $5,000` from AP into the Fixed Asset register. |
| 1119 | Straight-Line / GASB Depreciation | Computes monthly/annual depreciation expense by asset class (`Buildings`, `IT`, `Lab`). |
| 1120 | Construction-in-Progress (CIP) | Accumulates multi-year capital bond costs and capitalizes into building assets upon completion. |
| 1121 | Federal Grant Asset Tagging | Marks equipment bought with Perkins/NSF/DOL funds (`2 CFR 200.313` federal interest rules). |
| 1122 | Asset Custody & Room Transfer | Tracks which department/room holds every tagged asset with custodian sign-off. |
| 1123 | Surplus Property & Auction Workflow | Manages board-approved surplus declaration, internal redistribution, and auction proceeds. |
| 1124 | Fleet & College Vehicle Management | Tracks college vans, campus security cruisers, mileage logs, fuel cards, and maintenance. |
| 1125 | Duplicate Invoice Detection | Fuzzy-matches invoice number, vendor, date, and amount to block double payments. |
| 1126 | Positive Pay Bank File Export | Generates check-issue files for bank fraud prevention (Positive Pay). |
| 1127 | ACH / NACHA Payment File Builder | Generates encrypted NACHA vendor/refund payment files with pre-note verification. |
| 1128 | Early-Payment Discount Optimizer | Flags `2/10 Net 30` vendor terms to capture cash discounts automatically. |
| 1129 | Retainage Accounting (Capital) | Holds 5–10% construction contractor retainage in liability GL until final architect sign-off. |
| 1130 | Year-End Encumbrance Rollover | Closes or carries forward open PO encumbrances across fiscal years per controller rules. |
| 1131 | Contract Lifecycle Vault | Tracks SaaS, clinical, copier, and maintenance contracts with 90-day auto-renewal alerts. |
| 1132 | Conflict-of-Interest Vendor Check | Cross-checks vendor owners/addresses against employee payroll addresses to detect fraud. |
| 1133 | Print Shop / Duplicating Job Queue | Internal web-to-print order intake, paper/toner costing, and automated dept chargebacks. |
| 1134 | Mailroom & Courier Tracking | Logs certified mail, campus inter-office deliveries, and recipient signatures. |
| 1135 | Fuel & Utility Bill Submetering | Splits electric/gas/water invoices across buildings and auxiliary enterprises. |
| 1136 | Sales Tax Exemption Certificate | Auto-attaches state tax-exempt certificates to outgoing POs. |
| 1137 | Debarment / SAM.gov Verification | Checks federal grant vendors against SAM.gov exclusion lists before PO approval. |
| 1138 | Vendor ACH Change Dual-Verify | Requires out-of-band callback verification before changing any supplier bank routing number. |
| 1139 | Lease Accounting (GASB 87 / SBITA) | Computes right-of-use lease assets and liabilities for multi-year building and software subscriptions. |
| 1140 | Multi-Line Split Funding PO | Splits a single PO line across General Fund, Perkins Grant, and Foundation accounts. |
| 1141 | Subrecipient Monitoring (Grants) | Tracks external grant sub-awardees, single-audit status, and invoice compliance. |
| 1142 | Emergency Disaster Procurement | Expedited emergency PO lane with post-event FEMA reimbursement documentation pack. |
| 1143 | Calibration & Lab Asset Schedule | Tracks annual biomedical/CNC calibration certificates for instructional lab equipment. |
| 1144 | Asset Impairment & Write-Down | Records flood/fire casualty write-downs and insurance recovery offsets. |
| 1145 | Spend Category Analytics (Cube) | Breaks down non-payroll spend by commodity code, vendor, and org unit. |
| 1146 | Receiving Tolerance Rules | Allows configurable `+/- 2%` shipping tolerance on freight without blocking 3-way match. |
| 1147 | Accrual / Open-Receipt Journal | Accrues received-not-invoiced goods at fiscal year-end automatically. |
| 1148 | Check Void & Stale-Dated Escheat | Voids uncashed checks, restores AP/student credit, and tracks state unclaimed property. |
| 1149 | Donor-Funded Asset Attribution | Links foundation-funded equipment directly to donor stewardship records. |
| 1150 | Automated AP Aging & Cash Forecast | Projects 30/60/90-day vendor cash outflows for treasury management. |

### Domain 4: Facilities Maintenance, Work Orders, Space & Campus Safety (`1151–1200`)
| # | Feature | Description |
| --- | --- | --- |
| 1151 | CMMS Work Order Intake | Self-service portal/QR code for faculty and staff to report plumbing, HVAC, or classroom issues. |
| 1152 | Work Order Dispatch & Routing | Assigns tickets by trade (`Electrical`, `HVAC`, `Custodial`, `Carpentry`) and campus. |
| 1153 | Preventive Maintenance (PM) Schedules | Auto-generates recurring chiller, elevator, fire-alarm, and hood inspection work orders. |
| 1154 | Maintenance Labor & Parts Costing | Tracks technician hours and storeroom parts consumed per work order and building. |
| 1155 | Space Inventory (FICM Standards) | Classifies every square foot by federal FICM room-use code for state capital funding formulas. |
| 1156 | Interactive Campus Floorplans | CAD/SVG floorplans displaying room numbers, capacities, exits, AEDs, and lab utilities. |
| 1157 | Key & Access-Control Provisioning | Tracks physical brass keys and badge/card-reader access tied to active HR/student status. |
| 1158 | Building HVAC & Energy Scheduling | Links Academic Room Schedule (`25Live`/CRNs) to BMS HVAC occupancy setpoints to cut energy waste. |
| 1159 | Deferred Maintenance & FCI Backlog | Calculates Facility Condition Index (`Repair Cost / Replacement Value`) for capital bond planning. |
| 1160 | Capital Project & Renovation Tracker | Tracks contractor milestones, change orders, punchlists, and architect submittals. |
| 1161 | EHS Chemical & SDS Inventory | Tracks lab hazardous chemicals, NFPA ratings, Safety Data Sheets, and waste manifests. |
| 1162 | Biosafety & Radiation Compliance | Tracks BSL-2 cabinet certifications, autoclaves, and nursing/dental X-ray dosimetry badges. |
| 1163 | Fire & Life Safety Inspection Log | Tracks extinguisher, sprinkler, eyewash, and emergency-light monthly compliance checks. |
| 1164 | Clery Act Daily Crime & Fire Log | Mandatory public safety crime/fire log and annual Clery ASR statistics compiler. |
| 1165 | Campus Security Incident Reports | Dispatch log, patrol case notes, trespass notices, and evidence chain-of-custody. |
| 1166 | Parking Permit & Gate Management | Issues student/employee virtual LPR parking permits and manages lot capacity. |
| 1167 | Parking Citations & Bursar Transfer | Issues parking tickets, processes online appeals, and transfers unpaid fines to student AR. |
| 1168 | Campus Shuttle & Transit Tracking | Real-time satellite-campus shuttle schedules and ridership metrics. |
| 1169 | Custodial Zone & Cleaning Matrix | Tracks classroom/restroom cleaning frequencies and special event setup/teardown tasks. |
| 1170 | ADA Physical Accessibility Audit | Tracks ramp slopes, elevator outages, automated door openers, and accessible seating counts. |
| 1171 | External Facility Rental & Invoicing | Books community auditorium/gym rentals, collects insurance COIs, and invoices external groups. |
| 1172 | Grounds, Snow & Storm Response | Logs snow-removal/salting routes and slip-and-fall prevention documentation. |
| 1173 | AED & First-Aid Station Registry | Tracks pad/battery expiration dates for every campus AED unit. |
| 1174 | Utility Meter & Sustainability ESG | Tracks kWh, therms, water, solar generation, and Scope 1/2 carbon metrics. |
| 1175 | Space Chargeback & Lease Allocation | Allocates shared building occupancy costs across workforce grants and auxiliary tenants. |
| 1176 | Contractor Badge & Escort Log | Tracks visiting vendors in secured IT, lab, or minor-occupied spaces. |
| 1177 | Emergency Evacuation Assembly | Digital muster lists and building-warden checkoff tools during campus drills. |
| 1178 | Lab Ventilation & Fume Hood Alarms | Logs airflow velocity checks and maintenance holds on out-of-spec hoods. |
| 1179 | Signage & Wayfinding Inventory | Manages digital signage feeds and ADA braille room-sign standards. |
| 1180 | Waste & Biohazard Pickup Log | Tracks sharps/medical-waste manifests from Nursing & Allied Health labs. |
| 1181 | Lost & Found Registry | Campus security intake, photo log, and verified owner release tracking. |
| 1182 | Lockout / Tagout Permit Log | Safety compliance permits for high-voltage and industrial-tech lab servicing. |
| 1183 | Warranty & Service Contract Alerts | Flags active manufacturer warranties before dispatching paid external contractors. |
| 1184 | Roof & Envelope Inspection Log | Drone/visual roof condition logs tied to capital reserve forecasts. |
| 1185 | Campus Bike & EV Charger Registry | Manages commuter locker access and EV charging station usage/billing. |
| 1186 | Classroom AV Health Telemetry | Monitors projector lamp hours, mic batteries, and lecture-capture status remotely. |
| 1187 | Moving & Office Relocation Queue | Coordinates IT, phone, and furniture moves for faculty/staff office changes. |
| 1188 | Lead & Water Quality Testing Log | Tracks campus drinking-fountain filter changes and water test compliance. |
| 1189 | Asbestos / Hazardous Abatement Log | Historical AHERA/abatement records per campus building wing. |
| 1190 | Event Security & Crowd Staffing | Schedules campus police coverage for athletic, graduation, and speaker events. |
| 1191 | Mobile Technician Offline App | Lets maintenance staff update work orders in basements/tunnels without Wi-Fi. |
| 1192 | Vendor SLA & Work Quality Signoff | Requires requestor confirmation before closing contracted facility repairs. |
| 1193 | Space Utilization Heatmap | Combines SIS schedule occupancy with badge/Wi-Fi telemetry to spot underused wings. |
| 1194 | Emergency Generator Load Test Log | Monthly ATS/generator test logs for data center and lab backup power. |
| 1195 | Building Access After-Hours Rules | Auto-unlocks doors 30 min before scheduled evening/weekend classes only. |
| 1196 | Drone / Unmanned Airspace Permits | Logs campus flight authorizations for engineering/media programs. |
| 1197 | Tornado / Severe Weather Shelter Map | Designates rated shelter zones and capacity per campus building. |
| 1198 | Ergonomic Workspace Assessments | Tracks HR/EHS ergonomic evaluations and adaptive equipment orders. |
| 1199 | Smart Restroom / Supply Sensors | Triggers custodial refills automatically based on traffic thresholds. |
| 1200 | Deferred Maintenance Bond Scenario | Models how capital levy dollars reduce FCI backlog over 10 years. |

### Domain 5: Full HCM — Recruiting, Benefits, Compensation, Performance & Union Ops (`1201–1250`)
| # | Feature | Description |
| --- | --- | --- |
| 1201 | Applicant Tracking System (ATS) | Job postings, candidate portal, resume parsing, and automated screening questions. |
| 1202 | Search Committee Scoring Matrix | Blind/structured rubric scoring by faculty/staff hiring committees with EEO tracking. |
| 1203 | Background & Reference Workflow | Automated reference checks, criminal/fingerprint background orders, and adverse-action notices. |
| 1204 | Electronic Offer Letters & Contracts | Dynamic faculty/staff employment contracts with e-signature and start-date triggers. |
| 1205 | Form I-9 & E-Verify Integration | Section 1/2 completion, document expiration tracking, and DHS E-Verify submission. |
| 1206 | New-Hire Onboarding Checklists | Coordinates IT accounts, keys, benefits orientation, and mandatory compliance training. |
| 1207 | Salary Step & Lane Matrices | Tracks negotiated union pay scales (Steps 1–20 × Lanes BA/MA/MA+30/PhD). |
| 1208 | Annual Step/COLA Mass Update | Models and executes fiscal-year union step increases and cost-of-living adjustments. |
| 1209 | Benefits Open Enrollment Portal | Self-service medical, dental, vision, HSA/FSA, and life-insurance election window. |
| 1210 | Qualifying Life Event (QLE) Edits | Mid-year benefits changes (marriage, birth, loss of coverage) with proof upload. |
| 1211 | Carrier EDI 834 Benefit Feeds | Generates weekly HIPAA-compliant 834 enrollment files to health/dental insurers. |
| 1212 | Benefit Invoice Reconciliation | Reconciles carrier monthly premiums against payroll deductions to catch billing errors. |
| 1213 | COBRA & Retiree Billing | Tracks qualifying COBRA events, 60-day election windows, and monthly premium invoicing. |
| 1214 | ACA 1094-C / 1095-C Tax Filing | Tracks monthly full-time/adjunct lookback measurement periods and generates IRS 1095-Cs. |
| 1215 | Public Pension Reporting (STRS/OPERS) | Generates state teacher/public-employee retirement contribution and service-credit files. |
| 1216 | Deferred Comp (403b / 457b) Caps | Enforces annual IRS elective-deferral and age-50+ catch-up limits in payroll. |
| 1217 | Staff Performance Appraisals | Annual goal setting, self-evaluation, 360 feedback, and supervisor rating cycles. |
| 1218 | Faculty Promotion & Tenure Dossier | Multi-year portfolio submission, peer/chair/dean/provost letters, and tenure clock pauses. |
| 1219 | Merit Pay & Bonus Modeling | Allocates merit pools across divisions while enforcing budget ceilings. |
| 1220 | Wage Garnishment & Child Support | Processes court-ordered levies, student-loan, and child-support deductions with federal caps. |
| 1221 | Retroactive Pay Engine | Recomputes historical pay periods cleanly when union contracts ratify mid-year. |
| 1222 | Multi-Job & Stipend Splitting | Pays one employee across FT staff role + adjunct evening teaching + coaching stipend cleanly. |
| 1223 | Student Worker / FWS Timekeeping | Enforces weekly 20h academic-term hour caps and FWS award-exhaustion cutoffs. |
| 1224 | Overtime & Comp-Time FLSA Rules | Calculates FLSA 1.5× non-exempt overtime across multiple campus jobs accurately. |
| 1225 | Shift Differential & On-Call Pay | Applies evening/weekend security and IT on-call pay premiums automatically. |
| 1226 | Workers' Compensation Claims | Logs workplace injuries, lost-time days, medical restrictions, and return-to-work plans. |
| 1227 | OSHA 300 / 300A Injury Logs | Generates mandatory annual workplace injury logs and electronic OSHA submissions. |
| 1228 | Mandatory Compliance Training | Tracks Title IX, cybersecurity, FERPA, and bloodborne-pathogen renewal expirations. |
| 1229 | Tuition Waiver Benefit Eligibility | Automates employee/spouse/dependent college tuition remission and IRS taxable-benefit rules. |
| 1230 | CBA Negotiation Costing Twin | Simulates 5-year fiscal impact of proposed union step, load, or health-premium changes. |
| 1231 | EEO-1 / IPEDS HR Workforce Export | Generates federal demographic, tenure, and salary-outlay workforce reports. |
| 1232 | Adjunct Re-Appointment Automation | Auto-generates term-by-term adjunct contracts directly from assigned CRNs and FLAC load. |
| 1233 | Professional Development Funds | Tracks individual faculty travel/CE stipends and conference reimbursement caps. |
| 1234 | Exit Interview & Offboarding | Captures turnover reasons and triggers instant revocation of keys, badges, P-cards, and SSO. |
| 1235 | Succession & Retirement Risk Map | Identifies critical roles with high retirement eligibility in the next 3–5 years. |
| 1236 | Pay Equity & Compression Audit | Analyzes salary distribution across gender, ethnicity, rank, and years in rank. |
| 1237 | Direct Deposit Multi-Bank Split | Lets employees split net pay across checking, savings, and credit-union accounts. |
| 1238 | W-4 / State Withholding Self-Service | Secure employee tax-withholding updates with IRS lock-in letter enforcement. |
| 1239 | Leave Donation / Sick Bank Pool | Manages union catastrophic sick-leave bank contributions and committee awards. |
| 1240 | Substitute / Coverage Pay Tracking | Tracks emergency class coverage stipends when faculty are on sudden medical leave. |
| 1241 | Remote Work & Telework Agreements | Logs approved hybrid/remote schedules, home-state tax nexus checks, and equipment. |
| 1242 | Employee ADA Accommodations | Confidential HR tracking of workplace accommodations isolated from supervisor evaluations. |
| 1243 | Licensure & Certification Alerts | Alerts HR/Deans 60 days before RN licenses, CDL, or welding certs expire. |
| 1244 | Conflict of Interest / Outside Work | Annual faculty/admin disclosure of outside consulting, board seats, and IP conflicts. |
| 1245 | Grant Effort Certification (2 CFR 200) | Quarterly PI sign-off certifying payroll % charged to federal grants matches actual effort. |
| 1246 | Unemployment Claims Response | Tracks state unemployment claims, base-period wages, and adjunct reasonable-assurance letters. |
| 1247 | Labor Distribution Overrides | Retroactively reclassifies salary expenses between grant/general funds with audit trail. |
| 1248 | Holiday & Campus Closure Calendar | Configures paid holidays, winter break closures, and essential-worker holiday pay. |
| 1249 | Total Compensation Statements | Annual employee portal statement showing salary + health + pension + tuition benefit value. |
| 1250 | HR Policy Acknowledgment Vault | Tracks signed employee handbook, acceptable-use, and ethics policy attestations. |

### Domain 6: Treasury, Cash Management, Debt/Bonds, Tax & External Audit (`1251–1300`)
| # | Feature | Description |
| --- | --- | --- |
| 1251 | BAI2 / MT940 Bank Feed Import | Daily automated ingestion of commercial bank lockbox, ACH, and wire statements. |
| 1252 | Automated Bank Reconciliation | Rule-based matching of cleared bank items to GL cash accounts with exception queues. |
| 1253 | Daily Cash Position Dashboard | Aggregates operating, payroll, investment, and federal G5 cash balances in one view. |
| 1254 | 13-Week Rolling Cash Forecast | Projects tuition peaks, property-tax levy receipts, state subsidy, and payroll outflows. |
| 1255 | Pooled Cash & Interest Allocation | Allocates sweep/money-market interest proportionally across restricted and auxiliary funds. |
| 1256 | Investment Portfolio Ledger | Tracks CDs, Treasuries, commercial paper, maturity ladders, and GASB 31 fair-value adjustments. |
| 1257 | Municipal Bond & Debt Service | Tracks general-obligation/revenue bond principal, coupon schedules, and debt covenants. |
| 1258 | Arbitrage Rebate Compliance | Monitors IRS tax-exempt bond yield-restriction and 5-year arbitrage rebate calculations. |
| 1259 | Property Tax Levy Settlement | Reconciles county auditor semi-annual tax settlements, rollback, and homestead exemptions. |
| 1260 | State Subsidy Payment Reconciliation | Matches monthly state higher-ed subsidy wires against certified FTE formulas. |
| 1261 | Interfund Borrowing & Due-To/From | Automates balanced `Due To / Due From` entries whenever one bank account pays another fund's bill. |
| 1262 | GASB 34/35 Financial Statements | Generates Statement of Net Position, SRECNP, and Statement of Cash Flows automatically. |
| 1263 | GASB 68/75 Pension & OPEB Entries | Posts annual actuarial net pension/OPEB liability, deferred inflows, and footnote schedules. |
| 1264 | Component Unit Consolidation | Consolidates College Foundation financials cleanly onto the college's ACFR/CAFR. |
| 1265 | MD&A & Audit Workpaper Binder | Organizes trial balance lead sheets, confirmations, and supporting schedules for external CPAs. |
| 1266 | SEFA (Single Audit) Generator | Compiles Schedule of Expenditures of Federal Awards by Assistance Listing Number (ALN). |
| 1267 | Unrelated Business Income (990-T) | Isolates external facility rentals/catering revenue subject to IRS UBIT tax reporting. |
| 1268 | Nonresident Alien Tax (1042-S) | Tracks treaty exemptions and tax withholding on scholarships/honoraria paid to foreign nationals. |
| 1269 | Petty Cash & Imprest Funds | Controls small departmental cash boxes with replenishment receipt audits. |
| 1270 | Wire Transfer Dual-Custody | Enforces maker-checker treasury authorization for outgoing bank wires. |
| 1271 | Merchant Fee & Chargeback Audit | Reconciles Visa/MC/ACH gateway settlement batches and disputes chargebacks cleanly. |
| 1272 | Bad-Debt Allowance Modeling | Computes GASB-compliant allowance for doubtful student/sponsor accounts from aging history. |
| 1273 | Deferred Revenue Recognition | Amortizes pre-term tuition collected in May/June into the proper Fall fiscal year. |
| 1274 | Scholarship Allowance Offset | Computes NACUBO/GASB tuition discount & scholarship allowance eliminations automatically. |
| 1275 | Functional Expense Matrix | Maps natural expenses (`Salaries`, `Supplies`) to NACUBO functions (`Instruction`, `Student Services`). |
| 1276 | Multi-Year Capital Reserve Model | Forecasts roof, HVAC, and IT replacement reserves against projected operating surpluses. |
| 1277 | Fraud & Benford's Law Scanner | Flags anomalous AP/P-card/journal amounts, weekend postings, and round-dollar patterns. |
| 1278 | Segregated Journal Approval Rules | Prevents anyone who creates a manual GL journal from approving/posting that same journal. |
| 1279 | Recurring & Reversing Journals | Automates monthly depreciation/prepaid amortizations and auto-reversing accruals. |
| 1280 | Budget-to-Actuals Variance Alerts | Notifies division deans automatically when spend pace exceeds 85% of remaining term budget. |
| 1281 | Multi-Year Grant Carryforward | Carries unspent multi-year grant balances cleanly across college fiscal-year closes. |
| 1282 | Indirect Cost (F&A) Recovery | Calculates federally negotiated indirect cost rate recoveries (`MTDC`) on grant spend. |
| 1283 | Cost-Share / Matching Ledger | Documents required institutional cash and in-kind match on federal/state grants. |
| 1284 | Composite Financial Index (CFI) | Computes HLC's four financial health ratios (`Primary Reserve`, `Net Operating`, `Return on Net Assets`, `Viability`). |
| 1285 | Credit Rating Agency Data Pack | Exports Moody's/S&P liquidity, debt-service coverage, and enrollment ratios. |
| 1286 | Check Signature & MICR Security | Encrypted check printing with dual-signature threshold controls. |
| 1287 | Foreign Exchange Wire Settlement | Manages international study-abroad vendor wires and currency variances. |
| 1288 | Unclaimed Property Escheatment | Tracks dormant student/vendor credit balances past state dormancy periods for escheat filing. |
| 1289 | Budget Scenario Version Control | Compares `Adopted`, `Working`, `Mid-Year Revised`, and `5-Year Forecast` budget versions. |
| 1290 | Position-Level Salary Projection | Feeds real-time HR vacant/filled positions directly into next year's budget model. |
| 1291 | Auxiliary Break-Even Reporting | Produces standalone P&L statements for Bookstore, Dining, Housing, and Parking. |
| 1292 | Insurance Claim & Deductible Log | Tracks property/cyber/liability insurance deductibles and recovery reimbursements. |
| 1293 | Audit Trail Tamper Verification | One-click external-auditor verifier confirming zero gaps in GL & ledger hashes. |
| 1294 | External Auditor Read-Only Role | Time-boxed read-only CPA portal restricted to FY audit period and workpapers. |
| 1295 | State Auditor Compliance Checklist | Tracks annual state-specific public-college compliance attestations. |
| 1296 | Endowment Spending Policy Sim | Models 3-year vs 5-year rolling average payout smoothing under market volatility. |
| 1297 | Tuition Elasticity Revenue Model | Simulates enrollment and net-tuition impact of +/- $5/credit tuition changes. |
| 1298 | Cost-Per-Completer Analytics | Measures total instructional + support cost per graduated/credentialed student by program. |
| 1299 | Vendor Escrow & Construction Draw | Manages AIA G702/G703 contractor progress billing and lien waivers. |
| 1300 | Annual Financial Report (ACFR) | Compiles publication-ready tables and statistical section trends directly from GL & Census. |

### Domain 7: Library, Bookstore, Auxiliary, Dining & Campus Card (`1301–1350`)
| # | Feature | Description |
| --- | --- | --- |
| 1301 | Faculty Textbook / ISBN Adoption | Collects required/recommended ISBNs and OER choices per CRN well before registration. |
| 1302 | HEOA Textbook Cost Disclosure | Publishes exact ISBNs and retail/OER prices inside the student course schedule per federal HEOA law. |
| 1303 | Inclusive Access / Day-1 Digital | Automatically delivers digital courseware in LMS and bills opted-in course fees via Bursar. |
| 1304 | Inclusive Access Opt-Out Workflow | Lets students opt out before census and auto-credits course fees back to Bursar. |
| 1305 | Bookstore POS & Inventory | Tracks textbooks, scrubs, lab kits, stethoscopes, and spirit wear stock & sales. |
| 1306 | Rental Textbook Tracking & Fines | Tracks semester book rentals, return due dates, and unreturned-book Bursar charges. |
| 1307 | FinAid Bookstore Line-of-Credit | Syncs real-time eligible excess aid to bookstore registers during the first 2 weeks of term. |
| 1308 | Library ILS Patron & Hold Sync | Syncs active student/faculty status to library systems and transfers overdue fines to Bursar holds. |
| 1309 | Course Reserves & E-Reserves | Links faculty syllabus readings directly to licensed library databases and physical reserve shelves. |
| 1310 | Campus ID Card Lifecycle | Manages photo upload approval, physical/mobile NFC card issuance, and lost-card deactivation. |
| 1311 | Campus Declining-Balance Wallet | Stored-value student account usable at dining, bookstore, vending, and print stations. |
| 1312 | Meal Plan Tiers & Swipes | Manages commuter and residential meal-plan contracts, swipe balances, and dining dollars. |
| 1313 | Print / Copy Quota Management | Grants term print allowances per student and bills excess pages to campus wallet. |
| 1314 | Student Housing & Room Selection | Manages residence hall applications, roommate matching, room keys, and damage charges. |
| 1315 | Lab Kit & Scrub Sizing Intake | Captures student uniform/PPE sizes at clinical admission for bulk vendor ordering. |
| 1316 | Testing Center Appointment & Fees | Schedules placement, CLEP, Pearson/Certiport, and proctored exams with seat & fee collection. |
| 1317 | Child Development Center Billing | Manages campus childcare center enrollment, sliding-scale CCAMPIS grants, and tuition billing. |
| 1318 | Dental / Cosmetology Clinic POS | Manages public-facing student-clinic appointments, HIPAA/consent, and service payments. |
| 1319 | Automotive / Culinary Aux Sales | Tracks student-run restaurant/bakery/auto-shop sales and inventory cost recovery. |
| 1320 | Transit / Bus Pass Eligibility | Verifies active credit thresholds each term to activate regional metro transit passes. |
| 1321 | Equipment & Laptop Loaner Pool | Checks out laptops, Wi-Fi hotspots, calculators, and cameras to students with overdue alerts. |
| 1322 | Locker Rental & Assignment | Assigns nursing/welding/gym lockers per term with end-of-term cleanout notices. |
| 1323 | Commencement Regalia & Tickets | Tracks cap/gown sizing orders, honor cords, and guest ticket distribution. |
| 1324 | Intramural & Rec Center Access | Validates active fee-paying enrollment at fitness center turnstiles. |
| 1325 | Vending & Micro-Market Settlement | Reconciles campus vending commissions and auxiliary revenue shares. |
| 1326 | Conference & Catering Internal | Books campus catering for board/advisory meetings with direct dept budget chargeback. |
| 1327 | Bookstore Buyback & OER Impact | Reports semester-by-semester student textbook savings from OER/ZTC adoption. |
| 1328 | Tool-Crib Sign-Out (CTE Labs) | Barcode sign-out/in of precision micrometers, welding helmets, and diagnostic scanners. |
| 1329 | Clinical Badge & Scrub Compliance | Verifies hospital-specific ID badges before first clinical shift. |
| 1330 | Mobile Wallet Apple/Google Pass | Provisions NFC student ID directly to Apple Wallet and Google Wallet. |
| 1331 | Interlibrary Loan Billing | Tracks external ILL lending fees and departmental research allowances. |
| 1332 | Makerspace / 3D-Print Material Fee | Meters filament/laser-cutter material usage and charges student accounts cleanly. |
| 1333 | Campus Food Pantry Inventory | Tracks donations, per-visit limits, and anonymous student utilization (zero stigma). |
| 1334 | Emergency Bus/Gas Card Ledger | Audits distribution of grant-funded transit/fuel cards by advisors. |
| 1335 | Auxiliary Gift Card Liability | Tracks unredeemed campus bookstore/cafe gift cards per accounting rules. |
| 1336 | Textbook Adoption Compliance | Alerts chairs when faculty miss the federal HEOA ISBN submission deadline. |
| 1337 | Digital Courseware LTI Telemetry | Verifies students actually accessed inclusive-access materials before billing cutoff. |
| 1338 | Campus Post Office Box Rentals | Assigns residential/commuter mail cubbies and forwarding addresses. |
| 1339 | Athletic Gear & Travel Per-Diem | Tracks NJCAA uniform issue/return and athlete meal money receipts. |
| 1340 | Performing Arts Box Office | Sells theater/concert tickets with student-free-admission verification. |
| 1341 | Planetarium / Museum Field Trips | Books K-12 school group visits and tracks educational outreach counts. |
| 1342 | Campus Store Online Order Pickup | Integrates web bookstore orders with campus locker pickup codes. |
| 1343 | Library Study Room Reservations | Student self-service booking of group study pods with card-swipe check-in. |
| 1344 | Graduation Diploma Frame Store | Upsells verified-degree diploma frames cleanly at commencement application. |
| 1345 | Auxiliary Cash-Over/Short Audit | Monitors daily drawer variances across all campus retail/dining registers. |
| 1346 | Student Activity Fee Allocation | Tracks student-government allocation of activity fees across clubs and events. |
| 1347 | Club & Organization Roster Sync | Verifies club officer GPA/enrollment eligibility and manages club budgets. |
| 1348 | Mobile Campus Map & Live Wait | Displays live cafeteria/bookstore/testing-center queue wait times. |
| 1349 | OER Authoring Mini-Grants | Tracks faculty stipends awarded for converting high-cost courses to open textbooks. |
| 1350 | Auxiliary Inventory Shrinkage KPI | Benchmarks retail/dining waste and shrinkage against industry norms. |

### Domain 8: Disability Services, Conduct/Title IX, Health & Career Services (`1351–1400`)
| # | Feature | Description |
| --- | --- | --- |
| 1351 | Disability Accommodation Intake | Confidential intake of medical/IEP/504 documentation isolated from academic records. |
| 1352 | Faculty Accommodation Letters | Generates term accommodation letters (`1.5x exam`, `note-taker`, `captioning`) without disclosing diagnosis. |
| 1353 | Alternative Format Textbooks | Tracks conversion of required textbooks into Braille, DAISY, or accessible PDFs. |
| 1354 | Sign-Language / Captioning Dispatch | Schedules ASL interpreters and CART captioners across enrolled student CRNs. |
| 1355 | Proctored Accommodated Exam Queue | Coordinates faculty exam uploads, extended timers, and distraction-reduced testing seats. |
| 1356 | Student Conduct Case Management | Tracks academic integrity and behavioral conduct complaints, hearings, and sanctions. |
| 1357 | Title IX Formal Grievance Flow | Tracks intake, supportive measures, advisor assignment, investigation, live hearing, and appeals. |
| 1358 | Behavioral Intervention (BIT/CARE) | Multi-disciplinary threat/well-being team triage with strictly controlled access. |
| 1359 | No-Contact Order Enforcement | Flags class/section overlaps to prevent scheduling conflicting students in the same CRN. |
| 1360 | Sanction Completion & Hold Sync | Automatically clears conduct holds once reflection essays or workshops are verified. |
| 1361 | Campus Counseling EHR Notes | HIPAA/42 CFR Part 2-isolated psychotherapy notes inaccessible to faculty/advisors/admins. |
| 1362 | Crisis Triage & On-Call Escalation | Tracks urgent same-day mental-health walk-ins and 988/mobile-crisis handoffs. |
| 1363 | Student Health Clinic Visits | Manages campus nurse visits, sports physicals, TB skin tests, and vaccine administration. |
| 1364 | State Immunization Registry Sync | Imports verified childhood/adult vaccine records from state IIS databases. |
| 1365 | Career Services Job & Co-Op Board | Employer-posted internships, apprenticeships, part-time jobs, and full-time openings. |
| 1366 | Employer Fair & Interview Booths | Registers regional employers for career fairs and manages student interview slots. |
| 1367 | Resume & Cover Letter Review | Tracks career-coach resume critiques and mock-interview completion badges. |
| 1368 | Work-Based Learning / Co-Op Eval | Collects mid-term and final employer supervisor evaluations for credit internships. |
| 1369 | First-Destination Career Survey | Captures employment, employer name, starting salary, and transfer college at graduation. |
| 1370 | Veteran Resource Center Check-In | Dedicated veteran lounge check-in, peer mentor matching, and VA benefit advising queue. |
| 1371 | TRIO / First-Gen Grant Tracking | Tracks federally mandated TRIO SSS/Upward Bound participant contacts and APR outcomes. |
| 1372 | Basic-Needs Grant Eligibility | Automated screening for SNAP, WIC, Medicaid, and state childcare subsidies. |
| 1373 | Ombuds Confidential Intake | Zero-attribution informal conflict-resolution tracking for student/faculty disputes. |
| 1374 | Academic Integrity Appeal Panel | Routes student grade/plagiarism appeals through chair/dean/committee timelines. |
| 1375 | Pregnancy & Parenting Protections | Tracks Title IX pregnancy/parenting excused absences and clinical make-up plans. |
| 1376 | Foster Youth / Chafee Support | Dedicated casework and year-round housing/aid coordination for former foster youth. |
| 1377 | Justice-Impacted / Re-Entry Support | Coordinates PEP/Second-Chance Pell and licensing-board background-waiver guidance. |
| 1378 | Tutoring Center Appointment & Log | Tracks peer/professional tutoring visits by course to measure DFW reduction impact. |
| 1379 | Supplemental Instruction (SI) Logs | Tracks SI leader session attendance across high-DFW gateway courses (`BIO-151`, `MTH-118`). |
| 1380 | Writing Center Consultation Queue | Asynchronous paper drop-off and live writing-coach scheduling. |
| 1381 | Student Emergency Loan Fund | Short-term 30-day 0%-interest bridge loans repaid cleanly through Bursar. |
| 1382 | Campus Food Recovery Alerts | Notifies opted-in students when catered campus events have surplus safe food. |
| 1383 | Legal Aid Clinic Referral Log | Tracks pro-bono tenant/family/expungement legal clinic appointments. |
| 1384 | International Student CPT / OPT | Tracks Curricular/Optional Practical Training authorizations and SEVIS updates. |
| 1385 | Student Parent Childcare Grants | Manages CCAMPIS federal childcare subsidy allocations and attendance verification. |
| 1386 | Study Abroad / Clinical Travel Risk | Tracks emergency passports, travel insurance, and international medical evacuation coverage. |
| 1387 | Athletics Eligibility (NJCAA) | Verifies 12-credit enrollment, 24-credit annual progress, and 2.0 GPA before game day. |
| 1388 | Transfer Fair & 4-Year Rep Visits | Schedules university transfer reps on campus and tracks student transfer intents. |
| 1389 | Graduation Exit Survey | Captures graduating student satisfaction across advising, instruction, and facilities. |
| 1390 | Bias Incident Reporting Portal | Confidential campus climate reporting with anonymized trend analytics. |
| 1391 | Accessibility Tech Loan Inventory | Tracks screen-magnifiers, FM loops, and smart-pens loaned to accommodated students. |
| 1392 | Peer Mentor Matching & Stipends | Pairs incoming first-gen students with trained senior peers and tracks mentor hours. |
| 1393 | Clinical Injury / Needlestick Log | Tracks occupational exposure protocol, post-exposure prophylaxis, and clinical incident reports. |
| 1394 | Substance-Use Recovery Support | Confidential collegiate recovery community check-ins and referral tracking. |
| 1395 | Student Grievance Resolution SLA | Tracks formal student complaints against HLC federal complaint-log requirements. |
| 1396 | Commencement Accessibility Needs | Captures stage ramps, ASL interpreters, and reserved seating for graduates/guests. |
| 1397 | Career Outcomes Wage Transparency | Publishes anonymized median wage ranges per program directly inside Career & Catalog views. |
| 1398 | Co-Curricular Transcript (CCR) | Verified record of student leadership, clinical volunteering, and peer mentoring. |
| 1399 | Title IX Annual Training Audit | Verifies 100% student/employee completion of annual sexual-misconduct prevention training. |
| 1400 | Holistic Student Support ROI | Measures retention lift per dollar invested across tutoring, micro-grants, and advising. |

### Domain 9: IT Service Management, Endpoint/Lab Assets, Identity & Integration (`1401–1450`)
| # | Feature | Description |
| --- | --- | --- |
| 1401 | IT Service Desk (ITSM) Portal | Self-service incident, service-request, and password-reset ticketing for campus users. |
| 1402 | Problem & Change Management (CAB) | Tracks root-cause problem records and scheduled maintenance change-advisory approvals. |
| 1403 | CMDB Infrastructure Dependency | Maps servers, databases, switches, and cloud services to dependent college applications. |
| 1404 | Endpoint & Lab PC Inventory | Tracks campus desktops, laptops, Macs, tablets, OS patch levels, and warranty expiry. |
| 1405 | Software Renewal & True-Up Alerts | Tracks annual Microsoft, Adobe, CAD, EHR, and Zoom license contracts and seat usage. |
| 1406 | SCIM User Provisioning Engine | Automates account creation, group membership, and deprovisioning across M365/Google/Canvas. |
| 1407 | SAML 2.0 / OIDC Identity Broker | Native SSO provider or federation bridge supporting passkeys and hardware MFA keys. |
| 1408 | Privileged Access (PAM) Vault | Time-boxed elevation and session recording for DBAs and cloud admins. |
| 1409 | Network NAC & Wi-Fi Onboarding | Automated eduroam / campus Wi-Fi onboarding tied to active student/staff credentials. |
| 1410 | Classroom AV & Smart-Board Fleet | Tracks projector/display firmware, support tickets, and lifecycle replacement schedules. |
| 1411 | EDI / SPEEDE / PESC XML Exchange | Automated receipt and transmission of standardized electronic transcripts (`PESC XML`). |
| 1412 | Ethos / REST API Gateway | Centralized API key management, OAuth2 scopes, rate limiting, and schema versioning. |
| 1413 | Event-Driven Webhook Outbox | Guaranteed at-least-once event delivery with dead-letter queues and replay controls. |
| 1414 | Scheduled Batch Job Orchestrator | Cron/DAG runner for nightly billing, SAP, census, and bank-feed jobs with failure alerts. |
| 1415 | Data Warehouse / Lakehouse Sync | Streams clean CDC tables to institutional analytics without locking live OLTP transactions. |
| 1416 | Automated PII Discovery & Masking | Scans logs, exports, and staging clones to redact SSNs, FTI, and clinical notes. |
| 1417 | Anonymized Staging Clone Builder | Refreshes test/training environments with synthetic names and masked SSNs/emails. |
| 1418 | GLBA / NIST 800-171 Control Log | Continuous evidence collection for FTC Safeguards Rule (mandatory for Title IV schools!). |
| 1419 | HECVAT Vendor Security Tracker | Stores vendor HECVAT security questionnaires, SOC 2 Type II reports, and risk sign-offs. |
| 1420 | Phishing Simulation & Cyber Score | Tracks campus phishing test click-rates and triggers targeted refresher training. |
| 1421 | Backup & Immutable Snapshot Audit | Verifies nightly DB backups and automated disaster-recovery restore drills. |
| 1422 | Accessibility Monitoring (WCAG) | Automated site-wide crawler flagging broken ARIA, missing alt-text, and contrast regressions. |
| 1423 | Print Fleet & Managed Print Meter | Tracks campus multifunction copiers, toner alerts, and per-dept copy counts. |
| 1424 | VoIP & Emergency Phone E911 Map | Maps physical room/building coordinates to campus phones for E911 first responders. |
| 1425 | Lab Imaging & Deep-Freeze Sync | Tracks virtual desktop (VDI) and specialized lab software images per semester schedule. |
| 1426 | Cloud FinOps & AI Cost Meter | Attributes Cloud Run, LLM API, and storage spend by department and feature (`costmeter`). |
| 1427 | Synthetic Uptime & SLA Probes | 1-minute probes across Portal, Registration, LMS, and Bursar checkout with status page. |
| 1428 | Incident War-Room & Outage Comms | One-click status page updates and SMS alerts to IT/leadership during outages. |
| 1429 | Mobile Device Management (MDM) | Enforces encryption and remote-wipe on college-owned clinical iPads and nursing laptops. |
| 1430 | Shadow-IT SaaS Discovery | Flags unauthorized credit-card SaaS purchases from P-card feeds for CISO review. |
| 1431 | API Schema Drift & Contract Test | Blocks deploying breaking API changes to downstream mobile or reporting consumers. |
| 1432 | Knowledge Base & IT Self-Help | Searchable how-to articles embedded inside portal error states to deflect tier-1 tickets. |
| 1433 | Student Helpdesk Dispatch | Routes student password/LMS/MFA tickets to trained student-worker tiers. |
| 1434 | Digital Signage Emergency Override | Instantly hijacks all campus hallway displays during severe weather or lockdown alerts. |
| 1435 | Hardware Surplus & NIST Wipe Log | Logs NIST 800-88 cryptographic disk-wipe certificates before recycling/donating PCs. |
| 1436 | DNS, TLS & Certificate Expiry Bot | Monitors all college domains and SAML signing certs 60 days before expiration. |
| 1437 | Role-Mining & Least-Privilege Audit | Flags staff with unused admin permissions or conflicting SoD roles quarterly. |
| 1438 | Custom Field & Form Builder | Safe no-code metadata extension engine letting colleges add state/local fields without forks. |
| 1439 | Multilingual UI String Overrides | Allows local colleges to customize institutional terms (e.g., `Quarter` vs `Semester`). |
| 1440 | Tenant Branding & Domain Engine | White-label logos, colors, custom domains, and footer policies per campus/consortium. |
| 1441 | Log Retention & SIEM Forwarding | Streams immutable security/audit logs to college SIEM (`Splunk`/`Sentinel`/`Chronicle`). |
| 1442 | Rate-Limit & Bot / DDoS Shield | Protects course registration opening mornings against registration-bot scripts. |
| 1443 | Load-Test Registration Simulator | Replays 5,000 concurrent registration cart checkouts before priority registration opens. |
| 1444 | Feature-Flag & Canary Rollout | Gradually rolls out new workflows to pilot departments before campus-wide activation. |
| 1445 | Automated Release Notes & SOPs | Generates end-user release guides automatically via mandatory doc hooks. |
| 1446 | Open-Source Contributor Export | Strips any tenant config/PII cleanly for upstream Apache-2.0 community PRs. |
| 1447 | Data Dictionary & Lineage Graph | Interactive lineage showing every UI field's exact SQLite/Postgres column and rule source. |
| 1448 | Bulk CSV/Excel Import Validator | Dry-run preview with RFC-4180 formula-injection defusing for mass data loads. |
| 1449 | API Sandbox for Student Projects | Safe anonymized sandbox API allowing CIS/Data-Science students to build capstone apps. |
| 1450 | Zero-Downtime Schema Migration | Expand-and-contract online migrations with automatic rollback verification. |

### Domain 10: Multi-Campus Consortium, Federal/State Compliance & Continuity (`1451–1500`)
| # | Feature | Description |
| --- | --- | --- |
| 1451 | Multi-College Consortium Clearing | Settles shared cross-registration tuition and seats across regional community college districts. |
| 1452 | Multi-OPEID Branch Reporting | Separates Title IV, IPEDS, and state subsidy reporting by distinct federal OPEID branch codes. |
| 1453 | FISAP (FSEOG / FWS) Filing | Generates annual federal FISAP application and expenditure report cleanly from GL & FinAid. |
| 1454 | Gainful Employment / FVT Export | Compiles completer debt-to-earnings and tuition/fee disclosures for federal NSLDS reporting. |
| 1455 | IPEDS 12-Month Unduplicated Count | Computes exact unduplicated headcount and instructional activity across credit & non-credit. |
| 1456 | IPEDS Outcome Measures (OM) | Tracks 4-, 6-, and 8-year award/transfer outcomes across Pell/non-Pell & FT/PT cohorts. |
| 1457 | State Longitudinal Data (SLDS) | Generates encrypted student-record feeds linking K-12 -> CC -> 4-year -> Workforce wages. |
| 1458 | Perkins V CLNA Data Workbook | Compiles CTE concentrator demographics, nontraditional participation, and skill attainment. |
| 1459 | WIOA Eligible Training Provider | Generates annual ETPL completion, credential, and median-earnings performance tables. |
| 1460 | VA Once / Enrollment Manager Sync | Automates VA Ch. 33/31 enrollment certifications and tuition/fee change amendments. |
| 1461 | NCAA / NJCAA Compliance Packet | Automates athletic eligibility certification rosters and academic progress reports. |
| 1462 | State Board of Nursing Annual Rpt | Compiles clinical site ratios, faculty MSN ratios, attrition, and NCLEX first-time pass rates. |
| 1463 | Emergency Mass Notification | Multi-modal SMS, voice, email, desktop, and PA-system emergency alerts with delivery receipts. |
| 1464 | Campus Closure & Calendar Shift | Automatically shifts assignment deadlines and clinical makeup slots on snow/emergency days. |
| 1465 | Continuity of Operations (COOP) | Offline read-only emergency roster, crisis contacts, and medical-alert packet for power/net loss. |
| 1466 | Public Records (FOIA) Export Tool | Compiles redacted public-records requests while stripping FERPA/HIPAA/FTI exempt fields. |
| 1467 | Title II / HEOA Consumer Disclosures | Publishes mandatory completion rates, campus crime, net price, and loan-default disclosures. |
| 1468 | State Performance Funding Model | Simulates state subsidy allocation under course-completion, STEM/health-weight, and equity bonuses. |
| 1469 | Dual-Credit District Audit Report | Reconciles high school partner rosters, textbook bills, and state CCP reimbursement rates. |
| 1470 | Apprenticeship Sponsor ROI Portal | Gives regional union/employer sponsors live apprentice OJT progress and wage-step readiness. |
| 1471 | Prison Education Program (PEP) | Manages offline/air-gapped correctional-facility course delivery and Second Chance Pell compliance. |
| 1472 | Adult Basic Ed / GED / ESL NRS | Tracks federal Workforce Innovation (Title II NRS) pre/post-test educational functioning level gains. |
| 1473 | Municipal Tax-District Boundary | Uses GIS/ZIP+4 lookup to verify exact in-district tax residency during admissions. |
| 1474 | Shared-Services HR/Finance Hub | Allows small rural colleges to pool controller, FinAid, and IT operations across one consortium. |
| 1475 | State-Wide Course Exchange | Lets students at any state CC browse and enroll in open online seats across sister colleges. |
| 1476 | Reverse-Transfer Degree Matcher | Matches former students who transferred before finishing an AA/AS and auto-awards earned degrees. |
| 1477 | Statewide Prior-Learning Registry | Shares vetted military/industry-cert CPL rubrics across participating colleges (`Ring 5`). |
| 1478 | Accreditation Visit Guest Portal | Curated read-only evidence portal for HLC/SACSCOC/ACEN peer reviewers with sample dossiers. |
| 1479 | Board Policy & Procedure Versioning | Links every institutional rule/code citation (`POL-MEDICAL-WITHDRAWAL`) to ratified board policy. |
| 1480 | Union Contract Expiration Tracker | Tracks upcoming CBA re-openers, MOU expirations, and negotiation timelines. |
| 1481 | Regional Workforce Demand Feed | Ingests Lightcast / BLS regional job openings to alert curriculum chairs of emerging skill gaps. |
| 1482 | High School Pipeline Equity Audit | Identifies underserved district high schools with low college-going or FAFSA completion rates. |
| 1483 | Pell-to-Graduation Gap Tracker | Measures completion parity between Pell recipients and non-Pell peers across every program. |
| 1484 | Multi-Language Family Portal | Translates billing, orientation, and FAFSA checklists for non-English-speaking families. |
| 1485 | Automated Archive & Cold Storage | Moves graduated/separated records past 7-year active window to immutable WORM cold storage. |
| 1486 | Litigation Hold Freeze Engine | Overrides purge/retention timers across email, advising, HR, and SIS on legal counsel hold. |
| 1487 | Cyber-Incident Forensics Pack | Exports tamper-evident ledger, auth, and DB access timelines for cyber-insurance claims. |
| 1488 | Inter-Campus Courier & Lab Kit Sync | Coordinates physical lab-kit and library-book transfers between main and satellite centers. |
| 1489 | State Tuition-Freeze / Promise Audit | Audits state last-dollar Promise programs ensuring tuition charges match statutory caps. |
| 1490 | Federal 85/15 & 90/10 Ratio Check | Computes VA 85/15 program enrollment ratios where required for GI Bill approval. |
| 1491 | Institutional Effectiveness Score | Executive composite index across Enrollment, Retention, Completion, Wage ROI, and Financial CFI. |
| 1492 | Automated Annual Fact Book | Generates the college's public 50-page Statistical Fact Book PDF/HTML directly from frozen snapshots. |
| 1493 | Peer-College Benchmark Exchange | Anonymized benchmarking of DFW rates, cost-per-FTE, and advising caseloads across Apache-2.0 peers. |
| 1494 | Open-Standards Interop Pack | Certified exports for Ed-Fi, PESC XML, 1EdTech CLR, Case, and QTI 3.0. |
| 1495 | Automated Policy-to-Test Binding | Ensures every newly ratified board/state policy generates a failing-if-violated regression test. |
| 1496 | District Voter Levy Calculator | Public interactive calculator showing household tax cost vs. graduate economic output. |
| 1497 | Climate & Sustainability Dashboard | Tracks campus energy savings, paperless workflow reductions, and transit pass adoption. |
| 1498 | Community Impact & Volunteer Log | Tracks student clinical hours, service-learning hours, and regional nonprofit value contributed. |
| 1499 | Sovereign Self-Hosted Appliance | Single-container / air-gapped Docker/Kubernetes deployment pack for zero-cloud-lock-in colleges. |
| 1500 | Full-System Factory Attestation | Continuous cryptographic proof that all 1,500 SIS/ERP/LMS/Curriculum/FinAid invariants hold in production. |
